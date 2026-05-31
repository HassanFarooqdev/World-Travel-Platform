import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Save, ArrowLeft, Plus, X, Image } from 'lucide-react'
import { AdminLayout } from './AdminDashboard'
import { tourAPI } from '../../services/api'
import toast from 'react-hot-toast'

export default function AddTour() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = !!id
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState([])

  const [form, setForm] = useState({
    title: '',
    description: '',
    short_description: '',
    category_id: '',
    destination: '',
    country: '',
    duration_days: 1,
    duration_nights: 1,
    price: '',
    discounted_price: '',
    discount_percentage: 0,
    max_participants: 20,
    available_seats: 20,
    difficulty_level: 'moderate',
    tour_type: 'group',
    status: 'active',
    featured: false,
    cover_image_url: '',
    departure_city: '',
    includes: '',
    excludes: '',
    highlights: '',
  })

  const [includeItems, setIncludeItems] = useState([''])
  const [excludeItems, setExcludeItems] = useState([''])
  const [highlightItems, setHighlightItems] = useState([''])

  useEffect(() => {
    tourAPI.getCategories().then(res => setCategories(res.data)).catch(() => {})
  }, [])

  const updateForm = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        ...form,
        category_id: form.category_id ? parseInt(form.category_id) : null,
        duration_days: parseInt(form.duration_days),
        duration_nights: parseInt(form.duration_nights),
        price: parseFloat(form.price),
        discounted_price: form.discounted_price ? parseFloat(form.discounted_price) : null,
        max_participants: parseInt(form.max_participants),
        available_seats: parseInt(form.available_seats),
        includes: JSON.stringify(includeItems.filter(Boolean)),
        excludes: JSON.stringify(excludeItems.filter(Boolean)),
        highlights: JSON.stringify(highlightItems.filter(Boolean)),
      }

      if (isEdit) {
        await tourAPI.update(id, payload)
        toast.success('Tour updated successfully!')
      } else {
        await tourAPI.create(payload)
        toast.success('Tour created successfully!')
      }
      navigate('/admin/tours')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save tour')
    } finally {
      setLoading(false)
    }
  }

  const addItem = (setter) => setter(prev => [...prev, ''])
  const updateItem = (setter, idx, val) => setter(prev => prev.map((x, i) => i === idx ? val : x))
  const removeItem = (setter, idx) => setter(prev => prev.filter((_, i) => i !== idx))

  const ListEditor = ({ items, setter, placeholder }) => (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="flex gap-2">
          <input value={item} onChange={(e) => updateItem(setter, i, e.target.value)} placeholder={placeholder} className="input-field flex-1 text-sm" />
          <button type="button" onClick={() => removeItem(setter, i)} className="p-2 text-red-400 hover:text-red-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => addItem(setter)} className="flex items-center gap-1 text-blue-600 text-sm hover:text-blue-700">
        <Plus className="w-4 h-4" /> Add Item
      </button>
    </div>
  )

  return (
    <AdminLayout title={isEdit ? 'Edit Tour' : 'Add New Tour'}>
      <button onClick={() => navigate('/admin/tours')} className="flex items-center gap-2 text-gray-500 hover:text-blue-600 mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Tours
      </button>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-5">
            <div className="card p-6">
              <h2 className="font-bold text-gray-900 dark:text-white mb-4">Basic Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tour Title *</label>
                  <input value={form.title} onChange={(e) => updateForm('title', e.target.value)} placeholder="e.g. Bali Paradise Explorer" className="input-field" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Destination *</label>
                    <input value={form.destination} onChange={(e) => updateForm('destination', e.target.value)} placeholder="e.g. Bali" className="input-field" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Country *</label>
                    <input value={form.country} onChange={(e) => updateForm('country', e.target.value)} placeholder="e.g. Indonesia" className="input-field" required />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Short Description</label>
                  <input value={form.short_description} onChange={(e) => updateForm('short_description', e.target.value)} placeholder="One-line summary (shown in tour cards)" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Description *</label>
                  <textarea value={form.description} onChange={(e) => updateForm('description', e.target.value)} rows={5} placeholder="Detailed tour description..." className="input-field resize-none" required />
                </div>
              </div>
            </div>

            {/* Includes/Excludes/Highlights */}
            <div className="card p-6">
              <h2 className="font-bold text-gray-900 dark:text-white mb-4">Tour Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-3 text-sm">✅ What's Included</h3>
                  <ListEditor items={includeItems} setter={setIncludeItems} placeholder="e.g. Airport transfers" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-3 text-sm">❌ Not Included</h3>
                  <ListEditor items={excludeItems} setter={setExcludeItems} placeholder="e.g. International flights" />
                </div>
              </div>
              <div className="mt-5">
                <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-3 text-sm">⭐ Tour Highlights</h3>
                <ListEditor items={highlightItems} setter={setHighlightItems} placeholder="e.g. Tanah Lot Temple sunset" />
              </div>
            </div>
          </div>

          {/* Sidebar Settings */}
          <div className="space-y-5">
            <div className="card p-6">
              <h2 className="font-bold text-gray-900 dark:text-white mb-4">Pricing & Availability</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Base Price (USD) *</label>
                  <input type="number" value={form.price} onChange={(e) => updateForm('price', e.target.value)} min="0" step="0.01" placeholder="e.g. 1299" className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Discounted Price</label>
                  <input type="number" value={form.discounted_price} onChange={(e) => updateForm('discounted_price', e.target.value)} min="0" step="0.01" placeholder="Leave empty if no discount" className="input-field" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Max Participants</label>
                    <input type="number" value={form.max_participants} onChange={(e) => updateForm('max_participants', e.target.value)} min="1" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Available Seats</label>
                    <input type="number" value={form.available_seats} onChange={(e) => updateForm('available_seats', e.target.value)} min="0" className="input-field" />
                  </div>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="font-bold text-gray-900 dark:text-white mb-4">Tour Settings</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Days *</label>
                    <input type="number" value={form.duration_days} onChange={(e) => updateForm('duration_days', e.target.value)} min="1" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nights *</label>
                    <input type="number" value={form.duration_nights} onChange={(e) => updateForm('duration_nights', e.target.value)} min="0" className="input-field" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
                  <select value={form.category_id} onChange={(e) => updateForm('category_id', e.target.value)} className="input-field">
                    <option value="">Select category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Difficulty</label>
                  <select value={form.difficulty_level} onChange={(e) => updateForm('difficulty_level', e.target.value)} className="input-field">
                    <option value="easy">Easy</option>
                    <option value="moderate">Moderate</option>
                    <option value="challenging">Challenging</option>
                    <option value="extreme">Extreme</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tour Type</label>
                  <select value={form.tour_type} onChange={(e) => updateForm('tour_type', e.target.value)} className="input-field">
                    <option value="group">Group</option>
                    <option value="private">Private</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>
                  <select value={form.status} onChange={(e) => updateForm('status', e.target.value)} className="input-field">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="sold_out">Sold Out</option>
                  </select>
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={form.featured} onChange={(e) => updateForm('featured', e.target.checked)} className="w-4 h-4 rounded accent-blue-600" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">⭐ Featured Tour</span>
                </label>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="font-bold text-gray-900 dark:text-white mb-4">Cover Image</h2>
              <input value={form.cover_image_url} onChange={(e) => updateForm('cover_image_url', e.target.value)} placeholder="https://... (image URL)" className="input-field text-sm" />
              {form.cover_image_url && (
                <img src={form.cover_image_url} alt="Preview" className="mt-3 w-full h-32 object-cover rounded-xl" />
              )}
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 justify-end">
          <button type="button" onClick={() => navigate('/admin/tours')} className="btn-outline">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" />
            {loading ? 'Saving...' : isEdit ? 'Update Tour' : 'Create Tour'}
          </button>
        </div>
      </form>
    </AdminLayout>
  )
}
