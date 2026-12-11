import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  Send, 
  Heart, 
  Sparkles, 
  Crown, 
  Users, 
  Trash2, 
  Plus, 
  Pin, 
  Check, 
  Mail, 
  Cookie, 
  Flame, 
  Star,
  RefreshCw,
  ArrowLeft,
  MessageCircle,
  ThumbsUp,
  Inbox,
  Calendar,
  Clock,
  X,
  ArrowRight
} from 'lucide-react';
import { User } from 'firebase/auth';
import { BakerAccount } from '../utils/storage';
import { Treat } from '../types/treat';
import { KK_CAFE_LOGO, HOLIDAY_HERO_BANNER, NATURAL_HERO_BANNER } from '../constants/assets';
import {
  createCloudCommunityPost,
  likeCloudCommunityPost,
  deleteCloudCommunityPost,
  subscribeCloudCommunityPosts,
} from '../utils/firestoreSync';

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorRole: string;
  content: string;
  category: 'general' | 'announcement' | 'recipe-request' | 'cheer';
  treatTag?: string;
  bakerTag?: string;
  bakerTagAvatar?: string;
  targetBakerId?: string;
  bakerTags?: string[];
  bakerTagAvatars?: string[];
  targetBakerIds?: string[];
  pinned?: boolean;
  likes: number;
  likedBy: string[];
  date: string;
  timestamp: number;
}

export interface GuestContactMessage {
  id: string;
  name: string;
  emailOrContact?: string;
  message: string;
  favoriteTreat?: string;
  emoji: string;
  date: string;
  timestamp: number;
  status?: 'new' | 'read' | 'replied';
}

interface CommunityBoardViewProps {
  activeAccount: BakerAccount;
  accounts: BakerAccount[];
  treats: Treat[];
  onNavigateTab: (tab: string) => void;
  onOpenTreatDetail?: (treat: Treat) => void;
  onStartBake?: (treat: Treat) => void;
  onScheduleBakeDate?: (treatId: string, date: string, time?: string, occasion?: string) => void;
  isHolidayTheme?: boolean;
  firebaseUser?: User | null;
}

export const CommunityBoardView: React.FC<CommunityBoardViewProps> = ({
  activeAccount,
  accounts,
  treats,
  onNavigateTab,
  onOpenTreatDetail,
  onStartBake,
  onScheduleBakeDate,
  isHolidayTheme = true,
  firebaseUser,
}) => {
  const [boardTab, setBoardTab] = useState<'board' | 'guest_contact'>('board');
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [guestMessages, setGuestMessages] = useState<GuestContactMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // New Post Form State (For Profiled Bakers)
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostCategory, setNewPostCategory] = useState<'general' | 'announcement' | 'recipe-request' | 'cheer'>('general');
  const [newPostTreatTag, setNewPostTreatTag] = useState('');
  const [newPostBakerTags, setNewPostBakerTags] = useState<string[]>([]);
  const [customBakerInput, setCustomBakerInput] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  // Board Filter State
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterBakerTag, setFilterBakerTag] = useState<string>('all');

  // "I'll Bake" Acceptance & Planning Modal State
  const [bakeModalPost, setBakeModalPost] = useState<CommunityPost | null>(null);
  const [bakeModalTreatId, setBakeModalTreatId] = useState<string>('');
  const [bakeActionChoice, setBakeActionChoice] = useState<'schedule' | 'now'>('schedule');
  const [bakeModalDate, setBakeModalDate] = useState<string>('');
  const [bakeModalTime, setBakeModalTime] = useState<string>('14:00');
  const [bakeModalOccasion, setBakeModalOccasion] = useState<string>('');

  // Quick date helper for scheduling shortcuts
  const getQuickDate = (type: 'today' | 'tomorrow' | 'saturday' | 'sunday') => {
    const d = new Date();
    if (type === 'today') {
      return d.toISOString().split('T')[0];
    }
    if (type === 'tomorrow') {
      d.setDate(d.getDate() + 1);
      return d.toISOString().split('T')[0];
    }
    if (type === 'saturday') {
      const day = d.getDay();
      const diff = (6 - day + 7) % 7 || 7;
      d.setDate(d.getDate() + diff);
      return d.toISOString().split('T')[0];
    }
    if (type === 'sunday') {
      const day = d.getDay();
      const diff = (7 - day + 7) % 7 || 7;
      d.setDate(d.getDate() + diff);
      return d.toISOString().split('T')[0];
    }
    return d.toISOString().split('T')[0];
  };

  // Build a complete directory of all known bakers so NO bakers are ever missing from the list
  const allDiscoveredBakers = React.useMemo(() => {
    const map = new Map<string, { id: string; name: string; avatar: string; role: string }>();

    // 1. From accounts prop
    (accounts || []).forEach((acc) => {
      const key = acc.bakerName.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          id: acc.id,
          name: acc.bakerName,
          avatar: acc.avatar || (acc.isOwner ? '👑' : '🧁'),
          role: acc.role || 'baker',
        });
      }
    });

    // 2. Discover from existing posts so historical bakers always appear
    posts.forEach((p) => {
      if (p.authorName) {
        const key = p.authorName.trim().toLowerCase();
        if (!map.has(key)) {
          map.set(key, {
            id: p.authorId || `discovered-${key}`,
            name: p.authorName,
            avatar: p.authorAvatar || '🧁',
            role: p.authorRole || 'baker',
          });
        }
      }
      if (Array.isArray(p.bakerTags)) {
        p.bakerTags.forEach((name, idx) => {
          const key = name.trim().toLowerCase();
          if (!map.has(key)) {
            map.set(key, {
              id: p.targetBakerIds?.[idx] || `discovered-${key}`,
              name,
              avatar: p.bakerTagAvatars?.[idx] || '👩‍🍳',
              role: 'baker',
            });
          }
        });
      } else if (p.bakerTag) {
        p.bakerTag.split(',').forEach((namePart) => {
          const clean = namePart.trim();
          if (clean) {
            const key = clean.toLowerCase();
            if (!map.has(key)) {
              map.set(key, {
                id: p.targetBakerId || `discovered-${key}`,
                name: clean,
                avatar: p.bakerTagAvatar || '👩‍🍳',
                role: 'baker',
              });
            }
          }
        });
      }
    });

    return Array.from(map.values());
  }, [accounts, posts]);

  // Guest Contact Form State
  const [guestName, setGuestName] = useState(activeAccount.role === 'guest' ? '' : activeAccount.bakerName);
  const [guestContactInfo, setGuestContactInfo] = useState('');
  const [guestNote, setGuestNote] = useState('');
  const [guestFavoriteTreat, setGuestFavoriteTreat] = useState(treats[0]?.title || '');
  const [guestEmoji, setGuestEmoji] = useState('💌');
  const [isSendingGuestNote, setIsSendingGuestNote] = useState(false);
  const [guestSentSuccess, setGuestSentSuccess] = useState(false);

  // Fetch Board Posts
  const fetchBoardPosts = async () => {
    try {
      const res = await fetch('/api/communication-board');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.posts)) {
          setPosts(data.posts);
        }
      }
    } catch (err) {
      console.warn('Could not fetch community posts:', err);
    }
  };

  // Fetch Guest Messages
  const fetchGuestMessages = async () => {
    try {
      const res = await fetch('/api/guest-messages');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.messages)) {
          setGuestMessages(data.messages);
        }
      }
    } catch (err) {
      console.warn('Could not fetch guest messages:', err);
    }
  };

  const reloadAll = async () => {
    setIsLoading(true);
    await Promise.all([fetchBoardPosts(), fetchGuestMessages()]);
    setIsLoading(false);
  };

  useEffect(() => {
    reloadAll();
    const interval = setInterval(reloadAll, 6000);
    return () => clearInterval(interval);
  }, []);

  // Subscribe to permanent Firestore Community Board posts when signed in with Google
  useEffect(() => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const unsubscribe = subscribeCloudCommunityPosts((cloudPosts) => {
      if (cloudPosts.length === 0) return;
      setPosts((prev) => {
        const map = new Map<string, CommunityPost>();
        prev.forEach((p) => map.set(p.id, p));
        cloudPosts.forEach((cp) => {
          const existing = map.get(cp.id);
          map.set(cp.id, {
            id: cp.id,
            authorId: existing?.authorId || cp.ownerUid || 'cloud-baker',
            authorName: cp.authorName,
            authorAvatar: cp.authorAvatar,
            authorRole: cp.authorRole,
            content: cp.message,
            category: cp.category,
            treatTag: existing?.treatTag,
            bakerTag: existing?.bakerTag,
            bakerTagAvatar: existing?.bakerTagAvatar,
            targetBakerId: existing?.targetBakerId,
            bakerTags: existing?.bakerTags,
            bakerTagAvatars: existing?.bakerTagAvatars,
            targetBakerIds: existing?.targetBakerIds,
            pinned: existing?.pinned,
            likes: Math.max(existing?.likes || 0, cp.likes),
            likedBy: existing?.likedBy || [],
            date:
              existing?.date ||
              new Date(cp.createdAtMs).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              }),
            timestamp: existing?.timestamp || cp.createdAtMs,
          });
        });
        return Array.from(map.values()).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      });
    });
    return () => unsubscribe();
  }, [firebaseUser]);

  // Post to Community Board
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;
    setIsPosting(true);

    const resolvedTags: string[] = [];
    const resolvedAvatars: string[] = [];
    const resolvedIds: string[] = [];

    newPostBakerTags.forEach((tag) => {
      const found = allDiscoveredBakers.find(
        (b) => b.id === tag || b.name.toLowerCase() === tag.toLowerCase()
      );
      if (found) {
        resolvedTags.push(found.name);
        resolvedAvatars.push(found.avatar);
        resolvedIds.push(found.id);
      } else {
        resolvedTags.push(tag);
        resolvedAvatars.push('👩‍🍳');
        resolvedIds.push(`custom-${tag}`);
      }
    });

    const bakerTag = resolvedTags.length > 0 ? resolvedTags.join(', ') : undefined;
    const bakerTagAvatar = resolvedAvatars.length > 0 ? resolvedAvatars[0] : undefined;
    const targetBakerId = resolvedIds.length > 0 ? resolvedIds[0] : undefined;

    try {
      const postId = `post-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const res = await fetch('/api/communication-board', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: postId,
          authorId: activeAccount.id,
          authorName: activeAccount.bakerName,
          authorAvatar: activeAccount.avatar || '🧁',
          authorRole: activeAccount.role,
          content: newPostContent.trim(),
          category: newPostCategory,
          treatTag: newPostTreatTag || undefined,
          bakerTag,
          bakerTagAvatar,
          targetBakerId,
          bakerTags: resolvedTags.length > 0 ? resolvedTags : undefined,
          bakerTagAvatars: resolvedAvatars.length > 0 ? resolvedAvatars : undefined,
          targetBakerIds: resolvedIds.length > 0 ? resolvedIds : undefined,
        }),
      });
      let createdId = postId;
      if (res.ok) {
        const data = await res.json();
        if (data.posts) {
          setPosts(data.posts);
          if (data.post?.id) createdId = data.post.id;
        }
      }
      if (firebaseUser && firebaseUser.emailVerified) {
        await createCloudCommunityPost(
          {
            id: createdId,
            authorName: activeAccount.bakerName,
            authorAvatar: activeAccount.avatar || '🧁',
            authorRole: activeAccount.role || 'family',
            category: newPostCategory,
            message: newPostContent.trim(),
          },
          firebaseUser
        );
      }
      setNewPostContent('');
      setNewPostTreatTag('');
      setNewPostBakerTags([]);
      setCustomBakerInput('');
      const successMsg = resolvedTags.length > 0 && newPostCategory === 'recipe-request'
        ? `Bake request sent to ${resolvedTags.join(' & ')}!`
        : 'Message posted to the Community Board!';
      setFeedback(successMsg);
      setTimeout(() => setFeedback(null), 3500);
    } catch (err) {
      console.error('Error posting to board', err);
    } finally {
      setIsPosting(false);
    }
  };

  // Open modal when clicking "I'll Bake"
  const handleOpenBakeModal = (post: CommunityPost) => {
    setBakeModalPost(post);
    let matched = treats.find(
      (t) => t.title.toLowerCase().trim() === post.treatTag?.toLowerCase().trim()
    );
    if (!matched && post.treatTag) {
      matched = treats.find((t) =>
        t.title.toLowerCase().includes(post.treatTag!.toLowerCase().trim())
      );
    }
    if (!matched && treats.length > 0) {
      matched = treats[0];
    }
    setBakeModalTreatId(matched ? matched.id : treats[0]?.id || '');
    setBakeModalDate(getQuickDate('tomorrow'));
    setBakeModalTime('14:00');
    setBakeModalOccasion(`Bake request from ${post.authorName}`);
    setBakeActionChoice('schedule');
  };

  // Immediate Kitchen Bake Now
  const handleConfirmBakeNow = (treatToBake: Treat) => {
    if (bakeModalPost && !bakeModalPost.likedBy?.includes(activeAccount.id)) {
      handleToggleLike(bakeModalPost.id);
    }
    setFeedback(`🔥 Heating up the oven! Launching Live Kitchen Bake Mode for ${treatToBake.title}...`);
    setTimeout(() => setFeedback(null), 3500);
    setBakeModalPost(null);
    if (onStartBake) {
      onStartBake(treatToBake);
    } else if (onOpenTreatDetail) {
      onOpenTreatDetail(treatToBake);
    }
  };

  // Schedule on Bake Calendar
  const handleConfirmScheduleBake = (treatToBake: Treat) => {
    if (!bakeModalDate) {
      alert('Please choose a date to bake.');
      return;
    }
    if (bakeModalPost && !bakeModalPost.likedBy?.includes(activeAccount.id)) {
      handleToggleLike(bakeModalPost.id);
    }
    if (onScheduleBakeDate) {
      onScheduleBakeDate(
        treatToBake.id,
        bakeModalDate,
        bakeModalTime || '14:00',
        bakeModalOccasion || `Bake request for ${bakeModalPost?.authorName || 'K. K. Café'}`
      );
    }
    setFeedback(`📅 Scheduled ${treatToBake.title} for ${bakeModalDate}! Opening Bake Calendar...`);
    setTimeout(() => setFeedback(null), 3500);
    setBakeModalPost(null);
    onNavigateTab('calendar');
  };

  // Legacy fallback alias
  const handleAcceptBakeRequest = (post: CommunityPost) => {
    handleOpenBakeModal(post);
  };

  // Toggle Like on Post
  const handleToggleLike = async (postId: string) => {
    try {
      const targetPost = posts.find((p) => p.id === postId);
      const alreadyLiked = targetPost?.likedBy?.includes(activeAccount.id);
      if (!alreadyLiked && firebaseUser && firebaseUser.emailVerified) {
        likeCloudCommunityPost(postId).catch(() => {});
      }
      const res = await fetch('/api/communication-board/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId,
          accountId: activeAccount.id,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.posts) setPosts(data.posts);
      }
    } catch (err) {
      console.error('Error liking post', err);
    }
  };

  // Delete Community Post
  const handleDeletePost = async (postId: string) => {
    if (!confirm('Remove this message from the board?')) return;
    try {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      if (firebaseUser && firebaseUser.emailVerified) {
        deleteCloudCommunityPost(postId).catch(() => {});
      }
      const res = await fetch(`/api/communication-board/${postId}`, { method: 'DELETE' });
      if (res.ok) {
        const data = await res.json();
        if (data.posts) setPosts(data.posts);
      }
    } catch (err) {
      console.error('Error deleting post', err);
    }
  };

  // Submit Guest Contact Note
  const handleSubmitGuestMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestNote.trim()) return;
    setIsSendingGuestNote(true);
    try {
      const res = await fetch('/api/guest-messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: guestName.trim(),
          emailOrContact: guestContactInfo.trim(),
          message: guestNote.trim(),
          favoriteTreat: guestFavoriteTreat,
          emoji: guestEmoji,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.messages) setGuestMessages(data.messages);
        setGuestSentSuccess(true);
        setGuestNote('');
        setTimeout(() => setGuestSentSuccess(false), 6000);
      }
    } catch (err) {
      console.error('Error sending guest message', err);
    } finally {
      setIsSendingGuestNote(false);
    }
  };

  // Delete Guest Message (owners only)
  const handleDeleteGuestMessage = async (msgId: string) => {
    if (!confirm('Dismiss this visitor message?')) return;
    try {
      const res = await fetch(`/api/guest-messages/${msgId}`, { method: 'DELETE' });
      if (res.ok) {
        const data = await res.json();
        if (data.messages) setGuestMessages(data.messages);
      }
    } catch (err) {
      console.error('Error deleting guest message', err);
    }
  };

  const isOwnerOrCoOwner = 
    activeAccount.isOwner === true || 
    activeAccount.role === 'owner' || 
    activeAccount.role === 'co-owner' || 
    activeAccount.id === 'account-kk' || 
    activeAccount.id === 'account-ashley';

  const isGuest = activeAccount.role === 'guest' || activeAccount.id === 'account-guest';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      
      {/* 1. Top Breadcrumb & Navigation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigateTab('recipes')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-stone-50 active:bg-stone-100 text-stone-800 font-bold rounded-xl text-xs border border-stone-200 shadow-2xs transition-colors cursor-pointer w-fit"
        >
          <ArrowLeft className="w-4 h-4 text-pink-600" />
          <span>← Back to Recipe Book</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={reloadAll}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-white hover:bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-700 shadow-2xs transition-colors cursor-pointer"
            title="Refresh latest messages"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-pink-600 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Sync Board</span>
          </button>
        </div>
      </div>

      {/* 2. Hero Banner */}
      <div className={`relative overflow-hidden rounded-3xl text-white p-6 sm:p-7 shadow-sm transition-all ${
        isHolidayTheme
          ? 'bg-gradient-to-br from-[#0d3b2e] via-[#5c1625] to-[#124232] border-2 border-amber-300/45'
          : 'bg-gradient-to-br from-[#4a2617] via-[#7e2449] to-[#b82562] border-2 border-amber-300/55'
      }`}>
        <img
          src={isHolidayTheme ? HOLIDAY_HERO_BANNER : NATURAL_HERO_BANNER}
          alt={isHolidayTheme ? 'Holiday Bakery' : "K. K.'s Café Bakery"}
          className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-overlay pointer-events-none"
        />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`relative w-16 h-16 rounded-2xl border-2 shadow-md shrink-0 ${
              isHolidayTheme
                ? 'border-amber-300 ring-2 ring-rose-400/55 bg-[#0d3b2e]'
                : 'border-amber-300 ring-2 ring-pink-300/60 bg-[#4a2617]'
            }`}>
              <div className="w-full h-full rounded-[14px] overflow-hidden">
                <img src={KK_CAFE_LOGO} alt="K. K.'s Café Logo" className="w-full h-full object-cover" />
              </div>
              {isHolidayTheme && (
                <span className="absolute -top-2 -right-2 text-base select-none drop-shadow-xs">
                  🎅
                </span>
              )}
            </div>
            <div>
              <span className="text-[11px] font-bold text-amber-200 uppercase tracking-wider block">
                {isHolidayTheme ? "🎄 K. K.'s Café Holiday Community & Visitor Desk" : "K. K.'s Café Community & Visitor Desk"}
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold font-display tracking-tight text-white">
                {isHolidayTheme ? 'Holiday Communication Board & Contact Us 🎄' : 'Communication Board & Contact Us'}
              </h1>
              <p className={`text-xs mt-0.5 max-w-xl ${isHolidayTheme ? 'text-amber-100/90' : 'text-[#ffe8f0]'}`}>
                {isHolidayTheme
                  ? 'Chat, share holiday bake ideas, leave notes for Chef K. K. & Ashley, and connect with other bakers!'
                  : 'Chat, share bake ideas, leave notes for Chef K. K. & Ashley, and connect with other bakers!'}
              </p>
            </div>
          </div>

          {/* Active Account Pill */}
          <div className="flex items-center gap-2 bg-white/15 backdrop-blur-xs px-3.5 py-1.5 rounded-2xl border border-white/20 text-xs text-white">
            <span className="text-base">{activeAccount.avatar || '🧁'}</span>
            <div className="leading-tight">
              <span className="block font-bold">{activeAccount.bakerName}</span>
              <span className="text-[10px] text-amber-200 capitalize">{activeAccount.role}</span>
            </div>
          </div>
        </div>

        {/* Tab Switcher Pills */}
        <div className="relative z-10 mt-6 pt-4 border-t border-white/20 flex items-center gap-2">
          <button
            onClick={() => setBoardTab('board')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              boardTab === 'board'
                ? (isHolidayTheme ? 'bg-white text-emerald-950 shadow-md font-extrabold' : 'bg-white text-[#3b2014] shadow-md font-extrabold')
                : 'bg-white/20 hover:bg-white/30 text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>💬 Baker Communication Board</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
              isHolidayTheme ? 'bg-emerald-100 text-emerald-950' : 'bg-pink-100 text-[#6b2142]'
            }`}>
              {posts.length}
            </span>
          </button>

          <button
            onClick={() => setBoardTab('guest_contact')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              boardTab === 'guest_contact'
                ? (isHolidayTheme ? 'bg-white text-emerald-950 shadow-md font-extrabold' : 'bg-white text-[#3b2014] shadow-md font-extrabold')
                : 'bg-white/20 hover:bg-white/30 text-white'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>💌 Contact Us &amp; Guest Box</span>
            {guestMessages.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-300 text-[#3b2014] font-mono font-bold">
                {guestMessages.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-4 py-2.5 rounded-2xl flex items-center justify-between text-xs font-bold animate-in fade-in shadow-2xs">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{feedback}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-emerald-700 hover:text-emerald-900 cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* =================================================================== */}
      {/* VIEW A: BAKER COMMUNICATION BOARD (FOR PROFILES & COMMUNITY)        */}
      {/* =================================================================== */}
      {boardTab === 'board' && (
        <div className="space-y-6">
          
          {/* Post Composer Box */}
          <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">{activeAccount.avatar || '🧁'}</span>
                <div>
                  <h3 className="text-sm font-bold text-stone-900 font-display">
                    Leave a Message on the Café Board
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    Posting as <strong>{activeAccount.bakerName}</strong> · Visible to all bakers and visitors
                  </p>
                </div>
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 text-xs">
                {[
                  { id: 'general', label: '💬 General', color: 'bg-stone-100 text-stone-700' },
                  { id: 'announcement', label: '📢 Announcement', color: 'bg-amber-100 text-amber-900' },
                  { id: 'recipe-request', label: '🧁 Bake Request', color: 'bg-pink-100 text-pink-900' },
                  { id: 'cheer', label: '⭐ Baker Cheer', color: 'bg-emerald-100 text-emerald-900' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setNewPostCategory(cat.id as any)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      newPostCategory === cat.id
                        ? `${cat.color} font-bold ring-2 ring-pink-400`
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Bake Request Helper Hint */}
            {newPostCategory === 'recipe-request' && (
              <div className="p-2.5 bg-pink-50 border border-pink-200 rounded-2xl flex items-center gap-2 text-xs text-pink-900 animate-in fade-in">
                <span className="text-base">🧁</span>
                <span>
                  <strong>Send a Bake Request:</strong> Tag a specific baker and recipe below so they know what sweet treat you're craving!
                </span>
              </div>
            )}

            <form onSubmit={handleCreatePost} className="space-y-3">
              <textarea
                rows={3}
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder={
                  newPostCategory === 'recipe-request'
                    ? newPostBakerTags.length > 0
                      ? `Write your bake request to ${newPostBakerTags.join(', ')}... (e.g. "Could you bake your famous chocolate fudge cake this Saturday?")`
                      : "Ask one or multiple bakers to make a treat! Select bakers below (e.g., 'Chef K. K. & Ashley, could you please bake Crown Cherry Cupcakes this Saturday?')"
                    : newPostCategory === 'cheer'
                    ? "Cheer on fellow bakers! (e.g., 'Ashley & K.K., your cupcakes were amazing!')"
                    : newPostCategory === 'announcement'
                    ? "Share a kitchen update, milestone, or special bakery announcement..."
                    : "What are you baking? Have a question for Chef K. K., Ashley, or C.J.? Share your thoughts with the studio!"
                }
                className="w-full text-xs sm:text-sm p-3.5 rounded-2xl border border-stone-300 focus:outline-hidden focus:border-pink-500 focus:ring-2 focus:ring-pink-200 leading-relaxed bg-stone-50/50"
              />

              {/* Multi-Baker Selection Area */}
              <div className="space-y-2 pt-1 border-t border-stone-100">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-[11px] text-stone-600 font-bold flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-pink-600" />
                    <span>
                      Select Bakers to Tag ({newPostBakerTags.length}{newPostBakerTags.length === 1 ? ' baker' : ' bakers'} selected):
                    </span>
                  </span>

                  <div className="flex items-center gap-2 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setNewPostBakerTags(allDiscoveredBakers.map((b) => b.name))}
                      className="text-pink-600 hover:text-pink-800 font-bold underline cursor-pointer"
                    >
                      Select All
                    </button>
                    <span className="text-stone-300">·</span>
                    <button
                      type="button"
                      onClick={() => setNewPostBakerTags([])}
                      className="text-stone-400 hover:text-stone-600 cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                {/* Baker Multi-Select Toggle Chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {allDiscoveredBakers.map((b) => {
                    const isSelected = newPostBakerTags.includes(b.name) || newPostBakerTags.includes(b.id);
                    return (
                      <button
                        key={b.id + b.name}
                        type="button"
                        onClick={() => {
                          setNewPostBakerTags((prev) =>
                            isSelected
                              ? prev.filter((n) => n !== b.name && n !== b.id)
                              : [...prev, b.name]
                          );
                        }}
                        className={`px-2.5 py-1 rounded-xl text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 border ${
                          isSelected
                            ? 'bg-pink-100 text-pink-950 border-pink-400 font-bold ring-2 ring-pink-300 shadow-2xs'
                            : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        <span className="text-sm">{b.avatar}</span>
                        <span>{b.name}</span>
                        {isSelected ? (
                          <Check className="w-3 h-3 text-pink-700 stroke-[3]" />
                        ) : (
                          <span className="text-[10px] text-stone-400 font-bold">+</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Inline Add Any Missing Baker */}
                <div className="flex items-center gap-1.5 pt-0.5">
                  <input
                    type="text"
                    value={customBakerInput}
                    onChange={(e) => setCustomBakerInput(e.target.value)}
                    placeholder="+ Tag any other baker by name..."
                    className="text-xs px-2.5 py-1 rounded-lg border border-stone-200 bg-white focus:outline-hidden focus:border-pink-500 w-52"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const val = customBakerInput.trim();
                        if (val && !newPostBakerTags.includes(val)) {
                          setNewPostBakerTags((prev) => [...prev, val]);
                          setCustomBakerInput('');
                        }
                      }
                    }}
                  />
                  {customBakerInput.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        const val = customBakerInput.trim();
                        if (val && !newPostBakerTags.includes(val)) {
                          setNewPostBakerTags((prev) => [...prev, val]);
                          setCustomBakerInput('');
                        }
                      }}
                      className="px-2.5 py-1 bg-pink-600 hover:bg-pink-700 text-white rounded-lg text-xs font-bold cursor-pointer shadow-2xs"
                    >
                      Add Baker
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap items-center gap-3 text-xs w-full sm:w-auto">
                  {/* Tag Treat Selector */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-stone-500 font-semibold whitespace-nowrap flex items-center gap-1">
                      <Cookie className="w-3.5 h-3.5 text-amber-600" />
                      Tag Treat:
                    </span>
                    <select
                      value={newPostTreatTag}
                      onChange={(e) => setNewPostTreatTag(e.target.value)}
                      className="p-1.5 rounded-xl border border-stone-200 text-xs bg-white text-stone-700 focus:outline-hidden font-medium"
                    >
                      <option value="">(None / General Chat)</option>
                      {treats.map((t) => (
                        <option key={t.id} value={t.title}>
                          {t.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {newPostBakerTags.length > 0 && (
                    <span className="text-[11px] text-pink-700 font-semibold bg-pink-50 border border-pink-200 px-2.5 py-0.5 rounded-lg">
                      Tagged: {newPostBakerTags.join(', ')}
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isPosting || !newPostContent.trim()}
                  className="px-5 py-2.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-xs transition-all flex items-center gap-2 cursor-pointer w-full sm:w-auto justify-center"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {isPosting
                      ? 'Posting...'
                      : newPostCategory === 'recipe-request'
                      ? newPostBakerTags.length > 1
                        ? `Send Bake Request to ${newPostBakerTags.length} Bakers`
                        : 'Send Bake Request'
                      : 'Post Message to Board'}
                  </span>
                </button>
              </div>
            </form>
          </div>

          {/* Posts Filter Header */}
          <div className="bg-white rounded-2xl border border-stone-200 p-3 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none text-xs">
              {[
                { id: 'all', label: `All (${posts.length})` },
                { id: 'recipe-request', label: `🧁 Bake Requests (${posts.filter((p) => p.category === 'recipe-request').length})` },
                { id: 'announcement', label: `📢 Announcements (${posts.filter((p) => p.category === 'announcement').length})` },
                { id: 'general', label: `💬 General (${posts.filter((p) => p.category === 'general').length})` },
                { id: 'cheer', label: `⭐ Cheers (${posts.filter((p) => p.category === 'cheer').length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilterCategory(tab.id)}
                  className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap text-xs transition-all cursor-pointer ${
                    filterCategory === tab.id
                      ? 'bg-pink-600 text-white shadow-2xs'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Filter by Tagged Baker Dropdown */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-stone-500 font-semibold whitespace-nowrap">Filter Baker:</span>
              <select
                value={filterBakerTag}
                onChange={(e) => setFilterBakerTag(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-stone-200 text-xs bg-stone-50 text-stone-700 font-medium focus:outline-hidden"
              >
                <option value="all">All Bakers</option>
                <option value="for-me">
                  🎯 Tagged for Me (
                  {
                    posts.filter((p) => {
                      return (
                        (p.targetBakerIds && p.targetBakerIds.includes(activeAccount.id)) ||
                        (p.bakerTags && p.bakerTags.some((t) => t.toLowerCase() === activeAccount.bakerName.toLowerCase())) ||
                        p.targetBakerId === activeAccount.id ||
                        p.bakerTag?.toLowerCase().includes(activeAccount.bakerName.toLowerCase())
                      );
                    }).length
                  }
                  )
                </option>
                {allDiscoveredBakers.map((acc) => (
                  <option key={acc.id + acc.name} value={acc.name}>
                    {acc.avatar || '🧁'} {acc.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Posts Feed */}
          {(() => {
            const filteredPosts = posts.filter((post) => {
              if (filterCategory !== 'all' && post.category !== filterCategory) {
                return false;
              }
              if (filterBakerTag === 'for-me') {
                return (
                  (post.targetBakerIds && post.targetBakerIds.includes(activeAccount.id)) ||
                  (post.bakerTags && post.bakerTags.some((t) => t.toLowerCase() === activeAccount.bakerName.toLowerCase())) ||
                  post.targetBakerId === activeAccount.id ||
                  post.bakerTag?.toLowerCase().includes(activeAccount.bakerName.toLowerCase())
                );
              }
              if (filterBakerTag !== 'all') {
                const targetLower = filterBakerTag.toLowerCase();
                const hasInTags = Array.isArray(post.bakerTags) && post.bakerTags.some((t) => t.toLowerCase() === targetLower);
                const hasInSingle = post.bakerTag && post.bakerTag.toLowerCase().includes(targetLower);
                const hasInIds = Array.isArray(post.targetBakerIds) && post.targetBakerIds.includes(filterBakerTag);
                return hasInTags || hasInSingle || hasInIds || post.targetBakerId === filterBakerTag;
              }
              return true;
            });

            return (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between text-xs text-stone-600 px-1">
                  <span className="font-bold">
                    Community Messages ({filteredPosts.length}{filteredPosts.length !== posts.length ? ` of ${posts.length}` : ''})
                  </span>
                  <span>All updates sync live across devices</span>
                </div>

                {filteredPosts.length === 0 ? (
                  <div className="p-12 text-center bg-white rounded-3xl border border-stone-200 space-y-2">
                    <MessageSquare className="w-10 h-10 text-stone-300 mx-auto" />
                    <h4 className="font-bold text-stone-700">No board messages match this filter</h4>
                    <p className="text-xs text-stone-500">
                      Try selecting "All" or be the first to post a bake request tagging another baker!
                    </p>
                    {(filterCategory !== 'all' || filterBakerTag !== 'all') && (
                      <button
                        onClick={() => {
                          setFilterCategory('all');
                          setFilterBakerTag('all');
                        }}
                        className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 rounded-lg text-xs font-bold text-stone-700 cursor-pointer mt-2"
                      >
                        Reset Filters
                      </button>
                    )}
                  </div>
                ) : (
                  filteredPosts.map((post) => {
                    const isLiked = post.likedBy?.includes(activeAccount.id);
                    const canDelete = isOwnerOrCoOwner || post.authorId === activeAccount.id;
                    const isTargetedToMe =
                      (post.targetBakerIds && post.targetBakerIds.includes(activeAccount.id)) ||
                      (post.bakerTags && post.bakerTags.some((t) => t.toLowerCase() === activeAccount.bakerName.toLowerCase())) ||
                      post.targetBakerId === activeAccount.id ||
                      post.bakerTag?.toLowerCase().includes(activeAccount.bakerName.toLowerCase());

                    return (
                      <div
                        key={post.id}
                        className={`p-4 sm:p-5 bg-white rounded-2xl border transition-all shadow-2xs space-y-2.5 ${
                          post.pinned
                            ? 'border-amber-300 bg-amber-50/20 ring-1 ring-amber-200'
                            : isTargetedToMe && post.category === 'recipe-request'
                            ? 'border-pink-300 bg-pink-50/15 ring-1 ring-pink-200'
                            : 'border-stone-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-pink-100 flex items-center justify-center text-lg shadow-2xs shrink-0">
                              {post.authorAvatar || '🧁'}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs sm:text-sm font-bold text-stone-900 font-display">
                                  {post.authorName}
                                </span>
                                {post.authorRole === 'owner' && (
                                  <span className="px-2 py-0.2 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-[9px] font-extrabold uppercase">
                                    👑 Head Chef
                                  </span>
                                )}
                                {post.authorRole === 'co-owner' && (
                                  <span className="px-2 py-0.2 bg-indigo-100 text-indigo-900 border border-indigo-300 rounded-full text-[9px] font-extrabold uppercase">
                                    👩‍🍳 Co-Owner
                                  </span>
                                )}
                                {post.pinned && (
                                  <span className="inline-flex items-center gap-0.5 px-2 py-0.2 bg-amber-400 text-stone-900 rounded-full text-[9px] font-extrabold uppercase shadow-2xs">
                                    <Pin className="w-2.5 h-2.5 fill-stone-900" />
                                    Pinned
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-stone-400">{post.date}</span>
                            </div>
                          </div>

                          {/* Category Badge & Delete */}
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] px-2 py-0.5 rounded-md font-semibold bg-stone-100 text-stone-600 capitalize">
                              {post.category.replace('-', ' ')}
                            </span>
                            {canDelete && (
                              <button
                                onClick={() => handleDeletePost(post.id)}
                                className="p-1 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                title="Delete this message"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Post Content */}
                        <p className="text-xs sm:text-sm text-stone-800 leading-relaxed font-normal whitespace-pre-wrap">
                          {post.content}
                        </p>

                        {/* Tagged Bakers & Treat Badges */}
                        {((post.bakerTags && post.bakerTags.length > 0) || post.bakerTag || post.treatTag) && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {/* Multi-bakers or single baker */}
                            {post.bakerTags && post.bakerTags.length > 0 ? (
                              <div className="flex flex-wrap items-center gap-1">
                                <span className="text-[11px] font-bold text-amber-900 flex items-center gap-1">
                                  <Users className="w-3 h-3 text-amber-600" />
                                  For:
                                </span>
                                {post.bakerTags.map((name, idx) => (
                                  <div
                                    key={idx}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 border border-amber-200 text-amber-950 rounded-lg text-xs font-bold shadow-2xs"
                                  >
                                    <span>{post.bakerTagAvatars?.[idx] || '👩‍🍳'}</span>
                                    <span>{name}</span>
                                  </div>
                                ))}
                              </div>
                            ) : post.bakerTag ? (
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg text-xs font-semibold shadow-2xs">
                                <span className="text-sm">{post.bakerTagAvatar || '👩‍🍳'}</span>
                                <span>
                                  For Baker: <strong>{post.bakerTag}</strong>
                                </span>
                              </div>
                            ) : null}

                            {post.treatTag && (
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-pink-50 border border-pink-200 text-pink-800 rounded-lg text-xs font-semibold shadow-2xs">
                                <Cookie className="w-3.5 h-3.5 text-pink-600" />
                                <span>
                                  Tagged Treat: <strong>{post.treatTag}</strong>
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Interactive Bake Request Action Callout */}
                        {post.category === 'recipe-request' && (
                          <div className="p-3 bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 border border-pink-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-2xs">
                            <div className="flex items-center gap-2">
                              <span className="text-xl">🧁</span>
                              <div className="text-xs">
                                <p className="font-bold text-pink-950">
                                  {isTargetedToMe
                                    ? `Bake Request for You from ${post.authorName}!`
                                    : `Bake Request by ${post.authorName}`}
                                </p>
                                <p className="text-stone-600 text-[11px]">
                                  {post.bakerTags && post.bakerTags.length > 0
                                    ? `Directed to ${post.bakerTags.join(' & ')}`
                                    : post.bakerTag
                                    ? `Directed to ${post.bakerTag}`
                                    : 'Open call to any K. K. Café baker'}
                                  {post.treatTag ? ` · Recipe: ${post.treatTag}` : ''}
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => handleAcceptBakeRequest(post)}
                              className="px-3.5 py-1.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white text-xs font-bold rounded-lg shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                              <span>I'll Bake It!</span>
                            </button>
                          </div>
                        )}

                        {/* Footer / Like button */}
                        <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs">
                          <button
                            onClick={() => handleToggleLike(post.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors cursor-pointer text-xs font-bold ${
                              isLiked
                                ? 'bg-rose-50 text-rose-600 border border-rose-200'
                                : 'bg-stone-50 hover:bg-stone-100 text-stone-600'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-500 text-rose-500' : 'text-stone-400'}`} />
                            <span>
                              {post.likes || 0} {post.likes === 1 ? 'Cheer' : 'Cheers'}
                            </span>
                          </button>

                          <span className="text-[10px] text-stone-400">
                            K. K. Café Community
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* =================================================================== */}
      {/* VIEW B: CONTACT US & GUEST MESSAGE BOX                              */}
      {/* =================================================================== */}
      {boardTab === 'guest_contact' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Contact Us / Leave a Message Form */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center text-sm shadow-2xs shrink-0">
                  <Mail className="w-4 h-4 text-pink-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900 font-display">
                    Contact Chef K. K. &amp; Ashley
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    Visiting the studio? Leave a sweet note or recipe request!
                  </p>
                </div>
              </div>
            </div>

            {guestSentSuccess ? (
              <div className="p-5 bg-emerald-50 border border-emerald-300 rounded-2xl text-center space-y-2 animate-in fade-in">
                <span className="text-3xl">💌✨</span>
                <h4 className="font-bold text-emerald-900 text-sm">Thank You for Your Message!</h4>
                <p className="text-xs text-emerald-800">
                  Chef K. K. and Ashley have received your note in their inbox!
                </p>
                <button
                  type="button"
                  onClick={() => setGuestSentSuccess(false)}
                  className="mt-2 px-3 py-1 bg-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Write Another Note
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitGuestMessage} className="space-y-3.5">
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Your Name (Visitor / Guest / Baker):
                  </label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Enter your name (e.g. Aunt Sarah, Cousin Noah, neighbor)"
                    className="w-full text-xs p-2.5 rounded-xl border border-stone-300 focus:outline-hidden focus:border-pink-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Optional Contact Info (Email or Phone):
                  </label>
                  <input
                    type="text"
                    value={guestContactInfo}
                    onChange={(e) => setGuestContactInfo(e.target.value)}
                    placeholder="e.g. email@example.com (optional)"
                    className="w-full text-xs p-2.5 rounded-xl border border-stone-300 focus:outline-hidden focus:border-pink-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Your Favorite K. K. Café Treat:
                  </label>
                  <select
                    value={guestFavoriteTreat}
                    onChange={(e) => setGuestFavoriteTreat(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-stone-300 bg-white focus:outline-hidden focus:border-pink-500"
                  >
                    {treats.map((t) => (
                      <option key={t.id} value={t.title}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Select a Stamp Emoji:
                  </label>
                  <div className="flex items-center gap-2 flex-wrap">
                    {['💌', '🧁', '🌸', '⭐', '👑', '🍪', '💖', '🍫'].map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setGuestEmoji(em)}
                        className={`w-8 h-8 rounded-xl text-sm flex items-center justify-center cursor-pointer transition-all ${
                          guestEmoji === em
                            ? 'bg-pink-600 text-white shadow-xs scale-110 ring-2 ring-pink-300'
                            : 'bg-stone-100 hover:bg-stone-200'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Your Message for Chef K. K. &amp; Ashley:
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={guestNote}
                    onChange={(e) => setGuestNote(e.target.value)}
                    placeholder="Leave a sweet note, compliment, baking request, or question! (e.g. Can we bake chocolate chip cookies next weekend? Loved the brownies!)"
                    className="w-full text-xs p-3 rounded-xl border border-stone-300 focus:outline-hidden focus:border-pink-500 leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSendingGuestNote || !guestName.trim() || !guestNote.trim()}
                  className="w-full py-2.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSendingGuestNote ? 'Sending...' : 'Send Message to K. K. Café'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Guest Messages Inbox */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <Inbox className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm sm:text-base font-bold text-stone-900 font-display">
                  Guest Notes &amp; Visitor Letters ({guestMessages.length})
                </h3>
              </div>
              <span className="text-[10px] text-stone-400">
                Visible to Chef K. K., Ashley &amp; Family
              </span>
            </div>

            {guestMessages.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <Mail className="w-8 h-8 text-stone-300 mx-auto" />
                <h4 className="font-bold text-stone-700 text-xs">No guest notes yet</h4>
                <p className="text-[11px] text-stone-500">
                  Use the form on the left to leave a note for K. K. and Ashley!
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                {guestMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-4 rounded-2xl bg-stone-50/70 border border-stone-200 hover:border-pink-200 transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{msg.emoji || '💌'}</span>
                        <div>
                          <span className="text-xs font-bold text-stone-900 font-display block">
                            {msg.name}
                          </span>
                          <span className="text-[10px] text-stone-400">{msg.date}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {msg.favoriteTreat && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-pink-100 text-pink-800 font-semibold max-w-[140px] truncate">
                            ❤️ {msg.favoriteTreat}
                          </span>
                        )}
                        {isOwnerOrCoOwner && (
                          <button
                            onClick={() => handleDeleteGuestMessage(msg.id)}
                            className="p-1 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Dismiss note"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-stone-800 leading-relaxed italic bg-white p-2.5 rounded-xl border border-stone-100">
                      &ldquo;{msg.message}&rdquo;
                    </p>

                    {msg.emailOrContact && isOwnerOrCoOwner && (
                      <div className="text-[10px] text-stone-500 font-mono">
                        Contact: {msg.emailOrContact}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* =================================================================== */}
      {/* "I'LL BAKE" MODAL: SET A DATE TO BAKE OR BAKE NOW                  */}
      {/* =================================================================== */}
      {bakeModalPost && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-3xl border border-stone-200 shadow-2xl w-full max-w-lg overflow-hidden my-8">
            
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-pink-600 via-rose-600 to-amber-600 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-xl shadow-xs">
                  🧁
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200 block">
                    Accept Bake Request
                  </span>
                  <h3 className="text-base sm:text-lg font-bold font-display text-white">
                    I'll Bake It!
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBakeModalPost(null)}
                className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/30 flex items-center justify-center text-white/90 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 text-stone-800">
              
              {/* Request Context Quote */}
              <div className="p-3.5 bg-pink-50/70 border border-pink-200 rounded-2xl text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-pink-950 flex items-center gap-1.5">
                    <span>{bakeModalPost.authorAvatar || '🧁'}</span>
                    <span>Requested by {bakeModalPost.authorName}</span>
                  </span>
                  <span className="text-[10px] text-pink-700 bg-pink-100 px-2 py-0.5 rounded-full font-semibold">
                    {bakeModalPost.date}
                  </span>
                </div>
                <p className="text-stone-700 italic">
                  &ldquo;{bakeModalPost.content}&rdquo;
                </p>
              </div>

              {/* Matched / Selected Treat */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 flex items-center justify-between">
                  <span>Recipe to Bake:</span>
                  <span className="text-[10px] font-normal text-stone-500">Pick or confirm recipe</span>
                </label>
                <select
                  value={bakeModalTreatId}
                  onChange={(e) => setBakeModalTreatId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-semibold border border-stone-200 rounded-xl bg-stone-50/60 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                >
                  {treats.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.category} · {(t.prepTimeMin || 20) + (t.bakeTimeMin || 25)} mins)
                    </option>
                  ))}
                </select>
              </div>

              {/* Segmented Choice Tabs: Set Date to Bake vs Bake Now */}
              <div className="space-y-2 pt-1">
                <span className="text-xs font-bold text-stone-700 block">
                  How would you like to handle this bake?
                </span>
                
                <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setBakeActionChoice('schedule')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      bakeActionChoice === 'schedule'
                        ? 'bg-white text-pink-950 shadow-xs ring-1 ring-pink-300'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <Calendar className="w-4 h-4 text-pink-600" />
                    <span>📅 Set a Date</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBakeActionChoice('now')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      bakeActionChoice === 'now'
                        ? 'bg-white text-pink-950 shadow-xs ring-1 ring-rose-300'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <Flame className="w-4 h-4 text-rose-600" />
                    <span>🔥 Bake Now</span>
                  </button>
                </div>
              </div>

              {/* View 1: SET A DATE TO BAKE */}
              {bakeActionChoice === 'schedule' && (
                <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl space-y-3 animate-in fade-in">
                  <div>
                    <label className="text-xs font-bold text-stone-800 flex items-center gap-1.5 mb-1.5">
                      <Calendar className="w-3.5 h-3.5 text-pink-600" />
                      <span>Choose Baking Date:</span>
                    </label>

                    {/* Quick Date Shortcuts */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-2.5">
                      {[
                        { label: 'Today', type: 'today' as const },
                        { label: 'Tomorrow', type: 'tomorrow' as const },
                        { label: 'This Sat', type: 'saturday' as const },
                        { label: 'This Sun', type: 'sunday' as const },
                      ].map((item) => {
                        const targetD = getQuickDate(item.type);
                        const isSelected = bakeModalDate === targetD;
                        return (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => setBakeModalDate(targetD)}
                            className={`py-1.5 px-2 text-[11px] font-semibold rounded-lg border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-pink-600 border-pink-600 text-white shadow-2xs font-bold'
                                : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>

                    <input
                      type="date"
                      value={bakeModalDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setBakeModalDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-medium border border-stone-200 rounded-xl bg-white focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-stone-700 flex items-center gap-1 mb-1">
                        <Clock className="w-3 h-3 text-stone-400" />
                        <span>Planned Time:</span>
                      </label>
                      <input
                        type="time"
                        value={bakeModalTime}
                        onChange={(e) => setBakeModalTime(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-stone-200 rounded-xl bg-white focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-stone-700 flex items-center gap-1 mb-1">
                        <span>Occasion / Note:</span>
                      </label>
                      <input
                        type="text"
                        value={bakeModalOccasion}
                        onChange={(e) => setBakeModalOccasion(e.target.value)}
                        placeholder="e.g. Birthday request, Friday special"
                        className="w-full px-3 py-2 text-xs border border-stone-200 rounded-xl bg-white focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                      />
                    </div>
                  </div>

                  <p className="text-[11px] text-stone-500 leading-tight">
                    💡 This will add the bake to your studio calendar for {bakeModalDate || 'selected date'} and let everyone know you took the order!
                  </p>
                </div>
              )}

              {/* View 2: BAKE NOW (LIVE KITCHEN) */}
              {bakeActionChoice === 'now' && (
                <div className="p-4 bg-gradient-to-br from-rose-50 via-pink-50 to-amber-50 border border-rose-200 rounded-2xl space-y-2.5 animate-in fade-in">
                  <div className="flex items-start gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center text-lg shrink-0 shadow-xs">
                      🔥
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-rose-950">
                        Launch Live Kitchen Bake Mode Immediately
                      </h4>
                      <p className="text-[11px] text-stone-600 mt-0.5 leading-relaxed">
                        Step right into the kitchen! Starts step-by-step baking with voice/audio timers, ingredients check, and photo capture upon completion.
                      </p>
                    </div>
                  </div>

                  {(() => {
                    const currentTreat = treats.find((t) => t.id === bakeModalTreatId) || treats[0];
                    if (!currentTreat) return null;
                    return (
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-rose-200/60 text-center">
                        <div className="p-2 bg-white/80 rounded-xl border border-rose-100">
                          <span className="text-[10px] text-stone-500 block">Prep Time</span>
                          <span className="text-xs font-bold text-stone-800 font-mono">{currentTreat.prepTimeMin}m</span>
                        </div>
                        <div className="p-2 bg-white/80 rounded-xl border border-rose-100">
                          <span className="text-[10px] text-stone-500 block">Bake Time</span>
                          <span className="text-xs font-bold text-stone-800 font-mono">{currentTreat.bakeTimeMin}m</span>
                        </div>
                        <div className="p-2 bg-white/80 rounded-xl border border-rose-100">
                          <span className="text-[10px] text-stone-500 block">Yield</span>
                          <span className="text-xs font-bold text-stone-800 truncate block">{currentTreat.servings} treats</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setBakeModalPost(null)}
                className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              {(() => {
                const currentTreat = treats.find((t) => t.id === bakeModalTreatId) || treats[0];
                if (!currentTreat) return null;

                if (bakeActionChoice === 'schedule') {
                  return (
                    <button
                      type="button"
                      onClick={() => handleConfirmScheduleBake(currentTreat)}
                      className="px-5 py-2.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 text-amber-200" />
                      <span>📅 Schedule on Calendar</span>
                    </button>
                  );
                }

                return (
                  <button
                    type="button"
                    onClick={() => handleConfirmBakeNow(currentTreat)}
                    className="px-5 py-2.5 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-700 hover:to-amber-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Flame className="w-4 h-4 text-amber-200" />
                    <span>🔥 Start Baking Now</span>
                  </button>
                );
              })()}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
