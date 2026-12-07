import { Camera, Mic, Search } from 'lucide-react';
import bicycleDeckImg from '../assets/images/bicycle_deck_amazon_1796598577139.jpg';
import pokerFanImg from '../assets/images/poker_cards_fan_amazon_1796598578727.jpg';
import queenCardImg from '../assets/images/queen_of_hearts_amazon_1796598578251.jpg';
import type { AppStrings } from '../i18n/translations';

interface GoogleSearchResultsProps {
  isDark: boolean;
  strings: AppStrings;
  onOpenQueenCard: () => void;
}

export function GoogleSearchResults({
  isDark,
  strings,
  onOpenQueenCard,
}: GoogleSearchResultsProps) {
  const bg = isDark ? 'bg-[#202124] text-[#e8eaed]' : 'bg-white text-[#202124]';
  const surface = isDark ? 'bg-[#303134] border-[#3c4043]' : 'bg-[#f1f3f4] border-slate-200';
  const muted = isDark ? 'text-[#9aa0a6]' : 'text-[#5f6368]';

  return (
    <div className={`min-h-screen ${bg} pb-12`}>
      {/* Google Search Header */}
      <header className="sticky top-0 z-20 backdrop-blur-md bg-inherit border-b border-black/10 dark:border-white/10 px-4 pt-3 pb-2">
        <div className="max-w-5xl mx-auto flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xl font-bold tracking-tight select-none">
              <span className="text-[#4285f4]">G</span>
              <span className="text-[#ea4335]">o</span>
              <span className="text-[#fbbc05]">o</span>
              <span className="text-[#4285f4]">g</span>
              <span className="text-[#34a853]">l</span>
              <span className="text-[#ea4335]">e</span>
            </span>
            <button
              type="button"
              onClick={onOpenQueenCard}
              className="px-3 py-1.5 rounded-full bg-[#1a73e8] text-white text-xs font-semibold"
            >
              {strings.openResultBtn}
            </button>
          </div>

          <div
            className={`flex items-center gap-3 px-4 h-11 rounded-full border ${surface}`}
          >
            <Search className={`w-4 h-4 shrink-0 ${muted}`} />
            <span className="text-sm truncate flex-1 font-medium">
              {strings.searchQueryPlaceholder}
            </span>
            <Mic className={`w-4 h-4 shrink-0 ${muted}`} />
            <Camera className={`w-4 h-4 shrink-0 ${muted}`} />
          </div>

          <div className="flex items-center gap-6 text-xs font-medium overflow-x-auto no-scrollbar pt-0.5">
            <span className={`pb-2 ${muted} whitespace-nowrap`}>{strings.tabAll}</span>
            <span className="pb-2 border-b-2 border-[#1a73e8] text-[#1a73e8] whitespace-nowrap">
              {strings.tabImages}
            </span>
            <span className={`pb-2 ${muted} whitespace-nowrap`}>{strings.tabShopping}</span>
            <span className={`pb-2 ${muted} whitespace-nowrap`}>{strings.tabVideos}</span>
            <span className={`pb-2 ${muted} whitespace-nowrap`}>{strings.tabNews}</span>
          </div>
        </div>
      </header>

      {/* Results Grid */}
      <main className="max-w-5xl mx-auto px-3 pt-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {/* Primary Result: Queen of Hearts Amazon */}
          <button
            type="button"
            onClick={onOpenQueenCard}
            className="text-left group focus:outline-none"
          >
            <div className="aspect-[3/4] rounded-xl overflow-hidden bg-white border border-black/10 p-2 flex items-center justify-center transition-transform group-active:scale-[0.98]">
              <img
                src={queenCardImg}
                alt={strings.productTitleShort}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="pt-1.5 px-0.5">
              <p className="text-sm font-bold truncate">Amazon.com</p>
              <p className="text-xs font-bold leading-snug line-clamp-2 mt-0.5">
                {strings.productTitleShort}
              </p>
            </div>
          </button>

          {/* Secondary Result 2 */}
          <button
            type="button"
            onClick={onOpenQueenCard}
            className="text-left group focus:outline-none"
          >
            <div className="aspect-[3/4] rounded-xl overflow-hidden bg-white border border-black/10 p-3 flex items-center justify-center">
              <img
                src={bicycleDeckImg}
                alt={strings.relatedDeckTitle}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="pt-1.5 px-0.5">
              <p className="text-sm font-bold truncate">Amazon.com</p>
              <p className="text-xs font-bold leading-snug line-clamp-2 mt-0.5">
                {strings.relatedDeckTitle}
              </p>
            </div>
          </button>

          {/* Secondary Result 3 */}
          <button
            type="button"
            onClick={onOpenQueenCard}
            className="text-left group focus:outline-none"
          >
            <div className="aspect-[3/4] rounded-xl overflow-hidden bg-white border border-black/10 p-3 flex items-center justify-center">
              <img
                src={pokerFanImg}
                alt={strings.relatedFanTitle}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="pt-1.5 px-0.5">
              <p className="text-sm font-bold truncate">Amazon.com</p>
              <p className="text-xs font-bold leading-snug line-clamp-2 mt-0.5">
                {strings.relatedFanTitle}
              </p>
            </div>
          </button>

          {/* Secondary Result 4 (Custom crisp SVG card preview) */}
          <button
            type="button"
            onClick={onOpenQueenCard}
            className="text-left group focus:outline-none"
          >
            <div className="aspect-[3/4] rounded-xl overflow-hidden bg-white border border-black/10 p-4 flex items-center justify-center">
              <div className="w-[72%] aspect-[5/7] rounded-lg border border-slate-300 bg-white shadow-sm flex flex-col justify-between p-2.5 text-[#c81e1e]">
                <div className="text-left leading-none font-bold text-sm">
                  Q<br />♥
                </div>
                <div className="text-center text-4xl leading-none">♥</div>
                <div className="text-right leading-none font-bold text-sm rotate-180">
                  Q<br />♥
                </div>
              </div>
            </div>
            <div className="pt-1.5 px-0.5">
              <p className="text-sm font-bold truncate">Amazon.com</p>
              <p className="text-xs font-bold leading-snug line-clamp-2 mt-0.5">
                {strings.relatedClassicTitle}
              </p>
            </div>
          </button>
        </div>
      </main>
    </div>
  );
}
