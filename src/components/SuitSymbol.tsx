import type { Suit } from '../types/card';

interface SuitSymbolProps {
  suit: Suit;
  className?: string;
}

export function SuitSymbol({ suit, className = 'w-full h-full' }: SuitSymbolProps) {
  switch (suit) {
    case 'hearts':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      );
    case 'diamonds':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2L20.5 12L12 22L3.5 12L12 2Z" />
        </svg>
      );
    case 'clubs':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.5a4.2 4.2 0 0 0-4.2 4.2c0 1.48.77 2.78 1.93 3.53a4.35 4.35 0 0 0-6.23 3.92 4.35 4.35 0 0 0 4.35 4.35c1.56 0 2.93-.83 3.69-2.06L10.2 21.5h3.6l-1.34-5.06a4.33 4.33 0 0 0 3.69 2.06 4.35 4.35 0 0 0 4.35-4.35 4.35 4.35 0 0 0-6.23-3.92A4.19 4.19 0 0 0 16.2 6.7 4.2 4.2 0 0 0 12 2.5z" />
        </svg>
      );
    case 'spades':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2C9.5 6.1 4 10.2 4 14.3c0 2.65 2.05 4.55 4.55 4.55 1.35 0 2.5-.6 3.15-1.55L10.35 22h3.3l-1.35-4.7c.65.95 1.8 1.55 3.15 1.55 2.5 0 4.55-1.9 4.55-4.55C20 10.2 14.5 6.1 12 2z" />
        </svg>
      );
  }
}
