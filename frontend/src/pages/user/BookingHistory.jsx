import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, Calendar, Users, CreditCard, Search, Filter } from 'lucide-react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import LoadingSpinner from '../../components/LoadingSpinner'
import { bookingAPI } from '../../services/api'
import { BOOKING_STATUS_COLORS, PAYMENT_STATUS_COLORS } from '../../utils/constants'
import toast from 'react-hot-toast'

export default function BookingHistory() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [cancellingId, setCancellingId] = useState(null)

  useEffect(() => {
    bookingAPI.getMyBookings()
      .then(res => setBookings(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleCancel = async (id) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return
    setCancellingId(id)
    try {
      await bookingAPI.cancel(id, 'User requested cancellation')
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'cancelled' } : b))
      toast.success('Booking cancelled successfully')
    } catch {
      toast.error('Failed to cancel booking')
    } finally {
      setCancellingId(null)
    }
  }

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 max-w-5xl mx-auto px-4 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Bookings</h1>
            <p className="text-gray-500 mt-1">{bookings.length} total bookings</p>
          </div>
          <Link to="/tours" className="btn-primary text-sm">+ Book New Tour</Link>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1 scrollbar-hide">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors ${
                filter === s ? 'bg-blue-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 card">
            <span className="text-5xl block mb-3">📭</span>
            <p className="text-gray-500 mb-5">No bookings found</p>
            <Link to="/tours" className="btn-primary">Explore Tours</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((b, i) => (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card p-5"
              >
                <div className="flex gap-4">
                  <img
                    src={b.tour_cover || 'https://images.unsplash.com/photo-1500835556837-99ac94a94552?w=200'}
                    alt={b.tour_title}
                    className="w-20 h-16 object-cover rounded-xl flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-bold text-gray-900 dark:text-white">{b.tour_title}</h3>
                      <div className="flex gap-2">
                        <span className={`badge text-xs ${BOOKING_STATUS_COLORS[b.status]}`}>{b.status}</span>
                        <span className={`badge text-xs ${PAYMENT_STATUS_COLORS[b.payment_status]}`}>{b.payment_status}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{b.destination}</span>
                      <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{b.num_adults + b.num_children} persons</span>
                      {b.travel_date && <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{new Date(b.travel_date).toLocaleDateString()}</span>}
                      <span className="flex items-center gap-1"><CreditCard className="w-3.5 h-3.5" />${b.final_amount}</span>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs font-mono text-gray-400">Ref: {b.booking_reference}</span>
                      <div className="flex gap-2">
                        {b.payment_status === 'unpaid' && b.status !== 'cancelled' && (
                          <Link to={`/payment/${b.id}`} className="text-xs btn-primary !py-1.5 !px-3">
                            Pay Now
                          </Link>
                        )}
                        {b.status === 'pending' && (
                          <button
                            onClick={() => handleCancel(b.id)}
                            disabled={cancellingId === b.id}
                            className="text-xs px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                          >
                            {cancellingId === b.id ? 'Cancelling...' : 'Cancel'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}
