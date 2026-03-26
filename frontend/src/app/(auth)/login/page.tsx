'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

export default function LoginPage() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const router  = useRouter();
  const setAuth = useAuthStore(s => s.setAuth);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setAuth(data.user, data.accessToken);
      router.push('/workspaces');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="noise min-h-screen bg-[#fafafa] flex">
      {/* Left panel — brand */}
      <div className="hidden lg:flex flex-col justify-between w-[420px] shrink-0 bg-zinc-950 p-12 relative overflow-hidden">
        {/* Subtle grid */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.5) 1px,transparent 1px)', backgroundSize: '40px 40px' }}
        />
        <div className="relative z-10">
          <span className="text-white font-semibold tracking-tight text-lg">ProTasker</span>
        </div>
        <div className="relative z-10 space-y-6 animate-fade-up">
          <blockquote className="text-white/80 text-xl font-light leading-relaxed">
            &ldquo;The best teams move fast, stay aligned, and actually ship.&rdquo;
          </blockquote>
          <div>
            <p className="text-white text-sm font-medium">ProTasker Team</p>
            <p className="text-white/40 text-sm">Task management, reimagined.</p>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-[360px] space-y-8">

          {/* Logo (mobile) */}
          <div className="lg:hidden animate-fade-up">
            <span className="text-zinc-900 font-semibold tracking-tight text-lg">ProTasker</span>
          </div>

          <div className="space-y-2 animate-fade-up delay-100">
            <h1 className="text-2xl font-semibold text-zinc-900 tracking-tight">Sign in</h1>
            <p className="text-zinc-500 text-sm">Welcome back. Enter your details to continue.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 animate-fade-up delay-200">
            {error && (
              <div className="px-3 py-2.5 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium text-zinc-700">Email</label>
              <input
                id="email" type="email" required autoComplete="email"
                value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-all focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/8"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium text-zinc-700">Password</label>
                <Link href="/forgot-password" className="text-xs text-zinc-400 hover:text-zinc-700 transition-colors">
                  Forgot password?
                </Link>
              </div>
              <input
                id="password" type="password" required autoComplete="current-password"
                value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-all focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/8"
              />
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full h-10 rounded-lg bg-zinc-900 text-white text-sm font-medium tracking-wide hover:bg-zinc-800 transition-colors disabled:opacity-60 mt-2"
            >
              {loading ? 'Signing in…' : 'Continue'}
            </button>
          </form>

          <p className="text-sm text-zinc-400 text-center animate-fade-up delay-300">
            No account?{' '}
            <Link href="/register" className="text-zinc-700 font-medium hover:text-zinc-900 transition-colors">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
