import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, MapPin, ArrowRight, Star, Shield, Headphones, Award, ChevronRight } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import TourCard from '../components/TourCard'
import { tourAPI } from '../services/api'
import { STATS, TESTIMONIALS, TOUR_CATEGORIES } from '../utils/constants'

export default function Home() {
  const [search, setSearch] = useState('')
  const [featuredTours, setFeaturedTours] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    tourAPI.getFeatured(6)
      .then(res => setFeaturedTours(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    navigate(`/tours?search=${encodeURIComponent(search)}`)
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />

      {/* ===== HERO SECTION ===== */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1600&q=80"
            alt="Hero"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80" />
        </div>

        {/* Animated particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-white/30 rounded-full"
              style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
              animate={{ y: [-20, 20], opacity: [0.2, 0.8, 0.2] }}
              transition={{ duration: 3 + Math.random() * 3, repeat: Infinity, delay: Math.random() * 2 }}
            />
          ))}
        </div>

        <div className="relative z-10 text-center text-white px-4 max-w-5xl mx-auto pt-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 px-4 py-2 rounded-full text-sm font-medium mb-6">
              ✈️ #1 Trusted Travel Platform
            </span>
            <h1 className="text-5xl md:text-7xl font-bold font-display leading-tight mb-6">
              Discover the World's{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                Most Beautiful
              </span>{' '}
              Destinations
            </h1>
            <p className="text-xl md:text-2xl text-white/80 mb-4 max-w-2xl mx-auto">
              Explore handcrafted tour packages worldwide. Book your dream vacation with confidence.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {['🇵🇰 Pakistan', '🏔️ Hunza', '🏕️ Naran', '🏔️ Skardu', '🌿 Swat'].map(tag => (
                <span key={tag} className="bg-white/10 border border-white/20 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full font-medium">
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
              <div className="flex items-center gap-3 bg-white dark:bg-gray-900 rounded-2xl p-2 shadow-2xl">
                <div className="flex items-center gap-2 flex-1 px-3">
                  <Search className="w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search tours, destinations..."
                    className="flex-1 py-2 bg-transparent text-gray-900 dark:text-white focus:outline-none placeholder:text-gray-400"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-primary !rounded-xl flex items-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span className="hidden sm:inline">Search</span>
                </button>
              </div>
            </form>

            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {['Naran', 'Hunza', 'Skardu', 'Lahore', 'Bali', 'Switzerland', 'Japan', 'Maldives'].map(dest => (
                <button
                  key={dest}
                  onClick={() => navigate(`/tours?search=${dest}`)}
                  className="flex items-center gap-1 bg-white/10 backdrop-blur-sm border border-white/20 text-white text-sm px-3 py-1 rounded-full hover:bg-white/20 transition-colors"
                >
                  <MapPin className="w-3 h-3" />
                  {dest}
                </button>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        >
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center pt-2">
            <div className="w-1.5 h-3 bg-white/70 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* ===== STATS ===== */}
      <section className="py-12 bg-gradient-to-r from-blue-600 to-indigo-700">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center text-white"
              >
                <span className="text-3xl mb-2 block">{stat.icon}</span>
                <div className="text-3xl font-bold font-display">{stat.value}</div>
                <div className="text-blue-200 text-sm mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CATEGORIES ===== */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="section-title"
            >
              Explore by Category
            </motion.h2>
            <p className="section-subtitle">Find tours that match your travel style</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {TOUR_CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  to={`/tours?category=${cat.id}`}
                  className={`group relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br ${cat.color} text-white text-center block hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}
                >
                  <span className="text-4xl block mb-2">{cat.icon}</span>
                  <span className="font-semibold text-sm">{cat.name}</span>
                  <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURED TOURS ===== */}
      <section className="py-20 px-4 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-12">
            <div>
              <motion.h2
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="section-title"
              >
                Featured Tours
              </motion.h2>
              <p className="section-subtitle">Handpicked experiences for your next adventure</p>
            </div>
            <Link to="/tours" className="hidden md:flex items-center gap-1 text-blue-600 font-semibold hover:gap-2 transition-all">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="h-52 bg-gray-200 dark:bg-gray-700 rounded-t-2xl" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full" />
                    <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredTours.map((tour, i) => (
                <TourCard key={tour.id} tour={tour} index={i} />
              ))}
            </div>
          )}

          <div className="text-center mt-10">
            <Link to="/tours" className="btn-outline inline-flex items-center gap-2">
              Explore All Tours <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ===== WHY CHOOSE US ===== */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="section-title">Why Choose TravelWorld?</h2>
            <p className="section-subtitle">We make travel planning effortless and unforgettable</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <Shield className="w-8 h-8" />,
                title: 'Safe & Secure',
                desc: 'All payments are secured with SSL encryption and industry-standard security.',
                color: 'from-blue-500 to-blue-600',
              },
              {
                icon: <Headphones className="w-8 h-8" />,
                title: '24/7 Support',
                desc: 'Our team is available round-the-clock to assist you before, during, and after your trip.',
                color: 'from-purple-500 to-purple-600',
              },
              {
                icon: <Award className="w-8 h-8" />,
                title: 'Best Price Guarantee',
                desc: 'We guarantee the best prices. Find it cheaper and we\'ll match it!',
                color: 'from-orange-500 to-orange-600',
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="card p-8 text-center group hover:-translate-y-2 transition-all duration-300"
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white mx-auto mb-5 shadow-lg group-hover:shadow-xl transition-shadow`}>
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{item.title}</h3>
                <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="py-20 px-4 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="section-title">What Our Travelers Say</h2>
            <p className="section-subtitle">Real experiences from real travelers</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card p-6"
              >
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className={`w-4 h-4 ${j < t.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                  ))}
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4">"{t.comment}"</p>
                <div className="flex items-center gap-3">
                  <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="font-semibold text-sm text-gray-900 dark:text-white">{t.name}</p>
                    <p className="text-xs text-gray-500">{t.location}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="py-20 px-4 bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1527631746610-bca00a040d60?w=1600')] bg-cover bg-center opacity-10" />
        <div className="relative z-10 max-w-3xl mx-auto text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold font-display mb-5">
              Ready for Your Next Adventure?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Join 10,000+ happy travelers who have discovered the world with TravelWorld.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/tours" className="btn-primary bg-white text-blue-700 hover:bg-blue-50 !shadow-xl">
                Browse Tours
              </Link>
              <Link to="/signup" className="btn-secondary">
                Create Free Account
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
