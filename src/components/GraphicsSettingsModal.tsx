import { useEffect } from 'react';
import { SlidersHorizontal, X, Zap } from 'lucide-react';
import type {
  FrameRateCap,
  GraphicsQualityPreset,
  GraphicsSettings,
} from '../game/types';

interface GraphicsSettingsModalProps {
  open: boolean;
  fps: number;
  settings: GraphicsSettings;
  onClose: () => void;
  onApply: (update: GraphicsQualityPreset | Partial<GraphicsSettings>) => void;
}

const PRESETS: Array<{ id: GraphicsQualityPreset; label: string; hint: string }> = [
  { id: 'low', label: 'Low', hint: 'Fastest FPS' },
  { id: 'medium', label: 'Medium', hint: 'Balanced' },
  { id: 'high', label: 'High', hint: 'Crisp + Bloom' },
  { id: 'ultra', label: 'Ultra', hint: 'Max Detail' },
];

const FPS_CAPS: Array<{ value: FrameRateCap; label: string }> = [
  { value: 30, label: '30 FPS' },
  { value: 60, label: '60 FPS' },
  { value: 0, label: 'Unlimited' },
];

const PARTICLE_LEVELS: Array<{ value: 'low' | 'medium' | 'high'; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export function GraphicsSettingsModal({
  open,
  fps,
  settings,
  onClose,
  onApply,
}: GraphicsSettingsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="graphics-settings-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-ui-panel w-full max-w-lg max-h-[88dvh] overflow-y-auto bg-[#060B15]/96 border border-white/15 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.8)] p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-5 h-5 text-sky-400 shrink-0" />
            <div>
              <h2 id="graphics-settings-title" className="font-display font-bold text-lg text-white">
                Graphics &amp; Performance
              </h2>
              <p className="text-xs text-slate-400">Tune visual fidelity and frame pacing in real time</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="font-mono-hud text-xs font-bold px-2.5 py-1 rounded-md bg-slate-900 border border-white/12 text-emerald-400 whitespace-nowrap">
              {fps} FPS
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close graphics settings"
              className="w-9 h-9 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/12 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quality Presets */}
        <div className="mt-4">
          <div className="text-xs font-medium text-slate-300 mb-2">Quality Preset</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PRESETS.map((p) => {
              const active = settings.preset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onApply(p.id)}
                  className={`px-3 py-2.5 min-h-[42px] rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-sky-500/20 border-sky-400 text-white shadow-sm'
                      : 'bg-[#09101F] border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <div className="font-display font-bold text-xs">{p.label}</div>
                  <div className="text-[10px] text-slate-400">{p.hint}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Resolution Scale */}
        <div className="mt-4 pt-3.5 border-t border-white/10">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label htmlFor="gfx-render-scale" className="font-medium text-slate-200">
              Render Resolution Scale
            </label>
            <span className="font-mono-hud font-bold text-amber-300">
              {Math.round(settings.renderScale * 100)}%
            </span>
          </div>
          <input
            id="gfx-render-scale"
            type="range"
            min={60}
            max={125}
            step={5}
            value={Math.round(settings.renderScale * 100)}
            onChange={(e) => onApply({ renderScale: Number(e.target.value) / 100 })}
            className="w-full accent-sky-400 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-0.5">
            <span>60% (Best Speed)</span>
            <span>100% Native</span>
            <span>125% Sharp</span>
          </div>
        </div>

        {/* Toggles: Dynamic Shadows, Bloom Glow, Live FPS Counter */}
        <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => onApply({ shadows: !settings.shadows })}
            className="flex items-center justify-between px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#09101F] border border-white/10 hover:border-white/25 transition-colors cursor-pointer text-left"
          >
            <div>
              <div className="text-xs font-semibold text-white">Dynamic Shadows</div>
              <div className="text-[11px] text-slate-400">Real-time directional shadows on terrain &amp; ships</div>
            </div>
            <span
              className={`font-mono-hud text-xs font-bold px-2.5 py-1 rounded-md whitespace-nowrap shrink-0 ${
                settings.shadows
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                  : 'bg-slate-800 text-slate-400 border border-white/10'
              }`}
            >
              {settings.shadows ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onApply({ bloom: !settings.bloom })}
            className="flex items-center justify-between px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#09101F] border border-white/10 hover:border-white/25 transition-colors cursor-pointer text-left"
          >
            <div>
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                <span>Bloom Glow Post-Processing</span>
                <Zap className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="text-[11px] text-slate-400">Thruster &amp; plasma glow (turn Off for major FPS boost)</div>
            </div>
            <span
              className={`font-mono-hud text-xs font-bold px-2.5 py-1 rounded-md whitespace-nowrap shrink-0 ${
                settings.bloom
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                  : 'bg-slate-800 text-slate-400 border border-white/10'
              }`}
            >
              {settings.bloom ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onApply({ showFps: !settings.showFps })}
            className="flex items-center justify-between px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#09101F] border border-white/10 hover:border-white/25 transition-colors cursor-pointer text-left"
          >
            <div>
              <div className="text-xs font-semibold text-white">Show In-Game FPS Counter</div>
              <div className="text-[11px] text-slate-400">Display compact live framerate readout in the HUD</div>
            </div>
            <span
              className={`font-mono-hud text-xs font-bold px-2.5 py-1 rounded-md whitespace-nowrap shrink-0 ${
                settings.showFps
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                  : 'bg-slate-800 text-slate-400 border border-white/10'
              }`}
            >
              {settings.showFps ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>

        {/* Particle Effects Density & Frame Rate Cap */}
        <div className="mt-4 pt-3.5 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div className="text-xs font-medium text-slate-300 mb-1.5">Particle Effects</div>
            <div className="grid grid-cols-3 gap-1.5">
              {PARTICLE_LEVELS.map((lvl) => {
                const active = settings.particleDensity === lvl.value;
                return (
                  <button
                    key={lvl.value}
                    type="button"
                    onClick={() => onApply({ particleDensity: lvl.value })}
                    className={`py-2 min-h-[40px] rounded-lg border text-xs font-medium whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                        : 'bg-[#09101F] border-white/10 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {lvl.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-300 mb-1.5">Frame Rate Limit</div>
            <div className="grid grid-cols-3 gap-1.5">
              {FPS_CAPS.map((cap) => {
                const active = settings.fpsCap === cap.value;
                return (
                  <button
                    key={cap.value}
                    type="button"
                    onClick={() => onApply({ fpsCap: cap.value })}
                    className={`py-2 min-h-[40px] rounded-lg border text-xs font-medium whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-sky-500 text-slate-950 border-sky-400 font-bold'
                        : 'bg-[#09101F] border-white/10 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {cap.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-5 pt-3.5 border-t border-white/10 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 min-h-[42px] rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm whitespace-nowrap cursor-pointer"
          >
            Apply &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
}
