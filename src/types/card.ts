export type Rank =
  | 'A'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K';

export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';

export type SelectedCard = {
  rank: Rank;
  suit: Suit;
} | null;

export interface PerformerSettings {
  showTrainingGrid: boolean;
  pupilScale: 'compact' | 'standard' | 'large';
  colorMode: 'bicolor' | 'monochrome';
  revealDelayMs: 0 | 800 | 1500;
  hapticFeedback: boolean;
  googleTheme: 'dark' | 'light';
  autoLock3s: boolean;
}

/**
 * Lower half 4x3 invisible grid mapping:
 * Row 0: A, 2, 3, 4
 * Row 1: 5, 6, 7, 8
 * Row 2: 9, 10, J, Q
 * Upper half: K
 */
export const LOWER_GRID_RANKS: readonly (readonly Rank[])[] = [
  ['A', '2', '3', '4'],
  ['5', '6', '7', '8'],
  ['9', '10', 'J', 'Q'],
];

export const SUIT_LABELS_IT: Record<Suit, string> = {
  hearts: 'Cuori',
  diamonds: 'Quadri',
  clubs: 'Fiori',
  spades: 'Picche',
};

export const RANK_LABELS_IT: Record<Rank, string> = {
  A: 'Asso',
  '2': '2',
  '3': '3',
  '4': '4',
  '5': '5',
  '6': '6',
  '7': '7',
  '8': '8',
  '9': '9',
  '10': '10',
  J: 'Fante (J)',
  Q: 'Donna (Q)',
  K: 'Re (K)',
};

export const RANK_SPOKEN_IT: Record<Rank, string> = {
  A: 'asso',
  '2': 'due',
  '3': 'tre',
  '4': 'quattro',
  '5': 'cinque',
  '6': 'sei',
  '7': 'sette',
  '8': 'otto',
  '9': 'nove',
  '10': 'dieci',
  J: 'fante',
  Q: 'donna',
  K: 're',
};

export const SUIT_SPOKEN_IT: Record<Suit, string> = {
  hearts: 'cuori',
  diamonds: 'quadri',
  clubs: 'fiori',
  spades: 'picche',
};

export const DEFAULT_SETTINGS: PerformerSettings = {
  showTrainingGrid: false,
  pupilScale: 'standard',
  colorMode: 'monochrome',
  revealDelayMs: 0,
  hapticFeedback: true,
  googleTheme: 'light',
  autoLock3s: false,
};
