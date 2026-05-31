import React, { Suspense, lazy, startTransition } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { CurrencyProvider } from './context/CurrencyContext'
import LoadingSpinner from './components/LoadingSpinner'
import ErrorBoundary from './components/ErrorBoundary'
import ChatBot from './components/ChatBot'
import WhatsAppButton from './components/WhatsAppButton'

// Lazy load pages
const Home = lazy(() => import('./pages/Home'))
const About = lazy(() => import('./pages/About'))
const Tours = lazy(() => import('./pages/Tours'))
const TourDetail = lazy(() => import('./pages/TourDetail'))
const Booking = lazy(() => import('./pages/Booking'))
const Payment = lazy(() => import('./pages/Payment'))
const Contact = lazy(() => import('./pages/Contact'))
const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))

// User Dashboard
const UserDashboard = lazy(() => import('./pages/user/UserDashboard'))
const UserProfile = lazy(() => import('./pages/user/UserProfile'))
const BookingHistory = lazy(() => import('./pages/user/BookingHistory'))

// Admin Dashboard
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const ManageTours = lazy(() => import('./pages/admin/ManageTours'))
const ManageBookings = lazy(() => import('./pages/admin/ManageBookings'))
const ManageUsers = lazy(() => import('./pages/admin/ManageUsers'))
const AddTour = lazy(() => import('./pages/admin/AddTour'))
const ManagePayments = lazy(() => import('./pages/admin/ManagePayments'))
const ManageMembers = lazy(() => import('./pages/admin/ManageMembers'))

function ProtectedRoute({ children, adminOnly = false, ownerOnly = false }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingSpinner fullScreen />
  if (!user) return <Navigate to="/login" replace />
  if (ownerOnly && user.role !== 'super_admin') {
    return <Navigate to="/admin" replace />
  }
  if (adminOnly && user.role !== 'admin' && user.role !== 'super_admin') {
    return <Navigate to="/dashboard" replace />
  }
  return children
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingSpinner fullScreen />
  if (user) return <Navigate to={user.role === 'admin' || user.role === 'super_admin' ? '/admin' : '/dashboard'} replace />
  return children
}

// Page-level Suspense wrapper with ErrorBoundary to prevent white screens
function PageLoader({ children }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSpinner fullScreen />}>
        {children}
      </Suspense>
    </ErrorBoundary>
  )
}

function AppRoutes() {
  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<PageLoader><Home /></PageLoader>} />
        <Route path="/about" element={<PageLoader><About /></PageLoader>} />
        <Route path="/tours" element={<PageLoader><Tours /></PageLoader>} />
        <Route path="/tours/:slug" element={<PageLoader><TourDetail /></PageLoader>} />
        <Route path="/contact" element={<PageLoader><Contact /></PageLoader>} />

        {/* Guest-only Routes */}
        <Route path="/login" element={<PageLoader><GuestRoute><Login /></GuestRoute></PageLoader>} />
        <Route path="/signup" element={<PageLoader><GuestRoute><Signup /></GuestRoute></PageLoader>} />
        <Route path="/forgot-password" element={<PageLoader><GuestRoute><ForgotPassword /></GuestRoute></PageLoader>} />

        {/* Protected User Routes */}
        <Route path="/dashboard" element={<PageLoader><ProtectedRoute><UserDashboard /></ProtectedRoute></PageLoader>} />
        <Route path="/profile" element={<PageLoader><ProtectedRoute><UserProfile /></ProtectedRoute></PageLoader>} />
        <Route path="/my-bookings" element={<PageLoader><ProtectedRoute><BookingHistory /></ProtectedRoute></PageLoader>} />
        <Route path="/booking/:tourId" element={<PageLoader><ProtectedRoute><Booking /></ProtectedRoute></PageLoader>} />
        <Route path="/payment/:bookingId" element={<PageLoader><ProtectedRoute><Payment /></ProtectedRoute></PageLoader>} />

        {/* Admin Routes */}
        <Route path="/admin" element={<PageLoader><ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute></PageLoader>} />
        <Route path="/admin/tours" element={<PageLoader><ProtectedRoute adminOnly><ManageTours /></ProtectedRoute></PageLoader>} />
        <Route path="/admin/tours/add" element={<PageLoader><ProtectedRoute adminOnly><AddTour /></ProtectedRoute></PageLoader>} />
        <Route path="/admin/tours/edit/:id" element={<PageLoader><ProtectedRoute adminOnly><AddTour /></ProtectedRoute></PageLoader>} />
        <Route path="/admin/bookings" element={<PageLoader><ProtectedRoute adminOnly><ManageBookings /></ProtectedRoute></PageLoader>} />
        <Route path="/admin/users" element={<PageLoader><ProtectedRoute adminOnly><ManageUsers /></ProtectedRoute></PageLoader>} />
        <Route path="/admin/payments" element={<PageLoader><ProtectedRoute adminOnly><ManagePayments /></ProtectedRoute></PageLoader>} />
        {/* Owner-only Members Management */}
        <Route path="/admin/members" element={<PageLoader><ProtectedRoute ownerOnly><ManageMembers /></ProtectedRoute></PageLoader>} />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Floating widgets */}
      <ChatBot />
      <WhatsAppButton />
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <CurrencyProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: 'var(--toast-bg)',
                  color: 'var(--toast-color)',
                },
                success: { iconTheme: { primary: '#10B981', secondary: '#fff' } },
                error: { iconTheme: { primary: '#EF4444', secondary: '#fff' } },
              }}
            />
          </BrowserRouter>
        </AuthProvider>
      </CurrencyProvider>
    </ThemeProvider>
  )
}
