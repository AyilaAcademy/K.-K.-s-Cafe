import React, { useState, useEffect } from 'react';
import { 
  X, 
  ArrowLeft,
  RefreshCw,
  Users, 
  UserPlus, 
  Check, 
  Crown, 
  Heart, 
  Trophy, 
  Sparkles, 
  Trash2, 
  ShieldCheck, 
  Edit3, 
  Lock, 
  Smartphone,
  RotateCcw,
  Cloud,
  LogIn,
  LogOut
} from 'lucide-react';
import { User } from 'firebase/auth';
import { 
  BakerAccount, 
  BakerRole, 
  canEditTargetAccount, 
  canDeleteTargetAccount,
  hasDeviceDefaultAccount,
  getDeviceDefaultAccountId,
  setDeviceDefaultAccountId,
  clearDeviceDefaultAccount,
  saveAccounts
} from '../utils/storage';
import { fetchSharedAccounts } from '../utils/syncApi';
import { KK_CAFE_LOGO } from '../constants/assets';

interface AccountSwitcherModalProps {
  accounts: BakerAccount[];
  activeAccountId: string;
  onSelectAccount: (accountId: string) => void;
  onCreateAccount: (account: Omit<BakerAccount, 'id' | 'createdAt' | 'favoriteTreatIds' | 'bakeHistory' | 'personalGroceryTreatIds' | 'extraGroceries'>) => void;
  onUpdateAccount: (account: BakerAccount) => void;
  onDeleteAccount: (accountId: string) => void;
  onClose: () => void;
  firebaseUser?: User | null;
  isFirebaseAdmin?: boolean;
  onGoogleSignIn?: () => void;
  onGoogleSignOut?: () => void;
  authLoading?: boolean;
  authError?: string | null;
}

const AVATAR_OPTIONS = ['👑', '👩‍🍳', '🧁', '🍪', '🍓', '🐻', '🪄', '⭐', '🍩', '🍫', '🌸', '🎂', '🥞', '🥐', '🍒', '🍯'];

export const AccountSwitcherModal: React.FC<AccountSwitcherModalProps> = ({
  accounts,
  activeAccountId,
  onSelectAccount,
  onCreateAccount,
  onUpdateAccount,
  onDeleteAccount,
  onClose,
  firebaseUser,
  isFirebaseAdmin = false,
  onGoogleSignIn,
  onGoogleSignOut,
  authLoading = false,
  authError = null,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BakerAccount | null>(null);
  const [deviceDefaultId, setDeviceDefaultId] = useState<string | null>(() => getDeviceDefaultAccountId());

  // Identify current active account
  const currentActiveAccount = accounts.find((a) => a.id === activeAccountId) || accounts[0];
  const isCurrentKkOrCoOwner = 
    currentActiveAccount?.isOwner === true || 
    currentActiveAccount?.role === 'co-owner' || 
    currentActiveAccount?.id === 'account-kk' || 
    currentActiveAccount?.id === 'account-ashley';

  // Create form state
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<BakerRole>('guest');
  const [newAvatar, setNewAvatar] = useState('🧁');
  const [newTempUnit, setNewTempUnit] = useState<'F' | 'C'>('F');
  const [newGoal, setNewGoal] = useState<number>(2);
  const [newTagline, setNewTagline] = useState('');

  // Edit form state
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState<BakerRole>('guest');
  const [editAvatar, setEditAvatar] = useState('🧁');
  const [editTempUnit, setEditTempUnit] = useState<'F' | 'C'>('F');
  const [editGoal, setEditGoal] = useState<number>(2);
  const [editTagline, setEditTagline] = useState('');

  const handleStartEdit = (account: BakerAccount) => {
    // Permission check
    if (!canEditTargetAccount(account, currentActiveAccount)) {
      return;
    }
    setEditingAccount(account);
    setEditName(account.bakerName);
    setEditRole(account.role || (account.isOwner ? 'owner' : 'guest'));
    setEditAvatar(account.avatar || (account.isOwner ? '👑' : '🧁'));
    setEditTempUnit(account.tempUnit || 'F');
    setEditGoal(account.weeklyBakeGoal || 2);
    setEditTagline(account.tagline || '');
    setIsCreating(false);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const createdRole = newRole;
    onCreateAccount({
      bakerName: newName.trim(),
      role: createdRole,
      avatar: newAvatar,
      avatarSeed: `baker-${Date.now()}`,
      tempUnit: newTempUnit,
      weeklyBakeGoal: newGoal,
      isOwner: false, // Owner is reserved for Chef K.K.
      tagline: newTagline.trim() || (createdRole === 'co-owner' ? 'Studio Co-Owner & Pastry Partner' : createdRole === 'guest' ? 'Visiting K. K. Café Studio · Guest Baker' : 'Family Baker'),
    });

    setIsCreating(false);
    setNewName('');
    setNewTagline('');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAccount || !editName.trim()) return;

    // Strict permission check
    if (!canEditTargetAccount(editingAccount, currentActiveAccount)) {
      alert("Permission Denied: You can only edit your own account. Chef K. K.'s account can only be edited by K. K. and Co-Owner (Ashley).");
      return;
    }

    const isKkAccount = editingAccount.id === 'account-kk' || editingAccount.isOwner;

    onUpdateAccount({
      ...editingAccount,
      bakerName: editName.trim(),
      role: isKkAccount ? 'owner' : editRole,
      avatar: editAvatar,
      tempUnit: editTempUnit,
      weeklyBakeGoal: Math.max(1, editGoal),
      tagline: editTagline.trim(),
    });

    setEditingAccount(null);
  };

  const handleSwitchAndSetDefault = (accountId: string) => {
    setDeviceDefaultAccountId(accountId);
    setDeviceDefaultId(accountId);
    onSelectAccount(accountId);
    onClose();
  };

  const handleResetToGuestDefault = () => {
    clearDeviceDefaultAccount();
    setDeviceDefaultId(null);
    onSelectAccount('account-guest');
    onClose();
  };

  const getRoleBadge = (role: BakerRole, isOwner?: boolean) => {
    if (isOwner || role === 'owner') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-[10px] font-extrabold uppercase tracking-wide">
          <Crown className="w-2.5 h-2.5 fill-amber-500 text-amber-600" />
          Head Chef · Owner
        </span>
      );
    }
    if (role === 'co-owner') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-100 text-indigo-900 border border-indigo-300 rounded-full text-[10px] font-extrabold uppercase tracking-wide">
          <ShieldCheck className="w-2.5 h-2.5 text-indigo-600" />
          Co-Owner · Partner
        </span>
      );
    }
    if (role === 'family') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-pink-100 text-pink-800 border border-pink-200 rounded-full text-[10px] font-bold uppercase tracking-wide">
          <Heart className="w-2.5 h-2.5 text-pink-600" />
          Family Baker
        </span>
      );
    }
    if (role === 'friend') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-100 text-purple-800 border border-purple-200 rounded-full text-[10px] font-bold uppercase tracking-wide">
          <Sparkles className="w-2.5 h-2.5 text-purple-600" />
          Friend &amp; Guest
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-stone-100 text-stone-700 border border-stone-200 rounded-full text-[10px] font-semibold uppercase tracking-wide">
        Visitor
      </span>
    );
  };

  const [isSyncing, setIsSyncing] = useState(false);
  const handleSyncProfiles = async () => {
    setIsSyncing(true);
    try {
      await fetchSharedAccounts();
    } finally {
      setTimeout(() => setIsSyncing(false), 600);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] flex flex-col shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 duration-150 my-auto overflow-hidden">
        
        {/* Sticky Header with Prominent Back Button and Visible Close Button */}
        <div className="shrink-0 bg-white/95 backdrop-blur-md px-4 sm:px-5 py-3 border-b border-stone-100 flex items-center justify-between gap-2 z-30">
          <button
            type="button"
            onClick={isCreating || editingAccount ? () => { setIsCreating(false); setEditingAccount(null); } : onClose}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 active:scale-95 text-stone-800 rounded-xl text-xs font-bold transition-all cursor-pointer border border-stone-200 shadow-2xs"
            title="Go back"
          >
            <ArrowLeft className="w-4 h-4 text-stone-700 stroke-[2.5]" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2 min-w-0 flex-1 px-1">
            <div className="w-8 h-8 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center text-sm shadow-2xs shrink-0">
              <Users className="w-4 h-4 text-pink-600" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm sm:text-base font-bold text-stone-900 font-display leading-tight truncate">
                {isCreating ? 'Create New Baker' : editingAccount ? 'Edit Profile' : 'K. K. Café Bakers'}
              </h3>
              <p className="text-[10px] text-stone-500 truncate">
                Default to Guest for visitors · Profiles stay synced
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleSyncProfiles}
              className="p-1.5 px-2 bg-pink-50 hover:bg-pink-100 text-stone-600 hover:text-pink-700 border border-pink-200 rounded-xl transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-semibold shrink-0 shadow-2xs"
              title="Sync latest profiles from other devices"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-pink-600' : ''}`} />
              <span className="hidden sm:inline">Sync</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-stone-100 hover:bg-rose-50 text-stone-700 hover:text-rose-600 border border-stone-200 hover:border-rose-200 transition-colors cursor-pointer shadow-2xs"
              title="Close"
              aria-label="Close modal"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">

        {/* Permanent Cloud Database & Google Sign-In Card */}
        <div className={`p-3.5 rounded-2xl border text-xs ${
          firebaseUser
            ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950'
            : 'bg-sky-50/90 border-sky-200 text-sky-950'
        }`}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                firebaseUser ? 'bg-emerald-600 text-white' : 'bg-sky-600 text-white'
              }`}>
                <Cloud className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="font-bold text-xs">
                    {firebaseUser ? 'Cloud Database Connected' : 'Enable Permanent Cloud Sync'}
                  </p>
                  {firebaseUser && isFirebaseAdmin && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[9px] font-extrabold uppercase">
                      <Crown className="w-2.5 h-2.5" />
                      Verified Owner
                    </span>
                  )}
                </div>
                {firebaseUser ? (
                  <p className="text-[11px] text-emerald-800/90 mt-0.5 truncate">
                    Signed in as <strong>{firebaseUser.displayName || firebaseUser.email}</strong> · Recipes, Calendar, Grocery, Treat Cards, Board &amp; Scores stay synced forever.
                  </p>
                ) : (
                  <p className="text-[11px] text-sky-900/85 mt-0.5 leading-relaxed">
                    Sign in with Google to permanently save and live-sync your Recipes, Calendar bake dates, Grocery list, Treat Cards, Scores, and Board across phones, tablets, and computers.
                  </p>
                )}
                {authError && (
                  <p className="text-[11px] text-rose-700 font-semibold mt-1">{authError}</p>
                )}
              </div>
            </div>

            {firebaseUser ? (
              onGoogleSignOut && (
                <button
                  type="button"
                  onClick={onGoogleSignOut}
                  className="shrink-0 px-2.5 py-1.5 bg-white hover:bg-rose-50 text-stone-700 hover:text-rose-700 border border-stone-200 hover:border-rose-300 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              )
            ) : (
              onGoogleSignIn && (
                <button
                  type="button"
                  onClick={onGoogleSignIn}
                  disabled={authLoading}
                  className="shrink-0 px-3 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{authLoading ? 'Signing in…' : 'Sign in with Google'}</span>
                </button>
              )
            )}
          </div>
        </div>

        {/* Protection & Access Banner */}
        <div className={`mb-4 p-3.5 rounded-2xl border text-xs ${
          currentActiveAccount.id === 'account-guest'
            ? 'bg-amber-50/90 border-amber-300 text-amber-950'
            : isCurrentKkOrCoOwner
            ? 'bg-gradient-to-r from-pink-50 via-amber-50 to-pink-50 border-pink-200/90 text-stone-800'
            : 'bg-stone-50 border-stone-200 text-stone-800'
        }`}>
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 border border-pink-300 bg-white shadow-2xs">
              <img src={KK_CAFE_LOGO} alt="K. K. Café" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold flex items-center gap-1.5 text-xs text-stone-900">
                {currentActiveAccount.id === 'account-guest' ? (
                  <span>🍪 Browsing as Visiting Baker (Guest Default)</span>
                ) : isCurrentKkOrCoOwner ? (
                  <span>👑 Logged in as {currentActiveAccount.bakerName} ({currentActiveAccount.role === 'owner' ? 'Studio Owner' : 'Co-Owner'})</span>
                ) : (
                  <span>👩‍🍳 Logged in as {currentActiveAccount.bakerName}</span>
                )}
              </p>
              <p className="text-[11px] text-stone-600 mt-0.5 leading-relaxed">
                {currentActiveAccount.id === 'account-guest' ? (
                  <>
                    When opened by others, K. K. Café defaults to <strong>Guest</strong>. You can freely see Chef K. K.&apos;s calendar, recipes, and milestones. Each baker&apos;s personal favorites and grocery lists are kept private. Select or create your profile below to start saving your own bakes!
                  </>
                ) : isCurrentKkOrCoOwner ? (
                  <>
                    Both <strong>you</strong> and <strong>K. K.</strong> can make changes to Chef K. K.&apos;s account. Other bakers can only edit their own individual profiles.
                  </>
                ) : (
                  <>
                    You are editing your own profile. Chef K. K.&apos;s account and other bakers&apos; profiles are protected from changes.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* VIEW 1: Account List */}
        {!isCreating && !editingAccount && (
          <div className="space-y-4">
            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {accounts.map((acc) => {
                const isActive = acc.id === activeAccountId;
                const isKk = acc.isOwner || acc.id === 'account-kk';
                const bakeCount = acc.bakeHistory?.length || 0;
                const favCount = acc.favoriteTreatIds?.length || 0;
                const canEdit = canEditTargetAccount(acc, currentActiveAccount);
                const canDelete = canDeleteTargetAccount(acc, currentActiveAccount);
                const isDefaultOnDevice = deviceDefaultId === acc.id;

                return (
                  <div
                    key={acc.id}
                    className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                      isActive
                        ? 'bg-pink-50/70 border-pink-400 ring-2 ring-pink-200 shadow-xs'
                        : 'bg-white hover:bg-stone-50 border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-white border border-stone-200 shadow-2xs flex items-center justify-center text-2xl shrink-0">
                        {acc.avatar || (isKk ? '👑' : '👩‍🍳')}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm font-bold text-stone-900 font-display truncate">
                            {acc.bakerName}
                          </span>
                          {getRoleBadge(acc.role, acc.isOwner)}
                          {isDefaultOnDevice && (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.2 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-full text-[9px] font-extrabold uppercase">
                              <Smartphone className="w-2.5 h-2.5" />
                              Device Default
                            </span>
                          )}
                          {acc.id === 'account-guest' && !isDefaultOnDevice && (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.2 bg-stone-100 text-stone-600 border border-stone-200 rounded-full text-[9px] font-bold uppercase">
                              Default for Visitors
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-stone-500 truncate mt-0.5">
                          {acc.tagline || (isKk ? 'Head Chef & Founder · Editable by K. K. & Co-Owner (Ashley)' : 'Visiting Baker')}
                        </p>
                        <div className="flex items-center gap-3 text-[10px] text-stone-600 font-medium mt-1">
                          <span className="flex items-center gap-1">
                            <Trophy className="w-3 h-3 text-amber-500" />
                            {bakeCount} {bakeCount === 1 ? 'bake' : 'bakes'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="w-3 h-3 text-pink-500 fill-pink-500" />
                            {favCount} favorites
                          </span>
                          <span>🎯 {acc.weeklyBakeGoal}/wk</span>
                          <span>🌡️ °{acc.tempUnit || 'F'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                      {/* Set or Clear Device Default */}
                      {acc.id !== 'account-guest' && (
                        isDefaultOnDevice ? (
                          <button
                            type="button"
                            onClick={() => {
                              clearDeviceDefaultAccount();
                              setDeviceDefaultId(null);
                            }}
                            title="This profile is currently set as default when opening K. K. Café on this device. Click to remove default."
                            className="px-2 py-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-xl transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                          >
                            <Smartphone className="w-3 h-3 text-emerald-600" />
                            <span className="hidden sm:inline">Device Default</span> (Clear)
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setDeviceDefaultAccountId(acc.id);
                              setDeviceDefaultId(acc.id);
                            }}
                            title="Always open K. K. Café to this account on this device"
                            className="px-2 py-1 text-[10px] font-semibold text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-xl transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                          >
                            <Smartphone className="w-3 h-3 text-stone-400" />
                            <span className="hidden sm:inline">Make Device Default</span>
                            <span className="sm:hidden">Default</span>
                          </button>
                        )
                      )}

                      {/* Edit Button: ONLY enabled if user has permission */}
                      {canEdit ? (
                        <button
                          onClick={() => handleStartEdit(acc)}
                          title={isKk ? "Edit Chef K. K.'s Account (Editable by K. K. & Co-Owner Ashley)" : `Edit ${acc.bakerName}'s Account`}
                          className="p-1.5 text-stone-600 hover:text-pink-600 hover:bg-pink-50 border border-stone-200 hover:border-pink-300 rounded-xl transition-all cursor-pointer shadow-2xs flex items-center gap-1 text-xs font-semibold px-2 py-1.5"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-pink-600" />
                          <span className="hidden sm:inline">Edit</span>
                        </button>
                      ) : (
                        <span 
                          title="Protected: Only this account owner (or K. K. & Co-Owner) can make changes"
                          className="inline-flex items-center gap-1 px-2 py-1 bg-stone-100 border border-stone-200 rounded-xl text-[10px] font-semibold text-stone-400 select-none"
                        >
                          <Lock className="w-3 h-3 text-stone-400" />
                          <span className="hidden sm:inline">Protected</span>
                        </span>
                      )}

                      {/* Active Indicator or Switch Button */}
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-pink-600 text-white text-xs font-bold rounded-xl shadow-2xs">
                          <Check className="w-3.5 h-3.5" />
                          <span>Active</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            setDeviceDefaultAccountId(acc.id);
                            setDeviceDefaultId(acc.id);
                            onSelectAccount(acc.id);
                            onClose();
                          }}
                          title={`Switch to ${acc.bakerName}`}
                          className="px-3 py-1.5 bg-stone-900 hover:bg-pink-600 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-2xs"
                        >
                          Switch
                        </button>
                      )}

                      {/* Delete Button: ONLY enabled if canDelete */}
                      {canDelete && (
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete profile for ${acc.bakerName}?`)) {
                              onDeleteAccount(acc.id);
                            }
                          }}
                          title={`Delete ${acc.bakerName}'s account`}
                          className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>


            {/* Action Bar */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setIsCreating(true)}
                className="w-full sm:w-auto flex-1 py-2.5 px-4 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>+ Add New Baker Profile</span>
              </button>

              {hasDeviceDefaultAccount() && (
                <button
                  type="button"
                  onClick={handleResetToGuestDefault}
                  title="Clear device preference so app opens defaulted to Guest"
                  className="py-2 px-3 text-[11px] font-semibold text-stone-500 hover:text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                >
                  <RotateCcw className="w-3 h-3 text-stone-500" />
                  <span>Reset to Guest Default</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: Edit Account Form */}
        {editingAccount && (
          <form onSubmit={handleEditSubmit} className="space-y-4 animate-in fade-in duration-150">
            <div className={`p-3 rounded-2xl border ${
              editingAccount.isOwner || editingAccount.id === 'account-kk'
                ? 'bg-amber-50/80 border-amber-300 text-amber-950'
                : 'bg-pink-50/80 border-pink-200 text-pink-950'
            }`}>
              <div className="flex items-center gap-2">
                {editingAccount.isOwner || editingAccount.id === 'account-kk' ? (
                  <Crown className="w-4 h-4 text-amber-600 shrink-0" />
                ) : (
                  <Edit3 className="w-4 h-4 text-pink-600 shrink-0" />
                )}
                <h4 className="text-xs font-bold font-display">
                  {editingAccount.isOwner || editingAccount.id === 'account-kk'
                    ? "Editing Chef K. K.'s Account (Owner & Head Chef)"
                    : `Editing ${editingAccount.bakerName}'s Account`}
                </h4>
              </div>
              <p className="text-[11px] opacity-80 mt-1 leading-relaxed">
                {editingAccount.isOwner || editingAccount.id === 'account-kk'
                  ? 'Both you and K. K. can modify this account. Changes here update Chef K. K.\'s official display name, avatar, goals, and temperature scale.'
                  : 'Changes here are saved directly to this baker\'s isolated profile.'}
              </p>
            </div>

            {/* Baker Name */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Baker Name
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="e.g. Chef K. K., Ashley, Mom, Maya"
                className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-xl font-bold text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                required
                autoFocus
              />
            </div>

            {/* Role (for non-owner accounts) */}
            {!(editingAccount.isOwner || editingAccount.id === 'account-kk') && (
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Role &amp; Studio Relationship
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditRole('co-owner')}
                    className={`p-2 text-xs font-semibold rounded-xl border text-left flex items-center gap-1.5 transition-all cursor-pointer ${
                      editRole === 'co-owner'
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-900 font-bold shadow-2xs'
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Co-Owner (Me)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditRole('family')}
                    className={`p-2 text-xs font-semibold rounded-xl border text-left flex items-center gap-1.5 transition-all cursor-pointer ${
                      editRole === 'family'
                        ? 'bg-pink-50 border-pink-500 text-pink-900 font-bold shadow-2xs'
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5 text-pink-600" />
                    <span>Family Baker</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditRole('friend')}
                    className={`p-2 text-xs font-semibold rounded-xl border text-left flex items-center gap-1.5 transition-all cursor-pointer ${
                      editRole === 'friend'
                        ? 'bg-purple-50 border-purple-500 text-purple-900 font-bold shadow-2xs'
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                    <span>Friend &amp; Guest</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditRole('guest')}
                    className={`p-2 text-xs font-semibold rounded-xl border text-left flex items-center gap-1.5 transition-all cursor-pointer ${
                      editRole === 'guest'
                        ? 'bg-stone-200 border-stone-500 text-stone-900 font-bold shadow-2xs'
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <span>🍪 Visitor</span>
                  </button>
                </div>
              </div>
            )}

            {/* Avatar Selector */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Choose Baker Avatar Icon
              </label>
              <div className="grid grid-cols-8 gap-1.5 p-2 bg-stone-50 rounded-2xl border border-stone-200">
                {AVATAR_OPTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setEditAvatar(emoji)}
                    className={`h-9 rounded-xl flex items-center justify-center text-xl transition-all cursor-pointer ${
                      editAvatar === emoji
                        ? 'bg-pink-500 text-white scale-110 shadow-xs ring-2 ring-pink-300'
                        : 'hover:bg-white text-stone-800'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Tagline / Bio */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Baker Bio / Tagline
              </label>
              <input
                type="text"
                value={editTagline}
                onChange={(e) => setEditTagline(e.target.value)}
                placeholder="e.g. Master decorator, cookie fan, strawberry lover"
                className="w-full px-3.5 py-1.5 text-xs border border-stone-300 rounded-xl text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-pink-500"
              />
            </div>

            {/* Goal & Temperature */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Weekly Goal
                </label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setEditGoal(g)}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                        editGoal === g
                          ? 'bg-pink-600 text-white border-pink-600 shadow-2xs'
                          : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Oven Scale
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditTempUnit('F')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                      editTempUnit === 'F'
                        ? 'bg-pink-600 text-white border-pink-600 shadow-2xs'
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    °F
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditTempUnit('C')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                      editTempUnit === 'C'
                        ? 'bg-pink-600 text-white border-pink-600 shadow-2xs'
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    °C
                  </button>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 flex items-center gap-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setEditingAccount(null)}
                className="flex-1 py-2.5 px-4 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                Save Account Changes
              </button>
            </div>
          </form>
        )}

        {/* VIEW 3: Create Account Form */}
        {isCreating && (
          <form onSubmit={handleCreateSubmit} className="space-y-4 animate-in fade-in duration-150">
            <div className="p-3 bg-pink-50 rounded-2xl border border-pink-200 text-pink-950">
              <h4 className="text-xs font-bold font-display flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-pink-600" />
                <span>Create New Baker Profile</span>
              </h4>
              <p className="text-[11px] text-pink-800/80 mt-1 leading-relaxed">
                Add an account for family members, friends, or yourself. Your personal bakes, bookmarks, and grocery lists are kept private.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Baker Name
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Ashley, Grandma, Sam"
                className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-xl font-bold text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Kitchen Role
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNewRole('co-owner')}
                  className={`p-2 text-xs font-semibold rounded-xl border text-left flex items-center gap-1.5 transition-all cursor-pointer ${
                    newRole === 'co-owner'
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-900 font-bold shadow-2xs'
                      : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Co-Owner (Me)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNewRole('family')}
                  className={`p-2 text-xs font-semibold rounded-xl border text-left flex items-center gap-1.5 transition-all cursor-pointer ${
                    newRole === 'family'
                      ? 'bg-pink-50 border-pink-500 text-pink-900 font-bold shadow-2xs'
                      : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5 text-pink-600" />
                  <span>Family Baker</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNewRole('friend')}
                  className={`p-2 text-xs font-semibold rounded-xl border text-left flex items-center gap-1.5 transition-all cursor-pointer ${
                    newRole === 'friend'
                      ? 'bg-purple-50 border-purple-500 text-purple-900 font-bold shadow-2xs'
                      : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                  <span>Friend &amp; Guest</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNewRole('guest')}
                  className={`p-2 text-xs font-semibold rounded-xl border text-left flex items-center gap-1.5 transition-all cursor-pointer ${
                    newRole === 'guest'
                      ? 'bg-stone-200 border-stone-500 text-stone-900 font-bold shadow-2xs'
                      : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <span>🍪 Visitor</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Choose Avatar
              </label>
              <div className="grid grid-cols-8 gap-1.5 p-2 bg-stone-50 rounded-2xl border border-stone-200">
                {AVATAR_OPTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setNewAvatar(emoji)}
                    className={`h-9 rounded-xl flex items-center justify-center text-xl transition-all cursor-pointer ${
                      newAvatar === emoji
                        ? 'bg-pink-500 text-white scale-110 shadow-xs ring-2 ring-pink-300'
                        : 'hover:bg-white text-stone-800'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Bio / Tagline (Optional)
              </label>
              <input
                type="text"
                value={newTagline}
                onChange={(e) => setNewTagline(e.target.value)}
                placeholder="e.g. Master decorator, cookie fan, strawberry lover"
                className="w-full px-3.5 py-1.5 text-xs border border-stone-300 rounded-xl text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Weekly Goal
                </label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setNewGoal(g)}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                        newGoal === g
                          ? 'bg-pink-600 text-white border-pink-600 shadow-2xs'
                          : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Oven Scale
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setNewTempUnit('F')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                      newTempUnit === 'F'
                        ? 'bg-pink-600 text-white border-pink-600 shadow-2xs'
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    °F
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewTempUnit('C')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                      newTempUnit === 'C'
                        ? 'bg-pink-600 text-white border-pink-600 shadow-2xs'
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    °C
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="flex-1 py-2.5 px-4 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                Create Account
              </button>
            </div>
          </form>
        )}

        </div>

        {/* Bottom Back / Done Bar */}
        <div className="shrink-0 bg-stone-50 px-4 sm:px-5 py-2.5 border-t border-stone-200 flex items-center justify-between">
          <button
            type="button"
            onClick={isCreating || editingAccount ? () => { setIsCreating(false); setEditingAccount(null); } : onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-stone-700 hover:text-stone-900 bg-white hover:bg-stone-100 border border-stone-200 rounded-xl transition-colors cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-stone-600 stroke-[2.5]" />
            <span>{isCreating || editingAccount ? 'Back to Bakers List' : 'Back to Kitchen'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-stone-500 hover:text-stone-700 px-2 py-1"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
