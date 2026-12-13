import { useEffect, useState } from 'react';
import { Check, Cpu, KeyRound, LockOpen, ShieldAlert, Terminal, X, Zap } from 'lucide-react';

interface Ch6HackTerminalModalProps {
  open: boolean;
  wirePlugged: boolean;
  passwordCracked: boolean;
  onSolve: () => void;
  onClose: () => void;
}

const TARGET_CODE = '7492';
const CIPHER_CLUES = [
  { digit: '7', label: 'NEPTUNE SECTOR', hex: '0x07' },
  { digit: '4', label: 'AARON CORE PIN', hex: '0x04' },
  { digit: '9', label: 'BUNKER GATEWAY', hex: '0x09' },
  { digit: '2', label: 'LAB BREACH KEY', hex: '0x02' },
];

export function Ch6HackTerminalModal({
  open,
  wirePlugged,
  passwordCracked,
  onSolve,
  onClose,
}: Ch6HackTerminalModalProps) {
  const [entered, setEntered] = useState('');
  const [revealedCount, setRevealedCount] = useState(1);
  const [scanning, setScanning] = useState(false);
  const [errorFlash, setErrorFlash] = useState(false);
  const [unlockedState, setUnlockedState] = useState(false);

  useEffect(() => {
    if (open) {
      setEntered('');
      setRevealedCount(1);
      setScanning(false);
      setErrorFlash(false);
      setUnlockedState(passwordCracked);
    }
  }, [open, passwordCracked]);

  useEffect(() => {
    if (!open || !scanning) return;
    const timer = window.setInterval(() => {
      setRevealedCount((prev) => {
        if (prev >= 4) {
          setScanning(false);
          return 4;
        }
        return prev + 1;
      });
    }, 520);
    return () => window.clearInterval(timer);
  }, [open, scanning]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        setEntered((prev) => (prev.length < 4 ? prev + e.key : prev));
        setErrorFlash(false);
      } else if (e.key === 'Backspace') {
        setEntered((prev) => prev.slice(0, -1));
        setErrorFlash(false);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (entered === TARGET_CODE) {
          setUnlockedState(true);
          window.setTimeout(() => onSolve(), 350);
        } else {
          setErrorFlash(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, entered, onSolve]);

  if (!open) return null;

  const submitCode = (code: string) => {
    if (code === TARGET_CODE) {
      setUnlockedState(true);
      window.setTimeout(() => onSolve(), 360);
    } else {
      setErrorFlash(true);
      window.setTimeout(() => {
        setEntered('');
        setErrorFlash(false);
      }, 450);
    }
  };

  const pushDigit = (digit: string) => {
    if (unlockedState || entered.length >= 4) return;
    const next = entered + digit;
    setEntered(next);
    setErrorFlash(false);
    if (next.length === 4) {
      submitCode(next);
    }
  };

  const runDecrypterAutoSolve = () => {
    if (unlockedState || !wirePlugged) return;
    setRevealedCount(4);
    setEntered(TARGET_CODE);
    setUnlockedState(true);
    window.setTimeout(() => onSolve(), 420);
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 select-none"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="animate-ui-panel relative w-full max-w-lg rounded-2xl bg-[#05030D] border-2 border-purple-500/65 shadow-[0_0_64px_rgba(168,85,247,0.45)] overflow-hidden">
        {/* Neon Purple Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-purple-500/35 bg-gradient-to-r from-purple-950/80 via-[#090418] to-fuchsia-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 border border-purple-400/50 flex items-center justify-center text-purple-300">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <div className="font-mono-hud text-[10px] tracking-[0.22em] text-purple-300 uppercase">
                PLANET AARON · GREY SECURITY TERMINAL
              </div>
              <h3 className="font-display font-bold text-sm sm:text-base text-white">
                Blast Gate Password Override
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close hacking terminal"
            className="p-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 flex flex-col gap-3.5">
          {/* Power Cable Link Banner */}
          <div
            className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 border text-xs font-mono-hud ${
              wirePlugged
                ? 'bg-emerald-950/40 border-emerald-400/50 text-emerald-300'
                : 'bg-red-950/40 border-red-400/50 text-red-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {wirePlugged ? <Zap className="w-4 h-4 text-emerald-400" /> : <ShieldAlert className="w-4 h-4 text-red-400" />}
              <span>
                {wirePlugged
                  ? 'EXTERNAL WIRE SPLICED TO BLAST GATE · READY TO HACK'
                  : 'WARNING: PLUG POWER WIRE INTO GATE SOCKET FIRST'}
              </span>
            </div>
            <span className="font-bold">ONLINE</span>
          </div>

          {/* Decrypted Alien Matrix Clue */}
          <div className="rounded-xl bg-[#090517] border border-purple-500/35 p-3">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5 text-[11px] font-mono-hud text-purple-300">
                <Cpu className="w-3.5 h-3.5 text-purple-400" />
                <span>DECRYPTED CIPHER PASSCODE MATRIX</span>
              </div>
              {revealedCount < 4 && (
                <button
                  type="button"
                  onClick={() => setScanning(true)}
                  disabled={scanning}
                  className="px-2.5 py-1 rounded-md bg-purple-600/30 hover:bg-purple-600/45 border border-purple-400/50 text-[11px] font-mono-hud font-bold text-purple-200 cursor-pointer disabled:opacity-60"
                >
                  {scanning ? 'SCANNING CIPHER...' : 'SCAN REMAINING DIGITS'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-4 gap-2">
              {CIPHER_CLUES.map((clue, idx) => {
                const isShown = idx < revealedCount || unlockedState;
                return (
                  <div
                    key={clue.label}
                    className={`rounded-lg border p-2 text-center transition-colors ${
                      isShown
                        ? 'bg-purple-950/55 border-purple-400/55'
                        : 'bg-black/60 border-white/10'
                    }`}
                  >
                    <div className="text-[9px] font-mono-hud text-slate-400 truncate">{clue.label}</div>
                    <div className="mt-1 font-mono-hud text-xl font-black text-purple-200">
                      {isShown ? clue.digit : '*'}
                    </div>
                    <div className="text-[9px] font-mono-hud text-purple-400/80">{clue.hex}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Entered Code Readout */}
          <div
            className={`rounded-xl border px-4 py-2.5 flex items-center justify-between transition-colors ${
              unlockedState
                ? 'bg-emerald-950/60 border-emerald-400 text-emerald-300'
                : errorFlash
                  ? 'bg-red-950/60 border-red-400 text-red-300'
                  : 'bg-black/75 border-purple-400/45 text-white'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-mono-hud">
              {unlockedState ? <LockOpen className="w-4 h-4 text-emerald-400" /> : <KeyRound className="w-4 h-4 text-purple-400" />}
              <span>{unlockedState ? 'ACCESS GRANTED · OPENING LAB GATE' : 'ENTER 4-DIGIT GATE PASSWORD'}</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono-hud text-xl font-black tracking-widest">
              {[0, 1, 2, 3].map((slot) => (
                <span
                  key={slot}
                  className={`w-7 h-8 rounded border flex items-center justify-center ${
                    unlockedState
                      ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                      : entered[slot]
                        ? 'border-purple-400 bg-purple-500/20 text-white'
                        : 'border-white/15 bg-slate-950 text-slate-500'
                  }`}
                >
                  {entered[slot] ?? '_'}
                </span>
              ))}
            </div>
          </div>

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                disabled={!wirePlugged || unlockedState}
                onClick={() => pushDigit(d)}
                className="py-2.5 rounded-xl bg-[#0E081F] hover:bg-purple-900/45 active:scale-95 border border-purple-400/30 text-white font-mono-hud font-bold text-lg transition-all cursor-pointer disabled:opacity-45"
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              disabled={unlockedState}
              onClick={() => setEntered('')}
              className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/12 text-slate-300 font-mono-hud font-bold text-xs cursor-pointer"
            >
              CLEAR
            </button>
            <button
              type="button"
              disabled={!wirePlugged || unlockedState}
              onClick={() => pushDigit('0')}
              className="py-2.5 rounded-xl bg-[#0E081F] hover:bg-purple-900/45 active:scale-95 border border-purple-400/30 text-white font-mono-hud font-bold text-lg transition-all cursor-pointer disabled:opacity-45"
            >
              0
            </button>
            <button
              type="button"
              disabled={!wirePlugged || unlockedState}
              onClick={runDecrypterAutoSolve}
              className="py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white font-display font-bold text-xs flex items-center justify-center gap-1 cursor-pointer disabled:opacity-45"
            >
              <Check className="w-3.5 h-3.5" />
              <span>AUTO-HACK</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
