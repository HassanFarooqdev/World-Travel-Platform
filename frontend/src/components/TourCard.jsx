import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, Clock, Star, Users, Heart } from 'lucide-react'
import { useCurrency } from '../context/CurrencyContext'

export default function TourCard({ tour, index = 0 }) {
  const [wishlisted, setWishlisted] = useState(false)
  const { format } = useCurrency()
  const displayPrice = tour.discounted_price || tour.price
  const hasDiscount = tour.discount_percentage > 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="tour-card card group"
    >
      {/* Image */}
      <div className="relative h-52 overflow-hidden rounded-t-2xl">
        <img
          src={tour.cover_image_url || `https://images.unsplash.com/photo-1500835556837-99ac94a94552?w=600`}
          alt={tour.title}
          className="tour-img w-full h-full object-cover"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {tour.featured && (
            <span className="px-2.5 py-1 bg-orange-500 text-white text-xs font-semibold rounded-full shadow">
              ⭐ Featured
            </span>
          )}
          {hasDiscount && (
            <span className="px-2.5 py-1 bg-red-500 text-white text-xs font-semibold rounded-full shadow">
              -{tour.discount_percentage}%
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          onClick={(e) => { e.preventDefault(); setWishlisted(!wishlisted) }}
          className="absolute top-3 right-3 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow transition-transform hover:scale-110"
        >
          <Heart className={`w-4 h-4 transition-colors ${wishlisted ? 'fill-red-500 text-red-500' : 'text-gray-500'}`} />
        </button>

        {/* Rating */}
        {tour.rating_count > 0 && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-black/40 backdrop-blur-sm rounded-full px-2 py-1">
            <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
            <span className="text-white text-xs font-medium">{Number(tour.rating_avg || 0).toFixed(1)}</span>
            <span className="text-white/70 text-xs">({tour.rating_count})</span>
          </div>
        )}

        {/* Category */}
        {tour.category && (
          <div className="absolute bottom-3 right-3 bg-blue-600/90 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
            {tour.category.name}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-bold text-gray-900 dark:text-white text-base leading-snug mb-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {tour.title}
        </h3>

        <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400 text-sm mb-3">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{tour.destination}, {tour.country}</span>
        </div>

        {tour.short_description && (
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-4 line-clamp-2">
            {tour.short_description}
          </p>
        )}

        {/* Meta */}
        <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mb-4">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {tour.duration_days}D/{tour.duration_nights}N
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {tour.available_seats} seats left
          </span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize
            ${tour.difficulty_level === 'easy' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
              tour.difficulty_level === 'moderate' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
              'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
            {tour.difficulty_level}
          </span>
        </div>

        {/* Price & CTA */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
          <div>
            {hasDiscount && (
              <span className="block text-xs text-gray-400 line-through">
                {format(Number(tour.price))}
              </span>
            )}
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-gradient">
                {format(Number(displayPrice))}
              </span>
              <span className="text-xs text-gray-500">/person</span>
            </div>
          </div>
          <Link
            to={`/tours/${tour.slug}`}
            className="btn-primary text-sm !px-4 !py-2"
          >
            View Details
          </Link>
        </div>
      </div>
    </motion.div>
  )
}
