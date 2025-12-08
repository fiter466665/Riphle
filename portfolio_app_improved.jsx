// PortfolioApp.jsx
// Final Version: Ready for deployment with all features

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaInstagram, FaYoutube, FaBehance, FaTwitter, FaVideo, FaEye, FaHeart, FaPaypal, FaCcVisa } from 'react-icons/fa';

export default function PortfolioApp() {
  const [page, setPage] = useState('home');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);

  const projects = [
    { id: 1, title: 'Post 1', category: 'Design', src: '/images/post1.png', desc: 'Example project 1' },
    { id: 2, title: 'Post 2', category: 'Design', src: '/images/post2.png', desc: 'Example project 2' },
    { id: 3, title: 'Post 3', category: 'Design', src: '/images/post3.png', desc: 'Example project 3' }
  ];

  const categories = ['All', ...new Set(projects.map(p => p.category))];
  const filtered = projects.filter(p => (filter === 'All' || p.category === filter) && p.title.toLowerCase().includes(query.toLowerCase()));

  const pageVariants = {
    initial: { opacity: 0, y: 30, filter: 'blur(8px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0)', transition: { duration: 0.6, ease: [0.6, 0.01, 0.05, 0.95] } },
    exit: { opacity: 0, y: -30, filter: 'blur(8px)', transition: { duration: 0.35, ease: [0.6, 0.01, 0.05, 0.95] } }
  };

  const socialLinks = [
    { name: 'Instagram', url: 'https://www.instagram.com/riphlez1/', icon: <FaInstagram size={28} /> },
    { name: 'YouTube', url: 'https://www.youtube.com/@dubilzze5233', icon: <FaYoutube size={28} /> },
    { name: 'Behance', url: 'https://www.behance.net/fiter373', icon: <FaBehance size={28} /> },
    { name: 'Twitter', url: 'https://x.com/Fiter373', icon: <FaTwitter size={28} /> }
  ];

  const youtubeChannels = [
    { name: 'Channel 1', url: 'https://www.youtube.com/channel/CHANNEL1' },
    { name: 'Channel 2', url: 'https://www.youtube.com/channel/CHANNEL2' },
    { name: 'Channel 3', url: 'https://www.youtube.com/channel/CHANNEL3' }
  ];

  return (
    <motion.div className="min-h-screen bg-gradient-to-b from-[#05070b] via-[#0b0f14] to-[#0b1220] text-gray-200" layout>
      <header className="max-w-7xl mx-auto px-6 pt-16 pb-10 text-center">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-4xl sm:text-5xl font-extrabold tracking-tight">Ahmed - Riphle</motion.h1>
        <p className="mt-4 text-gray-400 max-w-xl mx-auto">Graphic Designer crafting premium brands, posters and digital visuals for a global audience.</p>

        <nav className="mt-8 flex justify-center gap-3">
          {['home', 'about', 'social', 'contact'].map(p => {
            const label = p === 'home' ? 'Work' : p.charAt(0).toUpperCase() + p.slice(1);
            const isActive = page === p;
            return (
              <button 
                key={p} 
                onClick={() => setPage(p)} 
                className={`px-4 py-2 rounded-full text-sm backdrop-blur border transition-all relative overflow-hidden ${isActive ? 'text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 border-2 border-transparent' : 'text-gray-300 border-white/10 hover:bg-white/10'}`}
              >
                {label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-6 pb-20">
        <AnimatePresence mode="wait">
          {page === 'home' && (
            <motion.section key="home" variants={pageVariants} initial="initial" animate="animate" exit="exit">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                <div className="flex gap-2 flex-wrap">
                  {categories.map(c => (
                    <button key={c} onClick={() => setFilter(c)} className={`px-3 py-1 rounded-full text-sm border transition ${filter === c ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-white/10 text-gray-300 hover:bg-white/10'}`}>{c}</button>
                  ))}
                </div>
                <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search projects" className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm outline-none focus:border-indigo-500" />
              </div>

              {/* Statistics panel */}
              <div className="mb-6 grid grid-cols-3 text-center border border-white/10 rounded-2xl p-4 bg-white/5">
                <div><FaVideo className="mx-auto mb-2 h-12 w-12 text-indigo-500" /><p className="font-semibold">744 Videos</p></div>
                <div className="border-l border-r border-white/10"><FaEye className="mx-auto mb-2 h-12 w-12 text-green-500" /><p className="font-semibold">2.23B Views</p></div>
                <div><FaHeart className="mx-auto mb-2 h-12 w-12 text-red-500" /><p className="font-semibold">137.57M Likes</p></div>
              </div>

              {/* Profile section */}
              <div className="mb-6 p-4 border border-white/10 rounded-2xl bg-white/5 text-gray-200 text-sm">
                <h3 className="text-lg font-semibold mb-2">Profile</h3>
                <p>I am a 21-year-old full-time thumbnail designer. I collaborate with over 100 YouTube channels and specialize in high-quality visual content creation.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {filtered.map(p => (
                  <motion.article key={p.id} whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 200 }} className="group rounded-3xl overflow-hidden bg-white/5 border border-white/10 cursor-pointer">
                    <div className="overflow-hidden"><img src={p.src} alt={p.title} className="h-60 w-full object-cover group-hover:scale-110 transition duration-700" /></div>
                    <div className="p-6 flex flex-col gap-2">
                      <h3 className="text-lg font-semibold">{p.title}</h3>
                      <p className="text-sm text-gray-400 mt-1">{p.category}</p>
                      <button onClick={() => setSelected(p)} className="mt-2 px-4 py-1 bg-indigo-600 rounded-full text-sm">Preview</button>
                    </div>
                  </motion.article>
                ))}
              </div>

              {/* YouTube Channels section */}
              <div className="mt-8 p-4 border border-white/10 rounded-2xl bg-white/5">
                <h3 className="text-lg font-semibold mb-3">YouTube Channels I've Worked With</h3>
                <ul className="flex flex-col gap-2">
                  {youtubeChannels.map(channel => (
                    <li key={channel.name}>
                      <a href={channel.url} target="_blank" rel="noopener noreferrer" className="block px-3 py-2 border border-white/10 rounded-lg hover:bg-white/10 transition">
                        <FaYoutube className="inline mr-2" /> {channel.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.section>
          )}

          {page === 'about' && (
            <motion.section key="about" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="mb-12 p-6 border border-white/10 rounded-2xl bg-white/5 text-gray-200">
              <h2 className="text-2xl font-bold mb-4">About Me</h2>
              <p>I am Ahmed, a passionate graphic designer specializing in creating premium brands, posters, and digital visuals. I work with global clients to deliver high-quality visual content that stands out.</p>
            </motion.section>
          )}

          {page === 'social' && (
            <motion.section key="social" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="mb-12 p-6 border border-white/10 rounded-2xl bg-white/5 text-gray-200">
              <h2 className="text-2xl font-bold mb-4">Social Links</h2>
              <div className="flex flex-col gap-4">
                {socialLinks.map(link => (
                  <a key={link.name} href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition">
                    {link.icon} <span>{link.name}</span>
                  </a>
                ))}
              </div>
            </motion.section>
          )}

          {page === 'contact' && (
            <motion.section key="contact" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="mb-12 p-6 border border-white/10 rounded-2xl bg-white/5 text-gray-200">
              <h2 className="text-2xl font-bold mb-4">Contact</h2>
              <p>Phone: 973 33507769</p>
            </motion.section>
          )}

        </AnimatePresence>

        <AnimatePresence>
          {selected && (
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.3 }} className="max-w-4xl w-full bg-[#0b0f14] rounded-3xl overflow-hidden">
                <img src={selected.src} alt={selected.title} className="w-full max-h-[70vh] object-cover" />
                <div className="p-6">
                  <h3 className="text-xl font-bold">{selected.title}</h3>
                  <p className="text-gray-400 mt-2">{selected.desc}</p>
                  <button onClick={() => setSelected(null)} className="mt-6 px-4 py-2 bg-indigo-600 rounded-full">Close</button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer with payment options */}
      <footer className="text-center text-sm text-gray-500 py-10 flex flex-col gap-4">
        <div>© {new Date().getFullYear()} Ahmed - Riphle — Global Design Portfolio</div>
        <div className="flex justify-center gap-4 mt-2">
          <FaPaypal size={24} />
          <FaCcVisa size={24} />
          <span className="px-2 py-1 border border-white/10 rounded">BenefitPay</span>
        </div>
      </footer>
    </motion.div>
  );
}
