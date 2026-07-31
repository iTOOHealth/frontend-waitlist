"use client";

import React from 'react';
import { motion } from 'framer-motion';

const Overview = () => {
  const stats = [
    { value: '15k+', label: 'Patients expected' },
    { value: '40+', label: 'Partner clinics' },
    { value: 'AI', label: 'Powered insights' },
    { value: '1:1', label: 'Personalized care' },
  ];

  return (
    <section id="overview" className="py-20 px-4 sm:px-6 lg:px-8 bg-white text-gray-900 border-b border-gray-100">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-4xl mx-auto space-y-12"
      >
        
        {/* Header Tag & Title */}
        <div className="space-y-4 text-center sm:text-left">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-block bg-[#E6F7F5] text-[#0F766E] font-bold text-xs px-3.5 py-1 rounded-full uppercase tracking-wider"
          >
            Overview
          </motion.div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-serif text-gray-900 tracking-tight leading-tight">
            Vision care, rebuilt around you.
          </h2>
        </div>

        {/* Narrative Copy */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-gray-600 font-sans text-base sm:text-lg leading-relaxed">
          <p>
            At iTOO, we believe eye care should be effortless, proactive, and tailored to your lifestyle. We're building a seamless platform connecting you to top eye specialists, curated frames, and smart vision tracking.
          </p>
          <p>
            Whether you need routine exams, custom lenses, or expert advice, iTOO empowers you to take charge of your eye health with confidence.
          </p>
        </div>

        {/* 2x2 Stats Grid with Motion Hover & Stagger Effects */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.12 },
            },
          }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-gray-100"
        >
          {stats.map((stat, idx) => (
            <motion.div
              key={idx}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 },
              }}
              whileHover={{ scale: 1.04, y: -4 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="bg-teal-50/50 rounded-2xl p-5 border border-teal-100/60 text-center sm:text-left hover:border-teal-300 transition-colors shadow-sm hover:shadow-md cursor-pointer"
            >
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F766E] font-serif">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-gray-500 mt-1">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </motion.div>

      </motion.div>
    </section>
  );
};

export default Overview;
