'use client';

import { motion } from 'framer-motion';
import { BookOpen, Users, Heart, Sparkles, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import VerseOfTheDayModal from '@/components/VerseOfTheDayModal';

export default function Home() {
  const [particles, setParticles] = useState<Array<{x: number, y: number, scale: number}>>([]);

  useEffect(() => {
    // Generate particles only on client side
    const newParticles = [...Array(20)].map(() => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      scale: Math.random() * 0.5 + 0.5
    }));
    setParticles(newParticles);
  }, []);

  return (
    <>
      <VerseOfTheDayModal />
      <div className="min-h-screen relative overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=2070&auto=format&fit=crop)',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/80 via-slate-900/70 to-slate-900/90"></div>
      </div>

      {/* Animated Particles */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {particles.map((particle, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-amber-300/30 rounded-full"
            initial={{ 
              x: particle.x, 
              y: particle.y,
              scale: particle.scale
            }}
            animate={{
              y: [null, Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1000)],
              x: [null, Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000)],
              opacity: [0.2, 0.5, 0.2],
              scale: [0.5, 1, 0.5]
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Navigation */}
        <nav className="w-full px-3 sm:px-6 lg:px-8 pt-8 pb-3 sm:pt-10 sm:pb-6">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <motion.div 
              className="flex items-center gap-2 sm:gap-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Link href="/" className="flex items-center gap-2 sm:gap-3">
                <div className="w-8 h-8 sm:w-14 sm:h-14 relative transform hover:scale-110 transition-transform duration-300">
                  <Image 
                    src="https://app-cdn.appgen.com/f81ce8c5-5bb9-49c7-b043-fd6438f7bc50/assets/uploaded_1772095223716_ixlbyk.png"
                    alt="Pray-Read Bible Logo"
                    width={56}
                    height={56}
                    className="object-contain drop-shadow-lg"
                  />
                </div>
                <span className="hidden sm:inline text-lg sm:text-xl font-bold text-white">Pray-Read Bible</span>
              </Link>
            </motion.div>

            <motion.div 
              className="flex items-center gap-1 xs:gap-2 sm:gap-4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Link href="/about">
                <motion.button 
                  className="px-2 py-1.5 xs:px-3 xs:py-2 sm:px-4 sm:py-2 text-xs xs:text-sm sm:text-base text-white hover:text-amber-300 transition-all duration-300 font-medium relative group"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  About
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-amber-400 group-hover:w-full transition-all duration-300"></span>
                </motion.button>
              </Link>
              <Link href="/community">
                <motion.button 
                  className="hidden xs:block px-2 py-1.5 xs:px-3 xs:py-2 sm:px-4 sm:py-2 text-xs xs:text-sm sm:text-base text-white hover:text-amber-300 transition-all duration-300 font-medium relative group"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Community
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-amber-400 group-hover:w-full transition-all duration-300"></span>
                </motion.button>
              </Link>

              <a href="https://store.pesapal.com/donatetopastordenis" target="_blank" rel="noopener noreferrer">
                <motion.button 
                  className="px-2 py-1.5 xs:px-3 xs:py-2 sm:px-4 sm:py-2 text-xs xs:text-sm sm:text-base bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-all shadow-md hover:shadow-xl active:scale-95 font-medium flex items-center gap-1 sm:gap-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Heart className="w-3 h-3 sm:w-4 sm:h-4" /> <span className="hidden xs:inline">Donate</span>
                </motion.button>
              </a>
              <Link href="/signup">
                <motion.button 
                  className="px-2.5 py-1.5 xs:px-4 xs:py-2 sm:px-6 sm:py-2.5 text-xs xs:text-sm sm:text-base bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-full font-semibold shadow-lg shadow-amber-500/40 hover:shadow-xl hover:shadow-amber-500/60 transform hover:scale-105 transition-all duration-300"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Sign Up
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-20">
          <div className="max-w-5xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mb-4 sm:mb-8"
            >
              <span className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-6 sm:py-2 bg-amber-500/20 backdrop-blur-sm border border-amber-400/30 rounded-full text-amber-300 text-[10px] xs:text-xs sm:text-sm font-medium shadow-lg shadow-amber-500/20">
                <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" />
                ✦ OUR STORY & VISION ✦
              </span>
            </motion.div>

            <motion.h1
              className="text-2xl xs:text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-3 sm:mb-6 leading-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <span className="text-white drop-shadow-2xl">Encountering Christ</span>
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-300 drop-shadow-2xl italic font-serif">
                as Living Word
              </span>
            </motion.h1>

            <motion.p
              className="text-sm xs:text-base sm:text-xl lg:text-2xl text-gray-200 mb-6 sm:mb-12 max-w-3xl mx-auto leading-relaxed px-2 sm:px-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              Pray-Read is a digital sanctuary — a living Altar where the Word of God
              ceases to be mere text and becomes <span className="italic font-serif text-amber-300">Spirit and Life</span> in the daily
              experience of every believer.
            </motion.p>

            <motion.div
              className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <Link href="/bible-reader">
                <motion.button
                  className="group relative px-5 py-2.5 xs:px-6 xs:py-3 sm:px-8 sm:py-4 text-sm xs:text-base sm:text-lg bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 text-white font-bold rounded-full shadow-2xl shadow-amber-500/50 overflow-hidden w-full sm:w-auto"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-amber-400 to-yellow-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></span>
                  <span className="relative flex items-center justify-center gap-2">
                    Open the Word
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform duration-300" />
                  </span>
                  <span className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 blur-xl bg-amber-300/40 transition-opacity duration-500"></span>
                </motion.button>
              </Link>

              <Link href="/community">
                <motion.button
                  className="group px-5 py-2.5 xs:px-6 xs:py-3 sm:px-8 sm:py-4 text-sm xs:text-base sm:text-lg bg-white/10 backdrop-blur-md text-white font-semibold rounded-full border-2 border-white/30 hover:bg-white/20 hover:border-white/50 shadow-xl hover:shadow-2xl transition-all duration-300 w-full sm:w-auto"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="flex items-center justify-center gap-2">
                    Join Community
                    <Users className="w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-110 transition-transform duration-300" />
                  </span>
                </motion.button>
              </Link>
            </motion.div>

            {/* Feature Pills */}
            <motion.div
              className="mt-10 sm:mt-16 md:mt-20 flex flex-wrap items-center justify-center gap-2 xs:gap-3 sm:gap-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
            >
              {[
                { icon: BookOpen, text: 'Interactive Bible Study', color: 'from-blue-500 to-cyan-500' },
                { icon: Users, text: 'Community Insights', color: 'from-purple-500 to-pink-500' },
                { icon: Heart, text: 'Daily Devotionals', color: 'from-rose-500 to-red-500' },
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  className="group relative px-2.5 py-1.5 xs:px-4 xs:py-2 sm:px-6 sm:py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-full hover:bg-white/10 hover:border-white/40 transition-all duration-300 cursor-pointer"
                  whileHover={{ scale: 1.05, y: -2 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.8 + index * 0.1 }}
                >
                  <div className="flex items-center gap-1.5 xs:gap-2 sm:gap-3">
                    <div className={`p-1 xs:p-1.5 sm:p-2 rounded-full bg-gradient-to-br ${feature.color} group-hover:scale-110 transition-transform duration-300`}>
                      <feature.icon className="w-2.5 h-2.5 xs:w-3 xs:h-3 sm:w-4 sm:h-4 text-white" />
                    </div>
                    <span className="text-white text-[10px] xs:text-xs sm:text-sm font-medium">{feature.text}</span>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-4 sm:bottom-8 left-1/2 transform -translate-x-1/2 hidden sm:block"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1, repeat: Infinity, repeatType: "reverse" }}
        >
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-2">
            <motion.div
              className="w-1.5 h-1.5 bg-amber-400 rounded-full"
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </div>
        </motion.div>
      </div>
    </div>
    </>
  );
}
