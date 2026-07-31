"use client";

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Form from './Form';

const Hero = () => {
  return (
    <section className="bg-gradient-to-b from-[#0F766E] via-[#0E6C65] to-[#0A5A54] text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Background Decorative Glow Blobs */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: [0.4, 0.7, 0.4], scale: [0.9, 1.05, 0.9] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 -left-20 w-72 h-72 bg-teal-400/20 rounded-full blur-3xl pointer-events-none"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.1, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute bottom-10 -right-20 w-80 h-80 bg-emerald-300/15 rounded-full blur-3xl pointer-events-none"
      />

      {/* Floating Eyewear & Sparkle Vector Icons with fill & priority to completely eliminate Next.js warnings */}
      <motion.div
        animate={{ y: [0, -10, 0], rotate: [0, 6, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-12 left-6 sm:left-16 w-12 h-12 opacity-80 pointer-events-none z-10"
      >
        <Image
          src="/images/icon2.png"
          alt="Decorative eyewear icon"
          fill
          priority
          sizes="48px"
          className="object-contain"
        />
      </motion.div>

      <motion.div
        animate={{ y: [0, 12, 0], rotate: [45, 38, 45] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        className="absolute top-28 right-8 sm:right-24 w-14 h-14 opacity-75 pointer-events-none z-10"
      >
        <Image
          src="/images/icon2.png"
          alt="Decorative eyewear icon"
          fill
          priority
          sizes="56px"
          className="object-contain"
        />
      </motion.div>

      <motion.div
        animate={{ y: [0, -8, 0], rotate: [0, -10, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute bottom-36 left-8 sm:left-20 w-10 h-10 opacity-70 pointer-events-none z-10"
      >
        <Image
          src="/images/icon.png"
          alt="Decorative star icon"
          fill
          priority
          sizes="40px"
          className="object-contain"
        />
      </motion.div>

      <motion.div
        animate={{ y: [0, 10, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
        className="absolute bottom-16 right-10 sm:right-32 w-12 h-12 opacity-80 pointer-events-none z-10"
      >
        <Image
          src="/images/vector.png"
          alt="Decorative sparkle icon"
          fill
          priority
          sizes="48px"
          className="object-contain"
        />
      </motion.div>

      {/* Hero Content Container with Framer Motion Stagger Animation */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-3xl mx-auto text-center relative z-20 space-y-6"
      >
        
        {/* Status Pill Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="inline-flex items-center gap-2 bg-teal-800/60 border border-teal-400/30 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide text-teal-100 uppercase backdrop-blur-sm shadow-sm"
        >
          <span className="w-2 h-2 rounded-full bg-teal-300 animate-ping" />
          <span>Waitlist is live</span>
        </motion.div>

        {/* Hero Headlines */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="space-y-3"
        >
          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight font-serif text-white drop-shadow-sm">
            iTOO
          </h1>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-serif leading-tight text-teal-50">
            Optimize your vision, effortlessly.
          </h2>
        </motion.div>

        {/* Hero Subtitle Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="text-lg sm:text-xl text-teal-100 font-serif leading-relaxed max-w-2xl mx-auto font-normal"
        >
          Access premium eye care, personalized curation, and seamless management with iTOO, your complete vision solution. Join the waitlist to be first in line.
        </motion.p>

        {/* Interactive Form Component */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="pt-2"
        >
          <Form />
        </motion.div>

        {/* Micro-copy disclaimer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="text-xs sm:text-sm text-teal-200/90 font-serif max-w-md mx-auto pt-2"
        >
          No spam. Founding members get launch pricing & early features.
        </motion.p>

      </motion.div>
    </section>
  );
};

export default Hero;
