import React, { useState, useEffect } from 'react'
import { AdminLayout } from './AdminDashboard'
import { adminAPI } from '../../services/api'

export default function ManagePayments() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)

  useEffect(() => {
    adminAPI.getPayments({ page, per_page: 20 })
      .then(res => {
        setPayments(res.data.data || [])
        setPages(res.data.pages || 1)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [page])

  const statusColors = {
    succeeded: 'badge-green',
    failed: 'badge-red',
    pending: 'badge-orange',
    refunded: 'bg-gray-100 text-gray-700',
    cancelled: 'badge-red',
  }

  const total = payments.filter(p => p.status === 'succeeded').reduce((s, p) => s + p.amount, 0)

  return (
    <AdminLayout title="Payment Management">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Revenue', value: `$${total.toFixed(2)}`, color: 'from-green-500 to-green-600' },
          { label: 'Total Transactions', value: payments.length, color: 'from-blue-500 to-blue-600' },
          { label: 'Success Rate', value: payments.length ? `${Math.round(payments.filter(p => p.status === 'succeeded').length / payments.length * 100)}%` : '0%', color: 'from-purple-500 to-purple-600' },
        ].map((s, i) => (
          <div key={i} className="card p-5">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} mb-3`} />
            <div className="text-xl font-bold text-gray-900 dark:text-white">{s.value}</div>
            <div className="text-sm text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <tr>
                {['Reference', 'Booking', 'Amount', 'Method', 'Status', 'Date'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {payments.map((p, i) => (
                <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{p.reference}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">#{p.booking_id}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">${Number(p.amount).toFixed(2)} {p.currency}</td>
                  <td className="px-4 py-3 text-sm text-gray-500 capitalize">{p.method}</td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${statusColors[p.status] || 'badge-blue'}`}>{p.status}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{p.created_at ? new Date(p.created_at).toLocaleDateString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {payments.length === 0 && !loading && (
            <div className="py-12 text-center text-gray-500">No payment records found</div>
          )}
        </div>
      </div>

      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-5">
          {[...Array(pages)].map((_, i) => (
            <button key={i} onClick={() => setPage(i+1)}
              className={`w-9 h-9 rounded-lg text-sm ${page === i+1 ? 'bg-blue-600 text-white' : 'bg-white dark:bg-gray-800 hover:bg-gray-100'}`}>
              {i+1}
            </button>
          ))}
        </div>
      )}
    </AdminLayout>
  )
}
