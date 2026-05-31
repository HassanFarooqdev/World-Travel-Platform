import React, { createContext, useContext, useState, useCallback } from 'react'

// Exchange rates relative to USD (approximate, updated periodically)
const EXCHANGE_RATES = {
  USD: 1,
  PKR: 278,   // Pakistani Rupee
  EUR: 0.92,  // Euro
  GBP: 0.79,  // British Pound
  AED: 3.67,  // UAE Dirham
  SAR: 3.75,  // Saudi Riyal
  INR: 83.5,  // Indian Rupee
  CAD: 1.36,  // Canadian Dollar
  AUD: 1.52,  // Australian Dollar
}

export const CURRENCIES = [
  { code: 'USD', symbol: '$',  name: 'US Dollar',        flag: '🇺🇸' },
  { code: 'PKR', symbol: '₨', name: 'Pakistani Rupee',  flag: '🇵🇰' },
  { code: 'EUR', symbol: '€',  name: 'Euro',             flag: '🇪🇺' },
  { code: 'GBP', symbol: '£',  name: 'British Pound',   flag: '🇬🇧' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham',    flag: '🇦🇪' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal',      flag: '🇸🇦' },
  { code: 'INR', symbol: '₹',  name: 'Indian Rupee',    flag: '🇮🇳' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', flag: '🇨🇦' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', flag: '🇦🇺' },
]

const CurrencyContext = createContext(null)

export function CurrencyProvider({ children }) {
  const [currency, setCurrency] = useState(() => {
    return localStorage.getItem('preferred_currency') || 'USD'
  })

  const changeCurrency = useCallback((code) => {
    setCurrency(code)
    localStorage.setItem('preferred_currency', code)
  }, [])

  // Convert a USD price to selected currency
  const convert = useCallback((usdPrice) => {
    const rate = EXCHANGE_RATES[currency] || 1
    return usdPrice * rate
  }, [currency])

  // Format with currency symbol
  const format = useCallback((usdPrice, options = {}) => {
    const rate = EXCHANGE_RATES[currency] || 1
    const converted = usdPrice * rate
    const currInfo = CURRENCIES.find(c => c.code === currency)
    const sym = currInfo?.symbol || currency

    if (currency === 'PKR' || currency === 'INR' || currency === 'SAR') {
      return `${sym}${Math.round(converted).toLocaleString()}`
    }
    if (options.compact) {
      return `${sym}${converted.toFixed(0)}`
    }
    return `${sym}${converted.toFixed(2)}`
  }, [currency])

  // Get the current currency info object
  const currencyInfo = CURRENCIES.find(c => c.code === currency) || CURRENCIES[0]

  return (
    <CurrencyContext.Provider value={{ currency, currencyInfo, changeCurrency, convert, format, rates: EXCHANGE_RATES }}>
      {children}
    </CurrencyContext.Provider>
  )
}

export const useCurrency = () => {
  const ctx = useContext(CurrencyContext)
  if (!ctx) throw new Error('useCurrency must be used within CurrencyProvider')
  return ctx
}
