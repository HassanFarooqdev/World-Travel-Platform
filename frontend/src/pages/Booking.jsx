import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Users, Calendar, MessageSquare, Plus, Trash2, ChevronRight, MapPin, Clock } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import LoadingSpinner from '../components/LoadingSpinner'
import { tourAPI, bookingAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Booking() {
  const { tourId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [tour, setTour] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({
    num_adults: 1,
    num_children: 0,
    travel_date: '',
    special_requests: '',
    passengers: [{ first_name: user?.first_name || '', last_name: user?.last_name || '', type: 'adult', nationality: '', passport_number: '' }]
  })

  useEffect(() => {
    if (!tourId) { navigate('/tours', { replace: true }); return }
    // Fetch tour directly by ID
    tourAPI.getBySlug(tourId)
      .then(res => setTour(res.data))
      .catch(() => navigate('/tours', { replace: true }))
      .finally(() => setLoading(false))
  }, [tourId])

  const updatePassenger = (idx, field, value) => {
    setForm(prev => {
      const passengers = [...prev.passengers]
      passengers[idx] = { ...passengers[idx], [field]: value }
      return { ...prev, passengers }
    })
  }

  const addPassenger = (type) => {
    setForm(prev => ({
      ...prev,
      passengers: [...prev.passengers, { first_name: '', last_name: '', type, nationality: '', passport_number: '' }],
      num_adults: type === 'adult' ? prev.num_adults + 1 : prev.num_adults,
      num_children: type === 'child' ? prev.num_children + 1 : prev.num_children,
    }))
  }

  const removePassenger = (idx) => {
    if (form.passengers.length === 1) return
    setForm(prev => {
      const removed = prev.passengers[idx]
      const passengers = prev.passengers.filter((_, i) => i !== idx)
      return {
        ...prev,
        passengers,
        num_adults: removed.type === 'adult' ? Math.max(1, prev.num_adults - 1) : prev.num_adults,
        num_children: removed.type === 'child' ? Math.max(0, prev.num_children - 1) : prev.num_children,
      }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.travel_date) { toast.error('Please select a travel date'); return }
    setSubmitting(true)
    try {
      const res = await bookingAPI.create({
        tour_id: tour.id,
        num_adults: form.num_adults,
        num_children: form.num_children,
        travel_date: form.travel_date,
        special_requests: form.special_requests,
        passengers: form.passengers,
      })
      toast.success('Booking created! Proceed to payment.')
      navigate(`/payment/${res.data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Booking failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingSpinner fullScreen />
  if (!tour) return null

  const displayPrice = tour.discounted_price || tour.price
  const total = (parseFloat(displayPrice) * form.num_adults) + (parseFloat(displayPrice) * 0.5 * form.num_children)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Complete Your Booking</h1>
        <p className="text-gray-500 mb-8">Fill in the details to secure your spot</p>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Form */}
          <form onSubmit={handleSubmit} className="flex-1 space-y-6">
            {/* Tour Summary */}
            <div className="card p-5 flex gap-4">
              <img src={tour.cover_image_url || 'https://images.unsplash.com/photo-1500835556837-99ac94a94552?w=200'} alt={tour.title} className="w-24 h-20 object-cover rounded-xl flex-shrink-0" />
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">{tour.title}</h3>
                <div className="flex gap-3 mt-1 text-sm text-gray-500">
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{tour.destination}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{tour.duration_days} Days</span>
                </div>
              </div>
            </div>

            {/* Travel Details */}
            <div className="card p-6">
              <h2 className="font-bold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" /> Travel Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Travel Date *</label>
                  <input
                    type="date"
                    value={form.travel_date}
                    onChange={(e) => setForm(prev => ({ ...prev, travel_date: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Available Seats</label>
                  <div className="input-field flex items-center text-gray-500 cursor-not-allowed">
                    {tour.available_seats} seats remaining
                  </div>
                </div>
              </div>
            </div>

            {/* Passengers */}
            <div className="card p-6">
              <h2 className="font-bold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" /> Passenger Details
              </h2>
              <div className="space-y-4">
                {form.passengers.map((p, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">
                        {p.type === 'adult' ? '👤' : '👶'} Passenger {idx + 1} ({p.type})
                      </span>
                      {idx > 0 && (
                        <button type="button" onClick={() => removePassenger(idx)} className="text-red-400 hover:text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input value={p.first_name} onChange={(e) => updatePassenger(idx, 'first_name', e.target.value)} placeholder="First Name" className="input-field text-sm" required />
                      <input value={p.last_name} onChange={(e) => updatePassenger(idx, 'last_name', e.target.value)} placeholder="Last Name" className="input-field text-sm" required />
                      <input value={p.nationality} onChange={(e) => updatePassenger(idx, 'nationality', e.target.value)} placeholder="Nationality" className="input-field text-sm" />
                      <input value={p.passport_number} onChange={(e) => updatePassenger(idx, 'passport_number', e.target.value)} placeholder="Passport No." className="input-field text-sm" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 mt-4">
                <button type="button" onClick={() => addPassenger('adult')} className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700">
                  <Plus className="w-4 h-4" /> Add Adult
                </button>
                <button type="button" onClick={() => addPassenger('child')} className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 ml-4">
                  <Plus className="w-4 h-4" /> Add Child
                </button>
              </div>
            </div>

            {/* Special Requests */}
            <div className="card p-6">
              <h2 className="font-bold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-blue-600" /> Special Requests
              </h2>
              <textarea
                value={form.special_requests}
                onChange={(e) => setForm(prev => ({ ...prev, special_requests: e.target.value }))}
                placeholder="Any dietary requirements, special assistance, or specific requests..."
                rows={4}
                className="input-field resize-none"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-lg disabled:opacity-50">
              {submitting ? 'Processing...' : <>Proceed to Payment <ChevronRight className="w-5 h-5" /></>}
            </button>
          </form>

          {/* Price Summary */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="sticky top-24 card p-6">
              <h3 className="font-bold text-gray-900 dark:text-white mb-5">Price Summary</h3>
              <div className="space-y-3 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-500">Adults × {form.num_adults}</span>
                  <span className="font-medium">${(parseFloat(displayPrice) * form.num_adults).toFixed(2)}</span>
                </div>
                {form.num_children > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Children × {form.num_children} (50%)</span>
                    <span className="font-medium">${(parseFloat(displayPrice) * 0.5 * form.num_children).toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t dark:border-gray-700 pt-3 flex justify-between font-bold">
                  <span>Total</span>
                  <span className="text-2xl text-gradient">${total.toFixed(2)}</span>
                </div>
              </div>
              <div className="text-xs text-gray-500 space-y-1">
                <p>✅ Free cancellation up to 7 days</p>
                <p>🔒 Secure SSL payment</p>
                <p>📧 Confirmation email sent</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
