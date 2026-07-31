"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { FaInstagram, FaXTwitter, FaLinkedin, FaWhatsapp } from 'react-icons/fa6';

const FooterCTA = () => {
  const scrollToHero = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const socialLinks = [
    { icon: <FaInstagram size={18} />, href: 'https://instagram.com', label: 'Instagram' },
    { icon: <FaXTwitter size={18} />, href: 'https://x.com', label: 'X Twitter' },
    { icon: <FaLinkedin size={18} />, href: 'https://linkedin.com', label: 'LinkedIn' },
    { icon: <FaWhatsapp size={18} />, href: 'https://whatsapp.com', label: 'WhatsApp' },
  ];

  return (
    <footer className="bg-gradient-to-b from-[#0A4F4A] to-[#040E14] text-white pt-16">
      
      {/* Call To Action Box Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="bg-[#061A23] rounded-3xl p-8 sm:p-12 text-center border border-teal-500/30 shadow-2xl relative overflow-hidden space-y-6"
        >
          
          {/* Subtle Background Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-serif text-white tracking-tight relative z-10">
            Ready to see clearly?
          </h2>
          <p className="text-base sm:text-lg text-teal-100/90 font-sans max-w-lg mx-auto relative z-10">
            Be among the first to experience the future of vision care.
          </p>

          <div className="pt-2 relative z-10">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              onClick={scrollToHero}
              className="bg-[#0F766E] hover:bg-teal-600 text-white font-bold text-lg px-8 py-4 rounded-xl shadow-lg hover:shadow-teal-500/25 transition-colors cursor-pointer"
            >
              Join waitlist now
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Social Links Bar */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center pb-12 border-b border-teal-900/50 space-y-4">
        <p className="text-xs uppercase tracking-widest text-teal-300 font-semibold">
          Follow us on social media
        </p>
        <div className="flex items-center justify-center gap-4">
          {socialLinks.map((item, idx) => (
            <motion.a
              key={idx}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.2, rotate: 6 }}
              whileTap={{ scale: 0.95 }}
              className="w-10 h-10 rounded-xl bg-teal-900/60 border border-teal-700/50 flex items-center justify-center text-teal-200 hover:text-white hover:bg-teal-700/80 transition-colors shadow-sm"
              aria-label={item.label}
            >
              {item.icon}
            </motion.a>
          ))}
        </div>
      </div>

      {/* Bottom Footer Bar */}
      <div className="bg-[#040E14] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-teal-300/70 font-sans">
          
          <div className="flex items-center gap-2 text-white font-extrabold text-lg tracking-tight">
            <span className="bg-[#0F766E] text-white px-2 py-0.5 rounded text-sm font-black">i</span>
            <span className="font-serif">TOO</span>
          </div>

          <p>© 2026 iTOO Health Inc. All rights reserved.</p>

          <div className="flex items-center space-x-6">
            <a href="#privacy" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#terms" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#contact" className="hover:text-white transition-colors">Contact Us</a>
          </div>

        </div>
      </div>

    </footer>
  );
};

export default FooterCTA;
