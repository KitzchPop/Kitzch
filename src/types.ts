export type FairyCharacter = 'cosmo' | 'wanda';

export type HatStyle = 'crown' | 'santa' | 'antlers' | 'elf';

export type WandStyle = 'star' | 'snowflake' | 'tree' | 'candy';

export type WingColorId = 'ice' | 'peppermint' | 'gold' | 'emerald' | 'bubblegum';

export type PortalTab = 'home' | 'game' | 'squad' | 'customize' | 'leaderboard' | 'links';

export interface FairyProfile {
  playerName: string;
  holidayTitle: string;
  character: FairyCharacter;
  hat: HatStyle;
  wand: WandStyle;
  wingColor: WingColorId;
  scarfColor: string;
}

export interface TeamMember {
  id: string;
  name: string;
  muse: string;
  photo: string;
  codename: string;
  fairyPartner: FairyCharacter;
  holidayUnit: string;
  wishQuote: string;
  bio: string;
  signatureScore: number;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  holidayTitle: string;
  character: FairyCharacter;
  hat: HatStyle;
  wand: WandStyle;
  wingColor: WingColorId;
  score: number;
  starsCollected: number;
  gatesCleared: number;
  isUser: boolean;
  recordedAt: string;
}
