'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  return (
    <div className="noise min-h-screen bg-[#fafafa] flex flex-col overflow-hidden relative">

      {/* Ambient blob */}
      <div
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(0,0,0,0.03) 0%, transparent 70%)' }}
      />

      {/* Dot grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, #d4d4d8 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, black 0%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, black 0%, transparent 100%)',
          opacity: 0.5,
        }}
      />

      {/* Nav */}
      <nav className={`relative z-10 flex items-center justify-between px-8 py-6 transition-opacity duration-700 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
        <span className="text-sm font-semibold text-zinc-900 tracking-tight">ProTasker</span>
        <div className="flex items-center gap-2">
          <Link href="/login" className="text-sm text-zinc-500 hover:text-zinc-900 transition-colors px-3 py-1.5">
            Sign in
          </Link>
          <Link href="/register"
            className="text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-700 px-3 py-1.5 rounded-lg transition-colors"
          >
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 pb-24 relative z-10">

        {/* Badge */}
        <div className={`transition-all duration-700 delay-100 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-500 border border-zinc-200 bg-white px-3 py-1.5 rounded-full mb-10">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Now in beta
          </span>
        </div>

        {/* Headline */}
        <h1
          className={`text-[clamp(2.8rem,8vw,5.5rem)] font-semibold tracking-tighter leading-[1.08] text-zinc-900 max-w-3xl mb-6 transition-all duration-700 delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
        >
          Task management{' '}
          <span className="text-zinc-400">without the noise.</span>
        </h1>

        {/* Subheading */}
        <p
          className={`text-lg text-zinc-500 max-w-xl leading-relaxed mb-10 transition-all duration-700 delay-300 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
        >
          Kanban boards, focus mode, and team collaboration — built for teams that value clarity over complexity.
        </p>

        {/* CTAs */}
        <div
          className={`flex items-center gap-3 transition-all duration-700 delay-[400ms] ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
        >
         
        
       
        </div>

        {/* Feature chips */}
        <div
          className={`flex flex-wrap items-center justify-center gap-2 mt-16 transition-all duration-700 delay-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
        >
          {['Kanban boards', 'Drag & drop', 'Focus mode', 'Team workspace', 'Dark mode', 'i18n'].map(feat => (
            <span key={feat} className="text-xs text-zinc-400 border border-zinc-100 bg-white px-3 py-1.5 rounded-full">
              {feat}
            </span>
          ))}
        </div>
      </main>

      {/* Bottom fade */}
      <div className="absolute bottom-0 inset-x-0 h-32 pointer-events-none"
        style={{ background: 'linear-gradient(to top, #fafafa, transparent)' }}
      />
    </div>
  );
}
