'use client';
import { useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { ArrowLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);
  const [error, setError]     = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-8">
      <div className="w-full max-w-[360px] space-y-8">

        <div className="animate-fade-up">
          <span className="text-zinc-900 font-semibold tracking-tight text-lg">ProTasker</span>
        </div>

        {sent ? (
          <div className="space-y-4 animate-scale-in">
            <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center">
              <span className="text-lg">✉️</span>
            </div>
            <div>
              <h1 className="text-xl font-semibold text-zinc-900">Check your inbox</h1>
              <p className="text-zinc-500 text-sm mt-1">
                A reset link was generated. In development, check the backend terminal logs.
              </p>
            </div>
            <Link href="/login" className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 transition-colors">
              <ArrowLeft size={14} /> Back to login
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-2 animate-fade-up delay-100">
              <h1 className="text-2xl font-semibold text-zinc-900 tracking-tight">Reset password</h1>
              <p className="text-zinc-500 text-sm">Enter your email and we&apos;ll send a reset link.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 animate-fade-up delay-200">
              {error && (
                <div className="px-3 py-2.5 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm">{error}</div>
              )}
              <div className="space-y-1.5">
                <label htmlFor="email" className="text-sm font-medium text-zinc-700">Email address</label>
                <input
                  id="email" type="email" required value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-all focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/8"
                />
              </div>
              <button
                type="submit" disabled={loading}
                className="w-full h-10 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors disabled:opacity-60"
              >
                {loading ? 'Sending…' : 'Send reset link'}
              </button>
            </form>

            <Link href="/login" className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-700 transition-colors animate-fade-up delay-300">
              <ArrowLeft size={14} /> Back to login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
