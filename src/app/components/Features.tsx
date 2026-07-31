"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { FiCalendar, FiEye, FiFileText } from 'react-icons/fi';

const Features = () => {
  const featuresList = [
    {
      icon: <FiCalendar className="text-[#0F766E] text-2xl" />,
      title: 'Smart Booking',
      description: 'Book appointments with top-rated optometrists and ophthalmologists in seconds.',
    },
    {
      icon: <FiEye className="text-[#0F766E] text-2xl" />,
      title: 'Curated Eyewear',
      description: 'Discover frames tailored to your face shape, prescription, and style preferences.',
    },
    {
      icon: <FiFileText className="text-[#0F766E] text-2xl" />,
      title: 'Digital Vision Records',
      description: 'Access your prescriptions, test results, and care history anytime, anywhere.',
    },
  ];

  return (
    <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#E6F7F5] border-b border-teal-100">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-4xl mx-auto space-y-12"
      >
        
        {/* Section Header */}
        <div className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-block bg-white text-[#0F766E] font-bold text-xs px-3.5 py-1 rounded-full uppercase tracking-wider shadow-sm"
          >
            Features
          </motion.div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-serif text-gray-900 tracking-tight">
            What's coming at launch
          </h2>
          <p className="text-base sm:text-lg text-gray-600 max-w-xl mx-auto font-sans">
            Everything you need for total vision wellness in one place.
          </p>
        </div>

        {/* 3 Feature Cards Grid with Motion Entrance & Lift Hover */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.15 },
            },
          }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {featuresList.map((item, idx) => (
            <motion.div
              key={idx}
              variants={{
                hidden: { opacity: 0, y: 30 },
                visible: { opacity: 1, y: 0 },
              }}
              whileHover={{ y: -8, boxShadow: "0 20px 30px -10px rgba(15, 118, 110, 0.15)" }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-teal-100/80 flex flex-col space-y-4 cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-[#E6F7F5] flex items-center justify-center shrink-0">
                {item.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 font-serif">
                {item.title}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed font-sans">
                {item.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

      </motion.div>
    </section>
  );
};

export default Features;
