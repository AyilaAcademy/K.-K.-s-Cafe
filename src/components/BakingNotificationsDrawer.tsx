import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  BellRing, 
  X, 
  ArrowLeft,
  Calendar, 
  Clock, 
  Flame, 
  Sparkles, 
  Check, 
  Volume2, 
  Download,
  AlertCircle,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { Treat } from '../types/treat';
import { kitchenAudio } from '../utils/audio';

interface BakingNotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  treats: Treat[];
  onStartBake: (treat: Treat) => void;
  onOpenTreatDetail: (treat: Treat) => void;
  onNavigateTab: (tab: 'calendar' | 'plan' | 'recipes') => void;
  onMarkCompleteWithPhoto?: (treat: Treat) => void;
  onDismissAlert?: (treatId: string) => void;
}

export const BakingNotificationsDrawer: React.FC<BakingNotificationsDrawerProps> = ({
  isOpen,
  onClose,
  treats,
  onStartBake,
  onOpenTreatDetail,
  onNavigateTab,
  onMarkCompleteWithPhoto,
  onDismissAlert,
}) => {
  const [permission, setPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  const [soundTested, setSoundTested] = useState(false);

  // Request browser notifications permission
  const handleRequestPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const res = await Notification.requestPermission();
        setPermission(res);
        if (res === 'granted') {
          kitchenAudio.playNotificationAlert();
          try {
            new Notification('🧁 K. K. Café Baking Alerts Enabled!', {
              body: 'You will receive reminders for your planned baking sessions!',
              icon: '/src/assets/images/kkc12.jpg',
            });
          } catch {
            // fallback
          }
        }
      } catch (e) {
        console.warn('Notification permission error:', e);
      }
    }
  };

  const handleTestSound = () => {
    kitchenAudio.playNotificationAlert();
    setSoundTested(true);
    setTimeout(() => setSoundTested(false), 2000);
  };

  if (!isOpen) return null;

  const todayStr = new Date().toISOString().split('T')[0];

  // Treats with target dates that are NOT yet baked or dismissed
  const activeScheduledTreats = treats
    .filter((t) => t.targetDate && t.status !== 'baked' && !t.alertDismissed)
    .sort((a, b) => (a.targetDate! > b.targetDate! ? 1 : -1));

  const todayTreats = activeScheduledTreats.filter((t) => t.targetDate === todayStr);
  const upcomingTreats = activeScheduledTreats.filter((t) => t.targetDate! > todayStr);
  const completedTreats = treats.filter((t) => t.status === 'baked' || (t.bakeCount && t.bakeCount > 0));

  // Export .ics calendar invite
  const handleExportIcs = (treat: Treat) => {
    if (!treat.targetDate) return;
    const dateFormatted = treat.targetDate.replace(/-/g, '');
    const startTime = (treat.targetTime || '14:00').replace(':', '') + '00';
    
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//KK Cafe//Treat Planner//EN',
      'BEGIN:VEVENT',
      `SUMMARY:🧁 Bake: ${treat.title} (K. K. Café)`,
      `DESCRIPTION:Time to bake ${treat.title}! Prep: ${treat.prepTimeMin}m, Bake: ${treat.bakeTimeMin}m. Occasion: ${treat.targetOccasion || 'Family Baking'}.`,
      `DTSTART:${dateFormatted}T${startTime}`,
      `DTEND:${dateFormatted}T${startTime}`,
      'STATUS:CONFIRMED',
      'BEGIN:VALARM',
      'TRIGGER:-PT1H',
      'ACTION:DISPLAY',
      `DESCRIPTION:Reminder: Time to bake ${treat.title}!`,
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${treat.title.replace(/[^a-z0-9]/gi, '_')}_baking_reminder.ics`;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-200">
        
        {/* Header with Back & Close Buttons */}
        <div className="px-4 py-3.5 border-b border-stone-100 flex items-center justify-between gap-2 bg-stone-50/90">
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 active:scale-95 text-stone-800 rounded-xl text-xs font-bold transition-all cursor-pointer border border-stone-200 shadow-2xs"
            title="Go back"
          >
            <ArrowLeft className="w-4 h-4 text-stone-700 stroke-[2.5]" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2.5 min-w-0 flex-1 px-1">
            <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-pink-500 shadow-sm shrink-0 bg-pink-100 ring-2 ring-pink-300/60">
              <img
                src="/src/assets/images/kkc12.jpg"
                alt="K. K. Café"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-xs sm:text-sm font-bold text-stone-900 font-display truncate">
                Baking Alerts & Reminders
              </h2>
              <p className="text-[10px] text-stone-500 truncate">
                {activeScheduledTreats.length} scheduled treat {activeScheduledTreats.length === 1 ? 'event' : 'events'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-stone-100 hover:bg-rose-50 text-stone-700 hover:text-rose-600 border border-stone-200 hover:border-rose-200 transition-colors cursor-pointer shadow-2xs"
            title="Close"
            aria-label="Close alerts"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          
          {/* Notification Permission Card */}
          <div className="p-4 bg-gradient-to-br from-pink-50 to-rose-50/60 rounded-2xl border border-pink-200/80 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-xs text-pink-950 font-display">
                <Sparkles className="w-4 h-4 text-pink-600" />
                <span>Device & Browser Reminders</span>
              </div>

              {permission === 'granted' ? (
                <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md border border-emerald-200">
                  ✓ Active
                </span>
              ) : (
                <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-100 text-amber-800 rounded-md border border-amber-200">
                  Not Enabled
                </span>
              )}
            </div>

            <p className="text-[11px] text-pink-900 leading-relaxed">
              Enable browser alerts so you and your daughter never miss a scheduled bake day!
            </p>

            <div className="flex items-center gap-2 pt-1">
              {permission !== 'granted' ? (
                <button
                  onClick={handleRequestPermission}
                  className="px-3.5 py-1.5 bg-pink-600 hover:bg-pink-700 active:bg-pink-800 text-white text-xs font-bold rounded-xl shadow-2xs transition-colors cursor-pointer"
                >
                  Enable Browser Alerts
                </button>
              ) : (
                <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>Alerts are enabled on this device</span>
                </span>
              )}

              <button
                onClick={handleTestSound}
                className="px-3 py-1.5 bg-white hover:bg-stone-50 border border-pink-200 text-pink-800 text-xs font-semibold rounded-xl shadow-2xs transition-colors flex items-center gap-1 cursor-pointer"
                title="Play preview reminder chime"
              >
                <Volume2 className="w-3.5 h-3.5 text-pink-600" />
                <span>{soundTested ? 'Chime Playing!' : 'Test Chime'}</span>
              </button>
            </div>
          </div>

          {/* Today's Bakes */}
          {todayTreats.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-rose-900 uppercase tracking-wide">
                <Flame className="w-4 h-4 text-rose-600" />
                <span>Today&apos;s Baking Events ({todayTreats.length})</span>
              </div>

              <div className="space-y-2">
                {todayTreats.map((treat) => (
                  <div
                    key={treat.id}
                    className="p-3.5 bg-rose-50/80 rounded-2xl border-2 border-rose-300 shadow-xs space-y-2.5 animate-pulse-subtle"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wide text-rose-700 block">
                          TODAY AT {treat.targetTime || '2:00 PM'}
                        </span>
                        <h4 className="text-xs font-bold text-stone-900 mt-0.5">
                          {treat.title}
                        </h4>
                        <p className="text-[11px] text-stone-600 mt-0.5">
                          {treat.targetOccasion || 'Today&apos;s treat session'}
                        </p>
                      </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          onClose();
                          onStartBake(treat);
                        }}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors shrink-0 flex items-center gap-1 cursor-pointer"
                      >
                        <Flame className="w-3.5 h-3.5" />
                        <span>Bake Now</span>
                      </button>

                      {onMarkCompleteWithPhoto && (
                        <button
                          onClick={() => {
                            onClose();
                            onMarkCompleteWithPhoto(treat);
                          }}
                          className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors shrink-0 flex items-center gap-1 cursor-pointer"
                          title="Mark treat as complete and set finished photo as recipe cover"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          <span>Mark Complete with Photo</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-rose-200/60">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleExportIcs(treat)}
                        className="text-stone-600 hover:text-stone-900 flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3 h-3 text-stone-400" />
                        <span>Add to Phone Calendar</span>
                      </button>

                      {onDismissAlert && (
                        <button
                          onClick={() => onDismissAlert(treat.id)}
                          className="text-stone-500 hover:text-rose-700 underline cursor-pointer"
                        >
                          Dismiss Alert
                        </button>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        onClose();
                        onOpenTreatDetail(treat);
                      }}
                      className="text-rose-700 font-semibold hover:underline cursor-pointer"
                    >
                      View Recipe Details →
                    </button>
                  </div>
                </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Treats */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-stone-800 uppercase tracking-wide">
              <span>Upcoming Scheduled Bakes ({upcomingTreats.length})</span>
              <button
                onClick={() => {
                  onClose();
                  onNavigateTab('calendar');
                }}
                className="text-pink-700 hover:underline normal-case text-xs font-semibold cursor-pointer"
              >
                Calendar View →
              </button>
            </div>

            {upcomingTreats.length === 0 ? (
              <div className="p-6 text-center text-xs text-stone-400 bg-stone-50 rounded-2xl border border-stone-200">
                <Calendar className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                <p>No upcoming treats scheduled yet.</p>
                <button
                  onClick={() => {
                    onClose();
                    onNavigateTab('plan');
                  }}
                  className="mt-2 text-pink-700 font-bold hover:underline"
                >
                  Plan a Treat in 3 Steps →
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {upcomingTreats.map((treat) => (
                  <div
                    key={treat.id}
                    className="p-3 bg-stone-50 hover:bg-white rounded-2xl border border-stone-200 transition-all shadow-2xs space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-pink-700">
                          <Calendar className="w-3 h-3 text-pink-600" />
                          <span>{treat.targetDate}</span>
                          {treat.targetTime && <span>at {treat.targetTime}</span>}
                        </div>
                        <h4 className="text-xs font-bold text-stone-900 truncate mt-0.5">
                          {treat.title}
                        </h4>
                        <p className="text-[10px] text-stone-500 truncate">
                          {treat.targetOccasion || treat.category}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          onClose();
                          onOpenTreatDetail(treat);
                        }}
                        className="p-1 text-stone-400 hover:text-stone-700"
                        title="View details"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[10px] pt-1.5 border-t border-stone-100 text-stone-500">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleExportIcs(treat)}
                          className="hover:text-pink-700 flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          <span>Sync (.ics)</span>
                        </button>

                        {onDismissAlert && (
                          <button
                            onClick={() => onDismissAlert(treat.id)}
                            className="hover:text-rose-700 underline cursor-pointer"
                          >
                            Dismiss
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {onMarkCompleteWithPhoto && (
                          <button
                            onClick={() => {
                              onClose();
                              onMarkCompleteWithPhoto(treat);
                            }}
                            className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md font-bold flex items-center gap-1 cursor-pointer text-[10px]"
                            title="Mark complete and set photo as recipe cover"
                          >
                            <Check className="w-3 h-3 stroke-[3]" />
                            <span>Mark Complete</span>
                          </button>
                        )}

                        <button
                          onClick={() => {
                            onClose();
                            onStartBake(treat);
                          }}
                          className="text-pink-700 font-bold hover:underline"
                        >
                          Bake Now
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Completed / Baked Treats Section */}
          {completedTreats.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-stone-100">
              <div className="flex items-center justify-between text-xs font-bold text-emerald-900 uppercase tracking-wide">
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Completed Bakes ({completedTreats.length})</span>
                </span>
                <span className="text-[10px] font-normal text-emerald-700">Cover Photo Saved</span>
              </div>

              <div className="space-y-2">
                {completedTreats.slice(0, 5).map((treat) => (
                  <div
                    key={treat.id}
                    className="p-2.5 bg-emerald-50/50 rounded-xl border border-emerald-200/80 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-lg overflow-hidden border border-emerald-300 shrink-0 bg-white shadow-2xs">
                        <img
                          src={treat.image || '/src/assets/images/kkc12.jpg'}
                          alt={treat.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-stone-900 truncate text-[11px]">{treat.title}</h4>
                        <span className="text-[10px] text-emerald-700 font-medium block">
                          ✓ Baked {treat.lastBakedDate ? `on ${treat.lastBakedDate}` : 'successfully'}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        onClose();
                        onOpenTreatDetail(treat);
                      }}
                      className="px-2 py-1 text-[10px] font-semibold text-emerald-800 bg-white hover:bg-emerald-100 border border-emerald-300 rounded-md shrink-0 cursor-pointer"
                    >
                      Recipe Card →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone-100 bg-stone-50 flex items-center justify-between">
          <button
            onClick={() => {
              onClose();
              onNavigateTab('plan');
            }}
            className="text-xs font-bold text-pink-700 hover:text-pink-900 cursor-pointer flex items-center gap-1"
          >
            <span>✨ 1-2-3 Plan Wizard</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-bold text-stone-700 hover:bg-stone-200/60 rounded-xl transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
