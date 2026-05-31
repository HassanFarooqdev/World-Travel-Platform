export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

export const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '+15551234567'

export const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_placeholder'

export const TOUR_CATEGORIES = [
  { id: 'adventure',    name: 'Adventure',     icon: '🧗',  color: 'from-orange-500 to-red-500' },
  { id: 'cultural',     name: 'Cultural',      icon: '🏛️',  color: 'from-purple-500 to-indigo-500' },
  { id: 'beach-island', name: 'Beach & Island',icon: '🏝️',  color: 'from-cyan-500 to-blue-500' },
  { id: 'mountain',     name: 'Mountain',      icon: '⛰️',  color: 'from-green-500 to-teal-500' },
  { id: 'city-tours',   name: 'City Tours',    icon: '🏙️',  color: 'from-gray-500 to-slate-500' },
  { id: 'wildlife',     name: 'Wildlife',      icon: '🦁',  color: 'from-yellow-500 to-orange-500' },
  { id: 'honeymoon',    name: 'Honeymoon',     icon: '💑',  color: 'from-pink-500 to-rose-500' },
  { id: 'family',       name: 'Family',        icon: '👨‍👩‍👧‍👦', color: 'from-blue-500 to-violet-500' },
  { id: 'pakistan',     name: 'Pakistan',      icon: '🇵🇰', color: 'from-green-600 to-emerald-500' },
]

export const DIFFICULTY_LEVELS = [
  { value: 'easy', label: 'Easy', color: 'text-green-600 bg-green-100' },
  { value: 'moderate', label: 'Moderate', color: 'text-yellow-600 bg-yellow-100' },
  { value: 'challenging', label: 'Challenging', color: 'text-orange-600 bg-orange-100' },
  { value: 'extreme', label: 'Extreme', color: 'text-red-600 bg-red-100' },
]

export const BOOKING_STATUS_COLORS = {
  pending: 'badge-orange',
  confirmed: 'badge-green',
  cancelled: 'badge-red',
  completed: 'badge-blue',
  refunded: 'bg-gray-100 text-gray-700',
}

export const PAYMENT_STATUS_COLORS = {
  unpaid: 'badge-red',
  partial: 'badge-orange',
  paid: 'badge-green',
  refunded: 'bg-gray-100 text-gray-700',
}

export const TESTIMONIALS = [
  {
    id: 1,
    name: 'Sarah Johnson',
    location: 'New York, USA',
    avatar: 'https://i.pravatar.cc/100?img=1',
    rating: 5,
    comment: 'Absolutely incredible experience! The Bali tour was perfectly organized. Every detail was taken care of and our guide was amazing. Will definitely book again!',
    tour: 'Bali Paradise Explorer',
  },
  {
    id: 2,
    name: 'Mohammed Al-Rashid',
    location: 'Dubai, UAE',
    avatar: 'https://i.pravatar.cc/100?img=3',
    rating: 5,
    comment: 'The Swiss Alps adventure was a dream come true. Professional service, stunning locations, and memories that will last a lifetime. Highly recommend!',
    tour: 'Swiss Alps Adventure',
  },
  {
    id: 3,
    name: 'Emma Thompson',
    location: 'London, UK',
    avatar: 'https://i.pravatar.cc/100?img=5',
    rating: 5,
    comment: 'The Maldives honeymoon package was pure perfection. The overwater bungalow, private beach dinners, everything was beyond expectations. Thank you TravelWorld!',
    tour: 'Maldives Honeymoon Escape',
  },
  {
    id: 4,
    name: 'Carlos Rodriguez',
    location: 'Barcelona, Spain',
    avatar: 'https://i.pravatar.cc/100?img=7',
    rating: 4,
    comment: 'Excellent Egyptian tour. The historical sites were breathtaking and our guide was incredibly knowledgeable. The booking process was seamless!',
    tour: 'Egyptian Wonders Tour',
  },
]

export const STATS = [
  { value: '10,000+', label: 'Happy Travelers', icon: '😊' },
  { value: '150+', label: 'Tour Packages', icon: '🗺️' },
  { value: '50+', label: 'Destinations', icon: '✈️' },
  { value: '4.9/5', label: 'Average Rating', icon: '⭐' },
]
