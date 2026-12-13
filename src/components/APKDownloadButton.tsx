import { useState } from 'react';
import { Download, ShieldCheck, Smartphone, X } from 'lucide-react';

interface APKDownloadButtonProps {
  variant?: 'primary' | 'compact';
}

export function APKDownloadButton({ variant = 'primary' }: APKDownloadButtonProps) {
  const [open, setOpen] = useState(false);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const downloadUrl = `/api/download/android-apk?origin=${encodeURIComponent(origin)}`;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          variant === 'primary'
            ? 'flex items-center justify-center gap-2 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-300 font-medium text-sm px-4 py-3 min-h-[44px] rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer'
            : 'flex items-center justify-center gap-1.5 bg-[#080D18]/88 hover:bg-slate-800 border border-amber-400/40 text-amber-300 text-xs font-medium px-3 py-2 min-h-[44px] rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Smartphone className="w-4 h-4 shrink-0" />
        <span>{variant === 'primary' ? 'Android (.apk)' : 'APK'}</span>
      </button>

      {open && (
        <div
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="animate-ui-panel w-full max-w-lg bg-[#080E1C]/95 border border-white/15 rounded-2xl p-5 sm:p-6 shadow-2xl max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-amber-400">
                  Android 7.0+ · Signed APK Package
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-white">
                  Download Jupiter 2011 Incident APK
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Android APK download modal"
                className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="bg-slate-900/80 border border-amber-400/30 rounded-xl p-4">
                <div className="flex items-center gap-2 text-sm font-display font-bold text-white">
                  <Smartphone className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Jupiter-2011-Incident.apk</span>
                </div>
                <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                  Direct signed Android installer featuring full-screen hardware-accelerated 3D WebGL rendering, touch controls, all 3 chapters, BGM &amp; voice audio, and live co-op multiplayer.
                </p>

                <div className="mt-3">
                  <a
                    href={downloadUrl}
                    download="Jupiter-2011-Incident.apk"
                    className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm px-4 py-3 min-h-[44px] rounded-lg transition-all duration-150 active:scale-[0.98]"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download APK (Android)</span>
                  </a>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono-hud text-slate-400">
                  <span>com.jupiter2011.incident</span>
                  <span aria-hidden="true">·</span>
                  <span>v1.0.0</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    APK Signed (v1 + v2)
                  </span>
                </div>
              </div>

              <div className="bg-slate-900/65 border border-white/10 rounded-xl p-4">
                <div className="text-xs font-display font-bold text-white mb-2">
                  How to install on Android
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-300 leading-relaxed">
                  <li>
                    Tap <strong className="text-white">Download APK (Android)</strong> above to save{' '}
                    <code className="text-amber-300">Jupiter-2011-Incident.apk</code>.
                  </li>
                  <li>
                    Open the downloaded file from your notification shade or <strong className="text-white">Files</strong> app.
                  </li>
                  <li>
                    If prompted, tap <strong className="text-white">Settings</strong> and enable{' '}
                    <strong className="text-white">Allow from this source</strong>, then tap <strong className="text-white">Install</strong>.
                  </li>
                </ol>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm px-4 py-2 min-h-[40px] rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
