import { useMemo, useState } from 'react';
import { Check, Coins, Crosshair, Search, Shield, Sparkles, X } from 'lucide-react';
import {
  COINS_PER_KILL,
  SHOP_ARMORS,
  SHOP_GUNS,
  SHOP_SKINS,
  type ShopGunCategory,
} from '../game/shopCatalog';
import type { ShopHudState } from '../game/types';

interface ShopModalProps {
  open: boolean;
  shop: ShopHudState;
  onClose: () => void;
  onBuyGun: (gunId: string) => void;
  onEquipGun: (gunId: string) => void;
  onBuyArmor: (armorId: string) => void;
  onEquipArmor: (armorId: string) => void;
  onBuySkin: (skinId: string) => void;
  onEquipSkin: (skinId: string) => void;
}

type ShopTab = 'guns' | 'armors' | 'skins';
type GunFilter = 'all' | ShopGunCategory;

const GUN_FILTERS: Array<{ id: GunFilter; label: string }> = [
  { id: 'all', label: 'All Guns' },
  { id: 'pistol', label: 'Pistols & Deagle' },
  { id: 'smg', label: 'SMGs' },
  { id: 'rifle', label: 'Rifles' },
  { id: 'shotgun', label: 'Shotguns' },
  { id: 'sniper', label: 'Snipers' },
  { id: 'heavy', label: 'Heavy' },
];

function hexCss(colorNum: number): string {
  return `#${colorNum.toString(16).padStart(6, '0')}`;
}

function slotLabel(slot: 'rifle' | 'shotgun' | 'railgun'): string {
  if (slot === 'rifle') return 'Slot 1 · Primary';
  if (slot === 'shotgun') return 'Slot 2 · Breacher';
  return 'Slot 3 · Precision';
}

export function ShopModal({
  open,
  shop,
  onClose,
  onBuyGun,
  onEquipGun,
  onBuyArmor,
  onEquipArmor,
  onBuySkin,
  onEquipSkin,
}: ShopModalProps) {
  const [tab, setTab] = useState<ShopTab>('guns');
  const [gunFilter, setGunFilter] = useState<GunFilter>('all');
  const [search, setSearch] = useState('');

  const filteredGuns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SHOP_GUNS.filter((g) => {
      if (gunFilter !== 'all' && g.category !== gunFilter) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.modelStyle.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q)
      );
    });
  }, [gunFilter, search]);

  if (!open) return null;

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="animate-ui-panel w-full max-w-4xl max-h-[88dvh] bg-[#070C17]/96 border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-white/10">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-xl text-white">
              Armory &amp; Loadout Shop
            </h2>
            <p className="text-xs text-slate-400">
              Earn +{COINS_PER_KILL} coins per elimination · Unlock {SHOP_GUNS.length} guns, armors &amp; skins
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 bg-amber-500/15 border border-amber-400/45 rounded-xl px-3 py-1.5">
              <Coins className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="font-mono-hud font-bold text-sm text-amber-300">
                {shop.coins.toLocaleString()} Coins
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Armory Shop"
              className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 bg-[#050912]/60">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTab('guns')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'guns'
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-slate-900 border border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>Guns ({SHOP_GUNS.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('armors')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'armors'
                  ? 'bg-sky-500 text-slate-950 font-bold'
                  : 'bg-slate-900 border border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Armors ({SHOP_ARMORS.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('skins')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'skins'
                  ? 'bg-purple-500 text-white font-bold'
                  : 'bg-slate-900 border border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Skins ({SHOP_SKINS.length})</span>
            </button>
          </div>

          {tab === 'guns' && (
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Desert Eagle, Vandal, AWP..."
                className="w-full bg-slate-950/90 border border-white/15 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          )}
        </div>

        {/* Gun Category Sub-Filter */}
        {tab === 'guns' && (
          <div className="px-4 sm:px-6 py-2 border-b border-white/10 flex items-center gap-1.5 overflow-x-auto bg-[#060B15]/80">
            {GUN_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setGunFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  gunFilter === f.id
                    ? 'bg-slate-700 text-white border border-white/25'
                    : 'bg-slate-900/70 text-slate-400 hover:text-slate-200 border border-white/10'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        {/* Catalog Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {tab === 'guns' && (
            <>
              {filteredGuns.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  No weapons matched "{search}". Try searching Desert Eagle, Vandal, Phantom, or AWP.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredGuns.map((gun) => {
                    const owned = shop.ownedGunIds.includes(gun.id);
                    const equipped = shop.equippedGuns[gun.slot] === gun.id;
                    const canAfford = shop.coins >= gun.price;
                    const totalDamage = gun.damage * gun.pellets;
                    const rpm = Math.round(60 / gun.fireRate);

                    return (
                      <div
                        key={gun.id}
                        className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 transition-colors ${
                          equipped
                            ? 'bg-emerald-950/25 border-emerald-400/60'
                            : owned
                              ? 'bg-[#0C1426]/90 border-sky-400/30'
                              : 'bg-[#09101E]/90 border-white/10'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: gun.accentHex }}
                              />
                              <h3 className="font-display font-bold text-sm text-white truncate">
                                {gun.name}
                              </h3>
                            </div>
                            <span className="font-mono-hud text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">
                              {gun.modelStyle}
                            </span>
                          </div>

                          <div className="mt-1 text-[11px] font-medium text-sky-300">
                            {slotLabel(gun.slot)}
                          </div>
                          <p className="mt-1 text-[11px] text-slate-400 leading-snug line-clamp-2">
                            {gun.description}
                          </p>

                          <div className="mt-2.5 grid grid-cols-4 gap-1 text-center bg-slate-950/70 border border-white/8 rounded-lg py-1.5 px-1 text-[10px]">
                            <div>
                              <div className="text-slate-500">DMG</div>
                              <div className="font-mono-hud font-bold text-white">
                                {gun.pellets > 1 ? `${gun.damage}×${gun.pellets}` : totalDamage}
                              </div>
                            </div>
                            <div>
                              <div className="text-slate-500">RPM</div>
                              <div className="font-mono-hud font-bold text-amber-300">{rpm}</div>
                            </div>
                            <div>
                              <div className="text-slate-500">MAG</div>
                              <div className="font-mono-hud font-bold text-sky-300">{gun.magSize}</div>
                            </div>
                            <div>
                              <div className="text-slate-500">RNG</div>
                              <div className="font-mono-hud font-bold text-slate-200">{gun.range}m</div>
                            </div>
                          </div>
                        </div>

                        {equipped ? (
                          <button
                            type="button"
                            disabled
                            className="w-full py-2 px-3 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-display font-bold flex items-center justify-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Equipped</span>
                          </button>
                        ) : owned ? (
                          <button
                            type="button"
                            onClick={() => onEquipGun(gun.id)}
                            className="w-full py-2 px-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-display font-bold transition-colors cursor-pointer"
                          >
                            Equip to Slot {gun.slot === 'rifle' ? '1' : gun.slot === 'shotgun' ? '2' : '3'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuyGun(gun.id)}
                            className={`w-full py-2 px-3 rounded-lg text-xs font-display font-bold flex items-center justify-center gap-1.5 transition-colors ${
                              canAfford
                                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                                : 'bg-slate-800/80 border border-white/10 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <Coins className="w-3.5 h-3.5" />
                            <span>Buy · {gun.price.toLocaleString()}</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {tab === 'armors' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SHOP_ARMORS.map((armor) => {
                const owned = shop.ownedArmorIds.includes(armor.id);
                const equipped = shop.equippedArmorId === armor.id;
                const canAfford = shop.coins >= armor.price;

                return (
                  <div
                    key={armor.id}
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                      equipped
                        ? 'bg-emerald-950/25 border-emerald-400/60'
                        : 'bg-[#09101E]/90 border-white/10'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display font-bold text-sm text-white">{armor.name}</h3>
                        <Shield className="w-4 h-4 shrink-0" style={{ color: armor.accentHex }} />
                      </div>
                      <p className="mt-1 text-xs text-slate-400">{armor.description}</p>

                      <div className="mt-3 grid grid-cols-3 gap-1.5 text-center bg-slate-950/75 border border-white/8 rounded-lg p-2 text-xs">
                        <div>
                          <div className="text-[10px] text-slate-500">MAX HP</div>
                          <div className="font-mono-hud font-bold text-emerald-300">
                            +{armor.bonusHealth}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-500">SHIELD</div>
                          <div className="font-mono-hud font-bold text-sky-300">
                            +{armor.bonusShield}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-500">ARMOR</div>
                          <div className="font-mono-hud font-bold text-amber-300">
                            -{Math.round(armor.damageReduction * 100)}%
                          </div>
                        </div>
                      </div>
                    </div>

                    {equipped ? (
                      <button
                        type="button"
                        disabled
                        className="w-full py-2 px-3 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-display font-bold flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Equipped</span>
                      </button>
                    ) : owned ? (
                      <button
                        type="button"
                        onClick={() => onEquipArmor(armor.id)}
                        className="w-full py-2 px-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-display font-bold cursor-pointer"
                      >
                        Equip Armor
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyArmor(armor.id)}
                        className={`w-full py-2 px-3 rounded-lg text-xs font-display font-bold flex items-center justify-center gap-1.5 ${
                          canAfford
                            ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                            : 'bg-slate-800/80 border border-white/10 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <Coins className="w-3.5 h-3.5" />
                        <span>Buy · {armor.price.toLocaleString()}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'skins' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SHOP_SKINS.map((skin) => {
                const owned = shop.ownedSkinIds.includes(skin.id);
                const equipped = shop.equippedSkinId === skin.id;
                const canAfford = shop.coins >= skin.price;

                return (
                  <div
                    key={skin.id}
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                      equipped
                        ? 'bg-emerald-950/25 border-emerald-400/60'
                        : 'bg-[#09101E]/90 border-white/10'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display font-bold text-sm text-white">{skin.name}</h3>
                        <div className="flex items-center gap-1 shrink-0">
                          <span
                            title="Suit Color"
                            className="w-3.5 h-3.5 rounded-full border border-white/30"
                            style={{ backgroundColor: hexCss(skin.suitColor) }}
                          />
                          <span
                            title="Gauntlet Color"
                            className="w-3.5 h-3.5 rounded-full border border-white/30"
                            style={{ backgroundColor: hexCss(skin.gauntletColor) }}
                          />
                          <span
                            title="Energy Visor"
                            className="w-3.5 h-3.5 rounded-full border border-white/30"
                            style={{ backgroundColor: hexCss(skin.visorColor) }}
                          />
                        </div>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-400">{skin.description}</p>
                    </div>

                    {equipped ? (
                      <button
                        type="button"
                        disabled
                        className="w-full py-2 px-3 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-display font-bold flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Equipped</span>
                      </button>
                    ) : owned ? (
                      <button
                        type="button"
                        onClick={() => onEquipSkin(skin.id)}
                        className="w-full py-2 px-3 rounded-lg bg-purple-500 hover:bg-purple-400 text-white text-xs font-display font-bold cursor-pointer"
                      >
                        Equip Skin
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuySkin(skin.id)}
                        className={`w-full py-2 px-3 rounded-lg text-xs font-display font-bold flex items-center justify-center gap-1.5 ${
                          canAfford
                            ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                            : 'bg-slate-800/80 border border-white/10 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <Coins className="w-3.5 h-3.5" />
                        <span>Buy · {skin.price.toLocaleString()}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
