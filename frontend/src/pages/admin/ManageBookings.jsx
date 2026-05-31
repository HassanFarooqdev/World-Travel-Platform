import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, CheckCircle, XCircle } from 'lucide-react'
import { AdminLayout } from './AdminDashboard'
import { bookingAPI } from '../../services/api'
import { BOOKING_STATUS_COLORS } from '../../utils/constants'
import toast from 'react-hot-toast'

export default function ManageBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [filter, setFilter] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const fetch = () => {
    setLoading(true)
    bookingAPI.adminGetAll({ page, per_page: 15, status: filter || undefined })
      .then(res => {
        setBookings(res.data.data || [])
        setPages(res.data.pages || 1)
      })
      .catch((err) => {
        console.error('Failed to load bookings:', err)
        toast.error('Failed to load bookings')
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetch() }, [page, filter])

  const updateStatus = async (id, status) => {
    setUpdatingId(id)
    try {
      await bookingAPI.adminUpdateStatus(id, { status })
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b))
      toast.success(`Booking ${status}`)
    } catch {
      toast.error('Update failed')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <AdminLayout title="Manage Bookings">
      <div className="flex gap-3 mb-6 flex-wrap">
        {['', 'pending', 'confirmed', 'completed', 'cancelled'].map(s => (
          <button
            key={s}
            onClick={() => { setFilter(s); setPage(1) }}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors ${filter === s ? 'bg-blue-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <tr>
                {['Reference', 'Customer', 'Tour', 'Amount', 'Status', 'Payment', 'Date', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {bookings.map((b, i) => (
                <motion.tr key={b.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{b.booking_reference}</td>
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">{b.user_name}</div>
                    <div className="text-xs text-gray-500">{b.user_email}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 max-w-[150px] truncate">{b.tour_title}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">${b.final_amount}</td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${BOOKING_STATUS_COLORS[b.status] || 'badge-blue'}`}>{b.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${b.payment_status === 'paid' ? 'badge-green' : 'badge-orange'}`}>{b.payment_status}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{b.booking_date ? new Date(b.booking_date).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-3">
                    {b.status === 'pending' && (
                      <div className="flex gap-2">
                        <button onClick={() => updateStatus(b.id, 'confirmed')} disabled={updatingId === b.id}
                          className="p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors" title="Confirm">
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button onClick={() => updateStatus(b.id, 'cancelled')} disabled={updatingId === b.id}
                          className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Cancel">
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                    {b.status === 'confirmed' && (
                      <button onClick={() => updateStatus(b.id, 'completed')} disabled={updatingId === b.id}
                        className="text-xs px-2 py-1 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                        Complete
                      </button>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {bookings.length === 0 && !loading && (
            <div className="py-12 text-center text-gray-500">No bookings found</div>
          )}
        </div>
      </div>

      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-5">
          {[...Array(pages)].map((_, i) => (
            <button key={i} onClick={() => setPage(i+1)}
              className={`w-9 h-9 rounded-lg text-sm font-medium ${page === i+1 ? 'bg-blue-600 text-white' : 'bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
              {i+1}
            </button>
          ))}
        </div>
      )}
    </AdminLayout>
  )
}
