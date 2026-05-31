import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Phone, Globe, Key, Camera, Save } from 'lucide-react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { userAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function UserProfile() {
  const { user, updateUser } = useAuth()
  const [tab, setTab] = useState('profile')
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
    nationality: user?.nationality || '',
    passport_number: user?.passport_number || '',
  })
  const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '', confirm: '' })

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await userAPI.updateProfile(form)
      updateUser(res.data)
      toast.success('Profile updated successfully!')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passwordForm.new_password !== passwordForm.confirm) {
      toast.error('Passwords do not match')
      return
    }
    setSaving(true)
    try {
      await userAPI.changePassword({
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password
      })
      toast.success('Password changed successfully!')
      setPasswordForm({ current_password: '', new_password: '', confirm: '' })
    } catch {
      toast.error('Failed to change password')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">My Profile</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <div className="card p-6 h-fit">
            <div className="text-center mb-5">
              <div className="relative w-20 h-20 mx-auto mb-3">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                  {user?.first_name?.[0]}
                </div>
                <label className="absolute bottom-0 right-0 w-7 h-7 bg-blue-600 text-white rounded-full flex items-center justify-center cursor-pointer hover:bg-blue-700 transition-colors">
                  <Camera className="w-3.5 h-3.5" />
                  <input type="file" accept="image/*" className="hidden" />
                </label>
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white">{user?.first_name} {user?.last_name}</h3>
              <p className="text-sm text-gray-500">{user?.email}</p>
              <span className="inline-block mt-2 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full text-xs font-semibold capitalize">
                {user?.role}
              </span>
            </div>

            <div className="space-y-1">
              {[
                { id: 'profile', icon: User, label: 'Personal Info' },
                { id: 'security', icon: Key, label: 'Security' },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                    tab === item.id ? 'bg-blue-600 text-white' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Main Form */}
          <div className="lg:col-span-2">
            {tab === 'profile' && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card p-6">
                <h2 className="font-bold text-xl text-gray-900 dark:text-white mb-5">Personal Information</h2>
                <form onSubmit={handleSave} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">First Name</label>
                      <input value={form.first_name} onChange={(e) => setForm(p => ({...p, first_name: e.target.value}))} className="input-field" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Last Name</label>
                      <input value={form.last_name} onChange={(e) => setForm(p => ({...p, last_name: e.target.value}))} className="input-field" required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email Address</label>
                    <input type="email" value={user?.email} className="input-field opacity-50 cursor-not-allowed" disabled />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Phone Number</label>
                    <input value={form.phone} onChange={(e) => setForm(p => ({...p, phone: e.target.value}))} placeholder="+1 555 000 0000" className="input-field" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nationality</label>
                      <input value={form.nationality} onChange={(e) => setForm(p => ({...p, nationality: e.target.value}))} placeholder="e.g. American" className="input-field" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Passport Number</label>
                      <input value={form.passport_number} onChange={(e) => setForm(p => ({...p, passport_number: e.target.value}))} placeholder="e.g. A1234567" className="input-field" />
                    </div>
                  </div>
                  <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              </motion.div>
            )}

            {tab === 'security' && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card p-6">
                <h2 className="font-bold text-xl text-gray-900 dark:text-white mb-5">Change Password</h2>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Current Password</label>
                    <input type="password" value={passwordForm.current_password} onChange={(e) => setPasswordForm(p => ({...p, current_password: e.target.value}))} className="input-field" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">New Password</label>
                    <input type="password" value={passwordForm.new_password} onChange={(e) => setPasswordForm(p => ({...p, new_password: e.target.value}))} className="input-field" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Confirm New Password</label>
                    <input type="password" value={passwordForm.confirm} onChange={(e) => setPasswordForm(p => ({...p, confirm: e.target.value}))} className="input-field" required />
                  </div>
                  <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                    <Key className="w-4 h-4" />
                    {saving ? 'Changing...' : 'Change Password'}
                  </button>
                </form>
              </motion.div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
