import type { Suit } from '../types/card';

interface SuitSymbolProps {
  suit: Suit;
  className?: string;
  softness?: number;
  pixelated?: boolean;
}

const PIXELATED_PATHS_29: Record<Suit, string> = {
  hearts:
    'M9 3h1v1h-1zM20 3h1v1h-1zM6 4h7v1h-7zM17 4h7v1h-7zM5 5h9v1h-9zM16 5h9v1h-9zM4 6h10v1h-10zM16 6h10v1h-10zM4 7h22v1h-22zM3 8h24v1h-24zM3 9h24v1h-24zM3 10h24v1h-24zM3 11h24v1h-24zM3 12h24v1h-24zM4 13h22v1h-22zM4 14h22v1h-22zM5 15h20v1h-20zM5 16h20v1h-20zM6 17h18v1h-18zM6 18h18v1h-18zM7 19h16v1h-16zM8 20h14v1h-14zM9 21h12v1h-12zM10 22h10v1h-10zM11 23h8v1h-8zM12 24h6v1h-6zM13 25h4v1h-4zM14 26h2v1h-2z',
  diamonds:
    'M14 3h2v1h-2zM13 4h4v1h-4zM12 5h6v1h-6zM12 6h6v1h-6zM11 7h8v1h-8zM10 8h10v1h-10zM9 9h12v1h-12zM8 10h14v1h-14zM7 11h16v1h-16zM6 12h18v1h-18zM6 13h18v1h-18zM5 14h20v1h-20zM5 15h20v1h-20zM6 16h18v1h-18zM6 17h18v1h-18zM7 18h16v1h-16zM8 19h14v1h-14zM9 20h12v1h-12zM10 21h10v1h-10zM11 22h8v1h-8zM12 23h6v1h-6zM12 24h6v1h-6zM13 25h4v1h-4zM14 26h2v1h-2z',
  clubs:
    'M14 3h2v1h-2zM12 4h6v1h-6zM11 5h8v1h-8zM10 6h10v1h-10zM10 7h10v1h-10zM10 8h10v1h-10zM10 9h10v1h-10zM10 10h10v1h-10zM11 11h8v1h-8zM8 12h2v1h-2zM12 12h6v1h-6zM20 12h2v1h-2zM6 13h18v1h-18zM5 14h20v1h-20zM4 15h22v1h-22zM4 16h22v1h-22zM4 17h22v1h-22zM4 18h22v1h-22zM4 19h22v1h-22zM5 20h20v1h-20zM6 21h6v1h-6zM13 21h4v1h-4zM18 21h6v1h-6zM13 22h4v1h-4zM13 23h4v1h-4zM12 24h6v1h-6zM12 25h6v1h-6zM11 26h8v1h-8zM11 27h8v1h-8z',
  spades:
    'M14 3h2v1h-2zM13 4h4v1h-4zM12 5h6v1h-6zM11 6h8v1h-8zM10 7h10v1h-10zM9 8h12v1h-12zM8 9h14v1h-14zM7 10h16v1h-16zM6 11h18v1h-18zM6 12h18v1h-18zM5 13h20v1h-20zM4 14h22v1h-22zM4 15h22v1h-22zM4 16h22v1h-22zM3 17h24v1h-24zM4 18h22v1h-22zM4 19h22v1h-22zM4 20h22v1h-22zM5 21h7v1h-7zM13 21h4v1h-4zM18 21h7v1h-7zM6 22h5v1h-5zM13 22h4v1h-4zM19 22h5v1h-5zM13 23h4v1h-4zM12 24h6v1h-6zM12 25h6v1h-6zM11 26h8v1h-8zM11 27h8v1h-8z',
};

export function SuitSymbol({
  suit,
  className = 'w-full h-full',
  softness = 0,
  pixelated = false,
}: SuitSymbolProps) {
  const filterId =
    softness > 0
      ? `pupil-suit-soft-${suit}-${pixelated ? 'px' : 'vec'}`
      : undefined;

  const renderFilter = () =>
    softness > 0 && filterId ? (
      <defs>
        <filter
          id={filterId}
          x="-25%"
          y="-25%"
          width="150%"
          height="150%"
        >
          <feGaussianBlur stdDeviation={softness} />
        </filter>
      </defs>
    ) : null;

  if (pixelated) {
    return (
      <svg
        viewBox="0 0 29 29"
        fill="currentColor"
        shapeRendering="crispEdges"
        className={className}
        aria-hidden="true"
      >
        {renderFilter()}
        <path
          filter={filterId ? `url(#${filterId})` : undefined}
          d={PIXELATED_PATHS_29[suit]}
        />
      </svg>
    );
  }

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
