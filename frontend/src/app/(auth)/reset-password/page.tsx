'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { ArrowLeft } from 'lucide-react';

function ResetForm() {
  const searchParams = useSearchParams();
  const router       = useRouter();
  const token        = searchParams.get('token');

  const [newPassword, setNewPassword]         = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading]                 = useState(false);
  const [success, setSuccess]                 = useState(false);
  const [error, setError]                     = useState('');

  useEffect(() => { if (!token) setError('Invalid or missing token. Please request a new link.'); }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) { setError('Passwords do not match.'); return; }
    if (newPassword.length < 6)          { setError('Password must be at least 6 characters.'); return; }
    setLoading(true); setError('');
    try {
      await api.post('/auth/reset-password', { token, newPassword });
      setSuccess(true);
      setTimeout(() => router.push('/login'), 2500);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.response?.data?.error || 'Link expired. Please request a new one.');
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div className="space-y-4 animate-scale-in">
      <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center text-lg">✓</div>
      <div>
        <h1 className="text-xl font-semibold text-zinc-900">Password updated</h1>
        <p className="text-zinc-500 text-sm mt-1">Redirecting you to login…</p>
      </div>
    </div>
  );

  return (
    <>
      <div className="space-y-2 animate-fade-up delay-100">
        <h1 className="text-2xl font-semibold text-zinc-900 tracking-tight">New password</h1>
        <p className="text-zinc-500 text-sm">Choose a strong password for your account.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 animate-fade-up delay-200">
        {error && <div className="px-3 py-2.5 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm">{error}</div>}
        {[
          { id: 'np', label: 'New password',     val: newPassword,     set: setNewPassword },
          { id: 'cp', label: 'Confirm password', val: confirmPassword, set: setConfirmPassword },
        ].map(f => (
          <div key={f.id} className="space-y-1.5">
            <label htmlFor={f.id} className="text-sm font-medium text-zinc-700">{f.label}</label>
            <input
              id={f.id} type="password" required disabled={!token}
              value={f.val} onChange={e => f.set(e.target.value)}
              placeholder="••••••••"
              className="w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-all focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/8 disabled:opacity-50"
            />
          </div>
        ))}
        <button
          type="submit" disabled={loading || !token}
          className="w-full h-10 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors disabled:opacity-60"
        >
          {loading ? 'Updating…' : 'Set new password'}
        </button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-8">
      <div className="w-full max-w-[360px] space-y-8">
        <div className="animate-fade-up">
          <span className="text-zinc-900 font-semibold tracking-tight text-lg">ProTasker</span>
        </div>
        <Suspense fallback={<div className="h-32 animate-pulse rounded-xl bg-zinc-100" />}>
          <ResetForm />
        </Suspense>
        <Link href="/login" className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-700 transition-colors animate-fade-up delay-300">
          <ArrowLeft size={14} /> Back to login
        </Link>
      </div>
    </div>
  );
}
