import React from 'react'
import { Globe } from 'lucide-react'

export default function LoadingSpinner({ fullScreen = false, size = 'md' }) {
  const sizes = { sm: 'w-6 h-6', md: 'w-10 h-10', lg: 'w-16 h-16' }

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white dark:bg-gray-950">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-blue-100 dark:border-blue-900 animate-spin border-t-blue-600" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Globe className="w-7 h-7 text-blue-600" />
          </div>
        </div>
        <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 font-medium animate-pulse">
          Loading TravelWorld...
        </p>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center p-8">
      <div className={`relative ${sizes[size]}`}>
        <div className={`${sizes[size]} rounded-full border-4 border-blue-100 dark:border-blue-900 animate-spin border-t-blue-600`} />
      </div>
    </div>
  )
}
