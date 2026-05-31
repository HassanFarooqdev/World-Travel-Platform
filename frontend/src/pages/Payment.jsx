import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CreditCard, Lock, CheckCircle, XCircle, ArrowLeft } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import LoadingSpinner from '../components/LoadingSpinner'
import { bookingAPI, paymentAPI } from '../services/api'
import toast from 'react-hot-toast'

export default function Payment() {
  const { bookingId } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [status, setStatus] = useState(null) // 'success' | 'error'

  const [card, setCard] = useState({
    number: '',
    name: '',
    expiry: '',
    cvc: '',
  })

  useEffect(() => {
    if (!bookingId || bookingId === 'undefined') {
      navigate('/tours', { replace: true })
      return
    }
    bookingAPI.getById(bookingId)
      .then(res => setBooking(res.data))
      .catch(() => {
        toast.error('Could not load booking details.')
        navigate('/my-bookings', { replace: true })
      })
      .finally(() => setLoading(false))
  }, [bookingId])

  const formatCard = (value) => value.replace(/\D/g, '').replace(/(\d{4})/g, '$1 ').trim().slice(0, 19)
  const formatExpiry = (value) => value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2').slice(0, 5)

  const handlePay = async (e) => {
    e.preventDefault()
    setProcessing(true)

    try {
      // Create payment intent (demo mode returns pi_demo_... ID)
      const intentRes = await paymentAPI.createIntent(parseInt(bookingId))
      const { payment_intent_id } = intentRes.data

      // Simulate card processing delay
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Confirm payment (demo mode instantly marks as succeeded)
      await paymentAPI.confirm(payment_intent_id)

      setStatus('success')
      toast.success('Payment successful! 🎉')
    } catch (err) {
      setStatus(null)   // stay on form so user can retry
      toast.error(err.response?.data?.detail || 'Payment failed. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) return <LoadingSpinner fullScreen />
  if (!booking) return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
      <div className="text-center px-4">
        <span className="text-5xl block mb-4">⚠️</span>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Booking Not Found</h2>
        <p className="text-gray-500 mb-6">We couldn't load your booking details.</p>
        <button onClick={() => navigate('/tours')} className="btn-primary">Browse Tours</button>
      </div>
    </div>
  )

  if (status === 'success') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center max-w-md mx-auto p-8"
        >
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Payment Successful!</h1>
          <p className="text-gray-500 mb-2">Your booking has been confirmed.</p>
          <p className="text-sm text-gray-400 mb-8">Reference: <strong className="text-gray-900 dark:text-white">{booking.booking_reference}</strong></p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate('/my-bookings')} className="btn-primary">View My Bookings</button>
            <button onClick={() => navigate('/tours')} className="btn-outline">Explore More Tours</button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 max-w-4xl mx-auto px-4 py-10">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-blue-600 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Booking
        </button>

        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Secure Payment</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Payment Form */}
          <div>
            <div className="card p-6">
              {/* Demo mode notice */}
              <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl text-xs text-amber-700 dark:text-amber-400">
                🎓 <strong>Demo Mode</strong> — Use any card number (e.g. 4242 4242 4242 4242), any future expiry &amp; any CVV.
              </div>

              <div className="flex items-center gap-2 mb-5">
                <Lock className="w-5 h-5 text-green-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Secured by SSL Encryption
                </span>
              </div>

              {/* Card logos */}
              <div className="flex gap-2 mb-5">
                {['VISA', 'MC', 'AMEX'].map(brand => (
                  <div key={brand} className="px-3 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold text-gray-500">
                    {brand}
                  </div>
                ))}
              </div>

              <form onSubmit={handlePay} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Card Number</label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      value={card.number}
                      onChange={(e) => setCard(p => ({ ...p, number: formatCard(e.target.value) }))}
                      placeholder="1234 5678 9012 3456"
                      className="input-field pl-10"
                      maxLength={19}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cardholder Name</label>
                  <input
                    value={card.name}
                    onChange={(e) => setCard(p => ({ ...p, name: e.target.value }))}
                    placeholder="John Doe"
                    className="input-field"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Expiry Date</label>
                    <input
                      value={card.expiry}
                      onChange={(e) => setCard(p => ({ ...p, expiry: formatExpiry(e.target.value) }))}
                      placeholder="MM/YY"
                      className="input-field"
                      maxLength={5}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">CVV</label>
                    <input
                      value={card.cvc}
                      onChange={(e) => setCard(p => ({ ...p, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                      placeholder="123"
                      className="input-field"
                      type="password"
                      maxLength={4}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={processing}
                  className="btn-primary w-full py-4 text-lg flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                >
                  {processing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Processing Payment...
                    </>
                  ) : (
                    <>
                      <Lock className="w-5 h-5" />
                      Pay ${Number(booking.final_amount).toFixed(2)} Securely
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Order Summary */}
          <div className="card p-6 h-fit">
            <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-5">Order Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Booking Reference</span>
                <span className="font-medium font-mono">{booking.booking_reference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Adults</span>
                <span className="font-medium">{booking.num_adults}</span>
              </div>
              {booking.num_children > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Children</span>
                  <span className="font-medium">{booking.num_children}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Travel Date</span>
                <span className="font-medium">{booking.travel_date || 'TBD'}</span>
              </div>
              <div className="border-t dark:border-gray-700 pt-3 flex justify-between font-bold text-base">
                <span>Total Amount</span>
                <span className="text-2xl text-gradient">${Number(booking.final_amount).toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-5 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
              <p className="text-xs text-green-700 dark:text-green-400 text-center">
                🔒 Your payment is protected by 256-bit SSL encryption
              </p>
            </div>

            <div className="mt-4 text-xs text-gray-500 space-y-1">
              <p>• Confirmation email will be sent immediately</p>
              <p>• Free cancellation up to 7 days before travel</p>
              <p>• Booking voucher included in email</p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
