"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MdOutlinePerson2, MdOutlineMail } from "react-icons/md";
import { FiLoader } from "react-icons/fi";

const Form = () => {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [referredBy, setReferredBy] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Read ?ref=... query parameter from URL on client mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get('ref');
      if (ref) setReferredBy(ref);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          referredBy,
        }),
      });

      const data = await res.json();

      if (!data.success) {
        setError(data.error || 'Something went wrong. Please try again.');
        setLoading(false);
        return;
      }

      // Redirect to dedicated Success Page with referral code, position, and name
      const successUrl = `/success?ref=${encodeURIComponent(data.referralCode)}&pos=${data.position}&name=${encodeURIComponent(data.name)}${data.isExisting ? '&existing=true' : ''}`;
      router.push(successUrl);

    } catch (err) {
      console.error('Waitlist submission failed:', err);
      setError('Network error. Please check your connection and try again.');
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto mt-6">
      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        
        {/* Full Name Input */}
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-teal-700/70 group-focus-within:text-[#0F766E] transition-colors">
            <MdOutlinePerson2 className="text-xl" />
          </div>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            placeholder="Full Name"
            className="w-full h-14 pl-12 pr-4 bg-white text-gray-900 placeholder-gray-400 font-medium rounded-xl border-2 border-teal-200/80 focus:border-white focus:ring-4 focus:ring-teal-400/30 focus:outline-none transition-all shadow-sm text-base"
          />
        </div>

        {/* Email Address Input */}
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-teal-700/70 group-focus-within:text-[#0F766E] transition-colors">
            <MdOutlineMail className="text-xl" />
          </div>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError('');
            }}
            placeholder="Email Address"
            className="w-full h-14 pl-12 pr-4 bg-white text-gray-900 placeholder-gray-400 font-medium rounded-xl border-2 border-teal-200/80 focus:border-white focus:ring-4 focus:ring-teal-400/30 focus:outline-none transition-all shadow-sm text-base"
          />
        </div>

        {error && (
          <p className="text-amber-200 text-xs font-semibold px-2 animate-fadeIn">
            {error}
          </p>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full h-14 bg-white text-[#0F766E] hover:bg-teal-50 active:bg-teal-100 font-bold text-lg rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-80 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <FiLoader className="animate-spin text-xl text-[#0F766E]" />
              <span>Joining waitlist...</span>
            </>
          ) : (
            <span>Join waitlist</span>
          )}
        </button>
      </form>
    </div>
  );
};

export default Form;
