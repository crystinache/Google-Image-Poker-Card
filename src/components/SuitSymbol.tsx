import type { Suit } from '../types/card';

interface SuitSymbolProps {
  suit: Suit;
  className?: string;
  softness?: number;
}

export function SuitSymbol({
  suit,
  className = 'w-full h-full',
  softness = 0,
}: SuitSymbolProps) {
  const filterId = softness > 0 ? `pupil-suit-soft-${suit}` : undefined;

  const renderFilter = () =>
    softness > 0 && filterId ? (
      <defs>
        <filter
          id={filterId}
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
        >
          <feGaussianBlur stdDeviation={softness} />
        </filter>
      </defs>
    ) : null;

  switch (suit) {
    case 'hearts':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          shapeRendering="geometricPrecision"
          className={className}
          aria-hidden="true"
        >
          {renderFilter()}
          <path
            filter={filterId ? `url(#${filterId})` : undefined}
            d="M12 21.6 C12 21.6 2.4 14.6 2.4 8.1 C2.4 4.7 4.9 2.7 7.7 2.7 C9.8 2.7 11.2 4.4 12 7.3 C12.8 4.4 14.2 2.7 16.3 2.7 C19.1 2.7 21.6 4.7 21.6 8.1 C21.6 14.6 12 21.6 12 21.6 Z"
          />
        </svg>
      );
    case 'diamonds':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          shapeRendering="geometricPrecision"
          className={className}
          aria-hidden="true"
        >
          {renderFilter()}
          <path
            filter={filterId ? `url(#${filterId})` : undefined}
            d="M12 2L20.5 12L12 22L3.5 12L12 2Z"
          />
        </svg>
      );
    case 'clubs':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          shapeRendering="geometricPrecision"
          className={className}
          aria-hidden="true"
        >
          {renderFilter()}
          <path
            filter={filterId ? `url(#${filterId})` : undefined}
            d="M9.7 9.7 A3.9 3.9 0 1 1 14.3 9.7 L14.1 11.1 A4.0 4.0 0 1 1 13.1 15.4 C13.1 18.3 14.0 20.6 15.2 22.2 L8.8 22.2 C10.0 20.6 10.9 18.3 10.9 15.4 A4.0 4.0 0 1 1 9.9 11.1 Z"
          />
        </svg>
      );
    case 'spades':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          shapeRendering="geometricPrecision"
          className={className}
          aria-hidden="true"
        >
          {renderFilter()}
          <path
            filter={filterId ? `url(#${filterId})` : undefined}
            d="M12 1.6 C10.5 5.4 2.7 9.5 2.7 14.2 C2.7 17.0 4.6 18.4 6.9 18.4 C8.8 18.4 10.1 17.2 10.9 15.5 C10.8 18.5 9.9 20.8 8.8 22.2 L15.2 22.2 C14.1 20.8 13.2 18.5 13.1 15.5 C13.9 17.2 15.2 18.4 17.1 18.4 C19.4 18.4 21.3 17.0 21.3 14.2 C21.3 9.5 13.5 5.4 12 1.6 Z"
          />
        </svg>
      );
  }
}
