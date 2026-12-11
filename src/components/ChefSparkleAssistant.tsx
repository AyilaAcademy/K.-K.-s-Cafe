import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  X, 
  ArrowLeft,
  ChefHat, 
  Loader2, 
  HelpCircle,
  PlusCircle,
  Lightbulb
} from 'lucide-react';
import { Treat } from '../types/treat';
import { KK_CAFE_LOGO } from '../constants/assets';

interface ChefSparkleAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTreatFromAI?: (treat: Treat) => void;
  currentTreat?: Treat | null;
  isHolidayTheme?: boolean;
  bakerName?: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'chef';
  text: string;
  isError?: boolean;
}

export const ChefSparkleAssistant: React.FC<ChefSparkleAssistantProps> = ({
  isOpen,
  onClose,
  currentTreat,
  isHolidayTheme = true,
  bakerName = 'Chef K. K.',
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'chef',
      text: isHolidayTheme
        ? `Hi ${bakerName}! 🎄 Welcome to your Holiday Kitchen Advisor! Ask me anything about baking science, royal icing snowflakes, peppermint bark, or what yummy treat we should bake next!`
        : `Hi ${bakerName}! 🧁 Welcome to your K. K.'s Café Baking Advisor! Ask me anything about ingredient swaps, fluffy frosting tips, oven temperatures, or fun weekend treats to bake together!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [
          {
            id: 'welcome',
            sender: 'chef',
            text: isHolidayTheme
              ? `Hi ${bakerName}! 🎄 Welcome to your Holiday Kitchen Advisor! Ask me anything about baking science, royal icing snowflakes, peppermint bark, or what yummy treat we should bake next!`
              : `Hi ${bakerName}! 🧁 Welcome to your K. K.'s Café Baking Advisor! Ask me anything about ingredient swaps, fluffy frosting tips, oven temperatures, or fun weekend treats to bake together!`,
          },
        ];
      }
      return prev;
    });
  }, [isHolidayTheme, bakerName]);

  if (!isOpen) return null;

  const quickPrompts = isHolidayTheme
    ? [
        '🎄 Best holiday cookie swap tips',
        '⭐ How to pipe gingerbread royal icing snowflakes',
        '🍬 Tips for cutting peppermint bark without breaking',
        'Simple 3-ingredient treat for young kids',
        'How do I make frosting fluffy and stiff?',
      ]
    : [
        '🧁 How do I make buttercream frosting super fluffy?',
        '🍪 Secret to soft, chewy chocolate chip cookies',
        '🥚 Easy egg or dairy substitutes for baking',
        '🍓 Fun 3-ingredient no-bake treat for young kids',
        '🎂 How to tell when a cake is perfectly baked',
      ];

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: textToSend.trim(),
    };

    const nextHistory = [...messages.filter((m) => !m.isError), userMsg];
    setMessages((prev) => [...prev, userMsg]);
    if (!messageText) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/baking-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend.trim(),
          currentTreat: currentTreat || undefined,
          history: nextHistory.slice(-8),
          isHolidayTheme,
          bakerName,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Could not reach Chef Sparkle right now.');
      }

      const chefMsg: ChatMessage = {
        id: `chef-${Date.now()}`,
        sender: 'chef',
        text: data.reply || 'Bake with love and have fun in the kitchen!',
      };
      setMessages((prev) => [...prev, chefMsg]);
    } catch (e: any) {
      console.error(e);
      setMessages((prev) => [
        ...prev,
        {
          id: `chef-err-${Date.now()}`,
          sender: 'chef',
          text: e?.message || 'Unable to reach Chef Sparkle right now. Please try again in a moment!',
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl border-l border-stone-200 flex flex-col animate-in slide-in-from-right duration-200">
      
      {/* Header with Back & Close Buttons */}
      <div className="px-4 py-3 bg-gradient-to-r from-pink-600 to-rose-600 text-white flex items-center justify-between gap-2 shadow-xs shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-white/15 hover:bg-white/25 active:scale-95 text-white rounded-xl text-xs font-bold transition-all cursor-pointer border border-white/20 shadow-2xs"
          title="Go back"
        >
          <ArrowLeft className="w-4 h-4 text-white stroke-[2.5]" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2 min-w-0 flex-1 px-1">
          <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-white/90 shadow-md shrink-0 bg-pink-100 ring-2 ring-white/40">
            <img
              src={KK_CAFE_LOGO}
              alt="Chef KK"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-xs sm:text-sm font-bold font-display truncate">
              Chef KK&apos;s Baking Advisor
            </h3>
            <span className="text-[10px] text-pink-100 block truncate">
              Official Culinary Assistant
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-white/15 hover:bg-white/30 text-white border border-white/25 transition-colors cursor-pointer shadow-2xs"
          title="Close advisor"
          aria-label="Close"
        >
          <X className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-stone-50/50">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-2 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.sender === 'chef' && (
              <div className="w-7 h-7 rounded-full overflow-hidden border border-pink-300 shadow-2xs shrink-0 mt-0.5 bg-pink-100">
                <img
                  src={KK_CAFE_LOGO}
                  alt="Chef KK"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div
              className={`max-w-[85%] p-3 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-pink-600 text-white rounded-tr-xs'
                  : m.isError
                  ? 'bg-rose-50 border border-rose-200 text-rose-800 rounded-tl-xs shadow-2xs'
                  : 'bg-white border border-stone-200 text-stone-800 rounded-tl-xs shadow-2xs'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-stone-200 p-3 rounded-2xl text-xs text-stone-500 flex items-center gap-2 shadow-2xs">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-pink-600" />
              <span>Chef is thinking of the best baking advice...</span>
            </div>
          </div>
        )}
      </div>

      {/* Quick Prompts */}
      <div className="p-3 border-t border-stone-200 bg-white">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-500 mb-2">
          <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
          <span>Quick Baking Questions:</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {quickPrompts.map((q, i) => (
            <button
              key={i}
              onClick={() => handleSend(q)}
              className="text-[11px] px-2.5 py-1 bg-stone-100 hover:bg-pink-50 hover:text-pink-700 text-stone-600 rounded-lg transition-colors text-left truncate max-w-full cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 border-t border-stone-200 bg-white flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a baking question..."
          className="flex-1 px-3.5 py-2 text-xs border border-stone-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-pink-500"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="p-2 text-white bg-pink-600 hover:bg-pink-700 disabled:opacity-40 rounded-xl shadow-2xs transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
};
