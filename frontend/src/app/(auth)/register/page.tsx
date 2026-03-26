'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

export default function RegisterPage() {
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const router  = useRouter();
  const setAuth = useAuthStore(s => s.setAuth);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      setAuth(data.user, data.accessToken);
      router.push('/workspaces');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="noise min-h-screen bg-[#fafafa] flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[420px] shrink-0 bg-zinc-950 p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.5) 1px,transparent 1px)', backgroundSize: '40px 40px' }}
        />
        <div className="relative z-10">
          <span className="text-white font-semibold tracking-tight text-lg">ProTasker</span>
        </div>
        <div className="relative z-10 space-y-6 animate-fade-up">
          <ul className="space-y-4">
            {['Drag-and-drop Kanban boards', 'Built-in Pomodoro Focus Mode', 'Team workspace & real-time updates'].map(feat => (
              <li key={feat} className="flex items-center gap-3 text-white/70 text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-white/40 shrink-0" />
                {feat}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-[360px] space-y-8">
          <div className="lg:hidden animate-fade-up">
            <span className="text-zinc-900 font-semibold tracking-tight text-lg">ProTasker</span>
          </div>

          <div className="space-y-2 animate-fade-up delay-100">
            <h1 className="text-2xl font-semibold text-zinc-900 tracking-tight">Create account</h1>
            <p className="text-zinc-500 text-sm">Start managing your work in minutes.</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4 animate-fade-up delay-200">
            {error && (
              <div className="px-3 py-2.5 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm">
                {error}
              </div>
            )}

            {[
              { id: 'name',     label: 'Full name', type: 'text',     val: name,     set: setName,     placeholder: 'Jane Smith',       auto: 'name' },
              { id: 'email',    label: 'Email',     type: 'email',    val: email,    set: setEmail,    placeholder: 'you@company.com',  auto: 'email' },
              { id: 'password', label: 'Password',  type: 'password', val: password, set: setPassword, placeholder: '••••••••',          auto: 'new-password' },
            ].map(f => (
              <div key={f.id} className="space-y-1.5">
                <label htmlFor={f.id} className="text-sm font-medium text-zinc-700">{f.label}</label>
                <input
                  id={f.id} type={f.type} required autoComplete={f.auto}
                  value={f.val} onChange={e => f.set(e.target.value)}
                  placeholder={f.placeholder}
                  className="w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-all focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/8"
                />
              </div>
            ))}

            <button
              type="submit" disabled={loading}
              className="w-full h-10 rounded-lg bg-zinc-900 text-white text-sm font-medium tracking-wide hover:bg-zinc-800 transition-colors disabled:opacity-60 mt-2"
            >
              {loading ? 'Creating account…' : 'Get started'}
            </button>
          </form>

          <p className="text-sm text-zinc-400 text-center animate-fade-up delay-300">
            Already have an account?{' '}
            <Link href="/login" className="text-zinc-700 font-medium hover:text-zinc-900 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
