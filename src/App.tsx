import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Plus, 
  Search, 
  Filter, 
  Calendar,
  Cookie, 
  ShoppingBag, 
  Sparkles, 
  ChefHat, 
  Flame, 
  Award,
  ChevronDown,
  BookOpen,
  Check,
  X,
  Mail,
  MessageSquare,
  ListOrdered
} from 'lucide-react';
import { 
  Treat, 
  TreatStatus, 
  TreatCategory, 
  TasteReview, 
  BakingReminder 
} from './types/treat';
import { 
  loadTreats, 
  saveTreats, 
  loadProfile, 
  saveProfile, 
  loadExtraGroceries, 
  saveExtraGroceries, 
  loadAccounts,
  saveAccounts,
  loadActiveAccountId,
  saveActiveAccountId,
  resetStudioToBakeryDefaults,
  resetActiveAccountData,
  loadDismissedAlertIds,
  saveDismissedAlertIds,
  BakerProfile, 
  BakerAccount,
  BakerBakeRecord,
  ExtraGroceryItem,
  syncTreatsWithVault,
  loadCompletedBakeCards,
  saveCompletedBakeCards,
  syncCompletedBakeCardsWithVault
} from './utils/storage';
import { CompletedBakeCard } from './types/treat';
import { persistPhotoToVault, deleteCompletedCardFromVault, persistCompletedCardToVault, getAllVaultPhotos } from './utils/photoStorage';
import { 
  fetchSharedAccounts, 
  pushSharedAccount, 
  pushAllSharedAccounts, 
  fetchSharedScoreboard, 
  fetchSharedCompletedCards, 
  pushSharedCompletedCards,
  pushSharedSingleCard,
  deleteSharedCompletedCard,
  fetchSharedRecipePhotos,
  pushSharedRecipePhoto,
  pushBatchSharedRecipePhotos
} from './utils/syncApi';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  auth,
  signInWithGoogle,
  signOutFromFirebase,
  isFirebaseAdminUser,
} from './firebase';
import {
  ensureUserProfile,
  upsertCloudTreat,
  deleteCloudTreat,
  subscribeCloudTreats,
  upsertCloudBakeCard,
  deleteCloudBakeCard,
  subscribeCloudBakeCards,
  upsertCloudGroceryItem,
  deleteCloudGroceryItem,
  subscribeCloudGroceryItems,
  subscribeCloudScoreboard,
} from './utils/firestoreSync';
import { loadScoreboard, saveScoreboard } from './utils/scoreboard';
import { Header, ActiveTab } from './components/Header';
import { TreatCard } from './components/TreatCard';
import { TreatDetailModal } from './components/TreatDetailModal';
import { BakeModeModal } from './components/BakeModeModal';
import { TreatFormModal } from './components/TreatFormModal';
import { SmartGroceryView } from './components/SmartGroceryView';
import { CalendarView } from './components/CalendarView';
import { RecipeBookView } from './components/RecipeBookView';
import { ChefSparkleAssistant } from './components/ChefSparkleAssistant';
import { ProfileModal } from './components/ProfileModal';
import { AccountSwitcherModal } from './components/AccountSwitcherModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { WeeklyBakingGoal } from './components/WeeklyBakingGoal';
import { PlanWorkflowView } from './components/PlanWorkflowView';
import { TreatsShowcaseView } from './components/TreatsShowcaseView';
import { BakingNotificationsDrawer } from './components/BakingNotificationsDrawer';
import { MarkCompleteWithPhotoModal } from './components/MarkCompleteWithPhotoModal';
import { TreatCrafterGame } from './components/game/TreatCrafterGame';
import { ScoreboardModal } from './components/game/ScoreboardModal';
import { FarmersKitchenView } from './components/farm/FarmersKitchenView';
import { PaintingPastriesView } from './components/paint/PaintingPastriesView';
import { OrderUpGameView } from './components/orderup/OrderUpGameView';
import {
  getHolidayTheme,
  HolidayThemeId,
  isValidHolidayThemeId
} from './constants/holidayThemes';
import { CommunityBoardView } from './components/CommunityBoardView';
import { ShareModal } from './components/ShareModal';
import { HolidaySnowfall } from './components/HolidaySnowfall';
import { KK_CAFE_LOGO } from './constants/assets';

export default function App() {
  const [treats, setTreats] = useState<Treat[]>(() => loadTreats());
  const [completedBakeCards, setCompletedBakeCards] = useState<CompletedBakeCard[]>(() => loadCompletedBakeCards());
  const [accounts, setAccounts] = useState<BakerAccount[]>(() => loadAccounts());
  const [activeAccountId, setActiveAccountId] = useState<string>(() => loadActiveAccountId());

  const activeAccount = accounts.find((a) => a.id === activeAccountId) || accounts[0];

  const [profile, setProfile] = useState<BakerProfile>(() => ({
    id: activeAccount?.id || 'account-kk',
    bakerName: activeAccount?.bakerName || 'Chef K. K.',
    avatarSeed: activeAccount?.avatarSeed || 'chef-kk',
    tempUnit: activeAccount?.tempUnit || 'F',
    weeklyBakeGoal: activeAccount?.weeklyBakeGoal || 2,
    role: activeAccount?.role || 'owner',
    avatar: activeAccount?.avatar || '👑',
    tagline: activeAccount?.tagline || 'Head Chef & Founder of K. K. Café',
    isOwner: activeAccount?.isOwner ?? true,
  }));

  const [extraGroceries, setExtraGroceries] = useState<ExtraGroceryItem[]>(() => {
    if (activeAccount?.extraGroceries && activeAccount.extraGroceries.length > 0) {
      return activeAccount.extraGroceries;
    }
    return loadExtraGroceries();
  });
  
  const [activeTab, setActiveTab] = useState<ActiveTab>('recipes');
  
  // Selected treats for the Smart Grocery Run (account-isolated)
  const [selectedGroceryTreatIds, setSelectedGroceryTreatIds] = useState<string[]>(() => {
    if (activeAccount?.personalGroceryTreatIds && activeAccount.personalGroceryTreatIds.length > 0) {
      return activeAccount.personalGroceryTreatIds;
    }
    const initial = loadTreats()
      .filter((t) => t.status === 'planned' || t.status === 'ready')
      .map((t) => t.id);
    return initial.length > 0 ? initial : [loadTreats()[0]?.id].filter(Boolean);
  });

  // Modals
  const [selectedTreatForDetail, setSelectedTreatForDetail] = useState<Treat | null>(null);
  const [selectedTreatForBake, setSelectedTreatForBake] = useState<Treat | null>(null);
  const [showTreatForm, setShowTreatForm] = useState(false);
  const [editingTreat, setEditingTreat] = useState<Treat | null>(null);
  const [targetFormInitialDate, setTargetFormInitialDate] = useState<string | undefined>(undefined);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showAccountSwitcher, setShowAccountSwitcher] = useState(false);
  const [showScoreboardModal, setShowScoreboardModal] = useState(false);
  const [isAdvisorOpen, setIsAdvisorOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>(() => loadDismissedAlertIds());
  const [treatForMarkComplete, setTreatForMarkComplete] = useState<Treat | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showLogoLightbox, setShowLogoLightbox] = useState(false);

  // Firebase Google Auth & Permanent Cloud Sync State
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const isFirebaseAdmin = isFirebaseAdminUser(firebaseUser);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setAuthError('Could not complete Google Sign-In. Please allow popups and try again.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      await signOutFromFirebase();
    } catch (err) {
      console.warn('Error signing out of Firebase:', err);
    }
  };

  // One-Click Family Backup Export & Restore (recipes, treat cards, groceries, accounts, scoreboard)
  const handleExportFamilyBackup = () => {
    const payload = {
      app: "K. K.'s Café Treat Planner",
      version: 1,
      exportedAt: new Date().toISOString(),
      treats,
      completedBakeCards,
      accounts,
      extraGroceries,
      scoreboard: loadScoreboard(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kk-cafe-family-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportFamilyBackup = async (
    file: File
  ): Promise<{ ok: boolean; message: string }> => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!data || typeof data !== 'object' || (!Array.isArray(data.treats) && !Array.isArray(data.completedBakeCards))) {
        return { ok: false, message: 'That file does not look like a K. K.\'s Café backup.' };
      }

      if (Array.isArray(data.treats) && data.treats.length > 0) {
        setTreats(data.treats);
        saveTreats(data.treats);
      }
      if (Array.isArray(data.completedBakeCards)) {
        setCompletedBakeCards(data.completedBakeCards);
        saveCompletedBakeCards(data.completedBakeCards);
      }
      if (Array.isArray(data.accounts) && data.accounts.length > 0) {
        setAccounts(data.accounts);
        saveAccounts(data.accounts);
      }
      if (Array.isArray(data.extraGroceries)) {
        setExtraGroceries(data.extraGroceries);
        saveExtraGroceries(data.extraGroceries);
      }
      if (Array.isArray(data.scoreboard) && data.scoreboard.length > 0) {
        saveScoreboard(data.scoreboard);
      }

      return {
        ok: true,
        message: `Restored ${Array.isArray(data.treats) ? data.treats.length : 0} recipes and ${Array.isArray(data.completedBakeCards) ? data.completedBakeCards.length : 0} Treat Cards!`,
      };
    } catch {
      return { ok: false, message: 'Could not read that backup file. Please choose a valid .json backup.' };
    }
  };

  // Real-time Firestore Cloud Sync (only attached once authenticated & email verified)
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.emailVerified) return;

    ensureUserProfile(
      firebaseUser,
      profile,
      activeAccount?.favoriteTreatIds || [],
      selectedGroceryTreatIds
    );

    const unsubTreats = subscribeCloudTreats((cloudTreats) => {
      if (cloudTreats.length === 0) return;
      setTreats((prev) => {
        const localById = new Map<string, Treat>();
        prev.forEach((t) => localById.set(t.id, t));

        const mergedMap = new Map<string, Treat>(localById);
        cloudTreats.forEach((ct) => {
          const existing = localById.get(ct.id);
          if (existing) {
            mergedMap.set(ct.id, {
              ...existing,
              ...ct,
              // Preserve local-only fields that aren't stored in Firestore schema
              reviews: existing.reviews || [],
              bakerNotes: existing.bakerNotes,
              uploadedPhotos: existing.uploadedPhotos,
              isFavorite: existing.isFavorite,
              isOfficial: existing.isOfficial ?? ct.isOfficial,
              image: ct.image || existing.image,
            });
          } else {
            mergedMap.set(ct.id, ct);
          }
        });
        return Array.from(mergedMap.values());
      });
    });

    const unsubCards = subscribeCloudBakeCards((cloudCards) => {
      setCompletedBakeCards((prev) => {
        if (cloudCards.length === 0 && prev.length === 0) return prev;
        // Once cloud has cards, cloud is authoritative for synced cards
        if (cloudCards.length > 0) {
          saveCompletedBakeCards(cloudCards);
          cloudCards.forEach((card) => persistCompletedCardToVault(card));
          return cloudCards;
        }
        return prev;
      });
    });

    const unsubGroceries = subscribeCloudGroceryItems((cloudItems) => {
      if (cloudItems.length === 0) return;
      setExtraGroceries(cloudItems);
    });

    const unsubScoreboard = subscribeCloudScoreboard((cloudEntries) => {
      if (cloudEntries.length === 0) return;
      const local = loadScoreboard();
      const map = new Map<string, (typeof cloudEntries)[number]>();
      local.forEach((s) => map.set(s.id, s));
      cloudEntries.forEach((s) => map.set(s.id, s));
      const merged = Array.from(map.values())
        .sort((a, b) => b.score - a.score)
        .slice(0, 30);
      saveScoreboard(merged);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('kk-scoreboard-updated', { detail: merged }));
      }
    });

    return () => {
      unsubTreats();
      unsubCards();
      unsubGroceries();
      unsubScoreboard();
    };
  }, [authReady, firebaseUser]);

  // Close enlarged app icon lightbox on Escape key
  useEffect(() => {
    if (!showLogoLightbox) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowLogoLightbox(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showLogoLightbox]);

  // Holiday Theme & Ambient Particle Effects Settings
  const [holidayThemeId, setHolidayThemeId] = useState<HolidayThemeId>(() => {
    const savedThemeId = localStorage.getItem('kk_holiday_theme_id_v1');
    if (isValidHolidayThemeId(savedThemeId)) {
      return savedThemeId;
    }
    const legacySaved = localStorage.getItem('kk_holiday_theme_v1');
    if (legacySaved === 'false') return 'everyday';
    return 'christmas';
  });
  const [snowfallEnabled, setSnowfallEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('kk_snowfall_v1');
    return saved !== null ? saved === 'true' : true;
  });

  const activeTheme = getHolidayTheme(holidayThemeId);
  const isHolidayTheme = holidayThemeId !== 'everyday';

  const handleSelectHolidayTheme = (nextThemeId: HolidayThemeId) => {
    setHolidayThemeId(nextThemeId);
    localStorage.setItem('kk_holiday_theme_id_v1', nextThemeId);
  };

  const handleToggleSnowfall = () => {
    setSnowfallEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('kk_snowfall_v1', String(next));
      return next;
    });
  };

  // Hydrate treats and completed cards with photos from IndexedDB Photo Vault
  useEffect(() => {
    syncTreatsWithVault(treats).then((synced) => {
      if (synced && synced !== treats) {
        setTreats(synced);
      }
    });

    syncCompletedBakeCardsWithVault(completedBakeCards).then((syncedCards) => {
      if (syncedCards && syncedCards !== completedBakeCards) {
        setCompletedBakeCards(syncedCards);
      }
    });

    // Check if local IndexedDB has custom photos to seed to server
    getAllVaultPhotos().then((vaultMap) => {
      if (vaultMap && Object.keys(vaultMap).length > 0) {
        pushBatchSharedRecipePhotos(vaultMap);
      }
    });
  }, []);

  // Cross-device live synchronization (ensures C.J., Ashley, Chef K. K. stay synced across devices)
  useEffect(() => {
    const syncAllFromServer = () => {
      fetchSharedAccounts().then((serverAccounts) => {
        if (serverAccounts && serverAccounts.length > 0) {
          setAccounts(serverAccounts);
        }
      });

      fetchSharedCompletedCards().then((serverCards) => {
        if (serverCards && serverCards.length > 0 && !auth.currentUser?.emailVerified) {
          setCompletedBakeCards((prev) => {
            const map = new Map<string, CompletedBakeCard>();
            serverCards.forEach((c) => map.set(c.id, c));
            prev.forEach((c) => {
              if (!map.has(c.id)) {
                map.set(c.id, c);
              }
            });
            const merged = Array.from(map.values()).sort(
              (a, b) => (b.createdAt || 0) - (a.createdAt || 0)
            );
            saveCompletedBakeCards(merged);
            merged.forEach((card) => persistCompletedCardToVault(card));
            return merged;
          });
        }
      });

      fetchSharedRecipePhotos().then((photoMap) => {
        if (photoMap && Object.keys(photoMap).length > 0) {
          setTreats((prev) => {
            let hasChanges = false;
            const updated = prev.map((t) => {
              const serverPhoto = photoMap[t.id];
              if (serverPhoto && serverPhoto.coverPhoto && serverPhoto.coverPhoto !== t.image) {
                hasChanges = true;
                const mergedPhotos = Array.from(
                  new Set([...(t.uploadedPhotos || []), ...(serverPhoto.uploadedPhotos || [serverPhoto.coverPhoto])])
                );
                // Keep local IndexedDB photo vault in sync with server photos
                persistPhotoToVault(t.id, serverPhoto.coverPhoto, mergedPhotos);
                return {
                  ...t,
                  image: serverPhoto.coverPhoto,
                  uploadedPhotos: mergedPhotos,
                };
              }
              return t;
            });
            return hasChanges ? updated : prev;
          });
        }
      });

      fetchSharedScoreboard();
    };

    // Immediate initial sync
    syncAllFromServer();

    // Sync when tab or window regains focus
    window.addEventListener('focus', syncAllFromServer);

    // Live background polling interval every 8 seconds
    const interval = setInterval(syncAllFromServer, 8000);

    return () => {
      window.removeEventListener('focus', syncAllFromServer);
      clearInterval(interval);
    };
  }, []);

  // Sync completed cards to storage & server
  useEffect(() => {
    saveCompletedBakeCards(completedBakeCards);
    pushSharedCompletedCards(completedBakeCards);
  }, [completedBakeCards]);

  // Sync treats to storage
  useEffect(() => {
    saveTreats(treats);
  }, [treats]);

  // Sync accounts to storage & server
  useEffect(() => {
    saveAccounts(accounts);
    pushAllSharedAccounts(accounts);
  }, [accounts]);

  useEffect(() => {
    saveActiveAccountId(activeAccountId);
  }, [activeAccountId]);

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveExtraGroceries(extraGroceries);
    // Also save in active account's profile
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === activeAccountId
          ? { ...acc, extraGroceries, personalGroceryTreatIds: selectedGroceryTreatIds }
          : acc
      )
    );
  }, [extraGroceries, selectedGroceryTreatIds, activeAccountId]);

  // Account operations
  const handleSelectAccount = (accountId: string) => {
    const target = accounts.find((a) => a.id === accountId);
    if (!target) return;
    setActiveAccountId(accountId);
    saveActiveAccountId(accountId);
    setProfile({
      id: target.id,
      bakerName: target.bakerName,
      avatarSeed: target.avatarSeed,
      tempUnit: target.tempUnit,
      weeklyBakeGoal: target.weeklyBakeGoal,
      role: target.role,
      avatar: target.avatar,
      tagline: target.tagline,
      isOwner: target.isOwner,
    });
    if (target.personalGroceryTreatIds && target.personalGroceryTreatIds.length > 0) {
      setSelectedGroceryTreatIds(target.personalGroceryTreatIds);
    }
    if (target.extraGroceries) {
      setExtraGroceries(target.extraGroceries);
    }
  };

  const handleUpdateAccount = (updated: BakerAccount) => {
    setAccounts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    pushSharedAccount(updated);
    if (updated.id === activeAccountId) {
      setProfile({
        id: updated.id,
        bakerName: updated.bakerName,
        avatarSeed: updated.avatarSeed,
        tempUnit: updated.tempUnit,
        weeklyBakeGoal: updated.weeklyBakeGoal,
        role: updated.role,
        avatar: updated.avatar,
        tagline: updated.tagline,
        isOwner: updated.isOwner,
      });
    }
  };

  const handleSaveProfile = (newProfile: BakerProfile) => {
    setProfile(newProfile);
    const targetId = newProfile.id || activeAccountId;
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === targetId) {
          const updated = {
            ...acc,
            bakerName: newProfile.bakerName,
            tempUnit: newProfile.tempUnit,
            weeklyBakeGoal: newProfile.weeklyBakeGoal || acc.weeklyBakeGoal,
            avatar: newProfile.avatar || acc.avatar,
            role: newProfile.role || acc.role,
            tagline: newProfile.tagline !== undefined ? newProfile.tagline : acc.tagline,
          };
          pushSharedAccount(updated);
          return updated;
        }
        return acc;
      })
    );
  };

  const handleEditKkProfile = () => {
    const kk = accounts.find((a) => a.id === 'account-kk' || a.isOwner);
    if (kk) {
      handleSelectAccount(kk.id);
      setShowProfileModal(true);
    }
  };

  const handleCreateAccount = (
    data: Omit<BakerAccount, 'id' | 'createdAt' | 'favoriteTreatIds' | 'bakeHistory' | 'personalGroceryTreatIds' | 'extraGroceries'>
  ) => {
    const newId = `account-${Date.now()}`;
    const newAccount: BakerAccount = {
      ...data,
      id: newId,
      favoriteTreatIds: [],
      bakeHistory: [],
      personalGroceryTreatIds: [],
      extraGroceries: [],
      createdAt: new Date().toISOString().split('T')[0],
    };
    setAccounts((prev) => [...prev, newAccount]);
    pushSharedAccount(newAccount);
    handleSelectAccount(newId);
  };

  const handleDeleteAccount = (accountId: string) => {
    if (accountId === 'account-kk') return; // Protect owner
    setAccounts((prev) => prev.filter((a) => a.id !== accountId));
    if (activeAccountId === accountId) {
      handleSelectAccount('account-kk');
    }
  };

  const handleSwitchToOwner = () => {
    handleSelectAccount('account-kk');
  };

  const handleUpdateWeeklyGoal = (newGoal: number) => {
    setProfile((prev) => ({ ...prev, weeklyBakeGoal: newGoal }));
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === activeAccountId ? { ...acc, weeklyBakeGoal: newGoal } : acc))
    );
  };

  const handleResetStudio = () => {
    const result = resetStudioToBakeryDefaults();
    setTreats(result.treats);
    setAccounts(result.accounts);
    setActiveAccountId(result.activeAccountId);
    const owner = result.accounts[0];
    setProfile({
      bakerName: owner.bakerName,
      avatarSeed: owner.avatarSeed,
      tempUnit: owner.tempUnit,
      weeklyBakeGoal: owner.weeklyBakeGoal,
      role: owner.role,
      avatar: owner.avatar,
    });
    setExtraGroceries(owner.extraGroceries || []);
    setSelectedGroceryTreatIds(owner.personalGroceryTreatIds || []);
  };

  const handleResetActiveAccount = () => {
    const updatedAccounts = resetActiveAccountData(activeAccountId);
    setAccounts(updatedAccounts);
    const current = updatedAccounts.find((a) => a.id === activeAccountId);
    if (current) {
      setExtraGroceries(current.extraGroceries || []);
      setSelectedGroceryTreatIds(current.personalGroceryTreatIds || []);
    }
  };

  // Toggle favorite / bookmark in recipe book (tracked in active account)
  const handleToggleFavorite = (treatId: string) => {
    setTreats((prev) =>
      prev.map((t) => (t.id === treatId ? { ...t, isFavorite: !t.isFavorite } : t))
    );
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === activeAccountId) {
          const curFavs = acc.favoriteTreatIds || [];
          const isFav = curFavs.includes(treatId);
          return {
            ...acc,
            favoriteTreatIds: isFav ? curFavs.filter((id) => id !== treatId) : [...curFavs, treatId],
          };
        }
        return acc;
      })
    );
  };

  // Upload or update recipe photo directly (last uploaded photo becomes primary treat image)
  const handleUpdateRecipePhoto = (treatId: string, photoDataUrl: string, batchPhotos?: string[]) => {
    const photosToAdd = batchPhotos && batchPhotos.length > 0 ? batchPhotos : [photoDataUrl];
    // Immediately persist to IndexedDB photo vault so custom photos are never lost
    persistPhotoToVault(treatId, photoDataUrl, photosToAdd);
    // Push photo to server so all other devices and users stay synced in real time
    pushSharedRecipePhoto(treatId, photoDataUrl, photosToAdd);

    setTreats((prev) =>
      prev.map((t) => {
        if (t.id === treatId) {
          const existingPhotos = t.uploadedPhotos || [];
          const updatedTreat: Treat = {
            ...t,
            image: photoDataUrl, // The last uploaded photo is the recipe picture
            uploadedPhotos: Array.from(new Set([...existingPhotos, ...photosToAdd])),
          };
          if (firebaseUser && firebaseUser.emailVerified) {
            upsertCloudTreat(updatedTreat, firebaseUser).catch(() => {});
          }
          return updatedTreat;
        }
        return t;
      })
    );

    if (selectedTreatForDetail?.id === treatId) {
      setSelectedTreatForDetail((prev) => {
        if (!prev) return null;
        const existingPhotos = prev.uploadedPhotos || [];
        return {
          ...prev,
          image: photoDataUrl,
          uploadedPhotos: Array.from(new Set([...existingPhotos, ...photosToAdd])),
        };
      });
    }

    if (selectedTreatForBake?.id === treatId) {
      setSelectedTreatForBake((prev) => {
        if (!prev) return null;
        const existingPhotos = prev.uploadedPhotos || [];
        return {
          ...prev,
          image: photoDataUrl,
          uploadedPhotos: Array.from(new Set([...existingPhotos, ...photosToAdd])),
        };
      });
    }

    // Keep active and community bake history records updated with the new photo
    setAccounts((prev) =>
      prev.map((acc) => {
        const hasMatchingBake = acc.bakeHistory?.some((b) => b.treatId === treatId);
        if (!hasMatchingBake) return acc;
        return {
          ...acc,
          bakeHistory: acc.bakeHistory.map((b) =>
            b.treatId === treatId ? { ...b, treatImage: photoDataUrl, photo: photoDataUrl } : b
          ),
        };
      })
    );
  };

  // Status update
  const handleUpdateStatus = (id: string, newStatus: TreatStatus) => {
    setTreats((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const isNowBaked = newStatus === 'baked';
          const updatedTreat: Treat = {
            ...t,
            status: newStatus,
            bakeCount: isNowBaked ? (t.bakeCount || 0) + 1 : t.bakeCount,
            lastBakedDate: isNowBaked ? new Date().toISOString().split('T')[0] : t.lastBakedDate,
          };
          if (firebaseUser && firebaseUser.emailVerified) {
            upsertCloudTreat(updatedTreat, firebaseUser).catch(() => {});
          }
          return updatedTreat;
        }
        return t;
      })
    );
  };

  // Delete treat
  const handleDeleteTreat = (id: string) => {
    setTreats((prev) => prev.filter((t) => t.id !== id));
    setSelectedGroceryTreatIds((prev) => prev.filter((i) => i !== id));
    if (firebaseUser && firebaseUser.emailVerified) {
      deleteCloudTreat(id).catch(() => {});
    }
  };

  // Duplicate treat
  const handleDuplicateTreat = (treat: Treat) => {
    const dup: Treat = {
      ...treat,
      id: `treat-${Date.now()}`,
      title: `${treat.title} (Copy)`,
      status: 'dreaming',
      reviews: [],
      bakeCount: 0,
      isOfficial: false,
    };
    setTreats((prev) => [dup, ...prev]);
    if (firebaseUser && firebaseUser.emailVerified) {
      upsertCloudTreat(dup, firebaseUser).catch(() => {});
    }
  };

  // Multiplier update
  const handleUpdateMultiplier = (id: string, multiplier: number) => {
    setTreats((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const updatedTreat = { ...t, currentMultiplier: multiplier };
          if (firebaseUser && firebaseUser.emailVerified) {
            upsertCloudTreat(updatedTreat, firebaseUser).catch(() => {});
          }
          return updatedTreat;
        }
        return t;
      })
    );
    if (selectedTreatForDetail?.id === id) {
      setSelectedTreatForDetail((prev) => prev ? { ...prev, currentMultiplier: multiplier } : null);
    }
  };

  // Update chef's secret baker notes
  const handleUpdateBakerNotes = (treatId: string, notes: string) => {
    setTreats((prev) =>
      prev.map((t) => (t.id === treatId ? { ...t, bakerNotes: notes } : t))
    );
    if (selectedTreatForDetail?.id === treatId) {
      setSelectedTreatForDetail((prev) => (prev ? { ...prev, bakerNotes: notes } : null));
    }
  };

  // Toggle pantry item in treat
  const handleTogglePantryIngredient = (treatId: string, ingredientId: string) => {
    setTreats((prev) =>
      prev.map((t) => {
        if (t.id === treatId) {
          const updatedIngs = t.ingredients.map((ing) =>
            ing.id === ingredientId ? { ...ing, inPantry: !ing.inPantry } : ing
          );
          const updatedTreat = { ...t, ingredients: updatedIngs };
          if (firebaseUser && firebaseUser.emailVerified) {
            upsertCloudTreat(updatedTreat, firebaseUser).catch(() => {});
          }
          return updatedTreat;
        }
        return t;
      })
    );
    if (selectedTreatForDetail?.id === treatId) {
      setSelectedTreatForDetail((prev) => {
        if (!prev) return null;
        const updatedIngs = prev.ingredients.map((ing) =>
          ing.id === ingredientId ? { ...ing, inPantry: !ing.inPantry } : ing
        );
        return { ...prev, ingredients: updatedIngs };
      });
    }
  };

  // Add review (attributed to active account)
  const handleAddReview = (treatId: string, reviewData: Omit<TasteReview, 'id' | 'date'>) => {
    const newRev: TasteReview = {
      ...reviewData,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      accountId: activeAccountId,
      accountAvatar: activeAccount?.avatar,
    };
    setTreats((prev) =>
      prev.map((t) => (t.id === treatId ? { ...t, reviews: [newRev, ...t.reviews] } : t))
    );
    if (selectedTreatForDetail?.id === treatId) {
      setSelectedTreatForDetail((prev) =>
        prev ? { ...prev, reviews: [newRev, ...prev.reviews] } : null
      );
    }
  };

  // Dismiss scheduled reminder alert
  const handleDismissAlert = (treatId: string) => {
    setDismissedAlertIds((prev) => {
      const next = Array.from(new Set([...prev, treatId]));
      saveDismissedAlertIds(next);
      return next;
    });
    setTreats((prev) =>
      prev.map((t) => (t.id === treatId ? { ...t, alertDismissed: true } : t))
    );
  };

  // Complete bake session (credited to active account's isolated history, with cover photo)
  const handleCompleteBake = (treatId: string, photoCoverUrl?: string, batchPhotos?: string[]) => {
    const todayDate = new Date().toISOString().split('T')[0];
    const targetTreat = treats.find((t) => t.id === treatId);
    const chosenCover = photoCoverUrl || targetTreat?.image || '/treat_confetti_cupcakes_1792273446720.jpg';
    const photosToAdd = batchPhotos && batchPhotos.length > 0 ? batchPhotos : [chosenCover];

    // Immediately persist to IndexedDB photo vault
    persistPhotoToVault(treatId, chosenCover, photosToAdd);
    // Push recipe photo to server for cross-device sync
    pushSharedRecipePhoto(treatId, chosenCover, photosToAdd);

    // Mark status as baked, save photo as recipe cover, and dismiss reminder alert
    setTreats((prev) =>
      prev.map((t) => {
        if (t.id === treatId) {
          const existingPhotos = t.uploadedPhotos || [];
          const updatedTreat: Treat = {
            ...t,
            image: chosenCover,
            uploadedPhotos: Array.from(new Set([...existingPhotos, ...photosToAdd])),
            status: 'baked',
            bakeCount: (t.bakeCount || 0) + 1,
            lastBakedDate: todayDate,
            alertDismissed: true,
          };
          if (firebaseUser && firebaseUser.emailVerified) {
            upsertCloudTreat(updatedTreat, firebaseUser).catch(() => {});
          }
          return updatedTreat;
        }
        return t;
      })
    );

    // Dismiss reminder notification so it disappears immediately
    handleDismissAlert(treatId);

    const newRecord: BakerBakeRecord = {
      id: `bake-${Date.now()}`,
      treatId,
      treatTitle: targetTreat?.title || 'Delicious Baked Treat',
      treatImage: chosenCover,
      photo: chosenCover,
      bakedAt: todayDate,
    };

    // Create a dedicated Completed Bake Treat Card to keep permanent record
    const newCompletedCard: CompletedBakeCard = {
      id: `bake-card-${Date.now()}`,
      treatId: targetTreat?.id || treatId,
      title: targetTreat?.title || 'Delicious Baked Treat',
      category: targetTreat?.category || 'Cakes & Cupcakes',
      photo: chosenCover,
      allPhotos: photosToAdd,
      bakerId: activeAccount.id,
      bakerName: activeAccount.bakerName,
      bakerAvatar: activeAccount.avatar || '👑',
      bakerRole: activeAccount.role,
      completedDate: todayDate,
      rating: 5,
      ratingsCount: 1,
      tasterRatings: [
        {
          id: `rate-bake-${Date.now()}`,
          tasterName: activeAccount.bakerName,
          tasterAvatar: activeAccount.avatar || '👑',
          rating: 5,
          comment: 'Freshly baked at K. K. Café!',
          badge: '👑 Masterpiece',
          date: todayDate,
          accountId: activeAccount.id,
        },
      ],
      notes: 'Freshly baked at K. K. Café!',
      prepTimeMin: targetTreat?.prepTimeMin,
      bakeTimeMin: targetTreat?.bakeTimeMin,
      servings: targetTreat?.servings,
      difficulty: targetTreat?.difficulty,
      createdAt: Date.now(),
    };
    setCompletedBakeCards((prev) => [newCompletedCard, ...prev]);
    persistCompletedCardToVault(newCompletedCard);
    pushSharedSingleCard(newCompletedCard);
    if (firebaseUser && firebaseUser.emailVerified) {
      upsertCloudBakeCard(newCompletedCard, firebaseUser).catch(() => {});
    }

    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === activeAccountId) {
          return {
            ...acc,
            bakeHistory: [newRecord, ...(acc.bakeHistory || [])],
          };
        }
        return acc;
      })
    );

    if (selectedTreatForDetail?.id === treatId) {
      setSelectedTreatForDetail((prev) =>
        prev
          ? {
              ...prev,
              image: chosenCover,
              status: 'baked',
              bakeCount: (prev.bakeCount || 0) + 1,
              lastBakedDate: todayDate,
              alertDismissed: true,
              uploadedPhotos: Array.from(new Set([...(prev.uploadedPhotos || []), ...photosToAdd])),
            }
          : null
      );
    }
  };

  // Mark as complete directly with photo cover (from notification banner, drawer, or modal)
  const handleConfirmCompleteWithPhoto = (
    treatId: string,
    coverPhotoUrl: string,
    batchPhotos?: string[],
    notes?: string,
    rating?: number
  ) => {
    const todayDate = new Date().toISOString().split('T')[0];
    const targetTreat = treats.find((t) => t.id === treatId);
    const chosenCover = coverPhotoUrl || targetTreat?.image || '/treat_confetti_cupcakes_1792273446720.jpg';
    const photosToAdd = batchPhotos && batchPhotos.length > 0 ? batchPhotos : [chosenCover];

    // Immediately persist to IndexedDB photo vault & push to server
    persistPhotoToVault(treatId, chosenCover, photosToAdd);
    pushSharedRecipePhoto(treatId, chosenCover, photosToAdd);

    // Create a dedicated Completed Bake Treat Card with the uploaded photo
    const newCompletedCard: CompletedBakeCard = {
      id: `bake-card-${Date.now()}`,
      treatId: targetTreat?.id || treatId,
      title: targetTreat?.title || 'Delicious Baked Treat',
      category: targetTreat?.category || 'Cakes & Cupcakes',
      photo: chosenCover,
      allPhotos: photosToAdd,
      bakerId: activeAccount.id,
      bakerName: activeAccount.bakerName,
      bakerAvatar: activeAccount.avatar || '👑',
      bakerRole: activeAccount.role,
      completedDate: todayDate,
      rating: rating || 5,
      ratingsCount: 1,
      tasterRatings: [
        {
          id: `rate-confirm-${Date.now()}`,
          tasterName: activeAccount.bakerName,
          tasterAvatar: activeAccount.avatar || '👑',
          rating: rating || 5,
          comment: notes || 'Freshly baked at K. K. Café!',
          badge: (rating || 5) === 5 ? '👑 Masterpiece' : '⭐ Star Baker',
          date: todayDate,
          accountId: activeAccount.id,
        },
      ],
      notes: notes || 'Freshly baked at K. K. Café!',
      prepTimeMin: targetTreat?.prepTimeMin,
      bakeTimeMin: targetTreat?.bakeTimeMin,
      servings: targetTreat?.servings,
      difficulty: targetTreat?.difficulty,
      createdAt: Date.now(),
    };
    setCompletedBakeCards((prev) => [newCompletedCard, ...prev]);
    persistCompletedCardToVault(newCompletedCard);
    pushSharedSingleCard(newCompletedCard);
    if (firebaseUser && firebaseUser.emailVerified) {
      upsertCloudBakeCard(newCompletedCard, firebaseUser).catch(() => {});
    }

    setTreats((prev) =>
      prev.map((t) => {
        if (t.id === treatId) {
          const existingPhotos = t.uploadedPhotos || [];
          const updatedTreat: Treat = {
            ...t,
            image: chosenCover, // Set last uploaded / chosen photo as recipe cover!
            uploadedPhotos: Array.from(new Set([...existingPhotos, ...photosToAdd])),
            status: 'baked',
            bakeCount: (t.bakeCount || 0) + 1,
            lastBakedDate: todayDate,
            alertDismissed: true, // Dismiss notification permanently
          };
          if (firebaseUser && firebaseUser.emailVerified) {
            upsertCloudTreat(updatedTreat, firebaseUser).catch(() => {});
          }
          return updatedTreat;
        }
        return t;
      })
    );

    // Remove notification banner & badge immediately
    handleDismissAlert(treatId);

    const newRecord: BakerBakeRecord = {
      id: `bake-${Date.now()}`,
      treatId,
      treatTitle: targetTreat?.title || 'Delicious Baked Treat',
      treatImage: chosenCover,
      photo: chosenCover,
      bakedAt: todayDate,
      notes: notes || 'Freshly baked at K. K. Café!',
      rating: rating || 5,
    };

    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === activeAccountId) {
          return {
            ...acc,
            bakeHistory: [newRecord, ...(acc.bakeHistory || [])],
          };
        }
        return acc;
      })
    );

    if (selectedTreatForDetail?.id === treatId) {
      setSelectedTreatForDetail((prev) =>
        prev
          ? {
              ...prev,
              image: chosenCover,
              status: 'baked',
              bakeCount: (prev.bakeCount || 0) + 1,
              lastBakedDate: todayDate,
              alertDismissed: true,
              uploadedPhotos: Array.from(new Set([...(prev.uploadedPhotos || []), ...photosToAdd])),
            }
          : null
      );
    }
    if (selectedTreatForBake?.id === treatId) {
      setSelectedTreatForBake(null);
    }
  };

  // Update date & reminder
  const handleUpdateTreatDate = (
    treatId: string,
    date: string,
    time?: string,
    occasion?: string,
    reminder?: BakingReminder
  ) => {
    setTreats((prev) =>
      prev.map((t) => {
        if (t.id === treatId) {
          const updatedTreat: Treat = {
            ...t,
            targetDate: date,
            targetTime: time || t.targetTime,
            targetOccasion: occasion || t.targetOccasion,
            status: t.status === 'dreaming' ? 'planned' : t.status,
            reminder: reminder || t.reminder,
          };
          if (firebaseUser && firebaseUser.emailVerified) {
            upsertCloudTreat(updatedTreat, firebaseUser).catch(() => {});
          }
          return updatedTreat;
        }
        return t;
      })
    );
  };

  // Save from Form Modal
  const handleSaveTreatForm = (saved: Treat) => {
    if (saved.image) {
      persistPhotoToVault(saved.id, saved.image, saved.uploadedPhotos);
      pushSharedRecipePhoto(saved.id, saved.image, saved.uploadedPhotos);
    }
    if (firebaseUser && firebaseUser.emailVerified) {
      upsertCloudTreat(saved, firebaseUser).catch(() => {});
    }
    setTreats((prev) => {
      const exists = prev.some((t) => t.id === saved.id);
      if (exists) {
        return prev.map((t) => (t.id === saved.id ? saved : t));
      }
      return [saved, ...prev];
    });
    if (saved.status === 'planned' || saved.status === 'ready') {
      setSelectedGroceryTreatIds((prev) => Array.from(new Set([...prev, saved.id])));
    }
    setShowTreatForm(false);
    setEditingTreat(null);
  };

  // Toggle treat selection in Smart Grocery
  const handleToggleSelectGroceryTreat = (treatId: string) => {
    setSelectedGroceryTreatIds((prev) =>
      prev.includes(treatId) ? prev.filter((id) => id !== treatId) : [...prev, treatId]
    );
  };

  // Extra grocery items management
  const handleAddExtraItem = (name: string, amount: string, category: string, inPantry: boolean = false) => {
    const newItem: ExtraGroceryItem = {
      id: `ex-${Date.now()}`,
      name,
      amount,
      checked: false,
      category,
      inPantry,
    };
    setExtraGroceries((prev) => [...prev, newItem]);
    if (firebaseUser && firebaseUser.emailVerified) {
      upsertCloudGroceryItem(newItem, firebaseUser).catch(() => {});
    }
  };

  const handleToggleExtraPantry = (id: string) => {
    setExtraGroceries((prev) =>
      prev.map((ex) => {
        if (ex.id === id) {
          const updated = { ...ex, inPantry: !ex.inPantry };
          if (firebaseUser && firebaseUser.emailVerified) {
            upsertCloudGroceryItem(updated, firebaseUser).catch(() => {});
          }
          return updated;
        }
        return ex;
      })
    );
  };

  const handleToggleExtraItem = (id: string) => {
    setExtraGroceries((prev) =>
      prev.map((ex) => {
        if (ex.id === id) {
          const updated = { ...ex, checked: !ex.checked };
          if (firebaseUser && firebaseUser.emailVerified) {
            upsertCloudGroceryItem(updated, firebaseUser).catch(() => {});
          }
          return updated;
        }
        return ex;
      })
    );
  };

  const handleDeleteExtraItem = (id: string) => {
    setExtraGroceries((prev) => prev.filter((ex) => ex.id !== id));
    if (firebaseUser && firebaseUser.emailVerified) {
      deleteCloudGroceryItem(id).catch(() => {});
    }
  };

  const handleMoveAllExtraToNeedToBuy = () => {
    setExtraGroceries((prev) =>
      prev.map((ex) => {
        const updated = { ...ex, inPantry: false };
        if (firebaseUser && firebaseUser.emailVerified) {
          upsertCloudGroceryItem(updated, firebaseUser).catch(() => {});
        }
        return updated;
      })
    );
  };

  const handleMoveAllExtraToPantry = () => {
    setExtraGroceries((prev) =>
      prev.map((ex) => {
        const updated = { ...ex, inPantry: true };
        if (firebaseUser && firebaseUser.emailVerified) {
          upsertCloudGroceryItem(updated, firebaseUser).catch(() => {});
        }
        return updated;
      })
    );
  };

  const plannedCount = treats.filter((t) => t.status === 'planned' || t.status === 'ready').length;
  const bakedCount = treats.filter((t) => t.status === 'baked' || t.bakeCount > 0).length;

  const todayStr = new Date().toISOString().split('T')[0];
  const activeAlertTreats = treats.filter(
    (t) => t.targetDate && t.status !== 'baked' && !t.alertDismissed && !dismissedAlertIds.includes(t.id)
  );
  const todayAlertTreat = activeAlertTreats.find((t) => t.targetDate === todayStr);
  const hasAlertToday = !!todayAlertTreat;
  const upcomingNotificationsCount = activeAlertTreats.filter(
    (t) => (t.targetDate || '') >= todayStr
  ).length;

  // Completed Bake Card handlers
  const handleAddCompletedBakeCard = (card: CompletedBakeCard) => {
    setCompletedBakeCards((prev) => [card, ...prev]);
    pushSharedSingleCard(card);
    if (firebaseUser && firebaseUser.emailVerified) {
      upsertCloudBakeCard(card, firebaseUser).catch(() => {});
    }
  };

  const handleUpdateCompletedBakeCard = (card: CompletedBakeCard) => {
    setCompletedBakeCards((prev) =>
      prev.map((c) => (c.id === card.id ? card : c))
    );
    pushSharedSingleCard(card);
    if (firebaseUser && firebaseUser.emailVerified) {
      upsertCloudBakeCard(card, firebaseUser).catch(() => {});
    }
  };

  const handleDeleteCompletedBakeCard = (id: string) => {
    setCompletedBakeCards((prev) => prev.filter((c) => c.id !== id));
    deleteCompletedCardFromVault(id);
    deleteSharedCompletedCard(id);
    if (firebaseUser && firebaseUser.emailVerified) {
      deleteCloudBakeCard(id).catch(() => {});
    }
  };

  // Full-Viewport Game Shell (Title Screen -> Playing -> Pause / Victory / Game Over modal)
  if (activeTab === 'game') {
    return (
      <TreatCrafterGame
        onExit={() => setActiveTab('recipes')}
        bakerName={activeAccount?.bakerName || profile.bakerName || 'Chef K. K.'}
        bakerAvatar={activeAccount?.avatar || profile.avatar || '👑'}
        isHolidayTheme={isHolidayTheme}
      />
    );
  }

  return (
    <div className={`min-h-screen flex flex-col transition-colors ${activeTheme.pageBg}`}>
      
      {/* Holiday Atmospheric Particle Overlay (snow, hearts, leaves, sparkles, clovers, petals) */}
      <HolidaySnowfall
        enabled={snowfallEnabled && activeTheme.particleKind !== 'none'}
        particleKind={activeTheme.particleKind}
      />

      {/* 1. Header (Two-bar layout) */}
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onPlanNewTreat={() => {
          setEditingTreat(null);
          setTargetFormInitialDate(undefined);
          setShowTreatForm(true);
        }}
        profile={profile}
        activeAccount={activeAccount}
        onOpenProfile={() => setShowProfileModal(true)}
        onOpenAccountSwitcher={() => setShowAccountSwitcher(true)}
        onEditKkProfile={handleEditKkProfile}
        onSwitchToOwner={handleSwitchToOwner}
        onOpenAdvisor={() => setIsAdvisorOpen(true)}
        plannedCount={plannedCount}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        upcomingNotificationsCount={upcomingNotificationsCount}
        hasAlertToday={hasAlertToday}
        onOpenScoreboard={() => setShowScoreboardModal(true)}
        onOpenShare={() => setShowShareModal(true)}
        onOpenLogoPhoto={() => setShowLogoLightbox(true)}
        isHolidayTheme={isHolidayTheme}
        holidayThemeId={holidayThemeId}
        onSelectHolidayTheme={handleSelectHolidayTheme}
        effectsEnabled={snowfallEnabled}
        onToggleEffects={handleToggleSnowfall}
        firebaseUser={firebaseUser}
        isFirebaseAdmin={isFirebaseAdmin}
        onGoogleSignIn={handleGoogleSignIn}
        authLoading={authLoading}
      />

      {/* Daily Treat Alert Banner (if bake is scheduled for today) */}
      {hasAlertToday && todayAlertTreat && (
        <div className={`text-white px-4 py-2.5 shadow-xs border-b border-white/20 animate-in fade-in ${activeTheme.alertBannerGradient}`}>
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-xl bg-white/20 text-base">🔔</span>
              <span>
                <strong>Today&apos;s Baking Reminder:</strong> &ldquo;{todayAlertTreat.title}&rdquo; is planned for today at {todayAlertTreat.targetTime || '2:00 PM'} ({todayAlertTreat.targetOccasion || 'Family Baking'})!
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setSelectedTreatForBake(todayAlertTreat)}
                className="px-3 py-1 bg-white hover:bg-stone-100 text-pink-700 font-bold rounded-lg shadow-2xs transition-colors cursor-pointer"
              >
                🔥 Start Bake Now
              </button>

              <button
                onClick={() => setTreatForMarkComplete(todayAlertTreat)}
                className="px-3 py-1 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-bold rounded-lg shadow-2xs transition-colors cursor-pointer flex items-center gap-1"
                title="Mark this recipe as complete and set finished photo as cover"
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>Mark Complete with Photo</span>
              </button>

              <button
                onClick={() => setIsNotificationsOpen(true)}
                className="px-2.5 py-1 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors cursor-pointer"
              >
                Alert Details
              </button>

              <button
                onClick={() => handleDismissAlert(todayAlertTreat.id)}
                className="p-1 text-white/70 hover:text-white hover:bg-white/20 rounded-md transition-colors cursor-pointer"
                title="Dismiss this reminder"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Main Viewport Container */}
      <main className="flex-1 pb-16">
        
        {/* UNIFIED PLAN TAB WORKSPACE (Plan · Recipes · Calendar · Grocery · Board) */}
        {(activeTab === 'plan' ||
          activeTab === 'recipes' ||
          activeTab === 'calendar' ||
          activeTab === 'grocery' ||
          activeTab === 'community' ||
          activeTab === 'board') && (
          <div>
            {/* Plan Tab Sub-Navigation Bar */}
            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-4 no-print">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className={`inline-flex items-center gap-1 p-1 rounded-2xl border shadow-xs overflow-x-auto no-scrollbar max-w-full ${activeTheme.subTabContainer}`}>
                  {/* 1. Plan Wizard */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('plan')}
                    className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'plan'
                        ? activeTheme.activeNavBtn
                        : activeTheme.inactiveSubTabBtn
                    }`}
                  >
                    <ListOrdered className="w-4 h-4 shrink-0" />
                    <span>Plan</span>
                  </button>

                  {/* 2. Recipes */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('recipes')}
                    className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'recipes'
                        ? activeTheme.activeNavBtn
                        : activeTheme.inactiveSubTabBtn
                    }`}
                  >
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>Recipes</span>
                    <span className={`text-[11px] px-1.5 py-0.5 rounded-md font-mono tabular-nums ${
                      activeTab === 'recipes'
                        ? 'bg-white/25 text-white'
                        : activeTheme.softBadgeBg
                    }`}>
                      {treats.length}
                    </span>
                  </button>

                  {/* 3. Calendar */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('calendar')}
                    className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'calendar'
                        ? activeTheme.activeNavBtn
                        : activeTheme.inactiveSubTabBtn
                    }`}
                  >
                    <Calendar className="w-4 h-4 shrink-0" />
                    <span>Calendar</span>
                  </button>

                  {/* 4. Grocery */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('grocery')}
                    className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'grocery'
                        ? activeTheme.activeNavBtn
                        : activeTheme.inactiveSubTabBtn
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4 shrink-0" />
                    <span>Grocery</span>
                  </button>

                  {/* 5. Treat Cards */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('board')}
                    className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'board'
                        ? activeTheme.activeNavBtn
                        : activeTheme.inactiveSubTabBtn
                    }`}
                  >
                    <Cookie className="w-4 h-4 shrink-0" />
                    <span>Treat Cards</span>
                    {plannedCount > 0 && (
                      <span className={`text-[11px] px-1.5 py-0.5 rounded-md font-mono tabular-nums ${
                        activeTab === 'board'
                          ? 'bg-white/25 text-white'
                          : activeTheme.softBadgeBg
                      }`}>
                        {plannedCount}
                      </span>
                    )}
                  </button>

                  {/* 6. Board (Community Board) */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('community')}
                    className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'community'
                        ? activeTheme.activeNavBtn
                        : activeTheme.inactiveSubTabBtn
                    }`}
                  >
                    <MessageSquare className="w-4 h-4 shrink-0" />
                    <span>Board</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Active Plan Sub-View */}
            {activeTab === 'plan' && (
              <PlanWorkflowView
                treats={treats}
                onUpdateTreatDate={handleUpdateTreatDate}
                onTogglePantryIngredient={handleTogglePantryIngredient}
                onToggleShoppingList={handleToggleSelectGroceryTreat}
                selectedGroceryTreatIds={selectedGroceryTreatIds}
                onStartBake={setSelectedTreatForBake}
                onOpenTreatDetail={setSelectedTreatForDetail}
                onAddReview={handleAddReview}
                onNavigateTab={(tab) => setActiveTab(tab as any)}
                onMarkCompleteWithPhoto={setTreatForMarkComplete}
                isHolidayTheme={isHolidayTheme}
                holidayThemeId={holidayThemeId}
              />
            )}

            {activeTab === 'recipes' && (
              <RecipeBookView
                treats={treats}
                activeAccount={activeAccount}
                onOpenTreatDetail={setSelectedTreatForDetail}
                onStartBake={setSelectedTreatForBake}
                onEditTreat={(t) => {
                  setEditingTreat(t);
                  setShowTreatForm(true);
                }}
                onAddNewRecipe={() => {
                  setEditingTreat(null);
                  setTargetFormInitialDate(undefined);
                  setShowTreatForm(true);
                }}
                onToggleFavorite={handleToggleFavorite}
                onUpdateRecipePhoto={handleUpdateRecipePhoto}
                onToggleShoppingList={handleToggleSelectGroceryTreat}
                selectedGroceryTreatIds={selectedGroceryTreatIds}
                isHolidayTheme={isHolidayTheme}
                holidayThemeId={holidayThemeId}
              />
            )}

            {activeTab === 'calendar' && (
              <CalendarView
                treats={treats}
                completedBakeCards={completedBakeCards}
                activeAccount={activeAccount}
                accounts={accounts}
                onOpenTreatDetail={setSelectedTreatForDetail}
                onStartBake={setSelectedTreatForBake}
                onUpdateTreatDate={handleUpdateTreatDate}
                onAddNewTreatForDate={(date) => {
                  setEditingTreat(null);
                  setTargetFormInitialDate(date);
                  setShowTreatForm(true);
                }}
                onMarkCompleteWithPhoto={setTreatForMarkComplete}
                onNavigateTab={(tab) => setActiveTab(tab as any)}
                isHolidayTheme={isHolidayTheme}
                holidayThemeId={holidayThemeId}
              />
            )}

            {activeTab === 'grocery' && (
              <SmartGroceryView
                treats={treats}
                selectedTreatIds={selectedGroceryTreatIds}
                onToggleSelectTreat={handleToggleSelectGroceryTreat}
                onSelectAllTreats={() => setSelectedGroceryTreatIds(treats.map((t) => t.id))}
                onClearSelectedTreats={() => setSelectedGroceryTreatIds([])}
                onUpdateTreatMultiplier={handleUpdateMultiplier}
                extraItems={extraGroceries}
                onAddExtraItem={handleAddExtraItem}
                onToggleExtraItem={handleToggleExtraItem}
                onDeleteExtraItem={handleDeleteExtraItem}
                onToggleExtraPantry={handleToggleExtraPantry}
                onMoveAllExtraToNeedToBuy={handleMoveAllExtraToNeedToBuy}
                onMoveAllExtraToPantry={handleMoveAllExtraToPantry}
                onNavigateTab={(tab) => setActiveTab(tab as any)}
                isHolidayTheme={isHolidayTheme}
              />
            )}

            {activeTab === 'community' && (
              <CommunityBoardView
                activeAccount={activeAccount}
                accounts={accounts}
                treats={treats}
                onNavigateTab={(tab) => setActiveTab(tab as any)}
                onOpenTreatDetail={setSelectedTreatForDetail}
                onStartBake={(treat) => setSelectedTreatForBake(treat)}
                onScheduleBakeDate={handleUpdateTreatDate}
                isHolidayTheme={isHolidayTheme}
                firebaseUser={firebaseUser}
              />
            )}

            {activeTab === 'board' && (
              <TreatsShowcaseView
                treats={treats}
                accounts={accounts}
                activeAccount={activeAccount}
                profile={profile}
                plannedCount={plannedCount}
                bakedCount={bakedCount}
                completedBakeCards={completedBakeCards}
                onAddCompletedBakeCard={handleAddCompletedBakeCard}
                onUpdateCompletedBakeCard={handleUpdateCompletedBakeCard}
                onDeleteCompletedBakeCard={handleDeleteCompletedBakeCard}
                onOpenTreatDetail={setSelectedTreatForDetail}
                onStartBake={setSelectedTreatForBake}
                onUpdateStatus={handleUpdateStatus}
                onDuplicate={handleDuplicateTreat}
                onDelete={handleDeleteTreat}
                onUpdateRecipePhoto={handleUpdateRecipePhoto}
                onUpdateTargetGoal={handleUpdateWeeklyGoal}
                onSelectAccount={handleSelectAccount}
                onOpenAccountSwitcher={() => setShowAccountSwitcher(true)}
                onMarkCompleteWithPhoto={(treat) => setTreatForMarkComplete(treat)}
                onNavigateTab={(tab) => setActiveTab(tab as any)}
                isHolidayTheme={isHolidayTheme}
                holidayThemeId={holidayThemeId}
              />
            )}
          </div>
        )}

        {/* Dedicated Play & Story World: Farmer's Kitchen (separate from real-life baking) */}
        {activeTab === 'farm' && (
          <FarmersKitchenView
            accountId={activeAccount?.id || profile.id || 'account-kk'}
            bakerName={activeAccount?.bakerName || profile.bakerName || 'Chef K. K.'}
            isHolidayTheme={isHolidayTheme}
          />
        )}

        {/* Dedicated Play & Story World: Painting Pastries Studio (separate from real-life baking) */}
        {activeTab === 'paint' && (
          <PaintingPastriesView
            accountId={activeAccount?.id || profile.id || 'account-kk'}
            bakerName={activeAccount?.bakerName || profile.bakerName || 'Chef K. K.'}
            bakerAvatar={activeAccount?.avatar || profile.avatar || '👑'}
          />
        )}

        {/* Dedicated Play & Story World: Order Up! Kitchen & Café Game */}
        {activeTab === 'orderup' && (
          <OrderUpGameView
            bakerName={activeAccount?.bakerName || profile.bakerName || 'Chef K. K.'}
            bakerAvatar={activeAccount?.avatar || profile.avatar || '👑'}
            isHolidayTheme={isHolidayTheme}
          />
        )}

      </main>

      {/* 3. Footer */}
      <footer className={`border-t py-7 text-xs no-print transition-colors ${activeTheme.footerSurface}`}>
        <div className="max-w-7xl mx-auto px-4 space-y-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowLogoLightbox(true)}
                title="Tap to view enlarged photo"
                aria-label="View enlarged K. K. Café icon photo"
                className={`w-6 h-6 rounded-full overflow-hidden border shadow-2xs shrink-0 cursor-zoom-in transition-transform hover:scale-110 ${activeTheme.avatarRingBg}`}
              >
                <img
                  src={KK_CAFE_LOGO}
                  alt="K. K.'s Café Treat Planner"
                  className="w-full h-full object-cover"
                />
              </button>
              <span className={`font-bold font-display ${activeTheme.brandTitleText}`}>
                K. K.&apos;s Café Treat Planner {isHolidayTheme && activeTheme.emoji}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeTheme.footerGreeting}</span>
            </div>
            <div className={`text-[11px] font-semibold ${activeTheme.brandSubText}`}>
              {`${activeTheme.holidayWishPrefix}, ${profile.bakerName}! ${activeTheme.emoji}🧁`}
            </div>
          </div>

          {/* App Inquiries & Business Contact */}
          <div className={`border-t pt-5 flex flex-col sm:flex-row items-center justify-between gap-4 ${activeTheme.footerDivider}`}>
            <div className="flex items-center gap-3.5 text-left">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border border-amber-300/90 bg-white shadow-xs p-1 shrink-0">
                <img
                  src="/assets/aistudio/Logo2026AA_59d04415.jpg"
                  alt="AyilaAcademy Inc. Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="leading-snug">
                <span className={`block text-[10px] font-bold uppercase tracking-wider ${activeTheme.inquiryLabel}`}>
                  For App Inquiries
                </span>
                <p className={`text-sm font-bold font-display mt-0.5 ${activeTheme.brandTitleText}`}>
                  N. M. A. Ragland, E. D., L. P. N.
                </p>
                <p className={`text-xs font-semibold ${activeTheme.brandSubText}`}>
                  AyilaAcademy Inc.
                </p>
              </div>
            </div>

            <a
              href="mailto:Ashley70239@gmail.com?subject=App%20Inquiry%20-%20K.%20K.%27s%20Caf%C3%A9%20Treat%20Planner"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border font-semibold text-xs transition-colors shadow-2xs ${activeTheme.inquiryLink}`}
            >
              <Mail className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Ashley70239@gmail.com</span>
            </a>
          </div>
        </div>
      </footer>

      {/* 4. Modals & Drawers */}

      {/* Recipe Detail Modal */}
      {selectedTreatForDetail && (
        <TreatDetailModal
          treat={selectedTreatForDetail}
          onClose={() => setSelectedTreatForDetail(null)}
          onStartBake={(t) => {
            setSelectedTreatForDetail(null);
            setSelectedTreatForBake(t);
          }}
          onUpdateMultiplier={handleUpdateMultiplier}
          onTogglePantryIngredient={handleTogglePantryIngredient}
          onAddReview={handleAddReview}
          isInShoppingList={selectedGroceryTreatIds.includes(selectedTreatForDetail.id)}
          onToggleShoppingList={handleToggleSelectGroceryTreat}
          onUpdateRecipePhoto={handleUpdateRecipePhoto}
          onMarkCompleteWithPhoto={(t) => {
            setSelectedTreatForDetail(null);
            setTreatForMarkComplete(t);
          }}
          onUpdateBakerNotes={handleUpdateBakerNotes}
        />
      )}

      {/* Live Kitchen Bake Mode Modal */}
      {selectedTreatForBake && (
        <BakeModeModal
          treat={selectedTreatForBake}
          onClose={() => setSelectedTreatForBake(null)}
          onCompleteBake={handleCompleteBake}
          onUpdateRecipePhoto={handleUpdateRecipePhoto}
        />
      )}

      {/* Treat Form Modal (Add / Edit Recipe Book Entry) */}
      {showTreatForm && (
        <TreatFormModal
          initialTreat={editingTreat}
          targetInitialDate={targetFormInitialDate}
          onClose={() => {
            setShowTreatForm(false);
            setEditingTreat(null);
          }}
          onSave={handleSaveTreatForm}
        />
      )}

      {/* Profile Settings Modal */}
      {showProfileModal && (
        <ProfileModal
          profile={profile}
          activeAccount={activeAccount}
          onClose={() => setShowProfileModal(false)}
          onSave={handleSaveProfile}
          onOpenAccountSwitcher={() => setShowAccountSwitcher(true)}
          onEditKkAccount={handleEditKkProfile}
          onResetStudio={handleResetStudio}
          onResetActiveAccount={handleResetActiveAccount}
          isHolidayTheme={isHolidayTheme}
          holidayThemeId={holidayThemeId}
          onSelectHolidayTheme={handleSelectHolidayTheme}
          snowfallEnabled={snowfallEnabled}
          onToggleSnowfall={handleToggleSnowfall}
          bakedCount={treats.reduce((acc, t) => acc + (t.bakeCount || (t.status === 'baked' ? 1 : 0)), 0)}
          completedCardsCount={completedBakeCards.length}
          plannedCount={treats.filter((t) => t.status === 'planned' || t.status === 'ready').length}
          bestGameScore={loadScoreboard()[0]?.score || 0}
          onExportBackup={handleExportFamilyBackup}
          onImportBackup={handleImportFamilyBackup}
        />
      )}

      {/* Account Switcher & Visitor Profiles Modal */}
      {showAccountSwitcher && (
        <AccountSwitcherModal
          accounts={accounts}
          activeAccountId={activeAccountId}
          onSelectAccount={handleSelectAccount}
          onCreateAccount={handleCreateAccount}
          onUpdateAccount={handleUpdateAccount}
          onDeleteAccount={handleDeleteAccount}
          onClose={() => setShowAccountSwitcher(false)}
          firebaseUser={firebaseUser}
          isFirebaseAdmin={isFirebaseAdmin}
          onGoogleSignIn={handleGoogleSignIn}
          onGoogleSignOut={handleGoogleSignOut}
          authLoading={authLoading}
          authError={authError}
        />
      )}

      {/* Chef Sparkle AI Advisor Drawer */}
      <ChefSparkleAssistant
        isOpen={isAdvisorOpen}
        onClose={() => setIsAdvisorOpen(false)}
        currentTreat={selectedTreatForDetail}
        isHolidayTheme={isHolidayTheme}
        bakerName={profile.bakerName}
      />

      {/* Baking Notifications & Alerts Drawer */}
      <BakingNotificationsDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        treats={treats}
        onStartBake={setSelectedTreatForBake}
        onOpenTreatDetail={setSelectedTreatForDetail}
        onNavigateTab={(tab) => {
          setActiveTab(tab);
          setIsNotificationsOpen(false);
        }}
        onMarkCompleteWithPhoto={(t) => {
          setIsNotificationsOpen(false);
          setTreatForMarkComplete(t);
        }}
        onDismissAlert={handleDismissAlert}
      />

      {/* Dedicated Mark Complete with Photo Cover Modal */}
      {treatForMarkComplete && (
        <MarkCompleteWithPhotoModal
          treat={treatForMarkComplete}
          isOpen={!!treatForMarkComplete}
          onClose={() => setTreatForMarkComplete(null)}
          onConfirmComplete={handleConfirmCompleteWithPhoto}
        />
      )}

      {/* Offline Status & Reconnection Indicator */}
      <OfflineIndicator />

      {/* Hall of Fame Scoreboard Modal */}
      <ScoreboardModal
        isOpen={showScoreboardModal}
        onClose={() => setShowScoreboardModal(false)}
        onPlayGame={() => setActiveTab('game')}
        activeBakerName={activeAccount?.bakerName || profile.bakerName}
      />

      {/* Share K. K. Café App Modal */}
      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        bakerName={profile.bakerName}
      />

      {/* Enlarged App Icon Photo Lightbox */}
      {showLogoLightbox &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="K. K. Café App Icon Photo"
            onClick={() => setShowLogoLightbox(false)}
            className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-md max-h-[90dvh] flex flex-col rounded-3xl p-3 sm:p-4 shadow-2xl border-2 overflow-hidden bg-white ${activeTheme.calendarBannerRing}`}
            >
              {/* Always-visible Top Bar with Close X Button */}
              <div className="flex items-center justify-between gap-2 pb-2.5 shrink-0">
                <div className="min-w-0">
                  <h2 className={`text-base sm:text-lg font-extrabold font-display leading-tight truncate ${activeTheme.brandTitleText}`}>
                    K. K.&apos;s Café {isHolidayTheme && activeTheme.emoji}
                  </h2>
                  <p className={`text-xs truncate ${activeTheme.brandSubText}`}>
                    Official App Icon Photo
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowLogoLightbox(false);
                  }}
                  aria-label="Close enlarged photo"
                  className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center shadow-md transition-transform hover:scale-105 active:scale-95 cursor-pointer ${activeTheme.primarySolidBtn}`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Viewport-safe Enlarged Photo (tap photo to close as well) */}
              <div
                onClick={() => setShowLogoLightbox(false)}
                title="Tap photo to close"
                className="flex-1 min-h-0 flex items-center justify-center rounded-2xl overflow-hidden bg-stone-100 shadow-inner cursor-zoom-out"
              >
                <img
                  src={KK_CAFE_LOGO}
                  alt="K. K.'s Café Icon Photo"
                  className="max-h-[58dvh] w-full h-auto object-contain select-none"
                />
              </div>

              {/* Always-visible Bottom Close Button */}
              <div className="pt-3 flex items-center justify-between gap-3 shrink-0">
                <span className={`text-[11px] font-medium ${activeTheme.brandSubText}`}>
                  Tap anywhere outside or Close to return
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowLogoLightbox(false);
                  }}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 shadow-xs hover:opacity-95 ${activeTheme.activeNavBtn}`}
                >
                  Close Photo
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}


