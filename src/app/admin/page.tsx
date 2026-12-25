"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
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
  FiAlertCircle,
  FiAward,
  FiLink,
  FiTrash2,
  FiMail,
  FiSend,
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

interface TriviaEntry {
  id: number;
  referralCode: string | null;
  playerName: string | null;
  playerEmail: string | null;
  r1q1Answer: string;
  r1q2Answer: string;
  r1Score: number;
  r2q1Challenge: string;
  r2q2Action: string;
  r2q2Other: string | null;
  r2q3Value: string;
  r2q4Hesitation: string;
  createdAt: string;
}

interface TriviaStats {
  total: number;
  todayCount: number;
  linkedCount: number;
  avgScore: number;
}

type AdminTab = 'waitlist' | 'trivia';

export default function AdminDashboard() {
  const [passkey, setPasskey] = useState('');
  const [authenticatedKey, setAuthenticatedKey] = useState<string | null>(null);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('waitlist');

  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, todayCount: 0, referredCount: 0 });
  const [triviaEntries, setTriviaEntries] = useState<TriviaEntry[]>([]);
  const [triviaStats, setTriviaStats] = useState<TriviaStats>({
    total: 0,
    todayCount: 0,
    linkedCount: 0,
    avgScore: 0,
  });

  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sendingId, setSendingId] = useState<number | null>(null);
  const [sentIds, setSentIds] = useState<number[]>([]);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [bulkSending, setBulkSending] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Search & Pagination States
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedKey = sessionStorage.getItem('itoo_admin_key');
      if (storedKey) {
        setAuthenticatedKey(storedKey);
        fetchAllData(storedKey);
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
    fetchAllData(passkey.trim(), true);
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('itoo_admin_key');
    }
    setAuthenticatedKey(null);
    setEntries([]);
    setTriviaEntries([]);
    setPasskey('');
  };

  const fetchAllData = async (key: string, isInitialLogin = false) => {
    setLoading(true);
    try {
      const [waitlistRes, triviaRes] = await Promise.all([
        fetch('/api/admin/waitlist', { headers: { 'x-admin-key': key } }),
        fetch('/api/admin/trivia', { headers: { 'x-admin-key': key } }),
      ]);

      const waitlistData = await waitlistRes.json();

      if (!waitlistRes.ok || !waitlistData.success) {
        setAuthError(waitlistData.error || 'Authentication failed. Invalid secret key.');
        if (isInitialLogin) setAuthenticatedKey(null);
        setLoading(false);
        return;
      }

      setAuthenticatedKey(key);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('itoo_admin_key', key);
      }

      setEntries(waitlistData.entries || []);
      setStats(waitlistData.stats || { total: 0, todayCount: 0, referredCount: 0 });

      if (triviaRes.ok) {
        const triviaData = await triviaRes.json();
        if (triviaData.success) {
          setTriviaEntries(triviaData.entries || []);
          setTriviaStats(
            triviaData.stats || { total: 0, todayCount: 0, linkedCount: 0, avgScore: 0 }
          );
        }
      }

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
      const isTrivia = activeTab === 'trivia';
      const endpoint = isTrivia
        ? `/api/admin/export-trivia-csv?key=${encodeURIComponent(authenticatedKey)}`
        : `/api/admin/export-csv?key=${encodeURIComponent(authenticatedKey)}`;

      const res = await fetch(endpoint);
      if (!res.ok) {
        alert('Failed to generate CSV export.');
        setExporting(false);
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const dateStr = new Date().toISOString().slice(0, 10);
      a.download = isTrivia
        ? `itoo_trivia_responses_${dateStr}.csv`
        : `itoo_waitlist_export_${dateStr}.csv`;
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

  const handleDeleteWaitlist = async (item: WaitlistEntry) => {
    if (!authenticatedKey) return;
    const confirmed = window.confirm(
      `Delete waitlist signup for "${item.name}" (${item.email})? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(item.id);
    setStatusBanner(null);
    try {
      const res = await fetch(`/api/admin/waitlist?id=${item.id}`, {
        method: 'DELETE',
        headers: { 'x-admin-key': authenticatedKey },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setStatusBanner({ type: 'error', message: data.error || 'Failed to delete entry.' });
      } else {
        setStatusBanner({ type: 'success', message: `Deleted ${item.email} from waitlist.` });
        await fetchAllData(authenticatedKey);
      }
    } catch {
      setStatusBanner({ type: 'error', message: 'Network error while deleting entry.' });
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteTrivia = async (item: TriviaEntry) => {
    if (!authenticatedKey) return;
    const label = item.playerName || 'Anonymous';
    const confirmed = window.confirm(
      `Delete trivia response #${item.id} (${label})? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(item.id);
    setStatusBanner(null);
    try {
      const res = await fetch(`/api/admin/trivia?id=${item.id}`, {
        method: 'DELETE',
        headers: { 'x-admin-key': authenticatedKey },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setStatusBanner({ type: 'error', message: data.error || 'Failed to delete trivia response.' });
      } else {
        setStatusBanner({ type: 'success', message: `Deleted trivia response #${item.id}.` });
        await fetchAllData(authenticatedKey);
      }
    } catch {
      setStatusBanner({ type: 'error', message: 'Network error while deleting trivia response.' });
    } finally {
      setDeletingId(null);
    }
  };

  const handleSendSingleEmail = async (item: WaitlistEntry) => {
    if (!authenticatedKey) return;
    setSendingId(item.id);
    setStatusBanner(null);
    try {
      const res = await fetch('/api/admin/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': authenticatedKey,
        },
        body: JSON.stringify({ id: item.id }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setStatusBanner({ type: 'error', message: data.error || `Failed to send email to ${item.email}.` });
      } else {
        setSentIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
        setStatusBanner({ type: 'success', message: `Christmas email sent to ${item.email}!` });
      }
    } catch {
      setStatusBanner({ type: 'error', message: `Network error sending email to ${item.email}.` });
    } finally {
      setSendingId(null);
    }
  };

  const handleBulkSendEmail = async () => {
    if (!authenticatedKey || entries.length === 0) return;
    const confirmed = window.confirm(
      `🎄 Send the Christmas email to ALL ${entries.length} waitlist member(s)?\n\nPlease double-check that you deleted any test emails first.`
    );
    if (!confirmed) return;

    setBulkSending(true);
    setStatusBanner(null);
    try {
      const res = await fetch('/api/admin/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': authenticatedKey,
        },
        body: JSON.stringify({ sendAll: true }),
      });
      const rawText = await res.text();
      let data: {
        success?: boolean;
        error?: string;
        total?: number;
        sent?: number;
        failed?: number;
        errors?: Array<{ email: string; error: string }>;
      } = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        setStatusBanner({
          type: 'error',
          message: `Server returned status ${res.status} (non-JSON response). Check Netlify function logs.`,
        });
        return;
      }

      if (!res.ok || !data.success) {
        setStatusBanner({ type: 'error', message: data.error || 'Bulk email send failed.' });
      } else {
        const firstError = data.errors?.[0]
          ? ` — e.g. ${data.errors[0].email}: ${data.errors[0].error}`
          : '';
        const failedText =
          (data.failed ?? 0) > 0 ? ` (${data.failed} failed${firstError})` : '';
        setStatusBanner({
          type: (data.failed ?? 0) > 0 ? 'error' : 'success',
          message: `🎄 Bulk send complete: ${data.sent} / ${data.total} emails sent!${failedText}`,
        });
      }
    } catch {
      setStatusBanner({ type: 'error', message: 'Network error during bulk email send.' });
    } finally {
      setBulkSending(false);
    }
  };

  const filteredWaitlist = useMemo(() => {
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

  const filteredTrivia = useMemo(() => {
    if (!searchQuery.trim()) return triviaEntries;
    const query = searchQuery.toLowerCase().trim();
    return triviaEntries.filter(
      (item) =>
        (item.playerName && item.playerName.toLowerCase().includes(query)) ||
        (item.playerEmail && item.playerEmail.toLowerCase().includes(query)) ||
        (item.referralCode && item.referralCode.toLowerCase().includes(query)) ||
        item.r2q1Challenge.toLowerCase().includes(query) ||
        item.r2q2Action.toLowerCase().includes(query) ||
        (item.r2q2Other && item.r2q2Other.toLowerCase().includes(query)) ||
        item.r2q3Value.toLowerCase().includes(query) ||
        item.r2q4Hesitation.toLowerCase().includes(query)
    );
  }, [triviaEntries, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, pageSize, activeTab]);

  const activeListLength =
    activeTab === 'waitlist' ? filteredWaitlist.length : filteredTrivia.length;
  const totalPages = Math.max(1, Math.ceil(activeListLength / pageSize));
  const paginatedWaitlist = filteredWaitlist.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );
  const paginatedTrivia = filteredTrivia.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Login Gate
  if (!authenticatedKey) {
    return (
      <main className="min-h-screen bg-[#0F766E] text-white flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-teal-900/60 backdrop-blur-xl border border-teal-400/30 rounded-3xl p-8 shadow-2xl space-y-6"
        >
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-teal-800/80 border border-teal-400/40 flex items-center justify-center mx-auto text-teal-200">
              <FiLock size={26} />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">iTOO Admin Console</h1>
            <p className="text-xs text-teal-200/80">
              Enter your secret passkey to view waitlist signups &amp; trivia insights.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <FiKey className="absolute left-4 top-1/2 -translate-y-1/2 text-teal-300" />
              <input
                type="password"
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-0 sm:h-20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center justify-between sm:justify-start gap-3">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2 text-white font-extrabold text-2xl tracking-tight">
                <span className="bg-[#0F766E] text-white px-2 py-0.5 rounded text-lg font-black">i</span>
                <span className="font-serif">TOO</span>
              </Link>
              <span className="text-xs bg-teal-950 text-teal-300 border border-teal-800/60 px-2.5 py-1 rounded-full font-mono font-semibold flex items-center gap-1.5">
                <FiDatabase className="text-teal-400" />
                <span className="hidden sm:inline">Neon Postgres DB</span>
              </span>
            </div>

            {/* Compact mobile utility buttons */}
            <div className="flex sm:hidden items-center gap-2">
              <button
                onClick={() => fetchAllData(authenticatedKey)}
                disabled={loading}
                className="bg-teal-950 hover:bg-teal-900 border border-teal-800 text-teal-200 p-2 rounded-xl transition-colors cursor-pointer"
                title="Refresh database records"
              >
                <FiRefreshCw className={loading ? 'animate-spin' : ''} size={16} />
              </button>
              <button
                onClick={handleLogout}
                className="bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800/50 text-rose-200 p-2 rounded-xl transition-colors cursor-pointer"
                title="Log out of admin session"
              >
                <FiLogOut size={16} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <button
              onClick={() => fetchAllData(authenticatedKey)}
              disabled={loading}
              className="hidden sm:inline-flex bg-teal-950 hover:bg-teal-900 border border-teal-800 text-teal-200 p-2.5 rounded-xl transition-colors cursor-pointer"
              title="Refresh database records"
            >
              <FiRefreshCw className={loading ? 'animate-spin' : ''} size={18} />
            </button>

            <button
              onClick={handleExportCsv}
              disabled={
                exporting ||
                (activeTab === 'waitlist' ? entries.length === 0 : triviaEntries.length === 0)
              }
              className="flex-1 sm:flex-none justify-center bg-[#0F766E] hover:bg-teal-600 active:bg-teal-700 text-white font-bold px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50"
            >
              <FiDownload size={15} />
              <span className="sm:hidden">{exporting ? 'Exporting...' : 'Export CSV'}</span>
              <span className="hidden sm:inline">
                {exporting
                  ? 'Exporting...'
                  : activeTab === 'trivia'
                    ? 'Export Trivia CSV / Excel'
                    : 'Export Waitlist CSV / Excel'}
              </span>
            </button>

            {activeTab === 'waitlist' && (
              <button
                onClick={handleBulkSendEmail}
                disabled={bulkSending || entries.length === 0}
                className="flex-1 sm:flex-none justify-center bg-[#c41e3a] hover:bg-rose-700 text-white font-bold px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50"
                title="Send the Christmas email to all waitlist members"
              >
                <FiSend className={bulkSending ? 'animate-pulse' : ''} size={14} />
                <span>{bulkSending ? 'Sending...' : `Bulk Send (${entries.length})`}</span>
              </button>
            )}

            <button
              onClick={handleLogout}
              className="hidden sm:inline-flex bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800/50 text-rose-200 px-3 py-2.5 rounded-xl text-xs font-semibold items-center gap-1.5 transition-colors cursor-pointer"
              title="Log out of admin session"
            >
              <FiLogOut />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Status Notification Banner */}
        {statusBanner && (
          <div
            className={`rounded-2xl px-4 py-3 text-sm font-semibold flex items-center justify-between border ${
              statusBanner.type === 'success'
                ? 'bg-emerald-950/70 border-emerald-700 text-emerald-200'
                : 'bg-rose-950/70 border-rose-700 text-rose-200'
            }`}
          >
            <span>{statusBanner.message}</span>
            <button
              onClick={() => setStatusBanner(null)}
              className="text-xs underline opacity-80 hover:opacity-100 cursor-pointer ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="flex sm:inline-flex w-full sm:w-auto rounded-2xl bg-[#061A23] border border-teal-900/70 p-1.5 gap-1">
          <button
            onClick={() => setActiveTab('waitlist')}
            className={`flex-1 sm:flex-none justify-center px-3 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 sm:gap-2 ${
              activeTab === 'waitlist'
                ? 'bg-[#0F766E] text-white shadow'
                : 'text-teal-300 hover:text-white'
            }`}
          >
            <FiUsers size={15} />
            <span className="sm:hidden">Waitlist</span>
            <span className="hidden sm:inline">Waitlist Signups</span>
            <span className="text-[11px] font-mono bg-black/25 px-2 py-0.5 rounded-full">
              {stats.total}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('trivia')}
            className={`flex-1 sm:flex-none justify-center px-3 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 sm:gap-2 ${
              activeTab === 'trivia'
                ? 'bg-[#c41e3a] text-white shadow'
                : 'text-teal-300 hover:text-white'
            }`}
          >
            <span>🎄</span>
            <span className="sm:hidden">Trivia</span>
            <span className="hidden sm:inline">Trivia Responses</span>
            <span className="text-[11px] font-mono bg-black/25 px-2 py-0.5 rounded-full">
              {triviaStats.total}
            </span>
          </button>
        </div>

        {/* Summary Cards */}
        {activeTab === 'waitlist' ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6">
            <div className="bg-[#061A23] border border-teal-900/60 rounded-2xl p-4 sm:p-6 flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <p className="text-[11px] sm:text-xs uppercase tracking-wider text-teal-400 font-semibold">Total Waitlist Signups</p>
                <p className="text-3xl sm:text-4xl font-extrabold font-mono text-white">{stats.total}</p>
              </div>
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-teal-950 border border-teal-800/80 flex items-center justify-center text-teal-300">
                <FiUsers size={22} />
              </div>
            </div>

            <div className="bg-[#061A23] border border-teal-900/60 rounded-2xl p-4 sm:p-6 flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <p className="text-[11px] sm:text-xs uppercase tracking-wider text-emerald-400 font-semibold">Registered Today</p>
                <p className="text-3xl sm:text-4xl font-extrabold font-mono text-emerald-300">+{stats.todayCount}</p>
              </div>
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-emerald-950/80 border border-emerald-800/80 flex items-center justify-center text-emerald-300">
                <FiUserPlus size={22} />
              </div>
            </div>

            <div className="bg-[#061A23] border border-teal-900/60 rounded-2xl p-4 sm:p-6 flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <p className="text-[11px] sm:text-xs uppercase tracking-wider text-cyan-400 font-semibold">Referral Invites</p>
                <p className="text-3xl sm:text-4xl font-extrabold font-mono text-cyan-300">{stats.referredCount}</p>
              </div>
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-cyan-950/80 border border-cyan-800/80 flex items-center justify-center text-cyan-300">
                <FiShare2 size={22} />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            <div className="bg-[#061A23] border border-teal-900/60 rounded-2xl p-4 sm:p-6 flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <p className="text-[10px] sm:text-xs uppercase tracking-wider text-rose-300 font-semibold">Players</p>
                <p className="text-2xl sm:text-4xl font-extrabold font-mono text-white">{triviaStats.total}</p>
              </div>
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-rose-950/60 border border-rose-800/60 flex items-center justify-center text-rose-300">
                <FiUsers size={18} />
              </div>
            </div>

            <div className="bg-[#061A23] border border-teal-900/60 rounded-2xl p-4 sm:p-6 flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <p className="text-[10px] sm:text-xs uppercase tracking-wider text-emerald-400 font-semibold">Today</p>
                <p className="text-2xl sm:text-4xl font-extrabold font-mono text-emerald-300">+{triviaStats.todayCount}</p>
              </div>
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-emerald-950/80 border border-emerald-800/80 flex items-center justify-center text-emerald-300">
                <FiUserPlus size={18} />
              </div>
            </div>

            <div className="bg-[#061A23] border border-teal-900/60 rounded-2xl p-4 sm:p-6 flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <p className="text-[10px] sm:text-xs uppercase tracking-wider text-amber-300 font-semibold">Avg Score</p>
                <p className="text-2xl sm:text-4xl font-extrabold font-mono text-amber-300">{triviaStats.avgScore}<span className="text-sm sm:text-lg text-amber-200/70">/2</span></p>
              </div>
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-amber-950/50 border border-amber-800/60 flex items-center justify-center text-amber-300">
                <FiAward size={18} />
              </div>
            </div>

            <div className="bg-[#061A23] border border-teal-900/60 rounded-2xl p-4 sm:p-6 flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <p className="text-[10px] sm:text-xs uppercase tracking-wider text-cyan-400 font-semibold">Linked</p>
                <p className="text-2xl sm:text-4xl font-extrabold font-mono text-cyan-300">{triviaStats.linkedCount}</p>
              </div>
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-cyan-950/80 border border-cyan-800/80 flex items-center justify-center text-cyan-300">
                <FiLink size={18} />
              </div>
            </div>
          </div>
        )}

        {/* Table Card */}
        <div className="bg-[#061A23] border border-teal-900/60 rounded-3xl overflow-hidden shadow-lg">
          {/* Search & Page Size Bar */}
          <div className="p-4 sm:p-6 border-b border-teal-950 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeTab === 'trivia'
                    ? 'Search players, answers, or ref codes...'
                    : 'Search name, email, or referral code...'
                }
                className="w-full h-11 pl-10 pr-4 bg-teal-950/70 border border-teal-800/70 rounded-xl text-sm text-white placeholder-teal-400/60 focus:outline-none focus:border-teal-400"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-teal-300">
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="bg-teal-950 border border-teal-800 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>

          {/* Data Table (Desktop) & Card List (Mobile) */}
          <div className="md:hidden divide-y divide-teal-950/80">
            {activeTab === 'waitlist' ? (
              paginatedWaitlist.length === 0 ? (
                <div className="py-12 px-4 text-center text-teal-400 text-sm">
                  {loading ? 'Loading records...' : 'No matching waitlist records found.'}
                </div>
              ) : (
                paginatedWaitlist.map((item) => {
                  const globalRank = entries.length - entries.findIndex((e) => e.id === item.id);
                  const dateFormatted = new Date(item.createdAt).toLocaleString();
                  const isSending = sendingId === item.id;
                  const isSent = sentIds.includes(item.id);
                  const isDeleting = deletingId === item.id;
                  return (
                    <div key={item.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-teal-400 font-bold">
                              #{globalRank > 0 ? globalRank : item.id}
                            </span>
                            <span className="font-semibold text-white truncate">{item.name}</span>
                          </div>
                          <button
                            onClick={() => copyToClipboard(item.email, `m-email-${item.id}`)}
                            className="mt-0.5 flex items-center gap-1.5 text-xs font-mono text-teal-200 break-all text-left cursor-pointer"
                          >
                            <span>{item.email}</span>
                            {copiedId === `m-email-${item.id}` ? (
                              <FiCheck className="text-emerald-400 shrink-0" size={12} />
                            ) : (
                              <FiCopy className="text-teal-400 shrink-0" size={12} />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="bg-teal-950 border border-teal-800 text-teal-200 font-mono px-2 py-0.5 rounded">
                          Ref: {item.referralCode}
                        </span>
                        {item.referredBy ? (
                          <span className="bg-cyan-950/80 border border-cyan-800 text-cyan-200 font-mono px-2 py-0.5 rounded">
                            By: {item.referredBy}
                          </span>
                        ) : (
                          <span className="text-teal-500 italic">Direct</span>
                        )}
                        <span className="text-teal-300/70 ml-auto">{dateFormatted}</span>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => handleSendSingleEmail(item)}
                          disabled={isSending || bulkSending}
                          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                            isSent
                              ? 'bg-emerald-950/80 border-emerald-700 text-emerald-300'
                              : 'bg-teal-950 hover:bg-teal-800 border-teal-700 text-teal-200'
                          }`}
                        >
                          {isSending ? (
                            <FiRefreshCw className="animate-spin" size={13} />
                          ) : isSent ? (
                            <FiCheck size={13} />
                          ) : (
                            <FiMail size={13} />
                          )}
                          <span>{isSending ? 'Sending...' : isSent ? 'Sent' : 'Send Email'}</span>
                        </button>
                        <button
                          onClick={() => handleDeleteWaitlist(item)}
                          disabled={isDeleting || bulkSending}
                          className="inline-flex items-center justify-center px-3 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-800 border border-rose-800/60 text-rose-300 hover:text-white transition-colors cursor-pointer disabled:opacity-50 text-xs font-semibold gap-1.5"
                        >
                          {isDeleting ? (
                            <FiRefreshCw className="animate-spin" size={13} />
                          ) : (
                            <FiTrash2 size={13} />
                          )}
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )
            ) : paginatedTrivia.length === 0 ? (
              <div className="py-12 px-4 text-center text-teal-400 text-sm">
                {loading ? 'Loading trivia responses...' : 'No trivia responses yet.'}
              </div>
            ) : (
              paginatedTrivia.map((item) => {
                const dateFormatted = new Date(item.createdAt).toLocaleString();
                const isDeleting = deletingId === item.id;
                return (
                  <div key={item.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-white truncate">
                          {item.playerName || 'Anonymous'}
                        </div>
                        {item.playerEmail && (
                          <div className="text-[11px] font-mono text-teal-300 break-all">
                            {item.playerEmail}
                          </div>
                        )}
                        {item.referralCode && (
                          <span className="mt-1 inline-block bg-teal-950 border border-teal-800 text-teal-200 font-mono px-1.5 py-0.5 rounded text-[10px]">
                            {item.referralCode}
                          </span>
                        )}
                      </div>
                      <span
                        className={`shrink-0 inline-block font-mono font-bold px-2.5 py-1 rounded-full text-xs border ${
                          item.r1Score === 2
                            ? 'bg-emerald-950/80 border-emerald-700 text-emerald-300'
                            : 'bg-amber-950/60 border-amber-700 text-amber-300'
                        }`}
                      >
                        {item.r1Score}/2
                      </span>
                    </div>

                    <div className="space-y-2 text-xs bg-teal-950/40 border border-teal-900/60 rounded-xl p-3">
                      <div>
                        <span className="text-teal-400 font-semibold">R1:</span>{' '}
                        <span className="text-slate-200">
                          Q1: {item.r1q1Answer} · Q2: {item.r1q2Answer}
                        </span>
                      </div>
                      <div>
                        <span className="text-teal-400 font-semibold block">Challenge</span>
                        <span className="text-slate-200">{item.r2q1Challenge}</span>
                      </div>
                      <div>
                        <span className="text-teal-400 font-semibold block">Typical Action</span>
                        <span className="text-slate-200">{item.r2q2Action}</span>
                        {item.r2q2Other && (
                          <div className="text-amber-200 italic mt-0.5">
                            &ldquo;{item.r2q2Other}&rdquo;
                          </div>
                        )}
                      </div>
                      <div>
                        <span className="text-teal-400 font-semibold block">Most Valuable</span>
                        <span className="text-slate-200">{item.r2q3Value}</span>
                      </div>
                      <div>
                        <span className="text-teal-400 font-semibold block">Hesitation</span>
                        <span className="text-slate-200">{item.r2q4Hesitation}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-teal-300/70">{dateFormatted}</span>
                      <button
                        onClick={() => handleDeleteTrivia(item)}
                        disabled={isDeleting}
                        className="inline-flex items-center justify-center px-3 py-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-800 border border-rose-800/60 text-rose-300 hover:text-white transition-colors cursor-pointer disabled:opacity-50 text-xs font-semibold gap-1.5"
                      >
                        {isDeleting ? (
                          <FiRefreshCw className="animate-spin" size={13} />
                        ) : (
                          <FiTrash2 size={13} />
                        )}
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="hidden md:block overflow-x-auto">
            {activeTab === 'waitlist' ? (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-teal-950/60 text-teal-300 text-xs uppercase tracking-wider border-b border-teal-900">
                    <th className="py-3.5 px-4">Rank</th>
                    <th className="py-3.5 px-4">Name</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Referral Code</th>
                    <th className="py-3.5 px-4">Referred By</th>
                    <th className="py-3.5 px-4">Joined Date</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-950/80">
                  {paginatedWaitlist.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-teal-400 text-sm">
                        {loading ? 'Loading records...' : 'No matching waitlist records found.'}
                      </td>
                    </tr>
                  ) : (
                    paginatedWaitlist.map((item) => {
                      const globalRank = entries.length - entries.findIndex((e) => e.id === item.id);
                      const dateFormatted = new Date(item.createdAt).toLocaleString();
                      const isSending = sendingId === item.id;
                      const isSent = sentIds.includes(item.id);
                      const isDeleting = deletingId === item.id;
                      return (
                        <tr key={item.id} className="hover:bg-teal-950/40 transition-colors group">
                          <td className="py-3.5 px-4 font-mono text-teal-400 font-bold">
                            #{globalRank > 0 ? globalRank : item.id}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-white">{item.name}</td>
                          <td className="py-3.5 px-4 font-mono text-teal-200">
                            <div className="flex items-center gap-2">
                              <span>{item.email}</span>
                              <button
                                onClick={() => copyToClipboard(item.email, `email-${item.id}`)}
                                className="opacity-0 group-hover:opacity-100 text-teal-400 hover:text-white transition-opacity p-1"
                                title="Copy email"
                              >
                                {copiedId === `email-${item.id}` ? (
                                  <FiCheck className="text-emerald-400" />
                                ) : (
                                  <FiCopy />
                                )}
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
                          <td className="py-3.5 px-4 whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                onClick={() => handleSendSingleEmail(item)}
                                disabled={isSending || bulkSending}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                                  isSent
                                    ? 'bg-emerald-950/80 border-emerald-700 text-emerald-300'
                                    : 'bg-teal-950 hover:bg-teal-800 border-teal-700 text-teal-200'
                                }`}
                                title="Send Christmas email to this user"
                              >
                                {isSending ? (
                                  <FiRefreshCw className="animate-spin" size={13} />
                                ) : isSent ? (
                                  <FiCheck size={13} />
                                ) : (
                                  <FiMail size={13} />
                                )}
                                <span>{isSending ? 'Sending...' : isSent ? 'Sent' : 'Send'}</span>
                              </button>
                              <button
                                onClick={() => handleDeleteWaitlist(item)}
                                disabled={isDeleting || bulkSending}
                                className="inline-flex items-center justify-center p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-800 border border-rose-800/60 text-rose-300 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                                title="Delete waitlist entry"
                              >
                                {isDeleting ? (
                                  <FiRefreshCw className="animate-spin" size={14} />
                                ) : (
                                  <FiTrash2 size={14} />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-teal-950/60 text-teal-300 text-[11px] uppercase tracking-wider border-b border-teal-900">
                    <th className="py-3.5 px-4">Player</th>
                    <th className="py-3.5 px-4">R1 Score</th>
                    <th className="py-3.5 px-4">Biggest Challenge</th>
                    <th className="py-3.5 px-4">Typical Action</th>
                    <th className="py-3.5 px-4">Most Valuable Service</th>
                    <th className="py-3.5 px-4">Hesitation</th>
                    <th className="py-3.5 px-4">Submitted</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-950/80">
                  {paginatedTrivia.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-teal-400 text-sm">
                        {loading ? 'Loading trivia responses...' : 'No trivia responses yet.'}
                      </td>
                    </tr>
                  ) : (
                    paginatedTrivia.map((item) => {
                      const dateFormatted = new Date(item.createdAt).toLocaleString();
                      const isDeleting = deletingId === item.id;
                      return (
                        <tr key={item.id} className="hover:bg-teal-950/40 transition-colors align-top">
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-semibold text-white">
                              {item.playerName || 'Anonymous'}
                            </div>
                            {item.playerEmail && (
                              <div className="text-[11px] font-mono text-teal-300">{item.playerEmail}</div>
                            )}
                            {item.referralCode && (
                              <span className="mt-1 inline-block bg-teal-950 border border-teal-800 text-teal-200 font-mono px-1.5 py-0.5 rounded text-[10px]">
                                {item.referralCode}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-block font-mono font-bold px-2.5 py-1 rounded-full text-xs border ${
                                item.r1Score === 2
                                  ? 'bg-emerald-950/80 border-emerald-700 text-emerald-300'
                                  : 'bg-amber-950/60 border-amber-700 text-amber-300'
                              }`}
                            >
                              {item.r1Score}/2
                            </span>
                            <div className="text-[10px] text-slate-400 mt-1">
                              Q1: {item.r1q1Answer} · Q2: {item.r1q2Answer}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-slate-200 min-w-[170px]">
                            {item.r2q1Challenge}
                          </td>
                          <td className="py-3.5 px-4 text-slate-200 min-w-[170px]">
                            <div>{item.r2q2Action}</div>
                            {item.r2q2Other && (
                              <div className="text-[11px] text-amber-200 mt-1 italic">
                                &ldquo;{item.r2q2Other}&rdquo;
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-slate-200 min-w-[180px]">
                            {item.r2q3Value}
                          </td>
                          <td className="py-3.5 px-4 text-slate-200 min-w-[170px]">
                            {item.r2q4Hesitation}
                          </td>
                          <td className="py-3.5 px-4 text-[11px] text-teal-300/80 whitespace-nowrap">
                            {dateFormatted}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap text-right">
                            <button
                              onClick={() => handleDeleteTrivia(item)}
                              disabled={isDeleting}
                              className="inline-flex items-center justify-center p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-800 border border-rose-800/60 text-rose-300 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                              title="Delete trivia response"
                            >
                              {isDeleting ? (
                                <FiRefreshCw className="animate-spin" size={14} />
                              ) : (
                                <FiTrash2 size={14} />
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination Controls Bar */}
          <div className="p-4 sm:p-6 border-t border-teal-950 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-teal-300">
            <div>
              Showing items{' '}
              <strong className="text-white">
                {activeListLength === 0 ? 0 : (currentPage - 1) * pageSize + 1}
              </strong>{' '}
              to{' '}
              <strong className="text-white">
                {Math.min(currentPage * pageSize, activeListLength)}
              </strong>{' '}
              of <strong className="text-white">{activeListLength}</strong>
            </div>

            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="p-2 rounded-lg bg-teal-950 border border-teal-900 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-teal-900 transition-colors cursor-pointer"
                title="First Page"
              >
                <FiChevronsLeft size={16} />
              </button>
              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg bg-teal-950 border border-teal-900 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-teal-900 transition-colors cursor-pointer"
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
                className="p-2 rounded-lg bg-teal-950 border border-teal-900 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-teal-900 transition-colors cursor-pointer"
                title="Next Page"
              >
                <FiChevronRight size={16} />
              </button>
              <button
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage >= totalPages}
                className="p-2 rounded-lg bg-teal-950 border border-teal-900 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-teal-900 transition-colors cursor-pointer"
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
