'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { X, Play, Pause, RotateCcw } from 'lucide-react';

type Phase = 'focus' | 'short' | 'long';

const PHASES: Record<Phase, { label: string; duration: number }> = {
  focus: { label: 'Focus',       duration: 25 * 60 },
  short: { label: 'Short Break', duration: 5  * 60 },
  long:  { label: 'Long Break',  duration: 15 * 60 },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function FocusMode({ task, onClose }: { task: any; onClose: () => void }) {
  const [phase, setPhase]           = useState<Phase>('focus');
  const [secondsLeft, setSecondsLeft] = useState(PHASES.focus.duration);
  const [running, setRunning]       = useState(false);
  const [sessions, setSessions]     = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const total    = PHASES[phase].duration;
  const progress = (total - secondsLeft) / total; // 0 → 1
  const r = 80;
  const circ = 2 * Math.PI * r;

  const fmt = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const advance = useCallback(() => {
    setRunning(false);
    if (phase === 'focus') {
      const n = sessions + 1;
      setSessions(n);
      const next: Phase = n % 4 === 0 ? 'long' : 'short';
      setPhase(next);
      setSecondsLeft(PHASES[next].duration);
    } else {
      setPhase('focus');
      setSecondsLeft(PHASES.focus.duration);
    }
  }, [phase, sessions]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() =>
        setSecondsLeft(s => { if (s <= 1) { advance(); return 0; } return s - 1; }), 1000
      );
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, advance]);

  const switchPhase = (p: Phase) => { setPhase(p); setSecondsLeft(PHASES[p].duration); setRunning(false); };

  useEffect(() => {
    const orig = document.title;
    document.title = running ? `${fmt(secondsLeft)} · ${task.title}` : 'ProTasker';
    return () => { document.title = orig; };
  });

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-[#0a0a0a] flex flex-col items-center justify-center select-none">

      {/* Top bar */}
      <div className="absolute top-0 inset-x-0 flex items-center justify-between px-8 py-6">
        <div className="flex gap-5">
          {(Object.keys(PHASES) as Phase[]).map(p => (
            <button
              key={p}
              onClick={() => switchPhase(p)}
              className={`text-xs tracking-wide transition-colors ${
                phase === p ? 'text-white' : 'text-white/30 hover:text-white/60'
              }`}
            >
              {PHASES[p].label}
            </button>
          ))}
        </div>
        <button onClick={onClose} className="text-white/30 hover:text-white/70 transition-colors">
          <X size={18} strokeWidth={1.5} />
        </button>
      </div>

      {/* Main */}
      <div className="flex flex-col items-center gap-14">

        {/* Ring */}
        <div className="relative">
          <svg width={200} height={200} className="-rotate-90">
            <circle cx={100} cy={100} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={1.5} />
            <circle
              cx={100} cy={100} r={r}
              fill="none"
              stroke="rgba(255,255,255,0.85)"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - progress)}
              style={{ transition: running ? 'stroke-dashoffset 1s linear' : 'none' }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
            <span className="text-white text-[42px] font-light tabular-nums tracking-tight leading-none">
              {fmt(secondsLeft)}
            </span>
            <span className="text-white/25 text-[11px] tracking-[0.15em] uppercase">
              {PHASES[phase].label}
            </span>
          </div>
        </div>

        {/* Task label */}
        <div className="text-center px-8 max-w-xs">
          <p className="text-white/20 text-[10px] uppercase tracking-[0.2em] mb-2">Working on</p>
          <p className="text-white/70 text-sm font-light leading-relaxed line-clamp-2">{task.title}</p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-8">
          <button
            onClick={() => { setSecondsLeft(total); setRunning(false); }}
            className="text-white/25 hover:text-white/60 transition-colors"
          >
            <RotateCcw size={16} strokeWidth={1.5} />
          </button>

          <button
            onClick={() => setRunning(r => !r)}
            className="w-12 h-12 rounded-full border border-white/20 hover:border-white/50 flex items-center justify-center text-white transition-all hover:bg-white/5 active:scale-95"
          >
            {running
              ? <Pause size={16} strokeWidth={1.5} />
              : <Play  size={16} strokeWidth={1.5} className="ml-0.5" />
            }
          </button>

          {/* Session dots */}
          <div className="flex gap-1.5">
            {[0,1,2,3].map(i => (
              <div
                key={i}
                className={`w-1 h-1 rounded-full transition-colors ${
                  i < sessions % 4 ? 'bg-white/70' : 'bg-white/15'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom hint */}
      <p className="absolute bottom-8 text-white/15 text-[11px] tracking-widest">esc to close</p>
    </div>
  );
}
