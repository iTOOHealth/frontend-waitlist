"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiLock,
  FiKey,
  FiDownload,
  FiSearch,
  FiRefreshCw,
  FiLogOut,
  FiUsers,
  FiUserPlus,
  FiShare2,
  FiChevronLeft,
  FiChevronRight,
  FiChevronsLeft,
  FiChevronsRight,
  FiCopy,
  FiCheck,
  FiDatabase,
  FiAlertCircle
} from 'react-icons/fi';

interface WaitlistEntry {
  id: number;
  name: string;
  email: string;
  referralCode: string;
  referredBy: string | null;
  createdAt: string;
}

interface Stats {
  total: number;
  todayCount: number;
  referredCount: number;
}

export default function AdminDashboard() {
  const [passkey, setPasskey] = useState('');
  const [authenticatedKey, setAuthenticatedKey] = useState<string | null>(null);
  const [authError, setAuthError] = useState('');
  
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, todayCount: 0, referredCount: 0 });
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Search & Pagination States
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Auto-login from sessionStorage if passkey was already verified
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedKey = sessionStorage.getItem('itoo_admin_key');
      if (storedKey) {
        setAuthenticatedKey(storedKey);
        fetchWaitlistData(storedKey);
      }
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passkey.trim()) {
      setAuthError('Please enter the Admin Secret Key.');
      return;
    }

    setAuthError('');
    const key = passkey.trim();
    fetchWaitlistData(key, true);
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('itoo_admin_key');
    }
    setAuthenticatedKey(null);
    setEntries([]);
    setPasskey('');
  };

  const fetchWaitlistData = async (key: string, isInitialLogin = false) => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/waitlist', {
        headers: { 'x-admin-key': key },
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setAuthError(data.error || 'Authentication failed. Invalid secret key.');
        if (isInitialLogin) setAuthenticatedKey(null);
        setLoading(false);
        return;
      }

      setAuthenticatedKey(key);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('itoo_admin_key', key);
      }

      setEntries(data.entries || []);
      setStats(data.stats || { total: 0, todayCount: 0, referredCount: 0 });
      setLoading(false);

    } catch (err) {
      console.error('Failed to load admin data:', err);
      setAuthError('Network error connecting to database.');
      setLoading(false);
    }
  };

  const handleExportCsv = async () => {
    if (!authenticatedKey) return;
    setExporting(true);
    try {
      const res = await fetch(`/api/admin/export-csv?key=${encodeURIComponent(authenticatedKey)}`);
      if (!res.ok) {
        alert('Failed to generate CSV export.');
        setExporting(false);
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `itoo_waitlist_export_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setExporting(false);
    } catch (err) {
      console.error('Export error:', err);
      alert('Error downloading CSV file.');
      setExporting(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filtered & Paginated Entries computation
  const filteredEntries = useMemo(() => {
    if (!searchQuery.trim()) return entries;
    const query = searchQuery.toLowerCase().trim();
    return entries.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query) ||
        item.referralCode.toLowerCase().includes(query) ||
        (item.referredBy && item.referredBy.toLowerCase().includes(query))
    );
  }, [entries, searchQuery]);

  // Reset pagination when search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / pageSize));
  const paginatedEntries = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredEntries.slice(start, start + pageSize);
  }, [filteredEntries, currentPage, pageSize]);

  // Lock Screen view when unauthenticated
  if (!authenticatedKey) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-[#0F766E] via-[#0E6C65] to-[#040E14] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-teal-300/30 rounded-3xl p-8 shadow-2xl text-white text-center space-y-6"
        >
          <div className="w-16 h-16 bg-teal-400/20 border border-teal-300/40 rounded-full flex items-center justify-center mx-auto text-teal-300">
            <FiLock size={32} />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold font-serif">iTOO Admin Portal</h1>
            <p className="text-xs text-teal-100/80">
              Enter your Admin Secret Key to access the live waitlist database & CSV export route.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-teal-300">
                <FiKey />
              </div>
              <input
                type="password"
                required
                value={passkey}
                onChange={(e) => {
                  setPasskey(e.target.value);
                  if (authError) setAuthError('');
                }}
                placeholder="Enter Secret Passkey..."
                className="w-full h-12 pl-11 pr-4 bg-teal-950/80 text-white placeholder-teal-300/50 rounded-xl border border-teal-500/50 focus:border-white focus:outline-none text-sm font-mono"
              />
            </div>

            {authError && (
              <div className="flex items-center gap-2 text-rose-300 text-xs font-medium bg-rose-950/50 border border-rose-500/40 p-2.5 rounded-lg">
                <FiAlertCircle className="shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-white hover:bg-teal-50 text-[#0F766E] font-bold rounded-xl transition-all shadow-lg hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <FiRefreshCw className="animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>Unlock Admin Dashboard</span>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-teal-500/20 text-center">
            <Link href="/" className="text-xs text-teal-200 hover:text-white underline">
              ← Return to Main Website
            </Link>
          </div>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#040E14] text-white font-sans pb-16">
      
      {/* Admin Navigation Bar */}
      <header className="bg-[#061A23] border-b border-teal-950 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 text-white font-extrabold text-2xl tracking-tight">
              <span className="bg-[#0F766E] text-white px-2 py-0.5 rounded text-lg font-black">i</span>
              <span className="font-serif">TOO</span>
            </Link>
            <span className="text-xs bg-teal-950 text-teal-300 border border-teal-800/60 px-2.5 py-1 rounded-full font-mono font-semibold flex items-center gap-1.5">
              <FiDatabase className="text-teal-400" />
              <span>Neon Postgres DB</span>
            </span>
          </div>

          <div className="flex items-center space-x-3">
            
            {/* Refresh Button */}
            <button
              onClick={() => fetchWaitlistData(authenticatedKey)}
              disabled={loading}
              className="bg-teal-950 hover:bg-teal-900 border border-teal-800 text-teal-200 p-2.5 rounded-xl transition-colors cursor-pointer"
              title="Refresh database records"
            >
              <FiRefreshCw className={loading ? 'animate-spin' : ''} size={18} />
            </button>

            {/* 1-Click CSV Export Button */}
            <button
              onClick={handleExportCsv}
              disabled={exporting || entries.length === 0}
              className="bg-[#0F766E] hover:bg-teal-600 active:bg-teal-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50"
            >
              <FiDownload size={16} />
              <span>{exporting ? 'Exporting...' : 'Export to CSV / Excel'}</span>
            </button>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800/50 text-rose-200 px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Log out of admin session"
            >
              <FiLogOut />
              <span className="hidden sm:inline">Logout</span>
            </button>

          </div>

        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* Metric Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          
          <div className="bg-[#061A23] border border-teal-900/60 rounded-2xl p-6 flex items-center justify-between shadow-sm">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wider text-teal-400 font-semibold">Total Waitlist Signups</p>
              <p className="text-4xl font-extrabold font-mono text-white">{stats.total}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-teal-950 border border-teal-800/80 flex items-center justify-center text-teal-300">
              <FiUsers size={24} />
            </div>
          </div>

          <div className="bg-[#061A23] border border-teal-900/60 rounded-2xl p-6 flex items-center justify-between shadow-sm">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">Registered Today</p>
              <p className="text-4xl font-extrabold font-mono text-emerald-300">+{stats.todayCount}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-950/80 border border-emerald-800/80 flex items-center justify-center text-emerald-300">
              <FiUserPlus size={24} />
            </div>
          </div>

          <div className="bg-[#061A23] border border-teal-900/60 rounded-2xl p-6 flex items-center justify-between shadow-sm">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wider text-cyan-400 font-semibold">Referral Invites</p>
              <p className="text-4xl font-extrabold font-mono text-cyan-300">{stats.referredCount}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-cyan-950/80 border border-cyan-800/80 flex items-center justify-center text-cyan-300">
              <FiShare2 size={24} />
            </div>
          </div>

        </div>

        {/* Data Table Container */}
        <div className="bg-[#061A23] border border-teal-900/60 rounded-2xl shadow-xl overflow-hidden space-y-4">
          
          {/* Controls Bar: Search & Page Size */}
          <div className="p-4 sm:p-6 border-b border-teal-950 flex flex-col sm:flex-row items-center justify-between gap-4">
            
            {/* Real-time Search Box */}
            <div className="relative w-full sm:w-80">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-teal-400">
                <FiSearch />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, email, ref code..."
                className="w-full h-10 pl-10 pr-4 bg-teal-950/60 border border-teal-900 rounded-xl text-xs sm:text-sm text-white placeholder-teal-500 focus:border-teal-400 focus:outline-none"
              />
            </div>

            {/* Page Size & Stats Summary */}
            <div className="flex items-center space-x-4 w-full sm:w-auto justify-between sm:justify-end text-xs text-teal-300">
              <span>
                Showing <strong>{filteredEntries.length}</strong> {filteredEntries.length === 1 ? 'entry' : 'entries'}
              </span>

              <div className="flex items-center gap-2">
                <label className="text-teal-400">Rows per page:</label>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="bg-teal-950 border border-teal-900 text-teal-200 text-xs rounded-lg px-2.5 py-1 focus:outline-none"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>

          </div>

          {/* Responsive Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-teal-100">
              <thead className="bg-teal-950/80 text-teal-300 uppercase tracking-wider text-[11px] border-b border-teal-900">
                <tr>
                  <th className="py-3.5 px-4 font-bold">Rank / ID</th>
                  <th className="py-3.5 px-4 font-bold">Full Name</th>
                  <th className="py-3.5 px-4 font-bold">Email Address</th>
                  <th className="py-3.5 px-4 font-bold">Referral Code</th>
                  <th className="py-3.5 px-4 font-bold">Referred By</th>
                  <th className="py-3.5 px-4 font-bold">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal-950/60 font-sans">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-teal-400">
                      <FiRefreshCw className="animate-spin text-2xl mx-auto mb-2" />
                      <span>Loading waitlist data from database...</span>
                    </td>
                  </tr>
                ) : paginatedEntries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-teal-400 font-medium">
                      No waitlist entries found matching your search.
                    </td>
                  </tr>
                ) : (
                  paginatedEntries.map((item, idx) => {
                    const globalRank = entries.findIndex((e) => e.id === item.id) + 1;
                    const dateFormatted = item.createdAt
                      ? new Date(item.createdAt).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })
                      : 'N/A';

                    return (
                      <tr key={item.id} className="hover:bg-teal-950/40 transition-colors group">
                        <td className="py-3.5 px-4 font-mono text-teal-400 font-bold">
                          #{globalRank > 0 ? globalRank : item.id}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-white">
                          {item.name}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-teal-200">
                          <div className="flex items-center gap-2">
                            <span>{item.email}</span>
                            <button
                              onClick={() => copyToClipboard(item.email, `email-${item.id}`)}
                              className="opacity-0 group-hover:opacity-100 text-teal-400 hover:text-white transition-opacity p-1"
                              title="Copy email"
                            >
                              {copiedId === `email-${item.id}` ? <FiCheck className="text-emerald-400" /> : <FiCopy />}
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="bg-teal-950 border border-teal-800 text-teal-200 font-mono px-2.5 py-1 rounded text-xs">
                            {item.referralCode}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-teal-300">
                          {item.referredBy ? (
                            <span className="bg-cyan-950/80 border border-cyan-800 text-cyan-200 font-mono px-2 py-0.5 rounded text-[11px]">
                              {item.referredBy}
                            </span>
                          ) : (
                            <span className="text-teal-500 italic">Direct</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-teal-300/80 whitespace-nowrap">
                          {dateFormatted}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls Bar */}
          <div className="p-4 sm:p-6 border-t border-teal-950 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-teal-300">
            <div>
              Showing items{' '}
              <strong className="text-white">
                {filteredEntries.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
              </strong>{' '}
              to{' '}
              <strong className="text-white">
                {Math.min(currentPage * pageSize, filteredEntries.length)}
              </strong>{' '}
              of <strong className="text-white">{filteredEntries.length}</strong>
            </div>

            {/* Page Buttons */}
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="p-2 rounded-lg bg-teal-950 border border-teal-900 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-teal-900 transition-colors"
                title="First Page"
              >
                <FiChevronsLeft size={16} />
              </button>
              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg bg-teal-950 border border-teal-900 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-teal-900 transition-colors"
                title="Previous Page"
              >
                <FiChevronLeft size={16} />
              </button>

              <span className="px-3 py-1 bg-teal-900/60 border border-teal-800 rounded-lg text-white font-mono text-xs">
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={currentPage >= totalPages}
                className="p-2 rounded-lg bg-teal-950 border border-teal-900 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-teal-900 transition-colors"
                title="Next Page"
              >
                <FiChevronRight size={16} />
              </button>
              <button
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage >= totalPages}
                className="p-2 rounded-lg bg-teal-950 border border-teal-900 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-teal-900 transition-colors"
                title="Last Page"
              >
                <FiChevronsRight size={16} />
              </button>
            </div>
          </div>

        </div>

      </div>
    </main>
  );
}
