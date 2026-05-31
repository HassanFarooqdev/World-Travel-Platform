import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Phone, MapPin, Clock, Send, MessageSquare } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import toast from 'react-hot-toast'
import { WHATSAPP_NUMBER } from '../utils/constants'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    // Simulate sending
    await new Promise(r => setTimeout(r, 1500))
    toast.success('Message sent successfully! We\'ll get back to you within 24 hours.')
    setForm({ name: '', email: '', subject: '', message: '' })
    setLoading(false)
  }

  const waUrl = `https://wa.me/${WHATSAPP_NUMBER.replace(/[^0-9]/g, '')}?text=Hi%20TravelWorld!%20I%20need%20assistance.`

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />

      {/* Hero */}
      <div className="relative pt-20 pb-20 bg-gradient-to-br from-blue-700 to-indigo-800 text-white">
        <div className="relative max-w-3xl mx-auto text-center px-4">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-5xl font-bold font-display mb-4">
            Get In Touch
          </motion.h1>
          <p className="text-blue-200 text-lg">Have questions? We're here to help you plan your perfect trip.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Contact Info */}
          <div className="space-y-5">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Contact Information</h2>
            {[
              { icon: MapPin, title: 'Visit Us', info: '123 Travel Street, Tourism City, TC 12345', color: 'text-blue-500' },
              { icon: Phone, title: 'Call Us', info: '+1 (555) 123-4567', sub: 'Mon–Fri 9AM–6PM EST', color: 'text-green-500' },
              { icon: Mail, title: 'Email Us', info: 'info@travelworld.com', color: 'text-purple-500' },
              { icon: Clock, title: 'Business Hours', info: 'Monday – Friday: 9AM – 6PM', sub: 'Weekends: 10AM – 4PM', color: 'text-orange-500' },
            ].map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="flex gap-4 p-4 card">
                <div className={`w-10 h-10 rounded-xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center flex-shrink-0`}>
                  <item.icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{item.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">{item.info}</p>
                  {item.sub && <p className="text-gray-400 text-xs mt-0.5">{item.sub}</p>}
                </div>
              </motion.div>
            ))}

            <a href={waUrl} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-3 p-4 bg-green-500 text-white rounded-2xl hover:bg-green-600 transition-colors">
              <MessageSquare className="w-5 h-5" />
              <div>
                <div className="font-semibold text-sm">Chat on WhatsApp</div>
                <div className="text-xs text-green-100">Fastest response guaranteed</div>
              </div>
            </a>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="card p-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Send a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
                    <input value={form.name} onChange={(e) => setForm(p => ({...p, name: e.target.value}))} placeholder="Your name" className="input-field" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email Address</label>
                    <input type="email" value={form.email} onChange={(e) => setForm(p => ({...p, email: e.target.value}))} placeholder="your@email.com" className="input-field" required />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Subject</label>
                  <select value={form.subject} onChange={(e) => setForm(p => ({...p, subject: e.target.value}))} className="input-field" required>
                    <option value="">Select a subject</option>
                    <option value="booking">Booking Inquiry</option>
                    <option value="support">Customer Support</option>
                    <option value="custom">Custom Tour Request</option>
                    <option value="refund">Refund Request</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Message</label>
                  <textarea value={form.message} onChange={(e) => setForm(p => ({...p, message: e.target.value}))} rows={6} placeholder="Tell us how we can help..." className="input-field resize-none" required />
                </div>
                <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 disabled:opacity-50">
                  {loading ? (
                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</>
                  ) : (
                    <><Send className="w-4 h-4" /> Send Message</>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
