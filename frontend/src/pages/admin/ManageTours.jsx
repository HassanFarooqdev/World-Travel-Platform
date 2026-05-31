import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Edit, Trash2, Search, Eye, Star } from 'lucide-react'
import { motion } from 'framer-motion'
import { AdminLayout } from './AdminDashboard'
import { tourAPI } from '../../services/api'
import toast from 'react-hot-toast'

export default function ManageTours() {
  const [tours, setTours] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const fetchTours = () => {
    setLoading(true)
    tourAPI.getAll({ per_page: 100, search: search || undefined })
      .then(res => setTours(res.data.data || []))
      .catch((err) => {
        console.error('Failed to load tours:', err)
        toast.error('Failed to load tours. Check your connection.')
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchTours() }, [search])

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return
    setDeletingId(id)
    try {
      await tourAPI.delete(id)
      setTours(prev => prev.filter(t => t.id !== id))
      toast.success('Tour deleted')
    } catch {
      toast.error('Failed to delete tour')
    } finally {
      setDeletingId(null)
    }
  }

  const handleToggleFeatured = async (tour) => {
    try {
      await tourAPI.update(tour.id, { featured: !tour.featured })
      setTours(prev => prev.map(t => t.id === tour.id ? { ...t, featured: !t.featured } : t))
    } catch {
      toast.error('Update failed')
    }
  }

  return (
    <AdminLayout title="Manage Tours">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tours..."
            className="input-field pl-9 text-sm"
          />
        </div>
        <Link to="/admin/tours/add" className="btn-primary flex items-center gap-2 text-sm whitespace-nowrap">
          <Plus className="w-4 h-4" /> Add Tour
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card animate-pulse h-48" />
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  {['Tour', 'Destination', 'Price', 'Seats', 'Status', 'Featured', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {tours.map((tour, i) => (
                  <motion.tr
                    key={tour.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={tour.cover_image_url || 'https://images.unsplash.com/photo-1500835556837-99ac94a94552?w=100'}
                          alt={tour.title}
                          className="w-12 h-9 object-cover rounded-lg flex-shrink-0"
                        />
                        <div>
                          <div className="font-semibold text-sm text-gray-900 dark:text-white line-clamp-1">{tour.title}</div>
                          <div className="text-xs text-gray-500">{tour.duration_days}D/{tour.duration_nights}N</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{tour.destination}</td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-semibold text-gray-900 dark:text-white">
                        ${Number(tour.discounted_price || tour.price).toFixed(0)}
                      </div>
                      {tour.discount_percentage > 0 && (
                        <div className="text-xs text-red-500">-{tour.discount_percentage}% off</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-medium ${tour.available_seats < 5 ? 'text-red-500' : 'text-green-600'}`}>
                        {tour.available_seats}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs ${tour.status === 'active' ? 'badge-green' : tour.status === 'sold_out' ? 'badge-red' : 'badge-orange'}`}>
                        {tour.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleToggleFeatured(tour)} className={`text-sm ${tour.featured ? 'text-yellow-500' : 'text-gray-300'}`}>
                        <Star className={`w-5 h-5 ${tour.featured ? 'fill-yellow-400' : ''}`} />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link to={`/tours/${tour.slug}`} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors" title="View">
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link to={`/admin/tours/edit/${tour.id}`} className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors" title="Edit">
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(tour.id, tour.title)}
                          disabled={deletingId === tour.id}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {tours.length === 0 && (
              <div className="py-16 text-center">
                <span className="text-4xl block mb-3">🗺️</span>
                <p className="text-gray-500">No tours found. <Link to="/admin/tours/add" className="text-blue-600">Add one</Link></p>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
