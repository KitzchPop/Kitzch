import { TEAM_MEMBERS } from '../data/teamMembers';
import { FairyProfile, LeaderboardEntry } from '../types';

const PROFILE_KEY = 'kitzchpop_fairly_xmas_profile_v1';
const LEADERBOARD_KEY = 'kitzchpop_fairly_xmas_leaderboard_v1';

export const DEFAULT_PROFILE: FairyProfile = {
  playerName: 'Timmy Guest',
  holidayTitle: 'Holiday Wish Maker',
  character: 'cosmo',
  hat: 'santa',
  wand: 'star',
  wingColor: 'ice',
  scarfColor: '#e11d48',
};

export function loadProfile(): FairyProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<FairyProfile>;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      playerName: parsed.playerName?.trim() || DEFAULT_PROFILE.playerName,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: FairyProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore quota errors
  }
}

function buildSeededSquadScores(): LeaderboardEntry[] {
  const hats = ['santa', 'crown', 'elf', 'antlers'] as const;
  const wands = ['star', 'snowflake', 'tree', 'candy'] as const;
  const wings = ['emerald', 'bubblegum', 'gold', 'peppermint', 'ice'] as const;

  return TEAM_MEMBERS.map((member, index) => ({
    id: `squad-${member.id}`,
    playerName: member.name,
    holidayTitle: member.codename,
    character: member.fairyPartner,
    hat: hats[index % hats.length],
    wand: wands[index % wands.length],
    wingColor: wings[index % wings.length],
    score: member.signatureScore,
    starsCollected: Math.floor(member.signatureScore / 4),
    gatesCleared: member.signatureScore - Math.floor(member.signatureScore / 4) * 2,
    isUser: false,
    recordedAt: '2026-12-10',
  }));
}

export function loadLeaderboard(): LeaderboardEntry[] {
  const seeded = buildSeededSquadScores();
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return seeded.sort((a, b) => b.score - a.score);
    const userRuns = JSON.parse(raw) as LeaderboardEntry[];
    return [...seeded, ...userRuns].sort((a, b) => b.score - a.score);
  } catch {
    return seeded.sort((a, b) => b.score - a.score);
  }
}

export function recordGameScore(
  profile: FairyProfile,
  score: number,
  starsCollected: number,
  gatesCleared: number
): LeaderboardEntry[] {
  const entry: LeaderboardEntry = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    playerName: profile.playerName.trim() || 'Timmy Guest',
    holidayTitle: profile.holidayTitle,
    character: profile.character,
    hat: profile.hat,
    wand: profile.wand,
    wingColor: profile.wingColor,
    score,
    starsCollected,
    gatesCleared,
    isUser: true,
    recordedAt: new Date().toISOString().slice(0, 10),
  };

  let existingUserRuns: LeaderboardEntry[] = [];
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (raw) {
      existingUserRuns = JSON.parse(raw) as LeaderboardEntry[];
    }
  } catch {
    existingUserRuns = [];
  }

  const updatedUserRuns = [entry, ...existingUserRuns]
    .sort((a, b) => b.score - a.score)
    .slice(0, 25);

  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(updatedUserRuns));
  } catch {
    // ignore
  }

  return [...buildSeededSquadScores(), ...updatedUserRuns].sort((a, b) => b.score - a.score);
}

export function clearUserScores(): LeaderboardEntry[] {
  try {
    localStorage.removeItem(LEADERBOARD_KEY);
  } catch {
    // ignore
  }
  return buildSeededSquadScores().sort((a, b) => b.score - a.score);
}

export function getUserBestScore(entries: LeaderboardEntry[]): number {
  const userEntries = entries.filter((e) => e.isUser);
  if (userEntries.length === 0) return 0;
  return Math.max(...userEntries.map((e) => e.score));
}
