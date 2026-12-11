import React, { useState } from 'react';
import { Sparkles, Check, RotateCcw, Gift } from 'lucide-react';
import {
  BASKET_SLOT_4_OPTIONS,
  DecodedBasketResult,
  MEADOWFARM_BASKET_ITEMS,
  decodeFarmBasketCode,
  segmentEmojiCode,
} from './basketCodeDecoder';

interface FarmBasketMailboxProps {
  basketsRedeemed: number;
  woolRibbonUnlocked: boolean;
  starlightTreatUnlocked: boolean;
  onRedeemBasket: (decoded: DecodedBasketResult) => void;
}

/**
 * Hand-painted storybook Wooden Meadowfarm Mailbox illustration
 * whose crimson-gold delivery flag pops up when a valid 4-emoji code is ready or redeemed!
 */
const WoodenMailboxIllustration: React.FC<{ flagUp: boolean; celebrating: boolean }> = ({
  flagUp,
  celebrating,
}) => (
  <svg
    viewBox="0 0 110 92"
    className="w-20 h-16 sm:w-24 sm:h-20 shrink-0 select-none"
    role="img"
    aria-label="Wooden Meadowfarm Porch mailbox"
  >
    <defs>
      <linearGradient id="mb-wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#d89d58" />
        <stop offset="100%" stopColor="#945922" />
      </linearGradient>
      <linearGradient id="mb-roof" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6f9c74" />
        <stop offset="100%" stopColor="#466c4c" />
      </linearGradient>
    </defs>

    {/* Wooden post */}
    <rect x="48" y="58" width="14" height="32" rx="3" fill="#8b5320" stroke="#532d0e" strokeWidth="1.6" />
    {/* Mailbox arched wooden body */}
    <path
      d="M16 58 L16 32 Q16 14 38 14 L78 14 Q94 14 94 32 L94 58 Z"
      fill="url(#mb-wood)"
      stroke="#532d0e"
      strokeWidth="1.8"
    />
    {/* Sage storybook roof cap */}
    <path
      d="M12 34 Q14 10 40 10 L76 10 Q96 10 98 34 L91 34 Q89 17 75 17 L40 17 Q21 17 19 34 Z"
      fill="url(#mb-roof)"
      stroke="#345139"
      strokeWidth="1.5"
    />
    {/* Front door oval with brass handle */}
    <path
      d="M20 57 L20 35 Q20 22 33 22 Q46 22 46 35 L46 57 Z"
      fill="#f5dfb4"
      stroke="#6d4017"
      strokeWidth="1.6"
    />
    <circle cx="33" cy="36" r="2.6" fill="#d99426" stroke="#6d4017" strokeWidth="1" />
    {/* Little daisy painted on side */}
    <circle cx="67" cy="41" r="4.8" fill="#fffdf6" stroke="#c8913a" strokeWidth="1" />
    <circle cx="67" cy="41" r="2" fill="#f59e0b" />

    {/* Animated Delivery Flag */}
    <g
      transform={`translate(82, 42) rotate(${flagUp ? -78 : 0})`}
      style={{ transition: 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)' }}
    >
      <rect x="0" y="-2.5" width="20" height="4" rx="2" fill="#c94648" stroke="#6e1e22" strokeWidth="1.2" />
      <rect x="13" y="-9" width="11" height="8" rx="1.8" fill="#e05355" stroke="#6e1e22" strokeWidth="1.2" />
    </g>

    {/* Celebratory sparkles */}
    {celebrating && (
      <g fill="#fde047">
        <path d="M18 12 L20 17 L25 19 L20 21 L18 26 L16 21 L11 19 L16 17 Z" className="anim-farm-sparkle" />
        <path d="M96 8 L97.5 12 L101.5 13.5 L97.5 15 L96 19 L94.5 15 L90.5 13.5 L94.5 12 Z" className="anim-farm-sparkle-delay-1" />
      </g>
    )}
  </svg>
);

const SLOT_LABELS = [
  'Slot 1 · Farm Item',
  'Slot 2 · Farm Item',
  'Slot 3 · Farm Item',
  'Slot 4 · Shift Bonus',
];

export const FarmBasketMailbox: React.FC<FarmBasketMailboxProps> = ({
  basketsRedeemed,
  woolRibbonUnlocked,
  starlightTreatUnlocked,
  onRedeemBasket,
}) => {
  const [codeInput, setCodeInput] = useState('');
  const [celebration, setCelebration] = useState<{
    result: DecodedBasketResult;
    key: number;
  } | null>(null);

  const decoded = decodeFarmBasketCode(codeInput);

  const handleTapItemEmoji = (emoji: string) => {
    const existing = segmentEmojiCode(codeInput);
    const items = existing.slice(0, 3);
    const shift = existing[3] || '';
    if (items.length < 3) {
      items.push(emoji);
    } else {
      items[2] = emoji;
    }
    setCodeInput([...items, shift].filter(Boolean).join(''));
  };

  const handleTapShiftEmoji = (emoji: string) => {
    const existing = segmentEmojiCode(codeInput);
    const items = existing.slice(0, 3);
    while (items.length < 3) {
      items.push(MEADOWFARM_BASKET_ITEMS[items.length].emoji);
    }
    setCodeInput([...items, emoji].join(''));
  };

  const handleClearSlot = (slotIndex: number) => {
    const existing = segmentEmojiCode(codeInput);
    if (!existing[slotIndex]) return;
    existing.splice(slotIndex, 1);
    setCodeInput(existing.join(''));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!decoded.valid) return;
    onRedeemBasket(decoded);
    setCelebration({ result: decoded, key: Date.now() });
    setCodeInput('');
  };

  return (
    <div className="rounded-2xl farm-parchment-textured farm-gold-frame p-4 sm:p-5 space-y-4">
      {/* Header with Wooden Mailbox Illustration */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <WoodenMailboxIllustration
            flagUp={decoded.valid || Boolean(celebration)}
            celebrating={Boolean(celebration)}
          />
          <div className="space-y-1">
            <div className="flex items-center flex-wrap gap-2">
              <h3 className="text-base sm:text-lg font-bold text-[#38210f] font-storybook">
                Redeem Farm Basket Code
              </h3>
              {basketsRedeemed > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#fdf0c9] border border-[#dfb862] text-[#6d3e09] tabular-nums">
                  {basketsRedeemed} delivered
                </span>
              )}
              {woolRibbonUnlocked && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#fae6ee] border border-[#dfb0c2] text-[#7a2346]">
                  🧶 Merino Wool Ribbon
                </span>
              )}
            </div>
            <p className="text-xs text-[#664629] leading-snug max-w-xl">
              Paste a 4-emoji code from Ev&apos;s Meadowfarm (any 3 farm items + a shift icon) to drop fresh virtual goodies straight into K. K.&apos;s Storybook Pantry!
            </p>
          </div>
        </div>

        {/* Quick Example Codes */}
        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => setCodeInput('🥬🧶🌽☀️')}
            className="px-2.5 py-1.5 rounded-xl bg-[#fffaf0] hover:bg-[#fef2cf] border border-[#d6b174] text-[11px] font-bold text-[#5a3714] transition-colors cursor-pointer"
            title="Fill a Morning Harvest 2x sample code"
          >
            Try 🥬🧶🌽☀️
          </button>
          <button
            type="button"
            onClick={() => setCodeInput('🥛🌾🥕🌤️')}
            className="px-2.5 py-1.5 rounded-xl bg-[#fffaf0] hover:bg-[#fef2cf] border border-[#d6b174] text-[11px] font-bold text-[#5a3714] transition-colors cursor-pointer"
            title="Fill an Afternoon Bonus Honey sample code"
          >
            Try 🥛🌾🥕🌤️
          </button>
          <button
            type="button"
            onClick={() => setCodeInput('🦆🍓🍎🌙')}
            className="px-2.5 py-1.5 rounded-xl bg-[#f4efff] hover:bg-[#eae0ff] border border-[#c4b1e8] text-[11px] font-bold text-[#4a2880] transition-colors cursor-pointer"
            title="Fill a Night Harvest Starlight Treat sample code"
          >
            Try 🦆🍓🍎🌙
          </button>
        </div>
      </div>

      {/* 4-Emoji Input Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Paste or tap 4 emojis (e.g. 🥬🧶🌽☀️ or 🦆🍓🍎🌙)"
              aria-label="4-Emoji Farm Basket Code"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#fffdf8] border-2 border-[#d6b174] focus:border-[#b97a26] focus:outline-hidden text-base tracking-widest text-[#38210f] placeholder:text-xs placeholder:tracking-normal placeholder:text-[#9c7b58]"
            />
            {codeInput && (
              <button
                type="button"
                onClick={() => setCodeInput('')}
                aria-label="Clear basket code"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#8c643b] hover:bg-[#f5e7ce] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={!decoded.valid}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 ${
              decoded.valid
                ? 'bg-emerald-800 hover:bg-emerald-900 active:scale-97 text-white cursor-pointer shadow-xs'
                : 'bg-[#ebe0ca] text-[#8d6e4c] cursor-not-allowed'
            }`}
          >
            <Gift className="w-4 h-4" />
            <span>Open Farm Basket</span>
          </button>
        </div>

        {/* Live 4-Slot Decoded Preview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {SLOT_LABELS.map((slotLabel, idx) => {
            const matched = decoded.slots[idx];
            return (
              <div
                key={slotLabel}
                className={`rounded-xl p-2.5 border transition-colors ${
                  matched
                    ? 'bg-[#fffdf6] border-[#c89640] shadow-2xs'
                    : 'bg-[#f8efe0]/80 border-dashed border-[#d4b687]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-bold text-[#7c5634]">{slotLabel}</span>
                  {matched && (
                    <button
                      type="button"
                      onClick={() => handleClearSlot(idx)}
                      className="text-[10px] font-bold text-[#9c7448] hover:text-rose-700 cursor-pointer"
                      title="Remove this slot"
                    >
                      ×
                    </button>
                  )}
                </div>
                {matched ? (
                  <div className="mt-1 flex items-center gap-1.5 min-w-0">
                    <span className="text-lg leading-none shrink-0">{matched.emoji}</span>
                    <div className="min-w-0">
                      <div className="text-[11px] font-extrabold text-[#38210f] truncate">
                        {matched.label}
                      </div>
                      {matched.modifierHint && (
                        <div className="text-[10px] font-bold text-emerald-800 truncate">
                          {matched.modifierHint}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="mt-1 text-[11px] font-semibold text-[#9a7854]">
                    {idx < 3 ? 'Tap any item below' : 'Tap ☀️, 🌤️, or 🌙'}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Quick-Tap 14-Item Meadowfarm Palette + 3 Shift Bonus Buttons */}
        <div className="rounded-xl bg-[#fffaf0]/90 border border-[#e2c697] p-2.5 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-extrabold text-[#755130] mr-1">
              Slots 1–3 (Any Order):
            </span>
            {MEADOWFARM_BASKET_ITEMS.map((item) => (
              <button
                key={item.emoji}
                type="button"
                onClick={() => handleTapItemEmoji(item.emoji)}
                title={`${item.emoji} ${item.label}${item.modifierHint ? ` (${item.modifierHint})` : ''}`}
                className="px-2 py-1 rounded-lg bg-[#fffdf8] hover:bg-[#fef2cf] border border-[#dcc091] text-sm transition-transform active:scale-92 cursor-pointer inline-flex items-center gap-1"
              >
                <span>{item.emoji}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#ebd5b0]">
            <span className="text-[10px] font-extrabold text-[#755130] mr-1">
              Slot 4 (Shift Bonus):
            </span>
            {BASKET_SLOT_4_OPTIONS.map((shift) => (
              <button
                key={shift.emoji}
                type="button"
                onClick={() => handleTapShiftEmoji(shift.emoji)}
                className="px-2.5 py-1 rounded-lg bg-[#fffdf8] hover:bg-[#fef2cf] border border-[#dcc091] text-[11px] font-bold text-[#4a2e14] transition-transform active:scale-95 cursor-pointer inline-flex items-center gap-1"
              >
                <span className="text-sm">{shift.emoji}</span>
                <span>{shift.label}</span>
                <span className="text-[10px] text-emerald-800">({shift.modifierHint})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Validation Status Line */}
        {codeInput && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            {decoded.error ? (
              <span className="font-bold text-rose-700">{decoded.error}</span>
            ) : decoded.valid ? (
              <span className="font-bold text-emerald-800 inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>
                  Valid Meadowfarm Basket! {decoded.shiftLabel} ({decoded.shiftBadge}) — ready for K. K.&apos;s Pantry!
                </span>
              </span>
            ) : null}
          </div>
        )}
      </form>

      {/* Celebratory Storybook Animation Banner on Redeem */}
      {celebration && (
        <div
          key={celebration.key}
          className="rounded-2xl farm-plaque p-4 space-y-2.5 animate-in fade-in zoom-in-95 duration-300"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-[#38210f] font-storybook">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>
                Farm Basket {celebration.result.normalizedCode} Delivered!
              </span>
            </div>
            <button
              type="button"
              onClick={() => setCelebration(null)}
              className="text-[11px] font-bold text-[#7a5226] hover:text-[#38210f] cursor-pointer"
            >
              Dismiss
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {celebration.result.rewards.map((r) => (
              <span
                key={r.resourceId}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#e2f3e6] border border-[#8cbf97] text-[#174a29]"
              >
                <span>{r.emoji}</span>
                <span>+{r.qty} {r.label}</span>
              </span>
            ))}
            {celebration.result.unlocksWoolRibbon && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#fae6ee] border border-[#dfb0c2] text-[#7a2346]">
                🧶 Merino Wool Ribbon Badge Earned!
              </span>
            )}
            {celebration.result.unlocksStarlightTreat && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#ede9fe] border border-[#b9a7e6] text-[#4c1d95]">
                🌙 Starlight Storybook Galette Unlocked!
              </span>
            )}
          </div>

          {starlightTreatUnlocked && celebration.result.unlocksStarlightTreat && (
            <p className="text-xs font-semibold text-[#5e3a17]">
              Head up to the Bonus Storybook Treats shelf to bake your secret Starlight Storybook Galette!
            </p>
          )}
        </div>
      )}
    </div>
  );
};
