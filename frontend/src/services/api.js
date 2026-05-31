import axios from 'axios'
import toast from 'react-hot-toast'
import { API_BASE_URL } from '../utils/constants'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

// Request interceptor — attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const isAuthEndpoint = original?.url?.includes('/auth/login') ||
                           original?.url?.includes('/auth/register')

    // Only attempt token refresh for protected routes (not login/register)
    if (error.response?.status === 401 && !original._retry && !isAuthEndpoint) {
      original._retry = true
      const refreshToken = localStorage.getItem('refresh_token')

      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE_URL}/auth/refresh`, null, {
            params: { token: refreshToken }
          })
          const newToken = res.data.access_token
          localStorage.setItem('access_token', newToken)
          original.headers.Authorization = `Bearer ${newToken}`
          return api(original)
        } catch {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          window.location.href = '/login'
        }
      } else {
        // No refresh token, clear any stale access token and redirect
        localStorage.removeItem('access_token')
        window.location.href = '/login'
      }
    }

    // Show toast for non-401 errors (login 401s are handled by the form itself)
    const message = error.response?.data?.detail || error.message || 'Something went wrong'
    if (error.response?.status !== 401) {
      toast.error(message)
    }

    return Promise.reject(error)
  }
)

export default api

// Tour API
export const tourAPI = {
  getAll: (params) => api.get('/tours/', { params }),
  getFeatured: (limit = 6) => api.get('/tours/featured', { params: { limit } }),
  getBySlug: (slug) => api.get(`/tours/${slug}`),
  getCategories: () => api.get('/tours/categories'),
  create: (data) => api.post('/tours/', data),
  update: (id, data) => api.put(`/tours/${id}`, data),
  delete: (id) => api.delete(`/tours/${id}`),
  uploadImage: (tourId, formData) => api.post(`/tours/${tourId}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
}

// Booking API
export const bookingAPI = {
  create: (data) => api.post('/bookings/', data),
  getMyBookings: () => api.get('/bookings/my'),
  getById: (id) => api.get(`/bookings/${id}`),
  cancel: (id, reason) => api.patch(`/bookings/${id}/cancel`, null, { params: { reason } }),
  adminGetAll: (params) => api.get('/bookings/admin/all', { params }),
  adminUpdateStatus: (id, data) => api.patch(`/bookings/admin/${id}/status`, data),
}

// Payment API
export const paymentAPI = {
  createIntent: (bookingId) => api.post('/payments/create-intent', null, { params: { booking_id: bookingId } }),
  confirm: (paymentIntentId) => api.post('/payments/confirm', null, { params: { payment_intent_id: paymentIntentId } }),
  getHistory: () => api.get('/payments/history'),
}

// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUserStatus: (userId) => api.patch(`/admin/users/${userId}/toggle-status`),
  updateUserRole: (userId, role) => api.patch(`/admin/users/${userId}/role`, { role }),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
  inviteAdmin: (data) => api.post('/admin/invite', data),
  getPayments: (params) => api.get('/admin/payments', { params }),
}

// Chatbot API
export const chatbotAPI = {
  sendMessage: (message, sessionId) => api.post('/chatbot/message', { message, session_id: sessionId }),
  getFaqs: () => api.get('/chatbot/faqs'),
}

// User API
export const userAPI = {
  getProfile: () => api.get('/users/me'),
  updateProfile: (data) => api.put('/users/me', data),
  changePassword: (data) => api.post('/users/me/change-password', data),
  uploadAvatar: (formData) => api.post('/users/me/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  subscribeNewsletter: (email, name) => api.post('/users/newsletter', null, { params: { email, name } }),
}
