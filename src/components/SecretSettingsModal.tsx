import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw, X } from 'lucide-react';
import {
  LOWER_GRID_RANKS,
  type PerformerSettings,
  RANK_LABELS_IT,
  type SelectedCard,
  SUIT_LABELS_IT,
} from '../types/card';
import { SuitSymbol } from './SuitSymbol';

interface SecretSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCard: SelectedCard;
  onClearCard: () => void;
  settings: PerformerSettings;
  onUpdateSettings: (next: Partial<PerformerSettings>) => void;
}

export function SecretSettingsModal({
  isOpen,
  onClose,
  selectedCard,
  onClearCard,
  settings,
  onUpdateSettings,
}: SecretSettingsModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Impostazioni e allenamento"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-md bg-[#1a1c1e] text-[#e8eaed] border-t sm:border border-[#303134] rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto p-5 space-y-5 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">Calibrazione e Pratica</h2>
            <p className="text-xs text-[#9aa0a6]">
              Menu riservato (pressione lunga sul copyright o triplo tap su ⋮)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[#303134] hover:bg-[#3c4043]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Card Status */}
        <div className="p-3.5 rounded-xl bg-[#25272a] flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#9aa0a6]">Carta attuale nelle pupille</p>
            <p className="text-sm font-semibold mt-0.5 flex items-center gap-1.5">
              {selectedCard ? (
                <>
                  <span>
                    {RANK_LABELS_IT[selectedCard.rank]} di{' '}
                    {SUIT_LABELS_IT[selectedCard.suit]}
                  </span>
                  <span
                    className={
                      selectedCard.suit === 'hearts' ||
                      selectedCard.suit === 'diamonds'
                        ? 'text-red-400'
                        : 'text-white'
                    }
                  >
                    <SuitSymbol suit={selectedCard.suit} className="w-3.5 h-3.5 inline" />
                  </span>
                </>
              ) : (
                <span className="text-[#9aa0a6] font-normal">
                  Nessuna (pupille vuote)
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClearCard}
            className="px-3 py-2 rounded-lg bg-[#303134] hover:bg-[#3c4043] text-xs font-medium flex items-center gap-1.5 shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Azzera</span>
          </button>
        </div>

        {/* Gesture Quick Map */}
        <div className="space-y-2.5">
          <p className="text-xs font-medium text-[#9aa0a6]">
            Mappa griglia invisibile e direzioni
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#303134] bg-[#25272a] overflow-hidden text-center">
              <div className="py-2 border-b border-dashed border-[#4b5563] text-[11px] font-bold text-sky-300">
                Inizio → Mento sup. · K
              </div>
              <div className="grid grid-cols-4 text-[11px] font-semibold">
                {LOWER_GRID_RANKS.flat().map((rank) => (
                  <div
                    key={rank}
                    className="py-1.5 border border-[#303134]/70 text-[#e8eaed]"
                  >
                    {rank}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#303134] bg-[#25272a] p-2.5 flex flex-col justify-center gap-1.5 text-xs">
              <div className="flex items-center gap-2">
                <ArrowUp className="w-3.5 h-3.5 text-red-400" />
                <span>Alto = Cuori ♥</span>
              </div>
              <div className="flex items-center gap-2">
                <ArrowRight className="w-3.5 h-3.5 text-red-400" />
                <span>Destra = Quadri ♦</span>
              </div>
              <div className="flex items-center gap-2">
                <ArrowDown className="w-3.5 h-3.5 text-slate-200" />
                <span>Basso = Fiori ♣</span>
              </div>
              <div className="flex items-center gap-2">
                <ArrowLeft className="w-3.5 h-3.5 text-slate-200" />
                <span>Sinistra = Picche ♠</span>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-3.5">
          {/* Show Training Grid Toggle */}
          <label className="flex items-center justify-between gap-3 cursor-pointer py-1">
            <div>
              <span className="text-sm font-medium block">
                Griglia di allenamento visibile
              </span>
              <span className="text-xs text-[#9aa0a6]">
                Mostra i riquadri e l&apos;anteprima live durante le prove
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.showTrainingGrid}
              onChange={(e) =>
                onUpdateSettings({ showTrainingGrid: e.target.checked })
              }
              className="w-5 h-5 accent-[#8ab4f8] rounded cursor-pointer"
            />
          </label>

          {/* Pupil Size */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-[#9aa0a6]">
              Dimensione simboli nelle pupille
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#25272a] rounded-xl">
              {(
                [
                  ['compact', 'Compatta'],
                  ['standard', 'Standard'],
                  ['large', 'Grande'],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => onUpdateSettings({ pupilScale: value })}
                  className={`py-2 text-xs font-medium rounded-lg transition-colors ${
                    settings.pupilScale === value
                      ? 'bg-[#8ab4f8] text-[#202124]'
                      : 'text-[#e8eaed] hover:bg-[#303134]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Color Mode */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-[#9aa0a6]">
              Colore seme nella pupilla destra
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#25272a] rounded-xl">
              <button
                type="button"
                onClick={() => onUpdateSettings({ colorMode: 'monochrome' })}
                className={`py-2 text-xs font-medium rounded-lg transition-colors ${
                  settings.colorMode === 'monochrome'
                    ? 'bg-[#8ab4f8] text-[#202124]'
                    : 'text-[#e8eaed] hover:bg-[#303134]'
                }`}
              >
                Tutto Bianco (Default)
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ colorMode: 'bicolor' })}
                className={`py-2 text-xs font-medium rounded-lg transition-colors ${
                  settings.colorMode === 'bicolor'
                    ? 'bg-[#8ab4f8] text-[#202124]'
                    : 'text-[#e8eaed] hover:bg-[#303134]'
                }`}
              >
                Rosso ♥♦ / Bianco ♣♠
              </button>
            </div>
          </div>

          {/* Reveal Delay */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-[#9aa0a6]">
              Ritardo comparsa dopo il gesto
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#25272a] rounded-xl">
              {(
                [
                  [0, 'Istantaneo'],
                  [800, '0,8 sec'],
                  [1500, '1,5 sec'],
                ] as const
              ).map(([ms, label]) => (
                <button
                  key={ms}
                  type="button"
                  onClick={() => onUpdateSettings({ revealDelayMs: ms })}
                  className={`py-2 text-xs font-medium rounded-lg transition-colors ${
                    settings.revealDelayMs === ms
                      ? 'bg-[#8ab4f8] text-[#202124]'
                      : 'text-[#e8eaed] hover:bg-[#303134]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Theme */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-[#9aa0a6]">
              Tema visualizzatore Google Immagini
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#25272a] rounded-xl">
              <button
                type="button"
                onClick={() => onUpdateSettings({ googleTheme: 'dark' })}
                className={`py-2 text-xs font-medium rounded-lg transition-colors ${
                  settings.googleTheme === 'dark'
                    ? 'bg-[#8ab4f8] text-[#202124]'
                    : 'text-[#e8eaed] hover:bg-[#303134]'
                }`}
              >
                Scuro (Default)
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ googleTheme: 'light' })}
                className={`py-2 text-xs font-medium rounded-lg transition-colors ${
                  settings.googleTheme === 'light'
                    ? 'bg-[#8ab4f8] text-[#202124]'
                    : 'text-[#e8eaed] hover:bg-[#303134]'
                }`}
              >
                Chiaro
              </button>
            </div>
          </div>

          {/* Haptic */}
          <label className="flex items-center justify-between gap-3 cursor-pointer py-1">
            <span className="text-sm font-medium">
              Vibrazione conferma gesto
            </span>
            <input
              type="checkbox"
              checked={settings.hapticFeedback}
              onChange={(e) =>
                onUpdateSettings({ hapticFeedback: e.target.checked })
              }
              className="w-5 h-5 accent-[#8ab4f8] rounded cursor-pointer"
            />
          </label>
        </div>

        <p className="text-[11px] text-[#9aa0a6] pt-2 border-t border-[#303134] leading-relaxed">
          Suggerimento: doppio tap sulla carta per ingrandire direttamente sugli occhi della Donna di Cuori. Tocca il logo &quot;Amazon.it&quot; in alto per azzerare silenziosamente le pupille.
        </p>
      </div>
    </div>
  );
}
