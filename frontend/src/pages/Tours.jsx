import React, { useState, useEffect, useRef } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, SlidersHorizontal, X, RefreshCw } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import TourCard from '../components/TourCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { tourAPI } from '../services/api'
import { TOUR_CATEGORIES } from '../utils/constants'
import { useCurrency } from '../context/CurrencyContext'

export default function Tours() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { currencyInfo, convert } = useCurrency()

  // ── Flat filter state (primitives = stable useEffect deps) ─────────────────
  const [search,     setSearch]     = useState(searchParams.get('search')   || '')
  const [category,   setCategory]   = useState(searchParams.get('category') || '')
  const [minPrice,   setMinPrice]   = useState('')
  const [maxPrice,   setMaxPrice]   = useState('')
  const [duration,   setDuration]   = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [sortBy,     setSortBy]     = useState('created_at')
  const [sortOrder,  setSortOrder]  = useState('desc')
  const [page,       setPage]       = useState(1)
  const [showFilters, setShowFilters] = useState(false)

  // ── Results state ──────────────────────────────────────────────────────────
  const [tours,   setTours]   = useState([])
  const [total,   setTotal]   = useState(0)
  const [pages,   setPages]   = useState(1)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  // ── Category list from API ─────────────────────────────────────────────────
  const [categories, setCategories] = useState([])
  useEffect(() => {
    tourAPI.getCategories().then(res => setCategories(res.data)).catch(() => {})
  }, [])

  // ── Debounce search ─────────────────────────────────────────────────────────
  const searchTimer = useRef(null)
  const handleSearch = (value) => {
    setSearch(value)
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => setPage(1), 400)
  }

  // ── Fetch tours whenever any filter / page changes ──────────────────────────
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    const params = {
      page,
      per_page: 12,
      sort_by:    sortBy,
      sort_order: sortOrder,
    }
    if (search)     params.search     = search
    if (category)   params.category   = category
    // Convert display-currency prices back to USD for the API
    if (minPrice)   params.min_price  = (parseFloat(minPrice) / (convert(1) || 1)).toFixed(2)
    if (maxPrice)   params.max_price  = (parseFloat(maxPrice) / (convert(1) || 1)).toFixed(2)
    if (duration)   params.duration   = duration
    if (difficulty) params.difficulty = difficulty

    tourAPI.getAll(params)
      .then(res => {
        if (controller.signal.aborted) return
        setTours(res.data.data  || [])
        setTotal(res.data.total || 0)
        setPages(res.data.pages || 1)
      })
      .catch(err => {
        if (controller.signal.aborted) return
        setError('Could not load tours. Please try again.')
        setTours([])
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [page, search, category, minPrice, maxPrice, duration, difficulty, sortBy, sortOrder, convert])

  // ── Helpers ────────────────────────────────────────────────────────────────
  const clearFilters = () => {
    setSearch(''); setCategory(''); setMinPrice(''); setMaxPrice('')
    setDuration(''); setDifficulty(''); setSortBy('created_at'); setSortOrder('desc')
    setPage(1); setSearchParams({})
  }

  const changeCategory = (slug) => { setCategory(slug); setPage(1) }

  const activeCount = [search, category, minPrice, maxPrice, duration, difficulty]
    .filter(Boolean).length

  const displayCategories = categories.length > 0 ? categories : TOUR_CATEGORIES

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />

      {/* Hero */}
      <div className="relative h-56 md:h-72 bg-gradient-to-r from-blue-700 to-indigo-800 flex items-center justify-center overflow-hidden pt-20">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1600')] bg-cover bg-center opacity-20" />
        <div className="relative text-center text-white px-4">
          <motion.h1
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold font-display mb-2"
          >
            Explore Tour Packages
          </motion.h1>
          <p className="text-blue-200 text-lg">
            {total > 0 ? `${total} amazing tours available` : 'Discover your perfect journey'}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Pakistan Spotlight Banner */}
        <motion.div
          initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          onClick={() => changeCategory(category === 'pakistan' ? '' : 'pakistan')}
          className="mb-7 rounded-2xl overflow-hidden relative cursor-pointer select-none"
        >
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1586348943529-beaae6c28db9?w=1400')] bg-cover bg-center" />
          <div className={`absolute inset-0 transition-all duration-300 ${category === 'pakistan' ? 'bg-green-900/75' : 'bg-gradient-to-r from-green-900/85 to-green-700/65'}`} />
          <div className="relative flex items-center justify-between px-6 py-5 text-white">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">🇵🇰</span>
                <span className="text-xs font-bold uppercase tracking-widest text-green-300">Discover Pakistan</span>
              </div>
              <h3 className="text-lg md:text-2xl font-bold font-display">
                Naran · Hunza · Skardu · Swat · Lahore &amp; more
              </h3>
              <p className="text-green-200 text-sm mt-0.5">11 curated Pakistan tours — from $49</p>
            </div>
            <span className={`hidden md:block px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors flex-shrink-0 ${category === 'pakistan' ? 'bg-white text-green-700' : 'bg-green-500 hover:bg-green-400 text-white'}`}>
              {category === 'pakistan' ? '✓ Pakistan Tours' : 'Explore Pakistan →'}
            </span>
          </div>
        </motion.div>

        {/* Search + Filters toggle */}
        <div className="flex gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Search tours, destinations… e.g. Naran, Hunza"
              className="input-field pl-10 w-full"
            />
            {search && (
              <button onClick={() => { setSearch(''); setPage(1) }} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(v => !v)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border-2 whitespace-nowrap transition-colors
              ${showFilters ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-600' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {activeCount > 0 && <span className="w-5 h-5 bg-blue-600 text-white rounded-full text-xs flex items-center justify-center">{activeCount}</span>}
          </button>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
          <button
            onClick={() => changeCategory('')}
            className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium flex-shrink-0 transition-colors
              ${!category ? 'bg-blue-600 text-white shadow-sm' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
          >
            🌍 All Tours
          </button>
          {displayCategories.map(cat => {
            const slug = cat.slug || cat.id
            return (
              <button
                key={slug}
                onClick={() => changeCategory(slug)}
                className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium flex-shrink-0 transition-colors
                  ${category === slug ? 'bg-blue-600 text-white shadow-sm' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
              >
                {cat.icon} {cat.name}
              </button>
            )
          })}
        </div>

        {/* Advanced filters */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            className="card p-6 mb-6 grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Min Price ({currencyInfo.symbol})
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 pointer-events-none font-medium">
                  {currencyInfo.symbol}
                </span>
                <input
                  type="number"
                  value={minPrice}
                  onChange={e => { setMinPrice(e.target.value); setPage(1) }}
                  placeholder="0"
                  className="input-field pl-8"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Max Price ({currencyInfo.symbol})
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 pointer-events-none font-medium">
                  {currencyInfo.symbol}
                </span>
                <input
                  type="number"
                  value={maxPrice}
                  onChange={e => { setMaxPrice(e.target.value); setPage(1) }}
                  placeholder="10000"
                  className="input-field pl-8"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Max Duration</label>
              <select value={duration} onChange={e => { setDuration(e.target.value); setPage(1) }} className="input-field">
                <option value="">Any</option>
                <option value="3">Up to 3 days</option>
                <option value="7">Up to 7 days</option>
                <option value="14">Up to 14 days</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Difficulty</label>
              <select value={difficulty} onChange={e => { setDifficulty(e.target.value); setPage(1) }} className="input-field">
                <option value="">Any level</option>
                <option value="easy">Easy</option>
                <option value="moderate">Moderate</option>
                <option value="challenging">Challenging</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Sort By</label>
              <select value={sortBy} onChange={e => { setSortBy(e.target.value); setPage(1) }} className="input-field">
                <option value="created_at">Newest</option>
                <option value="price">Price</option>
                <option value="rating_avg">Rating</option>
                <option value="duration_days">Duration</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Order</label>
              <select value={sortOrder} onChange={e => { setSortOrder(e.target.value); setPage(1) }} className="input-field">
                <option value="desc">High → Low</option>
                <option value="asc">Low → High</option>
              </select>
            </div>
            <div className="md:col-span-2 flex items-end">
              <button onClick={clearFilters} className="flex items-center gap-2 text-red-500 hover:text-red-600 text-sm font-medium">
                <X className="w-4 h-4" /> Clear All Filters
              </button>
            </div>
          </motion.div>
        )}

        {/* Results */}
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="text-center py-24">
            <span className="text-5xl block mb-4">⚠️</span>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Failed to Load Tours</h3>
            <p className="text-gray-500 mb-5">{error}</p>
            <button onClick={() => setPage(p => p)} className="btn-primary flex items-center gap-2 mx-auto">
              <RefreshCw className="w-4 h-4" /> Retry
            </button>
          </div>
        ) : tours.length === 0 ? (
          <div className="text-center py-24">
            <span className="text-6xl block mb-4">🔍</span>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Tours Found</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-5">Try adjusting your filters or search terms</p>
            <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
              Showing <span className="font-semibold text-gray-800 dark:text-gray-200">{tours.length}</span> of <span className="font-semibold text-gray-800 dark:text-gray-200">{total}</span> tours
              {category && <span className="ml-1">in <span className="text-blue-600 font-medium capitalize">{category}</span></span>}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
              {tours.map((tour, i) => (
                <TourCard key={tour.id} tour={tour} index={i} />
              ))}
            </div>

            {pages > 1 && (
              <div className="flex justify-center gap-2 flex-wrap">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="px-4 py-2 rounded-xl border-2 border-gray-200 dark:border-gray-700 disabled:opacity-40 hover:border-blue-500 transition-colors text-sm font-medium">
                  ← Previous
                </button>
                {[...Array(Math.min(pages, 7))].map((_, i) => (
                  <button key={i + 1} onClick={() => setPage(i + 1)}
                    className={`w-10 h-10 rounded-xl text-sm font-medium transition-colors ${page === i + 1 ? 'bg-blue-600 text-white' : 'border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500'}`}>
                    {i + 1}
                  </button>
                ))}
                <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                  className="px-4 py-2 rounded-xl border-2 border-gray-200 dark:border-gray-700 disabled:opacity-40 hover:border-blue-500 transition-colors text-sm font-medium">
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <Footer />
    </div>
  )
}
