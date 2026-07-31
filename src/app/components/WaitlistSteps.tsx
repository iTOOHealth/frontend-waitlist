"use client";

import React from 'react';
import { motion } from 'framer-motion';

const WaitlistSteps = () => {
  const steps = [
    {
      number: '01',
      title: 'Join the list',
      description: 'Reserve your spot by entering your name and email above.',
      badgeBg: 'bg-[#061A23] text-white',
    },
    {
      number: '02',
      title: 'Share with friends',
      description: 'Move up the queue when your friends sign up using your referral link.',
      badgeBg: 'bg-[#0F766E] text-white',
    },
    {
      number: '03',
      title: 'Get early access',
      description: 'Receive exclusive launch perks, discounts, and first access to booking.',
      badgeBg: 'bg-[#061A23] text-white',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-white border-b border-gray-100">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-4xl mx-auto space-y-16"
      >
        
        {/* Section Header */}
        <div className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-block bg-[#E6F7F5] text-[#0F766E] font-bold text-xs px-3.5 py-1 rounded-full uppercase tracking-wider"
          >
            Process
          </motion.div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-serif text-gray-900 tracking-tight">
            How the waitlist works
          </h2>
          <p className="text-base sm:text-lg text-gray-600 max-w-md mx-auto">
            Get early access in three simple steps.
          </p>
        </div>

        {/* 3 Step Timeline Cards */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.2 },
            },
          }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 relative"
        >
          {steps.map((step, idx) => (
            <motion.div
              key={idx}
              variants={{
                hidden: { opacity: 0, y: 30, scale: 0.95 },
                visible: { opacity: 1, y: 0, scale: 1 },
              }}
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="flex flex-col items-center text-center space-y-4 group cursor-pointer"
            >
              
              {/* Number Circle Badge */}
              <motion.div
                whileHover={{ scale: 1.15, rotate: 5 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
                className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold font-mono shadow-md ${step.badgeBg}`}
              >
                {step.number}
              </motion.div>

              {/* Step Info */}
              <h3 className="text-xl font-bold text-gray-900 font-serif">
                {step.title}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed font-sans max-w-xs">
                {step.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

      </motion.div>
    </section>
  );
};

export default WaitlistSteps;
