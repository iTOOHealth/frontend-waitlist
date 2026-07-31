"use client";

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { FiCheckCircle, FiCopy, FiCheck, FiArrowLeft, FiShare2, FiGift, FiAward, FiZap } from 'react-icons/fi';
import { FaWhatsapp, FaXTwitter, FaLinkedin } from 'react-icons/fa6';
import confetti from 'canvas-confetti';

function SuccessContent() {
  const searchParams = useSearchParams();
  const rawRef = searchParams.get('ref') || 'EARLY';
  const rawPos = searchParams.get('pos') || '1';
  const rawName = searchParams.get('name') || '';
  const isExisting = searchParams.get('existing') === 'true';

  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
      
      // Fire celebration confetti cannon on mount
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#0F766E', '#14B8A6', '#2DD4BF', '#FCD34D', '#F43F5E'],
        });
      } catch (err) {
        console.warn('Confetti error:', err);
      }
    }
  }, []);

  const referralUrl = origin ? `${origin}/?ref=${rawRef}` : `https://itoo.health/?ref=${rawRef}`;
  const shareMessage = `I just joined the waitlist for iTOO — the future of personalized vision care. Join me in line here: ${referralUrl}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage)}`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareMessage)}`;
  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralUrl)}`;

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#0F766E] via-[#0E6C65] to-[#040E14] text-white py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Background Decorative Glow Blobs */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-teal-400/20 rounded-full blur-3xl pointer-events-none animate-pulse-glow" />
      <div className="absolute bottom-10 -right-20 w-96 h-96 bg-emerald-300/15 rounded-full blur-3xl pointer-events-none animate-pulse-glow" />

      {/* Top Navbar Brand */}
      <div className="max-w-4xl mx-auto flex items-center justify-between pb-8 relative z-20">
        <Link href="/" className="flex items-center gap-2 text-white font-extrabold text-2xl tracking-tight hover:opacity-90 transition-opacity">
          <span className="bg-white text-[#0F766E] px-2.5 py-0.5 rounded-lg text-xl font-black">i</span>
          <span className="font-serif tracking-wider">TOO</span>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs sm:text-sm text-teal-100 hover:text-white bg-teal-800/40 hover:bg-teal-800/70 border border-teal-400/30 px-3.5 py-1.5 rounded-full transition-all"
        >
          <FiArrowLeft />
          <span>Back to Home</span>
        </Link>
      </div>

      {/* Main Success Container */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="max-w-2xl mx-auto bg-white/10 backdrop-blur-xl border border-teal-300/30 rounded-3xl p-6 sm:p-10 shadow-2xl relative z-20 space-y-8 text-center"
      >

        {/* Header Confirmation Badge */}
        <div className="space-y-3">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.2 }}
            className="w-16 h-16 bg-teal-400/20 border border-teal-300/50 rounded-full flex items-center justify-center mx-auto text-teal-300"
          >
            <FiCheckCircle size={36} />
          </motion.div>

          <div className="inline-flex items-center gap-2 bg-teal-500/20 text-teal-200 border border-teal-400/30 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            {isExisting ? 'Already Registered' : 'Registration Confirmed'}
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold font-serif text-white tracking-tight">
            {rawName ? `Welcome to iTOO, ${rawName}!` : 'You are officially on the list!'}
          </h1>
          <p className="text-sm sm:text-base text-teal-100/90 font-serif max-w-md mx-auto">
            {isExisting
              ? 'You are already registered on the waitlist. Here is your current position and referral dashboard.'
              : 'Thank you for joining. We are excited to bring you the future of personalized vision care.'}
          </p>
        </div>

        {/* Position Counter Card */}
        <div className="bg-[#061A23]/80 border border-teal-500/40 rounded-2xl p-6 space-y-2 shadow-inner">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-teal-300 font-semibold">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />
            <span>Your Live Waitlist Rank</span>
          </div>
          <div className="text-4xl sm:text-5xl font-black font-mono text-white tracking-tight">
            #{rawPos}
          </div>
          <p className="text-xs text-teal-200/80">
            Share your unique referral link below to climb the line and unlock launch perks!
          </p>
        </div>

        {/* Referral Link Copy Area */}
        <div className="space-y-3 text-left">
          <label className="text-xs uppercase tracking-wider text-teal-200 font-bold block">
            Your Unique Referral Link
          </label>
          <div className="flex flex-col sm:flex-row items-center gap-2 bg-teal-950/80 border border-teal-500/50 rounded-xl p-2">
            <input
              type="text"
              readOnly
              value={referralUrl}
              className="bg-transparent text-xs sm:text-sm text-teal-100 font-mono w-full px-3 py-2 focus:outline-none overflow-x-auto"
            />
            <button
              onClick={handleCopyLink}
              className="w-full sm:w-auto bg-white hover:bg-teal-50 text-[#0F766E] font-bold px-4 py-2.5 rounded-lg text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shrink-0 cursor-pointer shadow"
            >
              {copied ? (
                <>
                  <FiCheck className="text-emerald-600 text-lg" />
                  <span>Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <FiCopy className="text-lg" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 1-Click Social Share Buttons */}
        <div className="space-y-3 pt-2">
          <p className="text-xs uppercase tracking-wider text-teal-200 font-bold flex items-center justify-center gap-1.5">
            <FiShare2 />
            <span>1-Click Share to Bump Your Rank</span>
          </p>
          <div className="grid grid-cols-3 gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366]/20 hover:bg-[#25D366]/30 border border-[#25D366]/40 text-emerald-200 hover:text-white py-3 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold transition-all hover:scale-105"
            >
              <FaWhatsapp className="text-lg text-[#25D366]" />
              <span>WhatsApp</span>
            </a>
            <a
              href={twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white/10 hover:bg-white/20 border border-white/30 text-teal-100 hover:text-white py-3 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold transition-all hover:scale-105"
            >
              <FaXTwitter className="text-lg" />
              <span>Share on X</span>
            </a>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#0A66C2]/20 hover:bg-[#0A66C2]/30 border border-[#0A66C2]/40 text-blue-200 hover:text-white py-3 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold transition-all hover:scale-105"
            >
              <FaLinkedin className="text-lg text-[#0A66C2]" />
              <span>LinkedIn</span>
            </a>
          </div>
        </div>

        {/* Milestone Rewards Section */}
        <div className="border-t border-teal-500/30 pt-6 space-y-4 text-left">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white font-serif flex items-center gap-2">
              <FiGift className="text-teal-300 text-base" />
              <span>Referral Milestone Perks</span>
            </h3>
            <span className="text-xs text-teal-300 font-semibold">0 Invites Confirmed</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-teal-950/50 border border-teal-700/50 rounded-xl p-3.5 space-y-1">
              <div className="flex items-center justify-between text-teal-300">
                <FiZap className="text-sm" />
                <span className="text-[10px] uppercase font-bold bg-teal-800/80 px-2 py-0.5 rounded">1 Friend</span>
              </div>
              <p className="text-xs font-bold text-white">Priority Booking</p>
              <p className="text-[11px] text-teal-200/70">First access to appointment slots at launch.</p>
            </div>

            <div className="bg-teal-950/50 border border-teal-700/50 rounded-xl p-3.5 space-y-1">
              <div className="flex items-center justify-between text-teal-300">
                <FiAward className="text-sm" />
                <span className="text-[10px] uppercase font-bold bg-teal-800/80 px-2 py-0.5 rounded">3 Friends</span>
              </div>
              <p className="text-xs font-bold text-white">20% Off Launch</p>
              <p className="text-[11px] text-teal-200/70">Exclusive discount code on your first exam/frame.</p>
            </div>

            <div className="bg-teal-950/50 border border-teal-700/50 rounded-xl p-3.5 space-y-1">
              <div className="flex items-center justify-between text-teal-300">
                <FiGift className="text-sm" />
                <span className="text-[10px] uppercase font-bold bg-teal-800/80 px-2 py-0.5 rounded">5 Friends</span>
              </div>
              <p className="text-xs font-bold text-white">VIP Care Box</p>
              <p className="text-[11px] text-teal-200/70">Complimentary eye care kit shipped to your door.</p>
            </div>
          </div>
        </div>

      </motion.div>
    </main>
  );
}

export default function WaitlistSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0F766E] flex items-center justify-center text-white font-bold text-lg">
        Loading waitlist status...
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
