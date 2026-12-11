import React from 'react';
import { FairyProfile, HatStyle, WandStyle, WingColorId } from '../types';
import { FairyPreviewSvg, WING_PALETTES } from './FairyArtwork';
import { Play, RotateCcw, Sparkles } from 'lucide-react';
import { DEFAULT_PROFILE } from '../utils/storage';

interface ProfileCustomizerProps {
  profile: FairyProfile;
  onChange: (next: FairyProfile) => void;
  onPlayNow: () => void;
}

const TITLES = [
  'Holiday Wish Maker',
  'North Pole Godkid',
  'Candy Cane Flyer',
  'Snowflake Wizard',
  'Dimmsdale Star',
];

const HATS: Array<{ id: HatStyle; label: string }> = [
  { id: 'santa', label: 'Santa Hat' },
  { id: 'crown', label: 'Gold Crown' },
  { id: 'elf', label: 'Elf Cap' },
  { id: 'antlers', label: 'Reindeer Antlers' },
];

const WANDS: Array<{ id: WandStyle; label: string }> = [
  { id: 'star', label: 'Wish Star' },
  { id: 'snowflake', label: 'Ice Crystal' },
  { id: 'tree', label: 'Holly Pine' },
  { id: 'candy', label: 'Peppermint' },
];

const SCARF_COLORS = [
  { hex: '#e11d48', label: 'Crimson' },
  { hex: '#16a34a', label: 'Holly' },
  { hex: '#ec4899', label: 'Wanda Pink' },
  { hex: '#0284c7', label: 'Frost Blue' },
  { hex: '#eab308', label: 'Gold' },
];

export const ProfileCustomizer: React.FC<ProfileCustomizerProps> = ({
  profile,
  onChange,
  onPlayNow,
}) => {
  const update = <K extends keyof FairyProfile>(key: K, value: FairyProfile[K]) => {
    onChange({ ...profile, [key]: value });
  };

  return (
    <div className="bg-white rounded-2xl cartoon-card-pink overflow-hidden">
      {/* Retro Header Strip */}
      <div className="glossy-pink-bar px-5 py-3 flex items-center justify-between gap-4 border-b-2 border-[#831843]">
        <div className="flex items-center gap-2 text-white">
          <Sparkles className="w-5 h-5 shrink-0" />
          <h2 className="font-cartoon text-xl tracking-wide whitespace-nowrap">
            Fairy Profile Studio
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onChange(DEFAULT_PROFILE)}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/90 text-[#831843] text-xs font-bold border-2 border-[#831843] hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="p-5 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Preview Card */}
        <div className="lg:col-span-5 bg-gradient-to-b from-[#dbeafe] via-[#eff6ff] to-[#fce7f3] rounded-2xl border-3 border-[#1e1b2e] p-5 flex flex-col items-center text-center shadow-[0_4px_0_#1e1b2e]">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-900 mb-1">
            Live Flyer Preview
          </p>
          <div className="my-2 bg-white/80 rounded-2xl border-2 border-sky-300 p-3 w-full flex justify-center">
            <FairyPreviewSvg profile={profile} size={172} />
          </div>
          <h3 className="font-cartoon text-2xl text-[#1e1b2e] mt-2 truncate max-w-full">
            {profile.playerName || 'Timmy Guest'}
          </h3>
          <p className="text-xs font-bold text-pink-700 mt-0.5">
            {profile.holidayTitle} · {profile.character === 'cosmo' ? 'Cosmo Squad' : 'Wanda Squad'}
          </p>

          <button
            type="button"
            onClick={onPlayNow}
            className="mt-5 w-full glossy-red-btn text-white font-cartoon text-lg py-2.5 px-5 rounded-xl border-2 border-[#1e1b2e] flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Fly With This Fairy
          </button>
        </div>

        {/* Customization Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* Player Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="playerNameInput"
                className="block text-xs font-extrabold text-slate-700 mb-1.5"
              >
                Player Name
              </label>
              <input
                id="playerNameInput"
                type="text"
                maxLength={20}
                value={profile.playerName}
                onChange={(e) => update('playerName', e.target.value)}
                placeholder="Enter your flyer name"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#1e1b2e] bg-sky-50 text-sm font-bold text-[#1e1b2e] focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div>
              <label
                htmlFor="holidayTitleSelect"
                className="block text-xs font-extrabold text-slate-700 mb-1.5"
              >
                Holiday Title
              </label>
              <select
                id="holidayTitleSelect"
                value={profile.holidayTitle}
                onChange={(e) => update('holidayTitle', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#1e1b2e] bg-sky-50 text-sm font-bold text-[#1e1b2e] focus:outline-none focus:ring-2 focus:ring-pink-500"
              >
                {TITLES.map((title) => (
                  <option key={title} value={title}>
                    {title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Character Choice: Cosmo vs Wanda */}
          <div>
            <span className="block text-xs font-extrabold text-slate-700 mb-2">
              Choose Fairy Character
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => update('character', 'cosmo')}
                className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer flex items-center justify-between ${
                  profile.character === 'cosmo'
                    ? 'bg-emerald-100 border-[#1e1b2e] shadow-[0_3px_0_#1e1b2e]'
                    : 'bg-slate-50 border-slate-300 hover:border-slate-500'
                }`}
              >
                <div>
                  <div className="font-cartoon text-lg text-emerald-800">Cosmo</div>
                  <div className="text-xs font-semibold text-emerald-700">Green Magic</div>
                </div>
                <span className="w-7 h-7 rounded-full bg-emerald-400 border-2 border-[#1e1b2e] shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => update('character', 'wanda')}
                className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer flex items-center justify-between ${
                  profile.character === 'wanda'
                    ? 'bg-pink-100 border-[#1e1b2e] shadow-[0_3px_0_#1e1b2e]'
                    : 'bg-slate-50 border-slate-300 hover:border-slate-500'
                }`}
              >
                <div>
                  <div className="font-cartoon text-lg text-pink-800">Wanda</div>
                  <div className="text-xs font-semibold text-pink-700">Pink Sparkle</div>
                </div>
                <span className="w-7 h-7 rounded-full bg-pink-400 border-2 border-[#1e1b2e] shrink-0" />
              </button>
            </div>
          </div>

          {/* Christmas Hat Selector */}
          <div>
            <span className="block text-xs font-extrabold text-slate-700 mb-2">
              Holiday Headgear
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {HATS.map((hat) => (
                <button
                  key={hat.id}
                  type="button"
                  onClick={() => update('hat', hat.id)}
                  className={`py-2 px-3 rounded-xl border-2 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    profile.hat === hat.id
                      ? 'bg-amber-200 border-[#1e1b2e] text-[#1e1b2e] shadow-[0_2px_0_#1e1b2e]'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-slate-500'
                  }`}
                >
                  {hat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Wand Tip Selector */}
          <div>
            <span className="block text-xs font-extrabold text-slate-700 mb-2">
              Magic Wand Tip
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {WANDS.map((wand) => (
                <button
                  key={wand.id}
                  type="button"
                  onClick={() => update('wand', wand.id)}
                  className={`py-2 px-3 rounded-xl border-2 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    profile.wand === wand.id
                      ? 'bg-sky-200 border-[#1e1b2e] text-[#1e1b2e] shadow-[0_2px_0_#1e1b2e]'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-slate-500'
                  }`}
                >
                  {wand.label}
                </button>
              ))}
            </div>
          </div>

          {/* Wing Color & Scarf Tint */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-extrabold text-slate-700 mb-2">
                Wing & Trail Glow
              </span>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(WING_PALETTES) as WingColorId[]).map((wingKey) => {
                  const p = WING_PALETTES[wingKey];
                  const active = profile.wingColor === wingKey;
                  return (
                    <button
                      key={wingKey}
                      type="button"
                      onClick={() => update('wingColor', wingKey)}
                      className={`px-2.5 py-1.5 rounded-lg border-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                        active
                          ? 'border-[#1e1b2e] bg-slate-100 shadow-[0_2px_0_#1e1b2e]'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-[#1e1b2e]"
                        style={{ backgroundColor: p.fill }}
                      />
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-extrabold text-slate-700 mb-2">
                Winter Scarf Color
              </span>
              <div className="flex flex-wrap gap-2">
                {SCARF_COLORS.map((swatch) => {
                  const active = profile.scarfColor === swatch.hex;
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => update('scarfColor', swatch.hex)}
                      aria-label={swatch.label}
                      className={`w-9 h-9 rounded-xl border-2 cursor-pointer transition-transform ${
                        active
                          ? 'border-[#1e1b2e] scale-105 shadow-[0_2px_0_#1e1b2e]'
                          : 'border-slate-300'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
