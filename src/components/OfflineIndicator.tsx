import React, { useEffect, useState } from 'react';
import { WifiOff, Wifi, Sparkles } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const [showReconnected, setShowReconnected] = useState(false);
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    if (!isOnline) {
      setWasOffline(true);
    } else if (wasOffline) {
      setShowReconnected(true);
      const timer = setTimeout(() => {
        setShowReconnected(false);
        setWasOffline(false);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [isOnline, wasOffline]);

  if (!isOnline) {
    return (
      <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2.5 rounded-2xl bg-stone-900/95 backdrop-blur-md px-3.5 py-2 text-xs font-semibold text-white shadow-xl border border-stone-700 animate-in slide-in-from-bottom-2 duration-200">
        <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
        <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
        <div>
          <span className="font-bold text-amber-300">Offline Kitchen Mode</span>
          <span className="text-stone-300 text-[11px] block">
            All recipes, bakes, groceries & timers work fully offline!
          </span>
        </div>
      </div>
    );
  }

  if (showReconnected) {
    return (
      <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2.5 rounded-2xl bg-emerald-900/95 backdrop-blur-md px-3.5 py-2 text-xs font-semibold text-white shadow-xl border border-emerald-700 animate-in slide-in-from-bottom-2 duration-200">
        <Wifi className="w-4 h-4 text-emerald-400 shrink-0" />
        <div>
          <span className="font-bold text-emerald-300">Back Online!</span>
          <span className="text-emerald-100 text-[11px] block">
            K. K. Café Kitchen connected & ready.
          </span>
        </div>
      </div>
    );
  }

  return null;
};
