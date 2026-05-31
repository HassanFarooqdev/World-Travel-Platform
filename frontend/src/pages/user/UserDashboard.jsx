import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, Clock, CreditCard, User, Calendar, Star, ArrowRight } from 'lucide-react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { bookingAPI, paymentAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { BOOKING_STATUS_COLORS } from '../../utils/constants'

export default function UserDashboard() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      bookingAPI.getMyBookings().catch(() => ({ data: [] })),
      paymentAPI.getHistory().catch(() => ({ data: [] })),
    ]).then(([bRes, pRes]) => {
      setBookings(bRes.data)
      setPayments(pRes.data)
    }).finally(() => setLoading(false))
  }, [])

  const stats = [
    { label: 'Total Bookings', value: bookings.length, icon: '📋', color: 'from-blue-500 to-blue-600' },
    { label: 'Confirmed Trips', value: bookings.filter(b => b.status === 'confirmed').length, icon: '✅', color: 'from-green-500 to-green-600' },
    { label: 'Total Spent', value: `$${payments.filter(p => p.status === 'succeeded').reduce((sum, p) => sum + p.amount, 0).toFixed(0)}`, icon: '💳', color: 'from-purple-500 to-purple-600' },
    { label: 'Upcoming Trips', value: bookings.filter(b => b.status === 'confirmed' && new Date(b.travel_date) > new Date()).length, icon: '✈️', color: 'from-orange-500 to-orange-600' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 max-w-7xl mx-auto px-4 py-10">
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Welcome back, {user?.first_name}! 👋
          </h1>
          <p className="text-gray-500 mt-1">Here's an overview of your travel activity</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {stats.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="card p-5"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-lg mb-3`}>
                {s.icon}
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</div>
              <div className="text-sm text-gray-500">{s.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Bookings */}
          <div className="lg:col-span-2">
            <div className="card p-6">
              <div className="flex justify-between items-center mb-5">
                <h2 className="font-bold text-xl text-gray-900 dark:text-white">Recent Bookings</h2>
                <Link to="/my-bookings" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                  View All <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {loading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse flex gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                      <div className="w-16 h-14 bg-gray-200 dark:bg-gray-700 rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : bookings.length === 0 ? (
                <div className="text-center py-12">
                  <span className="text-4xl block mb-3">🗺️</span>
                  <p className="text-gray-500 mb-4">No bookings yet. Start exploring!</p>
                  <Link to="/tours" className="btn-primary text-sm">Browse Tours</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {bookings.slice(0, 5).map((b, i) => (
                    <motion.div
                      key={b.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <img
                        src={b.tour_cover || 'https://images.unsplash.com/photo-1500835556837-99ac94a94552?w=100'}
                        alt={b.tour_title}
                        className="w-16 h-14 object-cover rounded-xl flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm text-gray-900 dark:text-white truncate">{b.tour_title}</div>
                        <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                          <MapPin className="w-3 h-3" /> {b.destination}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`badge text-xs ${BOOKING_STATUS_COLORS[b.status] || 'badge-blue'}`}>{b.status}</span>
                          <span className="text-xs text-gray-500">${b.final_amount}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-mono text-gray-400">{b.booking_reference}</div>
                        {b.travel_date && <div className="text-xs text-gray-500 mt-1">{new Date(b.travel_date).toLocaleDateString()}</div>}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Profile & Quick Actions */}
          <div className="space-y-4">
            <div className="card p-6">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center text-white text-xl font-bold">
                  {user?.first_name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white">{user?.first_name} {user?.last_name}</h3>
                  <p className="text-sm text-gray-500">{user?.email}</p>
                </div>
              </div>
              <Link to="/profile" className="btn-outline w-full text-sm text-center block">
                Edit Profile
              </Link>
            </div>

            <div className="card p-5">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
              <div className="space-y-2">
                {[
                  { to: '/tours', icon: '🗺️', label: 'Browse Tours' },
                  { to: '/my-bookings', icon: '📋', label: 'My Bookings' },
                  { to: '/profile', icon: '👤', label: 'Edit Profile' },
                  { to: '/contact', icon: '📞', label: 'Get Support' },
                ].map(item => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-sm text-gray-700 dark:text-gray-200"
                  >
                    <span>{item.icon}</span>
                    {item.label}
                    <ArrowRight className="w-3.5 h-3.5 ml-auto text-gray-400" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
