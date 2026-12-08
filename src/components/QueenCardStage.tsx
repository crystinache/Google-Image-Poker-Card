import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScanSearch } from 'lucide-react';
import queenCardImg from '../assets/images/queen_of_hearts_amazon_1796598578251.jpg';
import type { AppStrings } from '../i18n/translations';
import {
  LOWER_GRID_RANKS,
  type PerformerSettings,
  type Rank,
  type SelectedCard,
  type Suit,
} from '../types/card';
import { SuitSymbol } from './SuitSymbol';

interface QueenCardStageProps {
  selectedCard: SelectedCard;
  onSelectCard: (card: SelectedCard) => void;
  settings: PerformerSettings;
  strings: AppStrings;
  onZoomChange?: (isZoomed: boolean) => void;
  onCardTouchActiveChange?: (active: boolean) => void;
  isLocked?: boolean;
}

// Verified exact card bounding box inside 896x1200 queen_of_hearts_amazon image
const CARD_BOX = {
  leftPct: 17.0,
  topPct: 16.3,
  widthPct: 66.0,
  heightPct: 70.4,
};

// Verified exact black pupil centers inside 896x1200 image
const PUPILS = {
  left: { xPct: 47.54, yPct: 30.63 },
  right: { xPct: 52.85, yPct: 30.63 },
};

const PUPIL_WIDTH_PCT: Record<PerformerSettings['pupilScale'], number> = {
  compact: 0.77,
  standard: 0.95,
  large: 1.18,
};

const BASE_CROP_SCALE = 1.333;
const SWIPE_THRESHOLD_PX = 18;

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function getSuitFromDelta(dx: number, dy: number): Suit {
  if (Math.abs(dy) >= Math.abs(dx)) {
    return dy < 0 ? 'hearts' : 'clubs';
  }
  return dx > 0 ? 'diamonds' : 'spades';
}

export function QueenCardStage({
  selectedCard,
  onSelectCard,
  settings,
  strings,
  onZoomChange,
  onCardTouchActiveChange,
  isLocked = false,
}: QueenCardStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardGridRef = useRef<HTMLDivElement | null>(null);

  const [zoom, setZoom] = useState(1);
  // Pan offset in stage pixels when zoomed > 1
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isAnimatingTransform, setIsAnimatingTransform] = useState(false);

  // Training-only live drag preview
  const [trainingPreview, setTrainingPreview] = useState<{
    rank: Rank;
    suit: Suit | null;
  } | null>(null);

  const delayTimerRef = useRef<number | null>(null);
  const lastTapRef = useRef<number>(0);
  const suppressSwipeUntilRef = useRef<number>(0);

  // Latest zoom/pan refs for native multi-touch pinch listeners
  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);
  useEffect(() => {
    panRef.current = pan;
  }, [pan]);

  // Active pointers for single-finger swipe/pan
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const gestureRef = useRef<{
    mode: 'idle' | 'swipe' | 'pan' | 'pinch';
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
    pressedRank: Rank | null;
    moved: boolean;
  }>({
    mode: 'idle',
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    pressedRank: null,
    moved: false,
  });

  const pinchRef = useRef<{
    active: boolean;
    startDist: number;
    startZoom: number;
    startPanX: number;
    startPanY: number;
    startMidX: number;
    startMidY: number;
  }>({
    active: false,
    startDist: 1,
    startZoom: 1,
    startPanX: 0,
    startPanY: 0,
    startMidX: 0,
    startMidY: 0,
  });

  useEffect(() => {
    return () => {
      if (delayTimerRef.current !== null) {
        window.clearTimeout(delayTimerRef.current);
      }
    };
  }, []);

  const isZoomed = zoom > 1.02;

  useEffect(() => {
    onZoomChange?.(isZoomed);
  }, [isZoomed, onZoomChange]);

  const getMaxPan = useCallback((targetZoom: number) => {
    const stage = stageRef.current;
    if (!stage || targetZoom <= 1) return { maxX: 0, maxY: 0 };
    const rect = stage.getBoundingClientRect();
    const { width, height } = rect;
    const vw = typeof window !== 'undefined' ? window.innerWidth : width;
    const vh = typeof window !== 'undefined' ? window.innerHeight : height;
    const scaledW = width * targetZoom;
    const scaledH = height * targetZoom;
    return {
      maxX: Math.max(((targetZoom - 1) * width) / 2, (scaledW - vw) / 2 + vw * 0.12),
      maxY: Math.max(
        Math.abs(vh / 2 - (rect.top + height / 2)) + scaledH * 0.32,
        (scaledH - vh) / 2 + vh * 0.2
      ),
    };
  }, []);

  const focusEyesZoom = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    setIsAnimatingTransform(true);
    if (zoom > 1.15) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
    } else {
      const targetZoom = 2.85;
      const rect = stage.getBoundingClientRect();
      const vh = typeof window !== 'undefined' ? window.innerHeight : rect.height;
      const stageCenterY = rect.top + rect.height / 2;
      // Eyes sit around ~26.0% above stage center vertically
      const eyeOffsetFromStageCenter = -0.26 * rect.height;
      const targetScreenOffset = vh / 2 - stageCenterY;
      const { maxX, maxY } = getMaxPan(targetZoom);
      setZoom(targetZoom);
      setPan({
        x: clamp(0, -maxX, maxX),
        y: clamp(
          targetScreenOffset - targetZoom * eyeOffsetFromStageCenter,
          -maxY,
          maxY
        ),
      });
    }
    window.setTimeout(() => setIsAnimatingTransform(false), 260);
  }, [getMaxPan, zoom]);

  const resolveRankAtPoint = useCallback((clientX: number, clientY: number): Rank => {
    const gridEl = cardGridRef.current;
    if (!gridEl) return 'A';
    const rect = gridEl.getBoundingClientRect();
    const nx = clamp((clientX - rect.left) / rect.width, 0, 0.9999);
    const ny = clamp((clientY - rect.top) / rect.height, 0, 0.9999);

    // 4 anatomical rows inside card bounds:
    // Row 1 (0 -> 28.2%): K (top edge to upper Queen chin)
    // Row 2 (28.2% -> 50.0%): A - 4 (upper chin to card midpoint)
    // Row 3 (50.0% -> 72.5%): 5 - 8 (card midpoint to lower Queen chin)
    // Row 4 (72.5% -> 100%): 9 - Q (lower chin to bottom edge)
    const TOP_CHIN_Y = 0.282;
    const MID_Y = 0.5;
    const BOTTOM_CHIN_Y = 0.725;

    if (ny < TOP_CHIN_Y) {
      return 'K';
    }

    const col = Math.min(3, Math.floor(nx * 4));
    if (ny < MID_Y) {
      return LOWER_GRID_RANKS[0][col];
    }
    if (ny < BOTTOM_CHIN_Y) {
      return LOWER_GRID_RANKS[1][col];
    }
    return LOWER_GRID_RANKS[2][col];
  }, []);

  const commitCardSelection = useCallback(
    (card: SelectedCard) => {
      if (delayTimerRef.current !== null) {
        window.clearTimeout(delayTimerRef.current);
        delayTimerRef.current = null;
      }

      if (settings.hapticFeedback && typeof navigator !== 'undefined' && navigator.vibrate) {
        try {
          navigator.vibrate(10);
        } catch {
          // Ignore unsupported vibration environments
        }
      }

      if (settings.revealDelayMs > 0) {
        delayTimerRef.current = window.setTimeout(() => {
          onSelectCard(card);
        }, settings.revealDelayMs);
      } else {
        onSelectCard(card);
      }
    },
    [onSelectCard, settings.hapticFeedback, settings.revealDelayMs]
  );

  // Native non-passive touch listeners so 2-finger pinch-to-zoom works reliably on iOS & Android
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const getStageMid = (t0: Touch, t1: Touch) => {
      const rect = stage.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      return {
        x: (t0.clientX + t1.clientX) / 2 - centerX,
        y: (t0.clientY + t1.clientY) / 2 - centerY,
      };
    };

    const onTouchStart = (e: TouchEvent) => {
      if ((e.target as HTMLElement | null)?.closest('button')) return;
      if (e.touches.length >= 2) {
        e.preventDefault();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.max(
          Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY),
          1
        );
        const mid = getStageMid(t0, t1);
        pinchRef.current = {
          active: true,
          startDist: dist,
          startZoom: zoomRef.current,
          startPanX: panRef.current.x,
          startPanY: panRef.current.y,
          startMidX: mid.x,
          startMidY: mid.y,
        };
        gestureRef.current.mode = 'pinch';
        gestureRef.current.pressedRank = null;
        gestureRef.current.moved = true;
        setIsAnimatingTransform(false);
        setTrainingPreview(null);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if ((e.target as HTMLElement | null)?.closest('button')) return;
      if (e.touches.length >= 2) {
        e.preventDefault();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.max(
          Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY),
          1
        );
        const mid = getStageMid(t0, t1);

        if (!pinchRef.current.active) {
          pinchRef.current = {
            active: true,
            startDist: dist,
            startZoom: zoomRef.current,
            startPanX: panRef.current.x,
            startPanY: panRef.current.y,
            startMidX: mid.x,
            startMidY: mid.y,
          };
        }

        const p = pinchRef.current;
        const nextZoom = clamp(p.startZoom * (dist / p.startDist), 1, 16.0);
        const { maxX, maxY } = getMaxPan(nextZoom);

        const nextPanX = clamp(
          mid.x - (nextZoom * (p.startMidX - p.startPanX)) / p.startZoom,
          -maxX,
          maxX
        );
        const nextPanY = clamp(
          mid.y - (nextZoom * (p.startMidY - p.startPanY)) / p.startZoom,
          -maxY,
          maxY
        );

        setZoom(nextZoom);
        setPan({ x: nextPanX, y: nextPanY });
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (pinchRef.current.active && e.touches.length < 2) {
        pinchRef.current.active = false;
        suppressSwipeUntilRef.current = Date.now() + 280;
        if (zoomRef.current < 1.06) {
          setIsAnimatingTransform(true);
          setZoom(1);
          setPan({ x: 0, y: 0 });
          window.setTimeout(() => setIsAnimatingTransform(false), 200);
        }
        gestureRef.current.mode = 'idle';
      }
    };

    const preventSafariGesture = (e: Event) => {
      e.preventDefault();
    };

    stage.addEventListener('touchstart', onTouchStart, { passive: false });
    stage.addEventListener('touchmove', onTouchMove, { passive: false });
    stage.addEventListener('touchend', onTouchEnd);
    stage.addEventListener('touchcancel', onTouchEnd);
    stage.addEventListener('gesturestart', preventSafariGesture);
    stage.addEventListener('gesturechange', preventSafariGesture);

    return () => {
      stage.removeEventListener('touchstart', onTouchStart);
      stage.removeEventListener('touchmove', onTouchMove);
      stage.removeEventListener('touchend', onTouchEnd);
      stage.removeEventListener('touchcancel', onTouchEnd);
      stage.removeEventListener('gesturestart', preventSafariGesture);
      stage.removeEventListener('gesturechange', preventSafariGesture);
    };
  }, [getMaxPan]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Ignore button clicks on the subtle Lens/Zoom button
    if ((e.target as HTMLElement).closest('button')) return;
    if (pinchRef.current.active || Date.now() < suppressSwipeUntilRef.current) return;
    onCardTouchActiveChange?.(true);

    if (e.pointerType === 'mouse') {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure
      }
    }
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size >= 2) {
      gestureRef.current.mode = 'pinch';
      gestureRef.current.pressedRank = null;
      setTrainingPreview(null);
      return;
    }

    if (pointersRef.current.size === 1) {
      setIsAnimatingTransform(false);
      if (zoom > 1.05) {
        gestureRef.current = {
          mode: 'pan',
          startX: e.clientX,
          startY: e.clientY,
          startPanX: pan.x,
          startPanY: pan.y,
          pressedRank: null,
          moved: false,
        };
      } else if (!isLocked) {
        const rank = resolveRankAtPoint(e.clientX, e.clientY);
        gestureRef.current = {
          mode: 'swipe',
          startX: e.clientX,
          startY: e.clientY,
          startPanX: pan.x,
          startPanY: pan.y,
          pressedRank: rank,
          moved: false,
        };
        if (settings.showTrainingGrid) {
          setTrainingPreview({ rank, suit: null });
        }
      } else {
        // Card is locked after zoom: still allow double-tap zoom without changing card
        gestureRef.current = {
          mode: 'swipe',
          startX: e.clientX,
          startY: e.clientY,
          startPanX: pan.x,
          startPanY: pan.y,
          pressedRank: null,
          moved: false,
        };
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pinchRef.current.active) return;
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const g = gestureRef.current;

    if (g.mode === 'pan') {
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      if (Math.hypot(dx, dy) > 6) g.moved = true;
      const { maxX, maxY } = getMaxPan(zoom);
      setPan({
        x: clamp(g.startPanX + dx, -maxX, maxX),
        y: clamp(g.startPanY + dy, -maxY, maxY),
      });
      return;
    }

    if (g.mode === 'swipe' && g.pressedRank) {
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      const dist = Math.hypot(dx, dy);
      if (dist >= SWIPE_THRESHOLD_PX) {
        g.moved = true;
        if (settings.showTrainingGrid) {
          setTrainingPreview({
            rank: g.pressedRank,
            suit: getSuitFromDelta(dx, dy),
          });
        }
      } else if (settings.showTrainingGrid) {
        setTrainingPreview({ rank: g.pressedRank, suit: null });
      }
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size === 0) {
      onCardTouchActiveChange?.(false);
    }

    if (pinchRef.current.active || Date.now() < suppressSwipeUntilRef.current) {
      setTrainingPreview(null);
      g.mode = 'idle';
      return;
    }

    if (g.mode === 'swipe' && pointersRef.current.size === 0) {
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      const dist = Math.hypot(dx, dy);

      if (dist >= SWIPE_THRESHOLD_PX && g.pressedRank) {
        const suit = getSuitFromDelta(dx, dy);
        commitCardSelection({ rank: g.pressedRank, suit });
      } else if (dist < 10) {
        // Check double-tap to zoom smoothly onto the Queen's eyes
        const now = Date.now();
        if (now - lastTapRef.current < 320) {
          lastTapRef.current = 0;
          focusEyesZoom();
        } else {
          lastTapRef.current = now;
        }
      }
      setTrainingPreview(null);
      g.mode = 'idle';
      return;
    }

    if (g.mode === 'pan' && pointersRef.current.size === 0) {
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      if (!g.moved && Math.hypot(dx, dy) < 10) {
        const now = Date.now();
        if (now - lastTapRef.current < 320) {
          lastTapRef.current = 0;
          focusEyesZoom();
        } else {
          lastTapRef.current = now;
        }
      }
      g.mode = 'idle';
      return;
    }

    if (g.mode === 'pinch' && pointersRef.current.size === 0) {
      g.mode = 'idle';
    }
  };

  const pupilWidthPct = PUPIL_WIDTH_PCT[settings.pupilScale];
  const isRedSuit = selectedCard?.suit === 'hearts' || selectedCard?.suit === 'diamonds';
  const suitColor =
    settings.colorMode === 'bicolor' && isRedSuit ? '#ff4a4a' : '#ffffff';

  return (
    <div
      ref={stageRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      style={{ touchAction: isLocked && !isZoomed ? 'pan-y' : 'none' }}
      className={`relative w-full aspect-[5/7] sm:aspect-[5/7] select-none flex items-center justify-center ${
        isZoomed
          ? 'z-40 overflow-visible bg-transparent'
          : 'overflow-hidden bg-[#e6e8ec]'
      }`}
    >
      {/* Full-window backdrop when zoomed so image breaks out over entire viewport */}
      {isZoomed && (
        <div
          aria-hidden="true"
          style={{ touchAction: 'none' }}
          className="fixed inset-0 bg-[#141517]/95"
        />
      )}
      {/* Zoom & Pan transform layer */}
      <div
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transition: isAnimatingTransform
            ? 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'none',
        }}
        className="relative w-full h-full flex items-center justify-center"
      >
        {/* Exact 896:1200 image canvas scaled to frame the Amazon card cleanly */}
        <div
          style={{
            transform: `scale(${BASE_CROP_SCALE})`,
            transformOrigin: '50% 54.0%',
          }}
          className="relative w-full aspect-[896/1200]"
        >
          <img
            src={queenCardImg}
            alt={strings.cardAlt}
            draggable={false}
            referrerPolicy="no-referrer"
            className="w-full h-full object-fill pointer-events-none"
          />

          {/* Left Eye Pupil -> Card Rank (A - K) directly on card's black pupil, zero animation */}
          {selectedCard && (
            <div
              aria-hidden="true"
              style={{
                left: `${PUPILS.left.xPct}%`,
                top: `${PUPILS.left.yPct}%`,
                width: `${pupilWidthPct}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 aspect-square flex items-center justify-center pointer-events-none"
            >
              <svg
                viewBox="0 0 24 24"
                shapeRendering="geometricPrecision"
                className="w-[70%] h-[70%] pupil-glyph"
              >
                <defs>
                  <filter
                    id="pupil-rank-soft"
                    x="-25%"
                    y="-25%"
                    width="150%"
                    height="150%"
                  >
                    <feGaussianBlur stdDeviation="0.94" />
                  </filter>
                </defs>
                <text
                  x="12"
                  y="12.6"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#ffffff"
                  filter="url(#pupil-rank-soft)"
                  fontFamily="'Plus Jakarta Sans', sans-serif"
                  fontWeight="800"
                  fontSize={selectedCard.rank === '10' ? '14.5' : '18'}
                  letterSpacing={selectedCard.rank === '10' ? '-1' : '0'}
                >
                  {selectedCard.rank}
                </text>
              </svg>
            </div>
          )}

          {/* Right Eye Pupil -> Card Suit (♥ ♦ ♣ ♠) directly on card's black pupil, zero animation */}
          {selectedCard && (
            <div
              aria-hidden="true"
              style={{
                left: `${PUPILS.right.xPct}%`,
                top: `${PUPILS.right.yPct}%`,
                width: `${pupilWidthPct}%`,
                color: suitColor,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 aspect-square flex items-center justify-center pointer-events-none"
            >
              <SuitSymbol
                suit={selectedCard.suit}
                softness={0.94}
                className={
                  selectedCard.suit === 'hearts'
                    ? 'w-[50%] h-[50%]'
                    : 'w-[64%] h-[64%]'
                }
              />
            </div>
          )}

          {/* Invisible Grid Layer aligned directly over the physical poker card */}
          <div
            ref={cardGridRef}
            style={{
              left: `${CARD_BOX.leftPct}%`,
              top: `${CARD_BOX.topPct}%`,
              width: `${CARD_BOX.widthPct}%`,
              height: `${CARD_BOX.heightPct}%`,
            }}
            className="absolute pointer-events-none"
          >
            {settings.showTrainingGrid && (
              <div className="w-full h-full flex flex-col border border-sky-500/75 rounded-sm bg-sky-500/5">
                {/* Row 1: Card top -> upper Queen chin (K) */}
                <div
                  style={{ height: '28.2%' }}
                  className={`w-full border-b-2 border-dashed border-sky-500/85 flex items-center justify-center relative ${
                    trainingPreview?.rank === 'K' ? 'bg-sky-500/35' : ''
                  }`}
                >
                  <span className="px-2 py-0.5 rounded bg-slate-900/80 text-white text-xs font-bold tracking-wide">
                    K
                  </span>
                  <div className="absolute bottom-1 right-1.5 text-[10px] font-medium bg-slate-900/75 text-sky-200 px-1.5 py-0.5 rounded">
                    ↑♥ →♦ ↓♣ ←♠
                  </div>
                </div>

                {/* Row 2: Upper chin -> card midpoint (A - 4) */}
                <div
                  style={{ height: '21.8%' }}
                  className="w-full grid grid-cols-4 border-b-2 border-dashed border-sky-500/85"
                >
                  {LOWER_GRID_RANKS[0].map((rank) => {
                    const isActive = trainingPreview?.rank === rank;
                    return (
                      <div
                        key={rank}
                        className={`border-r last:border-r-0 border-sky-500/45 flex items-center justify-center text-xs font-bold transition-colors ${
                          isActive
                            ? 'bg-sky-500/45 text-white'
                            : 'text-sky-950/85 bg-white/25'
                        }`}
                      >
                        <span className="px-1.5 py-0.5 rounded bg-white/85 shadow-xs">
                          {rank}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Row 3: Card midpoint -> lower Queen chin (5 - 8) */}
                <div
                  style={{ height: '22.5%' }}
                  className="w-full grid grid-cols-4 border-b-2 border-dashed border-sky-500/85"
                >
                  {LOWER_GRID_RANKS[1].map((rank) => {
                    const isActive = trainingPreview?.rank === rank;
                    return (
                      <div
                        key={rank}
                        className={`border-r last:border-r-0 border-sky-500/45 flex items-center justify-center text-xs font-bold transition-colors ${
                          isActive
                            ? 'bg-sky-500/45 text-white'
                            : 'text-sky-950/85 bg-white/25'
                        }`}
                      >
                        <span className="px-1.5 py-0.5 rounded bg-white/85 shadow-xs">
                          {rank}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Row 4: Lower chin -> card bottom (9 - Q) */}
                <div
                  style={{ height: '27.5%' }}
                  className="w-full grid grid-cols-4"
                >
                  {LOWER_GRID_RANKS[2].map((rank) => {
                    const isActive = trainingPreview?.rank === rank;
                    return (
                      <div
                        key={rank}
                        className={`border-r last:border-r-0 border-sky-500/45 flex items-center justify-center text-xs font-bold transition-colors ${
                          isActive
                            ? 'bg-sky-500/45 text-white'
                            : 'text-sky-950/85 bg-white/25'
                        }`}
                      >
                        <span className="px-1.5 py-0.5 rounded bg-white/85 shadow-xs">
                          {rank}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Training live gesture HUD (only visible in Training Mode!) */}
      {settings.showTrainingGrid && trainingPreview && (
        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-full bg-slate-900/90 text-white text-xs font-semibold shadow-md flex items-center gap-1.5">
          <span>{trainingPreview.rank}</span>
          <span>
            {trainingPreview.suit
              ? strings.suitLabels[trainingPreview.suit]
              : `· ${strings.dragPrompt}`}
          </span>
        </div>
      )}

      {/* Visual Google Lens badge at bottom-left (no zoom trigger) */}
      {!isZoomed && (
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          aria-label="Google Lens"
          className="absolute bottom-3 left-3 z-10 w-10 h-10 rounded-full bg-[#202124]/65 text-white backdrop-blur-sm flex items-center justify-center"
        >
          <ScanSearch className="w-[18px] h-[18px]" />
        </button>
      )}
    </div>
  );
}
