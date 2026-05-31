import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Search, UserPlus, Shield, ShieldOff, Crown, User, Mail,
  Trash2, RefreshCw, Eye, EyeOff, X, CheckCircle
} from 'lucide-react'
import { AdminLayout } from './AdminDashboard'
import { adminAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const ROLE_CONFIG = {
  super_admin: { label: 'Owner',  icon: Crown,   bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400' },
  admin:       { label: 'Admin',  icon: Shield,  bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400' },
  user:        { label: 'Member', icon: User,    bg: 'bg-blue-100   dark:bg-blue-900/30',   text: 'text-blue-700   dark:text-blue-400'   },
}

function RoleBadge({ role }) {
  const cfg = ROLE_CONFIG[role] || ROLE_CONFIG.user
  const Icon = cfg.icon
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
      <Icon className="w-3 h-3" />{cfg.label}
    </span>
  )
}

function InviteModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', role: 'admin', password: '', confirm_password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm_password) { toast.error('Passwords do not match'); return }
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return }
    setLoading(true)
    try {
      await adminAPI.inviteAdmin({ ...form, confirm_password: undefined })
      toast.success(`${form.role === 'admin' ? 'Admin' : 'Member'} account created successfully! ✅`)
      onSuccess()
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create account')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white text-lg">Add Team Member</h2>
            <p className="text-sm text-gray-500 mt-0.5">Create a new admin or staff account</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">First Name</label>
              <input
                value={form.first_name}
                onChange={e => setForm(p => ({ ...p, first_name: e.target.value }))}
                placeholder="John"
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Last Name</label>
              <input
                value={form.last_name}
                onChange={e => setForm(p => ({ ...p, last_name: e.target.value }))}
                placeholder="Doe"
                className="input-field"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                placeholder="admin@example.com"
                className="input-field pl-9"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Role</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'admin', label: '⚙️ Admin', desc: 'Full panel access' },
                { value: 'user', label: '👤 Staff', desc: 'Limited access' },
              ].map(r => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setForm(p => ({ ...p, role: r.value }))}
                  className={`flex flex-col items-start p-3 rounded-xl border-2 text-left transition-all
                    ${form.role === r.value
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'}`}
                >
                  <span className="font-semibold text-sm text-gray-900 dark:text-white">{r.label}</span>
                  <span className="text-xs text-gray-500 mt-0.5">{r.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                placeholder="Min. 8 characters"
                className="input-field pr-10"
                required
              />
              <button type="button" onClick={() => setShowPwd(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Confirm Password</label>
            <input
              type={showPwd ? 'text' : 'password'}
              value={form.confirm_password}
              onChange={e => setForm(p => ({ ...p, confirm_password: e.target.value }))}
              placeholder="Repeat password"
              className="input-field"
              required
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-gray-300 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="flex-1 btn-primary flex items-center justify-center gap-2 disabled:opacity-50">
              {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating…</> : <><UserPlus className="w-4 h-4" />Create Account</>}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export default function ManageMembers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [showInvite, setShowInvite] = useState(false)
  const [processingId, setProcessingId] = useState(null)
  const { user: me } = useAuth()

  const fetchUsers = () => {
    setLoading(true)
    adminAPI.getUsers({ per_page: 100 })
      .then(res => setUsers(res.data.data || []))
      .catch(() => toast.error('Failed to load members'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchUsers() }, [])

  const handleRoleChange = async (userId, newRole, currentRole) => {
    const targetName = users.find(u => u.id === userId)?.name || 'User'
    const action = newRole === 'admin' ? `promote ${targetName} to Admin` : `demote ${targetName} to Member`
    if (!window.confirm(`Are you sure you want to ${action}?`)) return

    setProcessingId(userId)
    try {
      await adminAPI.updateUserRole(userId, newRole)
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u))
      toast.success(`${targetName} is now ${newRole === 'admin' ? 'an Admin ⚙️' : 'a Member 👤'}`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to update role')
    } finally {
      setProcessingId(null)
    }
  }

  const handleToggleStatus = async (userId) => {
    setProcessingId(userId)
    try {
      const res = await adminAPI.toggleUserStatus(userId)
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_active: res.data.is_active } : u))
      toast.success(res.data.message)
    } catch {
      toast.error('Failed to update status')
    } finally {
      setProcessingId(null)
    }
  }

  // Filter: only show admins + super_admins in this view (or all if search)
  const visible = users.filter(u => {
    const matchSearch = !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
    const matchRole = roleFilter === 'all' || u.role === roleFilter
    return matchSearch && matchRole
  })

  const admins = users.filter(u => u.role === 'admin').length
  const superAdmins = users.filter(u => u.role === 'super_admin').length

  return (
    <AdminLayout title="Team & Members">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { icon: Crown, label: 'Owners', count: superAdmins, color: 'from-yellow-400 to-orange-500' },
          { icon: Shield, label: 'Admins', count: admins, color: 'from-purple-500 to-indigo-600' },
          { icon: User,  label: 'Total Users', count: users.length, color: 'from-blue-500 to-cyan-500' },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="card p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center flex-shrink-0`}>
              <s.icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{s.count}</div>
              <div className="text-sm text-gray-500">{s.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email…" className="input-field pl-9 text-sm" />
        </div>
        <div className="flex gap-2">
          {['all', 'super_admin', 'admin', 'user'].map(r => (
            <button key={r} onClick={() => setRoleFilter(r)}
              className={`px-3 py-2 rounded-xl text-xs font-medium border-2 capitalize transition-colors
                ${roleFilter === r ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-blue-300'}`}>
              {r === 'super_admin' ? '👑 Owner' : r === 'admin' ? '⚙️ Admin' : r === 'user' ? '👤 Users' : '🌐 All'}
            </button>
          ))}
        </div>
        <button onClick={() => setShowInvite(true)}
          className="btn-primary flex items-center gap-2 text-sm whitespace-nowrap">
          <UserPlus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      {/* Info banner */}
      <div className="card p-4 mb-5 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 flex items-start gap-3">
        <div className="text-xl">🔒</div>
        <div>
          <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">Owner Control Panel</p>
          <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">
            As the owner (<strong>super_admin</strong>), you can promote users to Admin, demote admins back to regular members,
            activate/deactivate accounts, and create new team accounts. Other admins cannot access this panel.
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <tr>
                {['Member', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-12 text-center"><div className="flex justify-center"><div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" /></div></td></tr>
              ) : visible.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-500 text-sm">No members found</td></tr>
              ) : visible.map((u, i) => {
                const isSelf = u.id === me?.id
                const isOwner = u.role === 'super_admin'
                const isProcessing = processingId === u.id

                return (
                  <motion.tr key={u.id}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                    className={`hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${isSelf ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0
                          ${isOwner ? 'bg-gradient-to-br from-yellow-400 to-orange-500' :
                            u.role === 'admin' ? 'bg-gradient-to-br from-purple-400 to-indigo-500' :
                            'bg-gradient-to-br from-blue-400 to-cyan-500'}`}>
                          {u.name?.[0]?.toUpperCase() || '?'}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-sm text-gray-900 dark:text-white">{u.name}</span>
                            {isSelf && <span className="text-xs px-1.5 py-0.5 bg-green-100 text-green-700 rounded-full">You</span>}
                          </div>
                          <div className="text-xs text-gray-400">ID #{u.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{u.email}</td>
                    <td className="px-4 py-3"><RoleBadge role={u.role} /></td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold
                        ${u.is_active ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${u.is_active ? 'bg-green-500' : 'bg-red-500'}`} />
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '-'}
                    </td>
                    <td className="px-4 py-3">
                      {isSelf || isOwner ? (
                        <span className="text-xs text-gray-400 italic">{isSelf ? 'Your account' : 'Owner account'}</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          {/* Promote / Demote */}
                          {u.role === 'user' ? (
                            <button
                              onClick={() => handleRoleChange(u.id, 'admin', u.role)}
                              disabled={isProcessing}
                              title="Promote to Admin"
                              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors disabled:opacity-40"
                            >
                              <Shield className="w-3.5 h-3.5" />
                              Make Admin
                            </button>
                          ) : u.role === 'admin' ? (
                            <button
                              onClick={() => handleRoleChange(u.id, 'user', u.role)}
                              disabled={isProcessing}
                              title="Demote to Member"
                              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-40"
                            >
                              <ShieldOff className="w-3.5 h-3.5" />
                              Demote
                            </button>
                          ) : null}

                          {/* Activate / Deactivate */}
                          <button
                            onClick={() => handleToggleStatus(u.id)}
                            disabled={isProcessing}
                            title={u.is_active ? 'Deactivate account' : 'Activate account'}
                            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-40
                              ${u.is_active ? 'text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20' : 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'}`}
                          >
                            {isProcessing ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : u.is_active ? (
                              <><ShieldOff className="w-3.5 h-3.5" />Disable</>
                            ) : (
                              <><CheckCircle className="w-3.5 h-3.5" />Enable</>
                            )}
                          </button>
                        </div>
                      )}
                    </td>
                  </motion.tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Modal */}
      {showInvite && (
        <InviteModal
          onClose={() => setShowInvite(false)}
          onSuccess={fetchUsers}
        />
      )}
    </AdminLayout>
  )
}
