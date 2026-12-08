import {
  Bookmark,
  ChevronRight,
  ExternalLink,
  Flag,
  HelpCircle,
  Info,
  MoreVertical,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import aceOfSpadesImg from './assets/images/ace_of_spades_amazon_1796663794224.jpg';
import bicycleBlueDeckImg from './assets/images/bicycle_blue_deck_amazon_1796663794811.jpg';
import bicycleDeckImg from './assets/images/bicycle_deck_amazon_1796598577139.jpg';
import bicycleTwoPackImg from './assets/images/bicycle_two_pack_amazon_1796663794906.jpg';
import kingOfHeartsImg from './assets/images/king_of_hearts_amazon_1796663794761.jpg';
import pokerFanImg from './assets/images/poker_cards_fan_amazon_1796598578727.jpg';
import { AmazonPreviewSheet } from './components/AmazonPreviewSheet';
import { GoogleSearchResults } from './components/GoogleSearchResults';
import { QueenCardStage } from './components/QueenCardStage';
import { SecretSettingsModal } from './components/SecretSettingsModal';
import { SuitSymbol } from './components/SuitSymbol';
import { detectDeviceLanguage, TRANSLATIONS } from './i18n/translations';
import {
  DEFAULT_SETTINGS,
  type PerformerSettings,
  type SelectedCard,
} from './types/card';

const SETTINGS_STORAGE_KEY = 'qh_viewer_prefs_v3';
const LOCKED_CARD_STORAGE_KEY = 'qh_locked_card_v1';

function loadLockedCard(): SelectedCard {
  try {
    const raw = localStorage.getItem(LOCKED_CARD_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { rank?: unknown; suit?: unknown } | null;
    const validRanks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const validSuits = ['hearts', 'diamonds', 'clubs', 'spades'];
    if (
      parsed &&
      typeof parsed.rank === 'string' &&
      validRanks.includes(parsed.rank) &&
      typeof parsed.suit === 'string' &&
      validSuits.includes(parsed.suit)
    ) {
      return {
        rank: parsed.rank as NonNullable<SelectedCard>['rank'],
        suit: parsed.suit as NonNullable<SelectedCard>['suit'],
      };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function AmazonMark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const boxClass = size === 'sm' ? 'w-5 h-5' : 'w-6 h-6';
  const iconClass = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  return (
    <span
      className={`${boxClass} rounded-full bg-white border border-black/10 flex items-center justify-center shrink-0`}
    >
      <svg viewBox="0 0 24 24" className={iconClass} aria-hidden="true">
        <path
          fill="#232f3e"
          d="M14.3 13.4c-.2.3-.5.5-.9.5-.5 0-.8-.4-.8-.9 0-.8.7-1.1 1.7-1.2v1.6zm2.1 1.7c-.2-.2-.3-.5-.3-.8v-2.6c0-1.6-.9-2.5-2.6-2.5-1.3 0-2.4.5-2.8 1.6-.1.2.1.4.3.4l1.2.2c.2 0 .3-.2.4-.3.2-.4.5-.6 1-.6.6 0 .9.3.9.9v.5c-1.8.2-3.5.7-3.5 2.4 0 1.2.9 2 2 2 .8 0 1.5-.3 2-.9.2.3.4.5.7.7.1.1.3.1.4 0l.4-.4c.1-.1.1-.3-.1-.6z"
        />
        <path
          fill="#ff9900"
          d="M18.6 17.1c-2 1.5-4.9 2.2-7.3 2.2-3.5 0-6.6-1.3-9-3.4-.2-.2 0-.4.2-.3 2.6 1.5 5.8 2.4 9.1 2.4 2.2 0 4.7-.5 6.9-1.4.3-.1.6.2.1.5z"
        />
      </svg>
    </span>
  );
}

export default function App() {
  const lang = useMemo(() => detectDeviceLanguage(), []);
  const strings = TRANSLATIONS[lang];

  const [initialLockedCard] = useState<SelectedCard>(() => loadLockedCard());
  const [viewMode, setViewMode] = useState<'viewer' | 'results'>('viewer');
  const [selectedCard, setSelectedCard] = useState<SelectedCard>(initialLockedCard);
  const [isCardLocked, setIsCardLocked] = useState<boolean>(initialLockedCard !== null);
  const [isSaved, setIsSaved] = useState(false);
  const [showAmazonSheet, setShowAmazonSheet] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showSecretModal, setShowSecretModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isTouchingCard, setIsTouchingCard] = useState(false);

  const selectedCardRef = useRef<SelectedCard>(selectedCard);
  useEffect(() => {
    selectedCardRef.current = selectedCard;
  }, [selectedCard]);

  useEffect(() => {
    document.documentElement.lang = strings.htmlLang;
    document.title = strings.pageTitle;
  }, [strings]);

  const [settings, setSettings] = useState<PerformerSettings>(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (raw) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_SETTINGS;
  });

  const updateSettings = useCallback((next: Partial<PerformerSettings>) => {
    setSettings((prev) => {
      const merged = { ...prev, ...next };
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(merged));
      } catch {
        // Ignore storage errors
      }
      return merged;
    });
  }, []);

  const toastTimerRef = useRef<number | null>(null);
  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  // Secret triple-tap & 1s hold refs on More (⋮) icon
  const moreTapTimestampsRef = useRef<number[]>([]);
  const moreLongPressTimerRef = useRef<number | null>(null);
  const moreLongPressFiredRef = useRef(false);
  // Secret long-press timer on copyright line
  const copyrightPressTimerRef = useRef<number | null>(null);
  // Double-tap timer on Share button to toggle dark mode
  const shareTapTimerRef = useRef<number | null>(null);
  // Double-tap timer on Save button to toggle 3-second auto-lock mode
  const saveTapTimerRef = useRef<number | null>(null);

  const navigateExternalReplace = useCallback((url: string) => {
    try {
      if (window.top && window.top !== window.self) {
        window.top.location.replace(url);
        return;
      }
    } catch {
      // Cross-origin iframe fallback
    }
    window.location.replace(url);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '?' || e.key.toLowerCase() === 'g') {
        setShowSecretModal((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Intercept phone Back button (popstate) and redirect to Google Images for the active pupil card
  useEffect(() => {
    try {
      window.history.replaceState({ qhBase: true }, '');
    } catch {
      // Ignore history errors
    }

    let armed = false;
    const armHistoryOnGesture = () => {
      if (armed) return;
      armed = true;
      try {
        window.history.pushState({ qhGuard: true }, '');
      } catch {
        // Ignore history errors
      }
      try {
        const orientationApi = window.screen?.orientation as
          | (ScreenOrientation & { lock?: (orientation: string) => Promise<void> })
          | undefined;
        orientationApi?.lock?.('portrait-primary')?.catch(() => {
          // Ignore unsupported orientation lock in browser/iFrame
        });
      } catch {
        // Ignore orientation lock errors
      }
    };

    const onPopState = () => {
      const card = selectedCardRef.current;
      const query = card
        ? strings.buildSearchQuery(card.rank, card.suit)
        : strings.buildSearchQuery('Q', 'hearts');
      navigateExternalReplace(
        `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(query)}`
      );
    };

    window.addEventListener('pointerdown', armHistoryOnGesture, {
      once: true,
      capture: true,
    });
    window.addEventListener('touchstart', armHistoryOnGesture, {
      once: true,
      capture: true,
    });
    window.addEventListener('popstate', onPopState);

    return () => {
      window.removeEventListener('pointerdown', armHistoryOnGesture, {
        capture: true,
      });
      window.removeEventListener('touchstart', armHistoryOnGesture, {
        capture: true,
      });
      window.removeEventListener('popstate', onPopState);
    };
  }, [navigateExternalReplace, strings]);

  const handleMorePointerDown = () => {
    moreLongPressFiredRef.current = false;
    if (moreLongPressTimerRef.current !== null) {
      window.clearTimeout(moreLongPressTimerRef.current);
    }
    moreLongPressTimerRef.current = window.setTimeout(() => {
      moreLongPressFiredRef.current = true;
      setShowMoreMenu(false);
      updateSettings({ showTrainingGrid: !settings.showTrainingGrid });
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try {
          navigator.vibrate(15);
        } catch {
          // Ignore unsupported vibration
        }
      }
    }, 1000);
  };

  const cancelMoreLongPress = () => {
    if (moreLongPressTimerRef.current !== null) {
      window.clearTimeout(moreLongPressTimerRef.current);
      moreLongPressTimerRef.current = null;
    }
  };

  const handleMoreClick = () => {
    if (moreLongPressFiredRef.current) {
      moreLongPressFiredRef.current = false;
      return;
    }

    const now = Date.now();
    moreTapTimestampsRef.current = moreTapTimestampsRef.current.filter(
      (t) => now - t < 750
    );
    moreTapTimestampsRef.current.push(now);

    if (moreTapTimestampsRef.current.length >= 3) {
      moreTapTimestampsRef.current = [];
      setShowMoreMenu(false);
      setShowSecretModal(true);
      return;
    }
    setShowMoreMenu((prev) => !prev);
  };

  const handleCopyrightPointerDown = () => {
    copyrightPressTimerRef.current = window.setTimeout(() => {
      setShowSecretModal(true);
    }, 600);
  };

  const cancelCopyrightPress = () => {
    if (copyrightPressTimerRef.current !== null) {
      window.clearTimeout(copyrightPressTimerRef.current);
      copyrightPressTimerRef.current = null;
    }
  };

  const handleShareClick = () => {
    if (shareTapTimerRef.current !== null) {
      window.clearTimeout(shareTapTimerRef.current);
      shareTapTimerRef.current = null;
      updateSettings({
        googleTheme: settings.googleTheme === 'dark' ? 'light' : 'dark',
      });
      return;
    }
    shareTapTimerRef.current = window.setTimeout(() => {
      shareTapTimerRef.current = null;
    }, 350);
  };

  const handleToggleSave = () => {
    if (saveTapTimerRef.current !== null) {
      window.clearTimeout(saveTapTimerRef.current);
      saveTapTimerRef.current = null;
      updateSettings({ autoLock3s: !settings.autoLock3s });
      return;
    }
    saveTapTimerRef.current = window.setTimeout(() => {
      saveTapTimerRef.current = null;
      setIsSaved((prev) => {
        const next = !prev;
        showToast(next ? strings.savedToast : strings.removedToast);
        return next;
      });
    }, 320);
  };

  const handleVisitGoogleImages = () => {
    const query = strings.buildSearchQuery('Q', 'hearts');
    navigateExternalReplace(
      `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(query)}`
    );
  };

  const lockSelectedCard = useCallback((card: NonNullable<SelectedCard>) => {
    setIsCardLocked(true);
    try {
      localStorage.setItem(LOCKED_CARD_STORAGE_KEY, JSON.stringify(card));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleResetSelection = useCallback(() => {
    setSelectedCard(null);
    setIsCardLocked(false);
    try {
      localStorage.removeItem(LOCKED_CARD_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleZoomChange = useCallback(
    (zoomed: boolean) => {
      setIsZoomed(zoomed);
      if (zoomed && selectedCardRef.current) {
        lockSelectedCard(selectedCardRef.current);
      }
    },
    [lockSelectedCard]
  );

  // 3-second auto-lock mode: locks the active card after 3s without touching the card or picking another
  useEffect(() => {
    if (!settings.autoLock3s || !selectedCard || isCardLocked || isTouchingCard) {
      return;
    }
    const timer = window.setTimeout(() => {
      lockSelectedCard(selectedCard);
    }, 3000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [
    settings.autoLock3s,
    selectedCard,
    isCardLocked,
    isTouchingCard,
    lockSelectedCard,
  ]);

  const handleCloseToResults = () => {
    setShowMoreMenu(false);
    handleResetSelection();
    setViewMode('results');
  };

  const handleOpenFromResults = () => {
    handleResetSelection();
    setViewMode('viewer');
  };

  const isDark = settings.googleTheme === 'dark';

  // Sync body/theme-color cleanly
  useEffect(() => {
    document.body.className = isDark
      ? 'bg-[#202124] text-[#e8eaed] antialiased'
      : 'bg-white text-[#202124] antialiased';
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#202124' : '#ffffff');
    }
  }, [isDark]);

  if (viewMode === 'results') {
    return (
      <GoogleSearchResults
        isDark={isDark}
        strings={strings}
        onOpenQueenCard={handleOpenFromResults}
      />
    );
  }

  const pageBg = isDark ? 'bg-[#202124] text-[#e8eaed]' : 'bg-white text-[#202124]';
  const headerBg = isDark ? 'bg-[#202124]/95' : 'bg-white/95';
  const mutedText = isDark ? 'text-[#9aa0a6]' : 'text-[#5f6368]';
  const dividerBorder = isDark ? 'border-[#3c4043]' : 'border-[#dadce0]';
  const secondaryBtn = isDark
    ? 'border-transparent bg-[#a8c7fa] hover:bg-[#93b9f8] text-black'
    : 'border-transparent bg-[#c2e7ff] hover:bg-[#b0dcfa] text-black';
  const primaryBtn = isDark
    ? 'bg-[#8ab4f8] hover:bg-[#aecbfa] text-[#202124]'
    : 'bg-[#1a73e8] hover:bg-[#1765cc] text-white';
  const menuBg = isDark
    ? 'bg-[#303134] border-[#3c4043] text-[#e8eaed]'
    : 'bg-white border-slate-200 text-[#202124]';

  return (
    <>
      <div
        id="portrait-lock-overlay"
        className={`fixed inset-0 z-50 ${pageBg} flex-col items-center justify-center gap-3 px-6 text-center`}
      >
        <Smartphone className="w-10 h-10 opacity-75" />
        <p className="text-base font-bold">{strings.rotatePortraitTitle}</p>
      </div>

      <div id="portrait-app-shell" className={`min-h-screen ${pageBg} flex flex-col`}>
        {/* Authentic Google Images Top Bar */}
        <header
          className={`sticky top-0 z-30 ${headerBg} backdrop-blur-md px-2 h-[52px] flex items-center justify-between border-b ${dividerBorder}`}
        >
        {/* Left: Amazon.com source (tap silently resets pupils and price) */}
        <button
          type="button"
          onClick={handleResetSelection}
          className="flex items-center gap-2 py-2 px-2 rounded-lg min-w-0 text-left focus:outline-none"
        >
          <AmazonMark />
          <span className="text-[17px] sm:text-lg font-bold truncate">
            Amazon.com
          </span>
        </button>

        {/* Right: 3 dots (left of X) and X (far right) */}
        <div className="flex items-center gap-0.5 shrink-0">
          <div className="relative">
            <button
              type="button"
              onPointerDown={handleMorePointerDown}
              onPointerUp={cancelMoreLongPress}
              onPointerLeave={cancelMoreLongPress}
              onPointerCancel={cancelMoreLongPress}
              onContextMenu={(e) => e.preventDefault()}
              onClick={handleMoreClick}
              aria-label={strings.moreOptionsLabel}
              className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full select-none ${
                isDark
                  ? 'hover:bg-white/10 active:bg-white/15'
                  : 'hover:bg-black/5 active:bg-black/10'
              }`}
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {showMoreMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowMoreMenu(false)}
                />
                <div
                  className={`absolute right-0 top-11 z-50 w-56 rounded-xl border shadow-xl py-1.5 text-sm ${menuBg}`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreMenu(false);
                      setShowAmazonSheet(true);
                    }}
                    className="w-full px-4 py-2.5 text-left flex items-center gap-3 hover:bg-black/10 dark:hover:bg-white/10"
                  >
                    <Info className="w-4 h-4 opacity-80" />
                    <span>{strings.menuProductInfo}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreMenu(false);
                      showToast(strings.reportSentToast);
                    }}
                    className="w-full px-4 py-2.5 text-left flex items-center gap-3 hover:bg-black/10 dark:hover:bg-white/10"
                  >
                    <Flag className="w-4 h-4 opacity-80" />
                    <span>{strings.menuReportImage}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreMenu(false);
                      showToast(strings.helpZoomToast);
                    }}
                    className="w-full px-4 py-2.5 text-left flex items-center gap-3 hover:bg-black/10 dark:hover:bg-white/10"
                  >
                    <HelpCircle className="w-4 h-4 opacity-80" />
                    <span>{strings.menuHelp}</span>
                  </button>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleVisitGoogleImages}
            aria-label={strings.closeImageLabel}
            className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full ${
              isDark
                ? 'hover:bg-white/10 active:bg-white/15'
                : 'hover:bg-black/5 active:bg-black/10'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Viewer Container: Strictly portrait single-column layout */}
      <main className="flex-1 w-full max-w-md mx-auto">
        <div className="flex flex-col">
          {/* Hero Card Area */}
          <div className={isZoomed ? 'relative z-40' : ''}>
            <div
              className={
                isZoomed
                  ? 'w-full relative z-40 overflow-visible bg-transparent'
                  : `w-full overflow-hidden bg-white ${
                      isDark ? '' : 'border-b border-[#dadce0]'
                    }`
              }
            >
              <QueenCardStage
                selectedCard={selectedCard}
                onSelectCard={setSelectedCard}
                settings={settings}
                strings={strings}
                onZoomChange={handleZoomChange}
                onCardTouchActiveChange={setIsTouchingCard}
                isLocked={isCardLocked}
              />
            </div>
          </div>

          {/* Product Details + Google Action Buttons (Visita, Condividi, Salva) */}
          <div className="px-4 pt-3.5 pb-10 space-y-4">
            {/* Source, Title + Visita on same row, & Availability */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <AmazonMark />
                <span className="text-[17px] sm:text-lg font-bold">
                  Amazon.com
                </span>
                <span className={mutedText} aria-hidden="true">
                  ·
                </span>
                <span className={isDark ? 'text-emerald-400' : 'text-emerald-700'}>
                  {strings.available}
                </span>
              </div>

              <div className="flex items-start justify-between gap-3">
                <h1 className="text-[16px] sm:text-lg font-bold leading-snug flex-1 min-w-0">
                  {strings.productTitle}
                </h1>

                <button
                  type="button"
                  onClick={handleVisitGoogleImages}
                  className={`h-11 px-4 rounded-full text-sm font-medium flex items-center justify-center gap-1.5 shrink-0 transition-transform active:scale-[0.98] whitespace-nowrap ${primaryBtn}`}
                >
                  <span>{strings.visit}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>

              <div className={`flex items-center gap-1.5 text-xs ${mutedText}`}>
                <span className="w-[54px] shrink-0 font-bold tabular-nums inline-flex items-center whitespace-nowrap">
                  {selectedCard && !isCardLocked ? (
                    <>
                      <SuitSymbol
                        suit={selectedCard.suit}
                        className="w-[11px] h-[11px] inline-block mr-[1px] shrink-0"
                      />
                      <span>{selectedCard.rank},99*</span>
                    </>
                  ) : (
                    <span>€4,99*</span>
                  )}
                </span>
                <span aria-hidden="true">·</span>
                <span>{strings.freePrime}</span>
              </div>
            </div>

            {/* Google Images Secondary Actions: Condividi, Salva */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleShareClick}
                className={`h-11 px-3 rounded-full border text-sm font-normal flex items-center justify-center gap-1.5 transition-transform active:scale-[0.98] whitespace-nowrap ${secondaryBtn}`}
              >
                <Share2 className="w-3.5 h-3.5 shrink-0" />
                <span>{strings.share}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleSave}
                className={`h-11 px-3 rounded-full border text-sm ${
                  settings.autoLock3s ? 'font-bold' : 'font-normal'
                } flex items-center justify-center gap-1.5 transition-transform active:scale-[0.98] whitespace-nowrap ${secondaryBtn}`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 shrink-0 ${isSaved ? 'fill-current' : ''}`}
                />
                <span>{isSaved ? strings.saved : strings.save}</span>
              </button>
            </div>

            {/* Copyright Micro-line (Long-press 600ms opens Secret Settings) */}
            <p
              onPointerDown={handleCopyrightPointerDown}
              onPointerUp={cancelCopyrightPress}
              onPointerLeave={cancelCopyrightPress}
              onPointerCancel={cancelCopyrightPress}
              className={`text-[11px] leading-relaxed select-none cursor-default ${mutedText}`}
            >
              {strings.copyrightNotice}{' '}
              <span className="underline underline-offset-2">
                {strings.learnMore}
              </span>
            </p>

            {/* Hairline Divider & Related Images */}
            <div className={`pt-4 border-t ${dividerBorder} space-y-3`}>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold">{strings.relatedImages}</h2>
                <button
                  type="button"
                  onClick={handleVisitGoogleImages}
                  className={`text-xs font-medium flex items-center gap-0.5 ${
                    isDark ? 'text-[#8ab4f8]' : 'text-[#1a73e8]'
                  }`}
                >
                  <span>{strings.showAll}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    src: bicycleDeckImg,
                    title: strings.relatedDeckTitle,
                  },
                  {
                    src: pokerFanImg,
                    title: strings.relatedFanTitle,
                  },
                  {
                    src: aceOfSpadesImg,
                    title: strings.relatedAceSpadesTitle,
                  },
                  {
                    src: bicycleBlueDeckImg,
                    title: strings.relatedBlueDeckTitle,
                  },
                  {
                    src: kingOfHeartsImg,
                    title: strings.relatedKingHeartsTitle,
                  },
                  {
                    src: bicycleTwoPackImg,
                    title: strings.relatedTwoPackTitle,
                  },
                ].map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => setShowAmazonSheet(true)}
                    className="text-left group focus:outline-none"
                  >
                    <div className="aspect-square rounded-xl bg-white p-2.5 overflow-hidden border border-black/10 flex items-center justify-center">
                      <img
                        src={item.src}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>
                    <p className={`text-[11px] font-bold mt-1.5 truncate ${mutedText}`}>
                      Amazon.com
                    </p>
                    <p className="text-xs font-bold leading-snug line-clamp-2">
                      {item.title}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Google-style Bottom Snackbar Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg bg-[#323232] text-white text-xs font-medium shadow-lg whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}

      {/* Amazon Product Preview Sheet */}
      <AmazonPreviewSheet
        isOpen={showAmazonSheet}
        onClose={() => setShowAmazonSheet(false)}
        strings={strings}
      />

      {/* Hidden Performer Calibration & Training Modal */}
      <SecretSettingsModal
        isOpen={showSecretModal}
        onClose={() => setShowSecretModal(false)}
        selectedCard={selectedCard}
        onClearCard={handleResetSelection}
        settings={settings}
        onUpdateSettings={updateSettings}
        strings={strings}
      />
      </div>
    </>
  );
}
