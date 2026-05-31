import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, Clock, Users, Star, Check, X, ChevronLeft, Calendar, Zap, Globe, Heart } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import LoadingSpinner from '../components/LoadingSpinner'
import { tourAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function TourDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [tour, setTour] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    tourAPI.getBySlug(slug)
      .then(res => setTour(res.data))
      .catch(() => navigate('/tours'))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) return <LoadingSpinner fullScreen />
  if (!tour) return null

  const images = [
    ...(tour.cover_image_url ? [{ image_url: tour.cover_image_url }] : []),
    ...(tour.images || [])
  ].filter(Boolean)

  const includes = tour.includes ? JSON.parse(tour.includes) : []
  const excludes = tour.excludes ? JSON.parse(tour.excludes) : []
  const highlights = tour.highlights ? JSON.parse(tour.highlights) : []
  const itinerary = tour.itinerary ? JSON.parse(tour.itinerary) : []

  const handleBook = () => {
    if (!user) {
      toast.error('Please sign in to book this tour')
      navigate('/login', { state: { from: `/booking/${tour.slug}` } })
      return
    }
    navigate(`/booking/${tour.slug}`)
  }

  const displayPrice = tour.discounted_price || tour.price

  const tabs = ['overview', 'itinerary', 'includes', 'reviews']

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />

      <div className="pt-20">
        {/* Image Gallery */}
        <div className="relative h-[50vh] md:h-[60vh] overflow-hidden">
          <img
            src={images[activeImage]?.image_url || 'https://images.unsplash.com/photo-1500835556837-99ac94a94552?w=1200'}
            alt={tour.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

          {/* Back button */}
          <button
            onClick={() => navigate(-1)}
            className="absolute top-4 left-4 flex items-center gap-2 bg-black/30 backdrop-blur-sm text-white px-3 py-2 rounded-lg hover:bg-black/50 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>

          {/* Thumbnail strip */}
          {images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-12 h-9 rounded-lg overflow-hidden border-2 transition-all ${i === activeImage ? 'border-white scale-110' : 'border-white/40 opacity-60'}`}
                >
                  <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Title overlay */}
          <div className="absolute bottom-8 left-0 right-0 px-6 max-w-7xl mx-auto">
            <div className="flex items-start justify-between">
              <div>
                {tour.category && (
                  <span className="inline-block bg-blue-600/90 text-white text-xs px-3 py-1 rounded-full mb-3">
                    {tour.category.name}
                  </span>
                )}
                <h1 className="text-3xl md:text-4xl font-bold text-white font-display">{tour.title}</h1>
                <div className="flex items-center gap-4 mt-2 text-white/80 text-sm">
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{tour.destination}, {tour.country}</span>
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{tour.duration_days} Days</span>
                  {tour.rating_count > 0 && (
                    <span className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      {Number(tour.rating_avg).toFixed(1)} ({tour.rating_count} reviews)
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row gap-10">
            {/* Main Content */}
            <div className="flex-1 min-w-0">
              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {[
                  { icon: Clock, label: 'Duration', value: `${tour.duration_days}D / ${tour.duration_nights}N` },
                  { icon: Users, label: 'Available Seats', value: tour.available_seats },
                  { icon: Zap, label: 'Difficulty', value: tour.difficulty_level },
                  { icon: Globe, label: 'Tour Type', value: tour.tour_type },
                ].map((stat, i) => (
                  <div key={i} className="card p-4 text-center">
                    <stat.icon className="w-5 h-5 text-blue-600 mx-auto mb-2" />
                    <div className="font-bold text-gray-900 dark:text-white capitalize">{stat.value}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Tabs */}
              <div className="flex gap-1 mb-6 border-b border-gray-200 dark:border-gray-700">
                {tabs.map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-3 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
                      activeTab === tab
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              {activeTab === 'overview' && (
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">About This Tour</h2>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">{tour.description}</p>
                  {highlights.length > 0 && (
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white mb-3">Tour Highlights</h3>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {highlights.map((h, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                            {h}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'itinerary' && (
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Day-by-Day Itinerary</h2>
                  {itinerary.length === 0 ? (
                    <p className="text-gray-500">Detailed itinerary will be provided upon booking.</p>
                  ) : (
                    <div className="space-y-4">
                      {itinerary.map((day, i) => (
                        <div key={i} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                              {i + 1}
                            </div>
                            {i < itinerary.length - 1 && <div className="w-px flex-1 bg-blue-200 dark:bg-blue-800 mt-2" />}
                          </div>
                          <div className="pb-4">
                            <h4 className="font-semibold text-gray-900 dark:text-white">Day {i + 1}: {day.title || day}</h4>
                            {day.description && <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{day.description}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'includes' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {includes.length > 0 && (
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                        <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-green-600" />
                        </div>
                        What's Included
                      </h3>
                      <ul className="space-y-2">
                        {includes.map((item, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {excludes.length > 0 && (
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                        <div className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center">
                          <X className="w-3 h-3 text-red-600" />
                        </div>
                        Not Included
                      </h3>
                      <ul className="space-y-2">
                        {excludes.map((item, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <X className="w-4 h-4 text-red-400 flex-shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                    Reviews ({tour.rating_count})
                  </h2>
                  {tour.rating_count === 0 ? (
                    <p className="text-gray-500">No reviews yet. Be the first to review!</p>
                  ) : (
                    <div className="flex items-center gap-6 p-6 bg-blue-50 dark:bg-blue-900/20 rounded-2xl mb-6">
                      <div className="text-center">
                        <div className="text-5xl font-bold text-blue-600">{Number(tour.rating_avg).toFixed(1)}</div>
                        <div className="flex justify-center mt-1">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-4 h-4 ${i < Math.round(tour.rating_avg) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                          ))}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">{tour.rating_count} reviews</div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Booking Sidebar */}
            <div className="lg:w-96 flex-shrink-0">
              <div className="sticky top-24 card p-6">
                <div className="mb-5">
                  {tour.discount_percentage > 0 && (
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-gray-400 line-through text-sm">${Number(tour.price).toFixed(0)}</span>
                      <span className="badge badge-red">-{tour.discount_percentage}% OFF</span>
                    </div>
                  )}
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-gradient">${Number(displayPrice).toFixed(0)}</span>
                    <span className="text-gray-500 text-sm">per person</span>
                  </div>
                </div>

                <div className="space-y-3 mb-5 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex justify-between">
                    <span>Duration</span>
                    <span className="font-medium text-gray-900 dark:text-white">{tour.duration_days} Days / {tour.duration_nights} Nights</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Available Seats</span>
                    <span className={`font-medium ${tour.available_seats < 5 ? 'text-red-500' : 'text-green-600'}`}>
                      {tour.available_seats} left
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tour Type</span>
                    <span className="font-medium text-gray-900 dark:text-white capitalize">{tour.tour_type}</span>
                  </div>
                </div>

                <button
                  onClick={handleBook}
                  disabled={tour.available_seats === 0}
                  className="btn-primary w-full mb-3 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {tour.available_seats === 0 ? '😔 Sold Out' : '🎫 Book Now'}
                </button>

                <p className="text-center text-xs text-gray-400">
                  Free cancellation up to 7 days before travel
                </p>

                <div className="mt-5 pt-5 border-t border-gray-100 dark:border-gray-700 space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-2">✅ Instant confirmation</div>
                  <div className="flex items-center gap-2">🔒 Secure payment</div>
                  <div className="flex items-center gap-2">📧 Booking voucher emailed</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
