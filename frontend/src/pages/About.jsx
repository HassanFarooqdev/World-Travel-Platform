import React from 'react'
import { motion } from 'framer-motion'
import { Target, Heart, Globe, Award, Users, MapPin } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const team = [
  { name: 'James Wilson', role: 'Founder & CEO', img: 'https://i.pravatar.cc/150?img=12', bio: '15+ years in travel industry' },
  { name: 'Sarah Chen', role: 'Head of Operations', img: 'https://i.pravatar.cc/150?img=47', bio: 'Expert in tour logistics' },
  { name: 'Ahmed Hassan', role: 'Lead Developer', img: 'https://i.pravatar.cc/150?img=59', bio: 'Full-stack travel tech expert' },
  { name: 'Maria Garcia', role: 'Customer Experience', img: 'https://i.pravatar.cc/150?img=48', bio: 'Passionate about traveler satisfaction' },
]

export default function About() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />

      {/* Hero */}
      <div className="relative pt-20 pb-24 bg-gradient-to-br from-blue-700 via-indigo-700 to-purple-800 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1600')] bg-cover bg-center opacity-20" />
        <div className="relative max-w-4xl mx-auto text-center px-4">
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-6xl font-bold font-display mb-5">
            About TravelWorld
          </motion.h1>
          <p className="text-xl text-blue-200">We believe travel transforms lives. Our mission is to make extraordinary travel experiences accessible to everyone.</p>
        </div>
      </div>

      {/* Story */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">Our Story</span>
              <h2 className="section-title mt-2 mb-5">From a Dream to Reality</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                TravelWorld was born in 2015 from a simple idea: travel should be effortless and transformative. Our founders, passionate travelers themselves, were frustrated by the complexity of planning tours and the lack of transparency in the industry.
              </p>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                We set out to build a platform that combines cutting-edge technology with deep travel expertise, making it easy for anyone to discover and book life-changing experiences.
              </p>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                Today, TravelWorld has helped over 10,000 travelers discover 50+ destinations across the globe, with a team of passionate professionals dedicated to creating unforgettable journeys.
              </p>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <div className="grid grid-cols-2 gap-4">
                <img src="https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=400" alt="Team" className="rounded-2xl h-48 w-full object-cover" />
                <img src="https://images.unsplash.com/photo-1488085061387-422e29b40080?w=400" alt="Travel" className="rounded-2xl h-48 w-full object-cover mt-8" />
                <img src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400" alt="Mountain" className="rounded-2xl h-48 w-full object-cover" />
                <img src="https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400" alt="Bali" className="rounded-2xl h-48 w-full object-cover mt-8" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 px-4 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="section-title">Our Core Values</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Heart, title: 'Passion for Travel', desc: 'We genuinely love travel and that passion shows in every tour we curate.', color: 'from-red-500 to-pink-500' },
              { icon: Target, title: 'Customer First', desc: 'Every decision we make is centered around delivering the best experience for our travelers.', color: 'from-blue-500 to-cyan-500' },
              { icon: Award, title: 'Quality Excellence', desc: 'We only partner with the best hotels, guides, and operators to ensure premium experiences.', color: 'from-yellow-500 to-orange-500' },
            ].map((v, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }} className="card p-8 text-center">
                <div className={`w-14 h-14 bg-gradient-to-br ${v.color} rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                  <v.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{v.title}</h3>
                <p className="text-gray-500 dark:text-gray-400">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="section-title">Meet Our Team</h2>
            <p className="section-subtitle">The passionate people behind TravelWorld</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="card p-6 text-center group hover:-translate-y-2 transition-transform duration-300">
                <img src={t.img} alt={t.name} className="w-20 h-20 rounded-full object-cover mx-auto mb-4 border-4 border-blue-100 dark:border-blue-900" />
                <h3 className="font-bold text-gray-900 dark:text-white">{t.name}</h3>
                <p className="text-sm text-blue-600 font-medium mb-2">{t.role}</p>
                <p className="text-xs text-gray-500">{t.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
