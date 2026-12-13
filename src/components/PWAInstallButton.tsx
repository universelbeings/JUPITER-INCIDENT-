import { useState } from 'react';
import { Download, ExternalLink, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'compact';
}

export function PWAInstallButton({ variant = 'primary' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
  const appUrl = typeof window !== 'undefined' ? window.location.href : '/';

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'primary'
            ? 'flex items-center justify-center gap-2 bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-300 font-medium text-sm px-4 py-3 min-h-[44px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'flex items-center justify-center gap-1.5 bg-[#080D18]/88 hover:bg-slate-800 border border-sky-400/35 text-sky-300 text-xs font-medium px-3 py-2 min-h-[44px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Download className="w-4 h-4" />
        <span>Install App</span>
      </button>

      {showGuide && (
        <div
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="animate-ui-panel w-full max-w-md bg-[#080E1C]/95 border border-white/15 rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-sky-400">Offline-Ready App</div>
                <h3 className="mt-1 font-display text-xl font-bold text-white">
                  Install Jupiter 2011 Incident
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="mt-4 space-y-2 text-sm text-slate-300">
                <p>To install as a full-screen app on iPhone or iPad:</p>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-200">
                  {isInIframe && (
                    <li>
                      Tap <strong className="text-white">Open Standalone Tab</strong> below first (install doesn&apos;t work inside a preview frame).
                    </li>
                  )}
                  <li>
                    Tap the <strong className="text-white">Share</strong> button in Safari&apos;s toolbar.
                  </li>
                  <li>
                    Scroll down and tap <strong className="text-white">Add to Home Screen</strong>.
                  </li>
                </ol>
              </div>
            ) : (
              <div className="mt-4 space-y-2 text-sm text-slate-300">
                <p>
                  {isInIframe
                    ? 'Preview frames only create website shortcuts. Open the game in its own browser tab to install it as a standalone app:'
                    : 'To install as a standalone app on Android, Windows, macOS, or Chromebook:'}
                </p>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-200">
                  {isInIframe && (
                    <li>
                      Click <strong className="text-white">Open Standalone Tab</strong> below.
                    </li>
                  )}
                  <li>
                    In the new tab, click <strong className="text-white">Install App</strong> in the game (or Chrome/Edge&apos;s <strong className="text-white">Install</strong> icon in the address bar / 3-dot menu).
                  </li>
                  <li>Launch anytime as a full-window app, even offline.</li>
                </ol>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {isInIframe && (
                <a
                  href={appUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm px-4 py-2.5 min-h-[44px] rounded-lg transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Standalone Tab</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm px-4 py-2.5 min-h-[44px] rounded-lg transition-colors cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="pointer-events-none fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-lg bg-[#080D18]/95 border border-amber-400/40 px-3 py-1.5 text-xs font-medium text-amber-300">
      <WifiOff className="w-3.5 h-3.5" />
      <span>Offline Mode · Cached Game Assets Active</span>
    </div>
  );
}
