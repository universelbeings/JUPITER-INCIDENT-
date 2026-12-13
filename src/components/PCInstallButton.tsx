import { useState } from 'react';
import { Download, ExternalLink, Monitor, Package, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PCInstallButtonProps {
  variant?: 'primary' | 'compact';
}

export function PCInstallButton({ variant = 'primary' }: PCInstallButtonProps) {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [open, setOpen] = useState(false);

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const appUrl = typeof window !== 'undefined' ? window.location.href : '/';
  const downloadUrl = `/api/download/pc-installer?origin=${encodeURIComponent(origin)}`;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          variant === 'primary'
            ? 'flex items-center justify-center gap-2 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/45 text-emerald-300 font-medium text-sm px-4 py-3 min-h-[44px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'flex items-center justify-center gap-1.5 bg-[#080D18]/88 hover:bg-slate-800 border border-emerald-400/40 text-emerald-300 text-xs font-medium px-3 py-2 min-h-[44px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Monitor className="w-4 h-4 shrink-0" />
        <span>{variant === 'primary' ? 'PC App (.exe)' : 'PC .EXE'}</span>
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
                <div className="text-xs font-medium text-emerald-400">Windows 10 / 11 Desktop Edition</div>
                <h3 className="mt-1 font-display text-xl font-bold text-white">
                  Install Jupiter 2011 Incident on PC
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close PC installer modal"
                className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {/* Option 1: Downloadable Windows PC Installer & .EXE Builder Package */}
              <div className="bg-slate-900/80 border border-emerald-400/30 rounded-xl p-4">
                <div className="flex items-center gap-2 text-sm font-display font-bold text-white">
                  <Package className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Windows PC Installer &amp; .EXE Builder Kit</span>
                </div>
                <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                  Downloads a Windows setup package with the custom game icon (<code>.ico</code>), a 1-click desktop app installer, and an Electron builder to compile a standalone <code>.exe</code>.
                </p>

                <div className="mt-3">
                  <a
                    href={downloadUrl}
                    download="Jupiter-2011-Incident-PC-Setup.zip"
                    className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[44px] rounded-lg transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download PC Setup (.exe Kit)</span>
                  </a>
                </div>

                <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                  <li>
                    <strong className="text-emerald-300">Quick Install:</strong> Extract the ZIP and run{' '}
                    <code className="text-white">Install-Jupiter-2011-App.bat</code> to add Desktop &amp; Start Menu app shortcuts and launch in a full PC window.
                  </li>
                  <li>
                    <strong className="text-amber-300">Standalone .EXE:</strong> Run{' '}
                    <code className="text-white">Build-Windows-EXE.bat</code> (with Node.js) to build{' '}
                    <code className="text-white">Jupiter 2011 Incident Setup.exe</code> &amp; portable <code>.exe</code>.
                  </li>
                </ul>
              </div>

              {/* Option 2: Direct Browser Native Desktop App Install */}
              {!isInstalled && (
                <div className="bg-slate-900/70 border border-white/10 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-sm font-display font-bold text-white">
                    <Monitor className="w-4 h-4 text-sky-400 shrink-0" />
                    <span>Instant Browser Desktop App (Zero Extract)</span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                    {isInstallable
                      ? 'Your browser can install this game directly as a Windows Desktop & Start Menu app right now.'
                      : isInIframe
                        ? 'Preview frames block direct app installation. Open in a standalone tab first, then click Install App in Chrome or Edge.'
                        : 'Click the Install icon in your Chrome or Edge address bar to pin Jupiter 2011 Incident to your Desktop and Start Menu.'}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {isInstallable && (
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await install();
                          if (ok) setOpen(false);
                        }}
                        className="flex-1 flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Install PC App Now</span>
                      </button>
                    )}
                    {isInIframe && (
                      <a
                        href={appUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[42px] rounded-lg transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Open Standalone Window</span>
                      </a>
                    )}
                  </div>
                </div>
              )}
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
