import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, Users, MapPin, CreditCard, BookOpen,
  TrendingUp, ArrowUpRight, ArrowDownRight, MoreHorizontal,
  Package, ShoppingBag, DollarSign, Star, Menu, X, ShieldCheck, Crown
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { adminAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/LoadingSpinner'

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']

const navItems = [
  { to: '/admin',          icon: LayoutDashboard, label: 'Dashboard',    roles: ['admin', 'super_admin'] },
  { to: '/admin/tours',    icon: MapPin,           label: 'Tours',        roles: ['admin', 'super_admin'] },
  { to: '/admin/bookings', icon: BookOpen,         label: 'Bookings',     roles: ['admin', 'super_admin'] },
  { to: '/admin/users',    icon: Users,            label: 'Users',        roles: ['admin', 'super_admin'] },
  { to: '/admin/payments', icon: CreditCard,       label: 'Payments',     roles: ['admin', 'super_admin'] },
  { to: '/admin/members',  icon: ShieldCheck,      label: 'Team & Roles', roles: ['super_admin'], ownerOnly: true },
]

function AdminLayout({ children, title }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout } = useAuth()
  const location = useLocation()
  const isOwner = user?.role === 'super_admin'

  const visibleNavItems = navItems.filter(item => item.roles.includes(user?.role))

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700
        transform transition-transform duration-300 flex flex-col
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static
      `}>
        <div className="flex items-center gap-3 p-5 border-b border-gray-200 dark:border-gray-700">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
            🌍
          </div>
          <span className="font-bold text-gray-900 dark:text-white font-display">TravelWorld</span>
          <button onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden text-gray-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 flex-1 overflow-y-auto">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">Main Menu</p>
          {visibleNavItems.filter(i => !i.ownerOnly).map(item => (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors mb-1
                ${location.pathname === item.to
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-semibold'
                  : 'text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400'}`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}

          {/* Owner-only section */}
          {isOwner && (
            <>
              <p className="text-xs font-semibold text-yellow-500 uppercase tracking-wider px-3 mb-2 mt-4 flex items-center gap-1.5">
                <Crown className="w-3 h-3" /> Owner Controls
              </p>
              {visibleNavItems.filter(i => i.ownerOnly).map(item => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors mb-1
                    ${location.pathname === item.to
                      ? 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 font-semibold'
                      : 'text-gray-700 dark:text-gray-200 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 hover:text-yellow-600 dark:hover:text-yellow-400'}`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              ))}
            </>
          )}
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold
              ${isOwner ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : 'bg-gradient-to-br from-blue-500 to-indigo-500'}`}>
              {user?.first_name?.[0]}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.first_name} {user?.last_name}</p>
              <p className="text-xs text-gray-500">{isOwner ? '👑 Owner' : '⚙️ Administrator'}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/" className="flex-1 text-xs text-center py-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
              View Site
            </Link>
            <button onClick={logout} className="flex-1 text-xs text-center py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 transition-colors">
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <main className="flex-1 min-w-0 overflow-x-hidden">
        {/* Top bar */}
        <div className="sticky top-0 z-30 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 py-4 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-500">
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="font-bold text-xl text-gray-900 dark:text-white">{title}</h1>
          <div className="ml-auto flex items-center gap-3">
            {isOwner
              ? <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400"><Crown className="w-3 h-3" /> Owner</span>
              : <span className="badge badge-green text-xs">● Admin</span>
            }
          </div>
        </div>

        <div className="p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}

export { AdminLayout }

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminAPI.getDashboard()
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner fullScreen />

  const stats = data ? [
    { label: 'Total Revenue', value: `$${Number(data.stats.total_revenue).toLocaleString()}`, icon: DollarSign, change: '+12.5%', up: true, color: 'from-blue-500 to-blue-600' },
    { label: 'Total Bookings', value: data.stats.total_bookings, icon: BookOpen, change: '+8.2%', up: true, color: 'from-green-500 to-green-600' },
    { label: 'Total Users', value: data.stats.total_users, icon: Users, change: '+5.1%', up: true, color: 'from-purple-500 to-purple-600' },
    { label: 'Tour Packages', value: data.stats.total_tours, icon: MapPin, change: '+2', up: true, color: 'from-orange-500 to-orange-600' },
  ] : []

  // Demo chart data
  const revenueData = data?.revenue_chart || [
    { month: 'Jan', revenue: 12400 }, { month: 'Feb', revenue: 18600 },
    { month: 'Mar', revenue: 22000 }, { month: 'Apr', revenue: 19500 },
    { month: 'May', revenue: 28900 }, { month: 'Jun', revenue: 35200 },
  ]

  const statusData = data?.booking_status_chart || [
    { status: 'Confirmed', count: 45 },
    { status: 'Pending', count: 18 },
    { status: 'Completed', count: 32 },
    { status: 'Cancelled', count: 8 },
  ]

  return (
    <AdminLayout title="Dashboard">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {stats.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card p-5"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center`}>
                <s.icon className="w-5 h-5 text-white" />
              </div>
              <span className={`flex items-center gap-1 text-xs font-medium ${s.up ? 'text-green-600' : 'text-red-500'}`}>
                {s.up ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                {s.change}
              </span>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</div>
            <div className="text-sm text-gray-500 mt-1">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        {/* Revenue Area Chart */}
        <div className="xl:col-span-2 card p-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-5">Revenue Overview (Last 6 Months)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `$${v/1000}k`} />
              <Tooltip formatter={v => [`$${v.toLocaleString()}`, 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={2} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="card p-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-5">Booking Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="count">
                {statusData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-2">
            {statusData.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="text-gray-600 dark:text-gray-400 capitalize">{item.status}</span>
                </span>
                <span className="font-medium text-gray-900 dark:text-white">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="card overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="font-bold text-gray-900 dark:text-white">Recent Bookings</h3>
          <Link to="/admin/bookings" className="text-sm text-blue-600 hover:underline">View All</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                {['Reference', 'Tour', 'Amount', 'Status', 'Date'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {(data?.recent_bookings || []).map((b, i) => (
                <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <td className="px-4 py-3 text-sm font-mono text-gray-500">{b.reference}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">Tour #{b.tour_id}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">${b.amount}</td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${b.status === 'confirmed' ? 'badge-green' : b.status === 'pending' ? 'badge-orange' : 'badge-red'}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">{b.date ? new Date(b.date).toLocaleDateString() : '-'}</td>
                </tr>
              ))}
              {(!data?.recent_bookings || data.recent_bookings.length === 0) && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500 text-sm">No bookings yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  )
}
