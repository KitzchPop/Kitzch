import React, { useCallback, useMemo, useState } from 'react';
import { TEAM_MEMBERS } from './data/teamMembers';
import { FairyProfile, LeaderboardEntry, PortalTab, TeamMember } from './types';
import {
  clearUserScores,
  getUserBestScore,
  loadLeaderboard,
  loadProfile,
  recordGameScore,
  saveProfile,
} from './utils/storage';
import { soundEngine } from './utils/sound';
import { CosmoWandaHeroSvg, FairyPreviewSvg } from './components/FairyArtwork';
import { FlappyFairyGame } from './components/FlappyFairyGame';
import { ProfileCustomizer } from './components/ProfileCustomizer';
import { LeaderboardPanel } from './components/LeaderboardPanel';
import { MemberPhoto, SquadSection } from './components/SquadSection';
import { MemberModal } from './components/MemberModal';
import {
  ExternalLink,
  Gamepad2,
  Heart,
  Home,
  Link2,
  Music,
  Sliders,
  Snowflake,
  Sparkles,
  Star,
  Trophy,
  Users,
  VolumeX,
} from 'lucide-react';

const SNOWFLAKES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 5.7) % 100}%`,
  delay: `${(i * 0.7) % 8}s`,
  duration: `${8 + (i % 6) * 2}s`,
  size: 10 + (i % 3) * 4,
}));

export default function App() {
  const [activeTab, setActiveTab] = useState<PortalTab>('home');
  const [profile, setProfile] = useState<FairyProfile>(() => loadProfile());
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLeaderboard());
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [bgmPlaying, setBgmPlaying] = useState(false);

  const userBest = useMemo(() => getUserBestScore(leaderboard), [leaderboard]);
  const topThree = useMemo(() => leaderboard.slice(0, 3), [leaderboard]);

  const handleProfileChange = useCallback((next: FairyProfile) => {
    setProfile(next);
    saveProfile(next);
  }, []);

  const handleQuickSwitchFairy = useCallback(
    (char: 'cosmo' | 'wanda') => {
      const next = { ...profile, character: char };
      setProfile(next);
      saveProfile(next);
    },
    [profile]
  );

  const handleFinishRun = useCallback(
    (score: number, starsCollected: number, gatesCleared: number) => {
      const updated = recordGameScore(profile, score, starsCollected, gatesCleared);
      setLeaderboard(updated);
    },
    [profile]
  );

  const handleClearPersonalScores = useCallback(() => {
    const updated = clearUserScores();
    setLeaderboard(updated);
  }, []);

  const handleToggleBgm = () => {
    const playing = soundEngine.toggleBgm();
    setBgmPlaying(playing);
  };

  const navigateTo = (tab: PortalTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen relative pb-14">
      {/* Subtle Seasonal Snowfall */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-10" aria-hidden="true">
        {SNOWFLAKES.map((flake) => (
          <div
            key={flake.id}
            className="snowflake-particle absolute -top-6 text-white/75"
            style={{
              left: flake.left,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
            }}
          >
            <Snowflake style={{ width: flake.size, height: flake.size }} />
          </div>
        ))}
      </div>

      {/* Main 2000s Cartoon Portal Container */}
      <div className="relative z-20 max-w-[1140px] mx-auto px-3 sm:px-5 pt-4">
        {/* TOP BANNER ROW (CN-Inspired Checker Logo + Holiday Promo Banner) */}
        <div className="flex flex-col md:flex-row items-stretch gap-3 mb-2.5">
          {/* Retro Checkerboard Logo Mark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="bg-white rounded-xl cartoon-panel-border px-4 py-2.5 flex items-center gap-3 shrink-0 cursor-pointer hover:brightness-95"
          >
            <div className="grid grid-cols-2 border-2 border-[#1e1b2e] overflow-hidden rounded-sm">
              <span className="w-6 h-6 bg-[#1e1b2e] text-white font-cartoon text-lg flex items-center justify-center leading-none">
                K
              </span>
              <span className="w-6 h-6 bg-white text-[#1e1b2e] font-cartoon text-lg flex items-center justify-center leading-none">
                P
              </span>
            </div>
            <div className="text-left">
              <div className="font-cartoon text-lg text-[#1e1b2e] leading-none">
                Kitzch Pöp
              </div>
              <div className="text-[11px] font-bold text-pink-600 leading-tight">
                Fairly Odd Christmas
              </div>
            </div>
          </button>

          {/* Top Festive Banner */}
          <div className="flex-1 bg-gradient-to-r from-[#22c55e] via-[#fde047] to-[#ec4899] rounded-xl cartoon-panel-border px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-cartoon text-lg sm:text-xl text-[#1e1b2e] leading-tight">
                Dimmsdale North Pole Holiday Event
              </p>
              <p className="text-xs font-extrabold text-[#1e1b2e]/85">
                12 Fairly Squad Flyers · Custom Cosmo & Wanda Flappy Arcade
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('game')}
              className="glossy-red-btn text-white font-cartoon text-sm px-4 py-1.5 rounded-lg border-2 border-[#1e1b2e] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Play Flappy Fairy
            </button>
          </div>
        </div>

        {/* CHARACTER PARADE STRIP (12 Squad Portraits - just like the CN character parade!) */}
        <div className="bg-white/95 rounded-xl cartoon-panel-border px-3 py-2 mb-2.5">
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            <span className="text-[11px] font-extrabold text-pink-700 whitespace-nowrap shrink-0 px-1">
              Squad Parade:
            </span>
            {TEAM_MEMBERS.map((member) => (
              <button
                key={member.id}
                type="button"
                onClick={() => setSelectedMember(member)}
                title={`${member.name} (${member.muse})`}
                className="group flex items-center gap-2 pr-2.5 pl-1 py-1 rounded-lg border-2 border-slate-200 hover:border-[#1e1b2e] bg-sky-50 hover:bg-amber-100 transition-colors shrink-0 cursor-pointer"
              >
                <MemberPhoto
                  member={member}
                  className="w-7 h-7 rounded-md border border-[#1e1b2e] shrink-0"
                />
                <span className="text-xs font-bold text-[#1e1b2e] whitespace-nowrap">
                  {member.name.split(' ')[0]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* GLOSSY PINK TOP NAVIGATION BAR (3-Zone Single-Row Contract) */}
        <header className="glossy-pink-bar rounded-xl border-3 border-[#1e1b2e] px-4 py-2 mb-4 flex items-center justify-between gap-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('home');
            }}
            className="font-cartoon text-lg text-white drop-shadow-[0_2px_0_#831843] whitespace-nowrap shrink-0"
          >
            Kitzch Pöp Portal
          </a>

          <nav className="hidden md:flex items-center gap-5 text-sm font-extrabold text-white">
            {(
              [
                { id: 'home', label: 'Home' },
                { id: 'game', label: 'Games' },
                { id: 'squad', label: 'Squad' },
                { id: 'customize', label: 'Profile' },
                { id: 'leaderboard', label: 'Leaderboard' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`whitespace-nowrap shrink-0 px-2 py-1 rounded-md transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-white text-[#831843]'
                    : 'hover:underline underline-offset-4'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={handleToggleBgm}
            className="bg-amber-300 hover:bg-amber-200 text-[#1e1b2e] border-2 border-[#1e1b2e] rounded-lg px-3 py-1 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {bgmPlaying ? <Music className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {bgmPlaying ? 'BGM On' : 'BGM Off'}
          </button>
        </header>

        {/* MAIN 2-COLUMN PORTAL SHELL (Sidebar + Blue Striped Stage) */}
        <div className="flex flex-col lg:flex-row items-start gap-4">
          {/* LEFT SIDEBAR (Matches CN Cartoon Sidebar Stack) */}
          <aside className="w-full lg:w-[232px] shrink-0 space-y-4">
            {/* Sidebar Character Header + Candy Menu Stack */}
            <div className="bg-sky-200 rounded-2xl cartoon-panel-border p-3 space-y-2.5">
              <div className="bg-white rounded-xl border-2 border-[#1e1b2e] p-2.5 text-center">
                <div className="flex justify-center">
                  <FairyPreviewSvg profile={profile} size={108} />
                </div>
                <div className="font-cartoon text-base text-[#1e1b2e] truncate mt-1">
                  {profile.playerName}
                </div>
                <div className="text-[11px] font-bold text-pink-700 truncate">
                  {profile.character === 'cosmo' ? 'Cosmo' : 'Wanda'} · Best {userBest} pts
                </div>
              </div>

              {/* Glossy Red-Pink Sidebar Nav Buttons with Star Icons */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2">
                {(
                  [
                    { id: 'home', label: 'Portal Home', icon: Home },
                    { id: 'game', label: 'Flappy Game', icon: Gamepad2 },
                    { id: 'squad', label: 'Fairy Squad', icon: Users },
                    { id: 'customize', label: 'Customize', icon: Sliders },
                    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
                    { id: 'links', label: 'Quick Links', icon: Link2 },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTo(item.id)}
                      className={`w-full px-3 py-2 rounded-xl border-2 border-[#1e1b2e] flex items-center justify-between text-xs font-extrabold whitespace-nowrap cursor-pointer transition-transform ${
                        isActive
                          ? 'glossy-green-btn text-white'
                          : 'glossy-red-btn text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        {item.label}
                      </span>
                      <Star className="w-3.5 h-3.5 fill-white/90 text-white shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sidebar Holiday Promo / Mini Top 3 Widget */}
            <div className="bg-white rounded-2xl cartoon-panel-border p-4">
              <h3 className="font-cartoon text-lg text-[#1e1b2e] mb-2">
                North Pole Top 3
              </h3>
              <div className="space-y-2">
                {topThree.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-slate-100 last:border-0"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[#1e1b2e] truncate">
                        #{idx + 1} {entry.playerName}
                      </div>
                      <div className="text-[11px] text-slate-500 capitalize">
                        {entry.character}
                      </div>
                    </div>
                    <span className="font-score text-sm text-pink-700 shrink-0">
                      {entry.score}
                    </span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => navigateTo('leaderboard')}
                className="mt-3 w-full py-1.5 px-3 rounded-lg bg-sky-100 hover:bg-sky-200 border-2 border-[#1e1b2e] text-xs font-extrabold text-[#1e1b2e] cursor-pointer"
              >
                View Full Rankings
              </button>
            </div>
          </aside>

          {/* RIGHT MAIN STAGE (Classic Striped Blue Cartoon Portal Panel) */}
          <main className="flex-1 min-w-0 w-full portal-blue-stage rounded-2xl cartoon-panel-border p-4 sm:p-5 space-y-5">
            {/* HERO BANNER (Laser Cha Cha inspired Fairly Christmas Dash Hero!) */}
            <section className="relative bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#38bdf8] rounded-2xl border-3 border-[#1e1b2e] shadow-[0_5px_0_#1e1b2e] p-5 overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-7 relative z-10">
                  <p className="text-xs font-extrabold text-amber-200 uppercase tracking-wider mb-1">
                    Christmas Arcade Special
                  </p>
                  <h1 className="font-cartoon text-3xl sm:text-4xl text-white drop-shadow-[0_3px_0_#1e1b2e] text-balance leading-tight">
                    Fairly Christmas Dash
                  </h1>
                  <p className="text-sm font-semibold text-sky-50 mt-2 max-w-md">
                    Fly Cosmo or Wanda past peppermint chimneys, collect golden Wish Stars, and beat the Kitzch Pöp squad leaderboard.
                  </p>

                  {/* Play Game + Signature Two Heart Action Buttons (from reference UI!) */}
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigateTo('game')}
                      className="glossy-red-btn text-white font-cartoon text-lg px-6 py-2.5 rounded-xl border-2 border-[#1e1b2e] whitespace-nowrap cursor-pointer"
                    >
                      Play Game
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateTo('customize')}
                      title="Customize Fairy Profile"
                      aria-label="Customize Fairy Profile"
                      className="w-12 h-12 rounded-2xl bg-pink-400 hover:bg-pink-300 border-3 border-[#1e1b2e] shadow-[0_3px_0_#1e1b2e] flex items-center justify-center text-white cursor-pointer transition-transform hover:scale-105"
                    >
                      <Heart className="w-6 h-6 fill-rose-600 text-[#1e1b2e]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateTo('leaderboard')}
                      title="North Pole Leaderboard"
                      aria-label="North Pole Leaderboard"
                      className="w-12 h-12 rounded-2xl bg-sky-200 hover:bg-amber-200 border-3 border-[#1e1b2e] shadow-[0_3px_0_#1e1b2e] flex items-center justify-center text-[#1e1b2e] cursor-pointer transition-transform hover:scale-105"
                    >
                      <Star className="w-6 h-6 fill-amber-400 text-[#1e1b2e]" />
                    </button>
                  </div>
                </div>

                <div className="md:col-span-5 flex justify-center md:justify-end">
                  <CosmoWandaHeroSvg className="w-60 sm:w-64 h-auto drop-shadow-[0_6px_0_rgba(30,27,46,0.35)]" />
                </div>
              </div>
            </section>

            {/* VIEW SWITCHING */}
            {activeTab === 'game' && (
              <div className="space-y-5">
                <FlappyFairyGame
                  profile={profile}
                  bestScore={userBest}
                  onFinishRun={handleFinishRun}
                  onOpenCustomize={() => navigateTo('customize')}
                  onOpenLeaderboard={() => navigateTo('leaderboard')}
                  onQuickSwitchFairy={handleQuickSwitchFairy}
                />
                <LeaderboardPanel
                  entries={leaderboard}
                  onClearPersonal={handleClearPersonalScores}
                />
              </div>
            )}

            {activeTab === 'customize' && (
              <ProfileCustomizer
                profile={profile}
                onChange={handleProfileChange}
                onPlayNow={() => navigateTo('game')}
              />
            )}

            {activeTab === 'leaderboard' && (
              <LeaderboardPanel
                entries={leaderboard}
                onClearPersonal={handleClearPersonalScores}
              />
            )}

            {activeTab === 'squad' && (
              <SquadSection
                members={TEAM_MEMBERS}
                onSelectMember={setSelectedMember}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />
            )}

            {activeTab === 'links' && (
              <LinksAndAbout />
            )}

            {activeTab === 'home' && (
              <>
                {/* 2x2 GLOSSY PINK PORTAL CARDS (Matches reference screenshot 4-card grid!) */}
                <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Card 1: Games */}
                  <div className="bg-white rounded-2xl cartoon-card-pink overflow-hidden flex flex-col">
                    <div className="glossy-pink-bar px-4 py-2 flex items-center justify-between text-white border-b-2 border-[#831843]">
                      <span className="font-cartoon text-lg">Games</span>
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between bg-gradient-to-b from-sky-900 to-sky-700 text-white">
                      <div>
                        <h3 className="font-cartoon text-xl text-amber-300">
                          Fairly Christmas Dash
                        </h3>
                        <p className="text-xs font-semibold text-sky-100 mt-1">
                          Fly Cosmo or Wanda through snowy candy-cane gates and collect Golden Wish Stars.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateTo('game')}
                        className="mt-4 self-start glossy-red-btn text-white text-xs font-extrabold px-4 py-2 rounded-lg border-2 border-[#1e1b2e] cursor-pointer"
                      >
                        Play Flappy Fairy
                      </button>
                    </div>
                  </div>

                  {/* Card 2: Leaderboard */}
                  <div className="bg-white rounded-2xl cartoon-card-pink overflow-hidden flex flex-col">
                    <div className="glossy-pink-bar px-4 py-2 flex items-center justify-between text-white border-b-2 border-[#831843]">
                      <span className="font-cartoon text-lg">Leaderboard</span>
                      <Trophy className="w-4 h-4" />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between bg-gradient-to-b from-amber-50 to-white">
                      <div className="space-y-1.5">
                        {topThree.map((entry, idx) => (
                          <div
                            key={entry.id}
                            className="flex items-center justify-between text-xs font-bold border-b border-amber-200 pb-1 last:border-0"
                          >
                            <span className="text-[#1e1b2e] truncate">
                              #{idx + 1} {entry.playerName}
                            </span>
                            <span className="font-score text-pink-700">{entry.score} pts</span>
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateTo('leaderboard')}
                        className="mt-4 self-start glossy-green-btn text-white text-xs font-extrabold px-4 py-2 rounded-lg border-2 border-[#1e1b2e] cursor-pointer"
                      >
                        Open Leaderboard
                      </button>
                    </div>
                  </div>

                  {/* Card 3: Characters / Fairy Squad */}
                  <div className="bg-white rounded-2xl cartoon-card-pink overflow-hidden flex flex-col">
                    <div className="glossy-pink-bar px-4 py-2 flex items-center justify-between text-white border-b-2 border-[#831843]">
                      <span className="font-cartoon text-lg">Fairy Squad</span>
                      <Users className="w-4 h-4" />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between bg-gradient-to-b from-emerald-50 to-white">
                      <div className="flex items-center -space-x-2 overflow-hidden py-1">
                        {TEAM_MEMBERS.slice(0, 6).map((m) => (
                          <MemberPhoto
                            key={m.id}
                            member={m}
                            className="w-10 h-10 rounded-full border-2 border-[#1e1b2e] shrink-0"
                          />
                        ))}
                        <span className="pl-4 text-xs font-extrabold text-[#1e1b2e]">
                          +6 more flyers
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-600 mt-2">
                        Meet all 12 Kitzch Pöp Christmas squad members with photos and holiday wishes.
                      </p>
                      <button
                        type="button"
                        onClick={() => navigateTo('squad')}
                        className="mt-3 self-start glossy-red-btn text-white text-xs font-extrabold px-4 py-2 rounded-lg border-2 border-[#1e1b2e] cursor-pointer"
                      >
                        Meet All 12 Members
                      </button>
                    </div>
                  </div>

                  {/* Card 4: Customize Profile */}
                  <div className="bg-white rounded-2xl cartoon-card-pink overflow-hidden flex flex-col">
                    <div className="glossy-pink-bar px-4 py-2 flex items-center justify-between text-white border-b-2 border-[#831843]">
                      <span className="font-cartoon text-lg">Customize Fairy</span>
                      <Sliders className="w-4 h-4" />
                    </div>
                    <div className="p-4 flex-1 flex items-center justify-between gap-3 bg-gradient-to-b from-pink-50 to-white">
                      <div>
                        <div className="font-cartoon text-lg text-[#1e1b2e]">
                          {profile.playerName}
                        </div>
                        <p className="text-xs font-semibold text-slate-600 mt-0.5 capitalize">
                          {profile.character} · {profile.hat} · {profile.wand} wand
                        </p>
                        <button
                          type="button"
                          onClick={() => navigateTo('customize')}
                          className="mt-3 glossy-green-btn text-white text-xs font-extrabold px-4 py-2 rounded-lg border-2 border-[#1e1b2e] cursor-pointer"
                        >
                          Edit Character
                        </button>
                      </div>
                      <FairyPreviewSvg profile={profile} size={86} className="shrink-0" />
                    </div>
                  </div>
                </section>

                {/* Full Interactive Squad Showcase directly on Home */}
                <SquadSection
                  members={TEAM_MEMBERS}
                  onSelectMember={setSelectedMember}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                />

                {/* About Kitzch Pöp & Quick Links */}
                <LinksAndAbout />
              </>
            )}
          </main>
        </div>

        {/* Clean Retro Footer */}
        <footer className="mt-6 text-center text-xs font-bold text-[#1e1b2e]/80">
          Kitzch Pöp — Fairly Odd Christmas Digital Playground · Built for 2026 Holiday Season
        </footer>
      </div>

      {/* Member Bio Modal */}
      <MemberModal member={selectedMember} onClose={() => setSelectedMember(null)} />
    </div>
  );
}

const LinksAndAbout: React.FC = () => (
  <div className="space-y-5">
    {/* About Kitzch Pöp Card */}
    <section className="bg-white rounded-2xl cartoon-card-pink overflow-hidden">
      <div className="glossy-pink-bar px-5 py-3 flex items-center gap-2 text-white border-b-2 border-[#831843]">
        <Heart className="w-5 h-5 fill-white shrink-0" />
        <h2 className="font-cartoon text-xl tracking-wide">
          About Kitzch Pöp Christmas
        </h2>
      </div>
      <div className="p-5 space-y-3 text-sm font-medium text-slate-700 leading-relaxed">
        <p>
          <strong className="text-[#1e1b2e]">Kitzch Pöp</strong> is your lil' digital playground since '25 — reimagined this winter in full Fairly OddParents Christmas energy.
        </p>
        <p>
          Born on September 9th, 2025, our Y2K-inspired roleplay collective blends nostalgic 2000s cartoon portals, Cosmo & Wanda holiday wishes, glowing wands, and snow-dusted arcade challenges for muses born between 1997 and 2012.
        </p>
        <p className="font-extrabold text-pink-700">
          Wands up, wings out, and Merry Fairly Christmas!
        </p>
      </div>
    </section>

    {/* Quick Links Card */}
    <section className="bg-white rounded-2xl cartoon-card-pink overflow-hidden">
      <div className="glossy-pink-bar px-5 py-3 flex items-center gap-2 text-white border-b-2 border-[#831843]">
        <Link2 className="w-5 h-5 shrink-0" />
        <h2 className="font-cartoon text-xl tracking-wide">
          Quick Links
        </h2>
      </div>
      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Interview Form', href: 'https://tally.so/r/44Y5E5' },
          { label: 'Official WhatsApp', href: 'https://whatsapp.com/channel/0029VbBy8heJP21065ffNI1S' },
          { label: 'Official X', href: 'https://x.com/KitzchPop' },
          { label: 'Member Archive', href: 'https://padlet.com/kitscharchive/kitschpersona' },
        ].map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-3 rounded-xl bg-sky-100 hover:bg-amber-200 border-2 border-[#1e1b2e] shadow-[0_3px_0_#1e1b2e] text-xs font-extrabold text-[#1e1b2e] flex items-center justify-between gap-2 transition-colors whitespace-nowrap"
          >
            <span>{link.label}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
        ))}
      </div>
    </section>
  </div>
);
