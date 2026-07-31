"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiMenu,
  FiX,
  FiEye,
  FiZap,
  FiLayers,
  FiChevronRight,
  FiArrowRight,
  FiStar
} from 'react-icons/fi';
import { FaInstagram, FaXTwitter, FaLinkedin, FaWhatsapp } from 'react-icons/fa6';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Detect scroll position to add elevated shadow/blur to header
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock background body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [mobileMenuOpen]);

  const scrollToHero = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setMobileMenuOpen(false);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  const navItems = [
    {
      id: 'overview',
      title: 'Overview',
      subtitle: 'Rebuilding vision care around you',
      icon: <FiEye className="text-teal-300 text-xl" />,
    },
    {
      id: 'features',
      title: 'Features',
      subtitle: "What's coming at launch",
      icon: <FiZap className="text-amber-300 text-xl" />,
    },
    {
      id: 'how-it-works',
      title: 'How it works',
      subtitle: '3 simple steps to early access',
      icon: <FiLayers className="text-[#14B8A6] text-xl" />,
    },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[#0F766E]/95 backdrop-blur-xl border-b border-teal-500/40 shadow-lg'
            : 'bg-[#0F766E] border-b border-teal-600/30'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Brand Logo */}
          <button
            onClick={scrollToHero}
            className="flex items-center gap-2 text-white font-extrabold text-2xl tracking-tight hover:opacity-90 transition-opacity cursor-pointer focus:outline-none"
          >
            <span className="bg-white text-[#0F766E] px-2.5 py-0.5 rounded-lg text-xl font-black shadow-sm">i</span>
            <span className="font-serif tracking-wider">TOO</span>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-10">
            <button
              onClick={() => scrollToSection('overview')}
              className="text-teal-100 hover:text-white font-medium text-base transition-colors cursor-pointer"
            >
              Overview
            </button>
            <button
              onClick={() => scrollToSection('features')}
              className="text-teal-100 hover:text-white font-medium text-base transition-colors cursor-pointer"
            >
              Features
            </button>
            <button
              onClick={() => scrollToSection('how-it-works')}
              className="text-teal-100 hover:text-white font-medium text-base transition-colors cursor-pointer"
            >
              How it works
            </button>
          </nav>

          {/* Desktop Right Action CTA */}
          <div className="hidden md:flex items-center">
            <button
              onClick={scrollToHero}
              className="bg-white text-[#0F766E] hover:bg-teal-50 font-bold px-5 py-2.5 rounded-xl text-sm shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              Join Waitlist
            </button>
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex md:hidden">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setMobileMenuOpen(true)}
              className="text-white p-2.5 rounded-xl bg-teal-800/60 border border-teal-500/40 focus:outline-none shadow-sm cursor-pointer"
              aria-label="Open menu"
            >
              <FiMenu size={22} />
            </motion.button>
          </div>
        </div>
      </header>

      {/* Modern Glassmorphic Mobile Navigation Full-Screen Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 bg-[#061A23]/95 backdrop-blur-2xl text-white flex flex-col justify-between p-6 overflow-y-auto"
          >
            {/* Top Bar inside Overlay */}
            <div className="flex items-center justify-between pb-6 border-b border-teal-900/60">
              
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  scrollToHero();
                }}
                className="flex items-center gap-2 text-white font-extrabold text-2xl tracking-tight cursor-pointer"
              >
                <span className="bg-white text-[#0F766E] px-2.5 py-0.5 rounded-lg text-xl font-black">i</span>
                <span className="font-serif">TOO</span>
              </button>

              {/* Status Badge */}
              <div className="hidden sm:inline-flex items-center gap-1.5 bg-teal-950 border border-teal-800/80 px-3 py-1 rounded-full text-[11px] font-semibold text-teal-300 uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping" />
                <span>Waitlist Live</span>
              </div>

              {/* Close Button */}
              <motion.button
                whileTap={{ scale: 0.9, rotate: 90 }}
                onClick={() => setMobileMenuOpen(false)}
                className="w-10 h-10 rounded-xl bg-teal-900/60 border border-teal-700/50 flex items-center justify-center text-teal-200 hover:text-white focus:outline-none cursor-pointer"
                aria-label="Close menu"
              >
                <FiX size={22} />
              </motion.button>

            </div>

            {/* Navigation Cards List */}
            <div className="py-6 space-y-4 my-auto">
              
              <div className="text-[11px] font-bold uppercase tracking-widest text-teal-400/80 px-1">
                Explore iTOO
              </div>

              <motion.div
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
                  },
                }}
                className="space-y-3"
              >
                {navItems.map((item) => (
                  <motion.button
                    key={item.id}
                    variants={{
                      hidden: { opacity: 0, x: -20 },
                      visible: { opacity: 1, x: 0 },
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => scrollToSection(item.id)}
                    className="w-full bg-teal-950/70 hover:bg-teal-900/60 border border-teal-800/60 rounded-2xl p-4 flex items-center justify-between text-left transition-all group cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-teal-900/60 border border-teal-700/40 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        {item.icon}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold font-serif text-white group-hover:text-teal-200 transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-xs text-teal-300/70 font-sans">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <FiChevronRight className="text-teal-500 group-hover:text-white group-hover:translate-x-1 transition-all" size={20} />
                  </motion.button>
                ))}
              </motion.div>

            </div>

            {/* Primary Mobile CTA Button */}
            <div className="space-y-6 pt-4 border-t border-teal-900/60">
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={scrollToHero}
                className="w-full h-14 bg-white text-[#0F766E] font-bold text-lg rounded-2xl shadow-xl flex items-center justify-center gap-2 cursor-pointer active:bg-teal-50 transition-all"
              >
                <FiStar className="text-[#0F766E]" />
                <span>Join Waitlist Now</span>
                <FiArrowRight />
              </motion.button>

              {/* Social Media Shortcuts */}
              <div className="flex items-center justify-between text-xs text-teal-400/80 pt-2">
                <span>Follow iTOO:</span>
                <div className="flex items-center space-x-4 text-teal-200">
                  <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors cursor-pointer" aria-label="Instagram">
                    <FaInstagram size={18} />
                  </a>
                  <a href="https://x.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors cursor-pointer" aria-label="X Twitter">
                    <FaXTwitter size={18} />
                  </a>
                  <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors cursor-pointer" aria-label="LinkedIn">
                    <FaLinkedin size={18} />
                  </a>
                  <a href="https://whatsapp.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors cursor-pointer" aria-label="WhatsApp">
                    <FaWhatsapp size={18} />
                  </a>
                </div>
              </div>

            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
