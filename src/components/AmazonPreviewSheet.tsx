import { Check, ChevronLeft, Lock, ShieldCheck, ShoppingBag, Star, X } from 'lucide-react';
import { useState } from 'react';
import queenCardImg from '../assets/images/queen_of_hearts_amazon_1796598578251.jpg';

interface AmazonPreviewSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AmazonPreviewSheet({ isOpen, onClose }: AmazonPreviewSheetProps) {
  const [addedToCart, setAddedToCart] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Anteprima pagina Amazon.it"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex flex-col justify-end md:items-center md:justify-center"
    >
      <div className="bg-white text-[#0f1111] w-full md:max-w-lg md:rounded-2xl rounded-t-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* In-App Browser Chrome */}
        <div className="flex items-center justify-between px-3 py-2.5 bg-[#f1f3f4] border-b border-slate-200">
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi anteprima"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-200/70 text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-1.5 text-xs text-slate-700 font-medium truncate px-2">
            <Lock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span className="truncate">www.amazon.com/dp/B09QHEART8</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-xs font-semibold text-[#1a73e8]"
          >
            Fine
          </button>
        </div>

        {/* Amazon Mobile Header */}
        <div className="bg-[#232f3e] text-white px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-base tracking-tight">amazon</span>
            <span className="text-xs text-[#ff9900] font-semibold">.com</span>
          </div>
          <span className="text-xs text-slate-300">Spedizione in Italia</span>
        </div>

        {/* Scrollable Product Body */}
        <div className="overflow-y-auto p-4 space-y-4">
          <div className="flex items-center justify-between text-xs text-[#007185]">
            <span>Visita lo Store di Bicycle</span>
            <div className="flex items-center gap-1 text-[#0f1111]">
              <span className="font-medium tabular-nums">4,8</span>
              <div className="flex items-center text-[#ffa41c]">
                <Star className="w-3.5 h-3.5 fill-current" />
                <Star className="w-3.5 h-3.5 fill-current" />
                <Star className="w-3.5 h-3.5 fill-current" />
                <Star className="w-3.5 h-3.5 fill-current" />
                <Star className="w-3.5 h-3.5 fill-current" />
              </div>
              <span className="text-[#007185] tabular-nums">(1.284)</span>
            </div>
          </div>

          <h2 className="text-base font-medium leading-snug text-[#0f1111]">
            Bicycle Carta Singola Donna di Cuori (Q♥) — Edizione Standard Poker Size, Finitura Air-Cushion
          </h2>

          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-center">
            <img
              src={queenCardImg}
              alt="Carta da poker Donna di Cuori"
              referrerPolicy="no-referrer"
              className="max-h-60 w-auto object-contain"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-baseline gap-1">
              <span className="text-xs align-top font-medium">€</span>
              <span className="text-2xl font-semibold tabular-nums">4</span>
              <span className="text-xs align-top font-medium tabular-nums">99</span>
            </div>
            <p className="text-xs text-slate-600">
              Consegna GRATUITA <span className="font-semibold text-[#0f1111]">domani</span> con Prime
            </p>
            <p className="text-sm font-medium text-[#007600] pt-1">Disponibilità immediata</p>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setAddedToCart(true)}
              className="w-full h-11 rounded-full bg-[#ffd814] hover:bg-[#f7ca00] active:scale-[0.99] transition-all text-sm font-medium text-[#0f1111] flex items-center justify-center gap-2 shadow-xs"
            >
              {addedToCart ? (
                <>
                  <Check className="w-4 h-4 text-emerald-800" />
                  <span>Aggiunto al carrello</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Aggiungi al carrello</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-[#0f1111] flex items-center justify-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Torna a Google Immagini</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 pt-2 border-t border-slate-100">
            <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Transazione sicura · Venduto e spedito da Amazon</span>
          </div>
        </div>
      </div>
    </div>
  );
}
