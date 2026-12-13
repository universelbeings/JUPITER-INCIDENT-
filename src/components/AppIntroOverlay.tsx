import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';

interface AppIntroOverlayProps {
  onFinish: () => void;
}

export function AppIntroOverlay({ onFinish }: AppIntroOverlayProps) {
  const [exiting, setExiting] = useState(false);

  const dismiss = () => {
    setExiting((prev) => {
      if (prev) return prev;
      window.setTimeout(() => {
        onFinish();
      }, 420);
      return true;
    });
  };

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const autoHoldMs = reducedMotion ? 900 : 3000;
    const timer = window.setTimeout(() => {
      dismiss();
    }, autoHoldMs);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <div
      className={`pointer-events-auto fixed inset-0 z-50 flex flex-col items-center justify-center px-6 select-none transition-all duration-400 ease-out ${
        exiting ? 'opacity-0 scale-[1.05] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 44%, rgba(14, 24, 46, 0.72) 0%, rgba(4, 7, 15, 0.92) 72%, rgba(2, 4, 9, 0.97) 100%)',
        backdropFilter: 'blur(7px)',
      }}
    >
      {/* Subtle Telemetry Horizon Streaks */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <span className="animate-intro-streak absolute top-[26%] left-1/4 w-48 h-px bg-gradient-to-r from-transparent via-sky-400/50 to-transparent" />
        <span
          className="animate-intro-streak absolute bottom-[28%] right-1/4 w-56 h-px bg-gradient-to-r from-transparent via-amber-400/45 to-transparent"
          style={{ animationDelay: '1.1s' }}
        />
      </div>

      {/* Subtle Viewport Corner Framing */}
      <div className="pointer-events-none fixed inset-4 sm:inset-8">
        <span className="absolute top-0 left-0 w-5 h-5 border-t border-l border-amber-400/45" />
        <span className="absolute top-0 right-0 w-5 h-5 border-t border-r border-sky-400/45" />
        <span className="absolute bottom-0 left-0 w-5 h-5 border-b border-l border-sky-400/45" />
        <span className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-amber-400/45" />
      </div>

      {/* Animated Orbital Telemetry Emblem */}
      <div className="relative flex flex-col items-center text-center max-w-3xl">
        <div className="animate-intro-seal relative w-28 h-28 sm:w-32 sm:h-32 mb-6 flex items-center justify-center">
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full animate-intro-ring-cw"
            aria-hidden="true"
          >
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke="rgba(56, 189, 248, 0.28)"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
            <path
              d="M 60 6 A 54 54 0 0 1 114 60"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="114" cy="60" r="3" fill="#F59E0B" />
          </svg>

          <svg
            viewBox="0 0 120 120"
            className="absolute inset-0 w-full h-full animate-intro-ring-ccw"
            aria-hidden="true"
          >
            <circle
              cx="60"
              cy="60"
              r="40"
              fill="none"
              stroke="rgba(245, 158, 11, 0.26)"
              strokeWidth="1"
            />
            <path
              d="M 20 60 A 40 40 0 0 1 60 20"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="60" cy="20" r="2.5" fill="#38BDF8" />
          </svg>

          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-orange-700 shadow-[0_0_28px_rgba(245,158,11,0.45)] flex items-center justify-center">
            <div className="w-3.5 h-3.5 rounded-full bg-sky-200/85 translate-x-2 -translate-y-2 shadow-[0_0_10px_rgba(125,211,252,0.9)]" />
          </div>
        </div>

        <div className="animate-intro-sub font-mono-hud text-[11px] sm:text-xs tracking-[0.34em] text-sky-300/90 uppercase">
          2011 Deep Space Campaign
        </div>

        <h1 className="animate-intro-wordmark mt-3 font-display font-bold tracking-[0.12em] text-3xl sm:text-5xl md:text-6xl text-white uppercase text-balance">
          Jupiter <span className="text-amber-400">2011</span> Incident
        </h1>

        <div className="animate-intro-rule mt-5 h-px w-56 sm:w-80 bg-gradient-to-r from-transparent via-amber-400/75 to-transparent" />

        <div className="animate-intro-chapters mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs sm:text-sm font-medium text-slate-300">
          <span className="text-amber-300">I · Europa Crash &amp; Rescue</span>
          <span aria-hidden="true" className="text-slate-600">
            /
          </span>
          <span className="text-red-300">II · Mars Expedition</span>
          <span aria-hidden="true" className="text-slate-600">
            /
          </span>
          <span className="text-emerald-300">III · Earth Orbit Defense</span>
        </div>
      </div>

      {/* Skip / Enter Action */}
      <button
        type="button"
        onClick={dismiss}
        className="animate-intro-skip mt-10 flex items-center gap-1.5 bg-white/8 hover:bg-white/15 border border-white/15 text-slate-200 hover:text-white font-display font-semibold text-xs sm:text-sm tracking-wide px-5 py-2.5 min-h-[42px] rounded-lg transition-all duration-150 active:scale-[0.98] cursor-pointer"
      >
        <span>Enter Mission Bay</span>
        <ChevronRight className="w-4 h-4 text-amber-400" />
      </button>
    </div>
  );
}
