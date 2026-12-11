export type HolidayThemeId =
  | 'christmas'
  | 'newyear'
  | 'valentines'
  | 'stpatricks'
  | 'easter'
  | 'july4'
  | 'halloween'
  | 'thanksgiving'
  | 'everyday';

export type HolidayParticleKind =
  | 'snow'
  | 'hearts'
  | 'leaves'
  | 'sparkles'
  | 'clovers'
  | 'petals'
  | 'none';

export interface HolidayThemeConfig {
  id: HolidayThemeId;
  name: string;
  shortName: string;
  emoji: string;
  mascotEmoji: string;
  studioLabel: string;
  editionLabel: string;
  recipeBookTitle: string;
  recipeBookSubtitle: string;
  planBadgeLabel: string;
  planTitle: string;
  calendarBadgeLabel: string;
  calendarTitle: string;
  showcaseEditionLabel: string;
  showcaseSubtitle: string;
  footerGreeting: string;
  holidayWishPrefix: string;
  particleKind: HolidayParticleKind;
  particleLabel: string;
  swatches: [string, string, string];
  // Static Tailwind class tokens
  pageBg: string;
  headerSurface: string;
  navBarSurface: string;
  dividerLine: string;
  logoRing: string;
  brandTitleText: string;
  brandSubText: string;
  activeNavBtn: string;
  inactiveNavBtn: string;
  inactiveSubTabBtn: string;
  subTabContainer: string;
  heroBannerGradient: string;
  heroRingBg: string;
  heroSubtitleText: string;
  heroMetaLabelText: string;
  heroCtaText: string;
  heroCtaIcon: string;
  cardSurface: string;
  headingText: string;
  mutedAccentText: string;
  softBadgeBg: string;
  alertBannerGradient: string;
  footerSurface: string;
  footerDivider: string;
  inquiryLabel: string;
  inquiryLink: string;
  headerGroupSurface: string;
  headerGroupChip: string;
  headerIconAccent: string;
  themeBtnSurface: string;
  askAiBtn: string;
  askAiIcon: string;
  profileBtn: string;
  inputRing: string;
  primarySolidBtn: string;
  primaryStepActive: string;
  primaryStepTitle: string;
  calendarTodayRing: string;
  calendarHeaderRow: string;
  calendarBannerRing: string;
  calendarBannerTitle: string;
  calendarBannerBadge: string;
  calendarBannerSubtext: string;
  avatarRingBg: string;
  stepAccentIcon: string;
}

export const HOLIDAY_THEMES: Record<HolidayThemeId, HolidayThemeConfig> = {
  christmas: {
    id: 'christmas',
    name: 'Christmas',
    shortName: 'Christmas',
    emoji: '🎄',
    mascotEmoji: '🎅',
    studioLabel: 'Christmas Studio',
    editionLabel: '🎄 Holiday Christmas Edition',
    recipeBookTitle: "K. K.'s Café Holiday Recipe Book",
    recipeBookSubtitle:
      'Cozy spiced gingerbread stars, peppermint bark, hot cocoa cupcakes, and your favorite treats with full instructions & kid-friendly tasks!',
    planBadgeLabel: '🎄 Christmas 1-2-3 Baking Journey',
    planTitle: 'Plan, Prep & Bake Christmas Treats! 🎄✨',
    calendarBadgeLabel: '🎄 Upcoming Christmas Baking Schedule',
    calendarTitle: "🎄 Chef K. K.'s Christmas Baking Calendar & Shared Schedule",
    showcaseEditionLabel: '🎄 Holiday Christmas Edition · K. K. Café Studio',
    showcaseSubtitle:
      'Holiday showcase of your completed festive bakes, photos, baker rankings, and delicious Christmas treats.',
    footerGreeting: 'Merry Christmas & Happy Family Baking!',
    holidayWishPrefix: 'Happy Holidays',
    particleKind: 'snow',
    particleLabel: 'Snowfall',
    swatches: ['#0d4a36', '#8f1d35', '#f59e0b'],
    pageBg:
      'bg-gradient-to-b from-[#edf5ef] via-[#fbfcf9] to-[#fdf3f2] text-emerald-950 selection:bg-emerald-100 selection:text-emerald-950',
    headerSurface: 'bg-[#fcfdfb]/95 border-emerald-800/20',
    navBarSurface: 'bg-[#f1f6f2]',
    dividerLine:
      'border-emerald-800/15 bg-gradient-to-r from-emerald-600/10 via-amber-400/15 to-rose-600/10 h-[1px]',
    logoRing:
      'border-emerald-700 shadow-[0_0_12px_rgba(6,95,70,0.3)] ring-2 ring-rose-700/75 bg-emerald-50',
    brandTitleText: 'text-emerald-950',
    brandSubText: 'text-emerald-800',
    activeNavBtn: 'bg-gradient-to-r from-[#0d4a36] to-[#8f1d35] text-white shadow-xs',
    inactiveNavBtn: 'text-emerald-950/80 hover:text-emerald-950 hover:bg-white/85',
    inactiveSubTabBtn: 'text-emerald-950/80 hover:bg-emerald-50 hover:text-emerald-950',
    subTabContainer: 'bg-white/95 border-emerald-800/20',
    heroBannerGradient:
      'bg-gradient-to-br from-[#0d3b2e] via-[#7f1d32] to-[#0f4a37] border-2 border-amber-300/60',
    heroRingBg: 'border-amber-300 ring-4 ring-rose-400/50 bg-[#0d3b2e]',
    heroSubtitleText: 'text-amber-100/90',
    heroMetaLabelText: 'text-amber-100/85',
    heroCtaText: 'text-emerald-950 bg-amber-50 hover:bg-white',
    heroCtaIcon: 'text-rose-700',
    cardSurface: 'bg-white border-emerald-800/15',
    headingText: 'text-emerald-950',
    mutedAccentText: 'text-emerald-800',
    softBadgeBg: 'bg-emerald-100 text-emerald-950',
    alertBannerGradient: 'bg-gradient-to-r from-[#0d3b2e] via-[#7f1d32] to-[#0f4a37]',
    footerSurface:
      'border-emerald-800/20 bg-gradient-to-b from-[#fcfdfb] to-[#edf4ef] text-emerald-900/75',
    footerDivider: 'border-emerald-800/15',
    inquiryLabel: 'text-amber-700',
    inquiryLink:
      'bg-white hover:bg-amber-50 border-emerald-800/20 hover:border-amber-400 text-emerald-950 hover:text-amber-900',
    headerGroupSurface: 'bg-white/75 border-emerald-200/90',
    headerGroupChip: 'text-emerald-900 bg-white hover:bg-emerald-100 border-emerald-300/80',
    headerIconAccent: 'text-emerald-700',
    themeBtnSurface: 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border-emerald-200',
    askAiBtn: 'text-rose-900 bg-rose-50/90 hover:bg-rose-100 border-rose-300/80',
    askAiIcon: 'text-rose-700',
    profileBtn: 'bg-white hover:bg-amber-50 text-emerald-950 border-amber-300/90',
    inputRing: 'border-emerald-800/20 focus:ring-emerald-600',
    primarySolidBtn: 'bg-rose-700 text-white',
    primaryStepActive: 'bg-rose-50 border-2 border-rose-600 shadow-xs',
    primaryStepTitle: 'text-rose-950 font-display',
    calendarTodayRing: 'bg-emerald-50/75 ring-2 ring-emerald-700/75 z-10',
    calendarHeaderRow: 'border-emerald-800/15 bg-[#f1f6f2]',
    calendarBannerRing: 'border-emerald-800/20',
    calendarBannerTitle: 'text-emerald-950',
    calendarBannerBadge: 'bg-emerald-100 text-emerald-950',
    calendarBannerSubtext: 'text-emerald-900/75',
    avatarRingBg: 'border-emerald-700 bg-emerald-50',
    stepAccentIcon: 'text-rose-700',
  },

  newyear: {
    id: 'newyear',
    name: "New Year's",
    shortName: 'New Year',
    emoji: '🎆',
    mascotEmoji: '🥂',
    studioLabel: "New Year's Studio",
    editionLabel: "🎆 Sparkling New Year's Edition",
    recipeBookTitle: "K. K.'s Café New Year Recipe Book",
    recipeBookSubtitle:
      'Golden celebration tarts, sparkle sugar cookies, cocoa fizz floats, and countdown party treats!',
    planBadgeLabel: '🎆 New Year 1-2-3 Baking Journey',
    planTitle: 'Plan, Prep & Bake New Year Treats! 🎆✨',
    calendarBadgeLabel: '🎆 Upcoming New Year Baking Schedule',
    calendarTitle: "🎆 Chef K. K.'s New Year Baking Calendar & Shared Schedule",
    showcaseEditionLabel: "🎆 New Year's Edition · K. K. Café Studio",
    showcaseSubtitle:
      'Celebration showcase of your shimmering party bakes, photos, baker rankings, and New Year treats.',
    footerGreeting: 'Happy New Year & Sparkling Family Baking!',
    holidayWishPrefix: 'Happy New Year',
    particleKind: 'sparkles',
    particleLabel: 'Sparkles',
    swatches: ['#1e1b4b', '#d97706', '#eef2ff'],
    pageBg:
      'bg-gradient-to-b from-[#eef2ff] via-[#fefdf9] to-[#fef9e7] text-indigo-950 selection:bg-amber-100 selection:text-indigo-950',
    headerSurface: 'bg-[#fcfcff]/95 border-indigo-900/20',
    navBarSurface: 'bg-[#eef1fb]',
    dividerLine:
      'border-indigo-900/15 bg-gradient-to-r from-indigo-600/15 via-amber-400/25 to-indigo-600/15 h-[1px]',
    logoRing:
      'border-indigo-700 shadow-[0_0_12px_rgba(67,56,202,0.28)] ring-2 ring-amber-400/85 bg-indigo-50',
    brandTitleText: 'text-indigo-950',
    brandSubText: 'text-amber-700',
    activeNavBtn: 'bg-gradient-to-r from-[#1e1b4b] via-[#4338ca] to-[#b45309] text-white shadow-xs',
    inactiveNavBtn: 'text-indigo-950/80 hover:text-indigo-950 hover:bg-white/85',
    inactiveSubTabBtn: 'text-indigo-950/80 hover:bg-indigo-50 hover:text-indigo-950',
    subTabContainer: 'bg-white/95 border-indigo-900/20',
    heroBannerGradient:
      'bg-gradient-to-br from-[#1e1b4b] via-[#3730a3] to-[#92400e] border-2 border-amber-300/70',
    heroRingBg: 'border-amber-300 ring-4 ring-indigo-300/50 bg-[#1e1b4b]',
    heroSubtitleText: 'text-amber-100/95',
    heroMetaLabelText: 'text-indigo-100/90',
    heroCtaText: 'text-indigo-950 bg-amber-50 hover:bg-white',
    heroCtaIcon: 'text-amber-600',
    cardSurface: 'bg-white border-indigo-900/15',
    headingText: 'text-indigo-950',
    mutedAccentText: 'text-indigo-800',
    softBadgeBg: 'bg-indigo-100 text-indigo-950',
    alertBannerGradient: 'bg-gradient-to-r from-[#1e1b4b] via-[#4338ca] to-[#b45309]',
    footerSurface:
      'border-indigo-900/20 bg-gradient-to-b from-[#fcfcff] to-[#eef2ff] text-indigo-900/75',
    footerDivider: 'border-indigo-900/15',
    inquiryLabel: 'text-amber-700',
    inquiryLink:
      'bg-white hover:bg-amber-50 border-indigo-900/20 hover:border-amber-400 text-indigo-950 hover:text-amber-900',
    headerGroupSurface: 'bg-indigo-50/70 border-indigo-200/90',
    headerGroupChip: 'text-indigo-950 bg-white hover:bg-indigo-100 border-indigo-300/80',
    headerIconAccent: 'text-indigo-700',
    themeBtnSurface: 'bg-indigo-50 text-indigo-950 hover:bg-indigo-100 border-indigo-200',
    askAiBtn: 'text-amber-950 bg-amber-50/90 hover:bg-amber-100 border-amber-300/90',
    askAiIcon: 'text-amber-600',
    profileBtn: 'bg-white hover:bg-amber-50 text-indigo-950 border-amber-300/90',
    inputRing: 'border-indigo-900/20 focus:ring-indigo-600',
    primarySolidBtn: 'bg-indigo-700 text-white',
    primaryStepActive: 'bg-indigo-50 border-2 border-indigo-600 shadow-xs',
    primaryStepTitle: 'text-indigo-950 font-display',
    calendarTodayRing: 'bg-indigo-50/80 ring-2 ring-indigo-600/75 z-10',
    calendarHeaderRow: 'border-indigo-900/15 bg-[#eef1fb]',
    calendarBannerRing: 'border-indigo-900/20',
    calendarBannerTitle: 'text-indigo-950',
    calendarBannerBadge: 'bg-amber-100 text-amber-950',
    calendarBannerSubtext: 'text-indigo-900/75',
    avatarRingBg: 'border-indigo-700 bg-indigo-50',
    stepAccentIcon: 'text-indigo-700',
  },

  valentines: {
    id: 'valentines',
    name: "Valentine's Day",
    shortName: "Valentine's",
    emoji: '💝',
    mascotEmoji: '💌',
    studioLabel: "Valentine's Studio",
    editionLabel: "💝 Sweet Valentine's Edition",
    recipeBookTitle: "K. K.'s Café Valentine Recipe Book",
    recipeBookSubtitle:
      'Strawberry swirl cupcakes, chocolate dipped heart cookies, raspberry tarts, and sweet treats made with love!',
    planBadgeLabel: "💝 Valentine's 1-2-3 Baking Journey",
    planTitle: "Plan, Prep & Bake Valentine's Treats! 💝✨",
    calendarBadgeLabel: "💝 Upcoming Valentine's Baking Schedule",
    calendarTitle: "💝 Chef K. K.'s Valentine Baking Calendar & Shared Schedule",
    showcaseEditionLabel: "💝 Sweet Valentine's Edition · K. K. Café Studio",
    showcaseSubtitle:
      'Heartfelt showcase of your frosted bakes, berry desserts, photos, baker rankings, and sweet gifts.',
    footerGreeting: "Happy Valentine's Day & Sweet Family Baking!",
    holidayWishPrefix: "Happy Valentine's Day",
    particleKind: 'hearts',
    particleLabel: 'Hearts',
    swatches: ['#be185d', '#e11d48', '#fff1f5'],
    pageBg:
      'bg-gradient-to-b from-[#fff0f6] via-[#fffafc] to-[#ffe4ec] text-[#4a1026] selection:bg-pink-200 selection:text-[#4a1026]',
    headerSurface: 'bg-[#fff9fb]/95 border-rose-300/70',
    navBarSurface: 'bg-[#fcecf2]',
    dividerLine:
      'border-rose-300/60 bg-gradient-to-r from-pink-500/15 via-rose-500/20 to-amber-400/15 h-[1px]',
    logoRing:
      'border-rose-600 shadow-[0_0_12px_rgba(225,29,72,0.3)] ring-2 ring-pink-300/85 bg-rose-50',
    brandTitleText: 'text-[#4a1026]',
    brandSubText: 'text-rose-700',
    activeNavBtn: 'bg-gradient-to-r from-[#881337] via-[#be185d] to-[#e11d48] text-white shadow-xs',
    inactiveNavBtn: 'text-[#6b1a38]/85 hover:text-[#4a1026] hover:bg-white/85',
    inactiveSubTabBtn: 'text-[#6b1a38]/85 hover:bg-rose-50 hover:text-rose-800',
    subTabContainer: 'bg-white/95 border-rose-200',
    heroBannerGradient:
      'bg-gradient-to-br from-[#6d1030] via-[#be185d] to-[#e11d48] border-2 border-pink-200/70',
    heroRingBg: 'border-pink-200 ring-4 ring-rose-300/55 bg-[#881337]',
    heroSubtitleText: 'text-rose-100/95',
    heroMetaLabelText: 'text-pink-100/90',
    heroCtaText: 'text-rose-950 bg-rose-50 hover:bg-white',
    heroCtaIcon: 'text-rose-600',
    cardSurface: 'bg-white border-rose-200/90',
    headingText: 'text-[#4a1026]',
    mutedAccentText: 'text-rose-700',
    softBadgeBg: 'bg-rose-100 text-rose-900',
    alertBannerGradient: 'bg-gradient-to-r from-[#881337] via-[#be185d] to-[#e11d48]',
    footerSurface:
      'border-rose-200 bg-gradient-to-b from-[#fff9fb] to-[#fce7ef] text-rose-900/75',
    footerDivider: 'border-rose-200/80',
    inquiryLabel: 'text-rose-700',
    inquiryLink:
      'bg-white hover:bg-rose-50 border-rose-200 hover:border-rose-400 text-[#4a1026] hover:text-rose-800',
    headerGroupSurface: 'bg-rose-50/75 border-rose-200/90',
    headerGroupChip: 'text-rose-950 bg-white hover:bg-rose-100 border-rose-300/80',
    headerIconAccent: 'text-rose-600',
    themeBtnSurface: 'bg-rose-50 text-rose-900 hover:bg-rose-100 border-rose-200',
    askAiBtn: 'text-rose-900 bg-pink-50/90 hover:bg-pink-100 border-pink-300/90',
    askAiIcon: 'text-rose-600',
    profileBtn: 'bg-white hover:bg-rose-50 text-[#4a1026] border-rose-300/90',
    inputRing: 'border-rose-200 focus:ring-rose-500',
    primarySolidBtn: 'bg-rose-600 text-white',
    primaryStepActive: 'bg-rose-50 border-2 border-rose-500 shadow-xs',
    primaryStepTitle: 'text-rose-950 font-display',
    calendarTodayRing: 'bg-rose-50/85 ring-2 ring-rose-500/80 z-10',
    calendarHeaderRow: 'border-rose-200/80 bg-[#fcecf2]',
    calendarBannerRing: 'border-rose-200',
    calendarBannerTitle: 'text-[#4a1026]',
    calendarBannerBadge: 'bg-rose-100 text-rose-900',
    calendarBannerSubtext: 'text-rose-800/80',
    avatarRingBg: 'border-rose-500 bg-rose-50',
    stepAccentIcon: 'text-rose-600',
  },

  stpatricks: {
    id: 'stpatricks',
    name: "St. Patrick's Day",
    shortName: "St. Patrick's",
    emoji: '☘️',
    mascotEmoji: '🍀',
    studioLabel: 'Lucky Clover Studio',
    editionLabel: "☘️ Lucky St. Patrick's Edition",
    recipeBookTitle: "K. K.'s Café Lucky Clover Recipe Book",
    recipeBookSubtitle:
      'Mint chocolate cookies, pistachio buttercream cupcakes, golden shortbread, and rainbow treats!',
    planBadgeLabel: "☘️ St. Patrick's 1-2-3 Baking Journey",
    planTitle: 'Plan, Prep & Bake Lucky Clover Treats! ☘️✨',
    calendarBadgeLabel: "☘️ Upcoming St. Patrick's Baking Schedule",
    calendarTitle: "☘️ Chef K. K.'s Lucky Clover Baking Calendar & Shared Schedule",
    showcaseEditionLabel: "☘️ St. Patrick's Edition · K. K. Café Studio",
    showcaseSubtitle:
      'Showcase of your shamrock bakes, emerald frosting, photos, baker rankings, and golden treats.',
    footerGreeting: "Happy St. Patrick's Day & Lucky Family Baking!",
    holidayWishPrefix: "Happy St. Patrick's Day",
    particleKind: 'clovers',
    particleLabel: 'Clovers',
    swatches: ['#047857', '#d97706', '#ecfdf5'],
    pageBg:
      'bg-gradient-to-b from-[#e8f8ef] via-[#f9fefb] to-[#fef9e6] text-emerald-950 selection:bg-emerald-200 selection:text-emerald-950',
    headerSurface: 'bg-[#f8fefb]/95 border-emerald-700/25',
    navBarSurface: 'bg-[#e7f6ee]',
    dividerLine:
      'border-emerald-700/15 bg-gradient-to-r from-emerald-500/20 via-amber-400/25 to-emerald-500/20 h-[1px]',
    logoRing:
      'border-emerald-600 shadow-[0_0_12px_rgba(5,150,105,0.3)] ring-2 ring-amber-400/85 bg-emerald-50',
    brandTitleText: 'text-emerald-950',
    brandSubText: 'text-emerald-700',
    activeNavBtn: 'bg-gradient-to-r from-[#065f46] via-[#059669] to-[#d97706] text-white shadow-xs',
    inactiveNavBtn: 'text-emerald-950/80 hover:text-emerald-950 hover:bg-white/85',
    inactiveSubTabBtn: 'text-emerald-950/80 hover:bg-emerald-50 hover:text-emerald-900',
    subTabContainer: 'bg-white/95 border-emerald-700/20',
    heroBannerGradient:
      'bg-gradient-to-br from-[#064e3b] via-[#047857] to-[#b45309] border-2 border-amber-300/70',
    heroRingBg: 'border-amber-300 ring-4 ring-emerald-300/50 bg-[#064e3b]',
    heroSubtitleText: 'text-emerald-50/95',
    heroMetaLabelText: 'text-amber-100/90',
    heroCtaText: 'text-emerald-950 bg-amber-50 hover:bg-white',
    heroCtaIcon: 'text-emerald-700',
    cardSurface: 'bg-white border-emerald-700/15',
    headingText: 'text-emerald-950',
    mutedAccentText: 'text-emerald-700',
    softBadgeBg: 'bg-emerald-100 text-emerald-900',
    alertBannerGradient: 'bg-gradient-to-r from-[#065f46] via-[#047857] to-[#b45309]',
    footerSurface:
      'border-emerald-700/20 bg-gradient-to-b from-[#f8fefb] to-[#e6f6ed] text-emerald-900/75',
    footerDivider: 'border-emerald-700/15',
    inquiryLabel: 'text-amber-700',
    inquiryLink:
      'bg-white hover:bg-emerald-50 border-emerald-700/20 hover:border-amber-400 text-emerald-950 hover:text-emerald-800',
    headerGroupSurface: 'bg-emerald-50/75 border-emerald-200/90',
    headerGroupChip: 'text-emerald-950 bg-white hover:bg-emerald-100 border-emerald-300/80',
    headerIconAccent: 'text-emerald-700',
    themeBtnSurface: 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border-emerald-200',
    askAiBtn: 'text-amber-950 bg-amber-50/90 hover:bg-amber-100 border-amber-300/90',
    askAiIcon: 'text-amber-600',
    profileBtn: 'bg-white hover:bg-emerald-50 text-emerald-950 border-emerald-300/90',
    inputRing: 'border-emerald-700/20 focus:ring-emerald-600',
    primarySolidBtn: 'bg-emerald-700 text-white',
    primaryStepActive: 'bg-emerald-50 border-2 border-emerald-600 shadow-xs',
    primaryStepTitle: 'text-emerald-950 font-display',
    calendarTodayRing: 'bg-emerald-50/85 ring-2 ring-emerald-600/80 z-10',
    calendarHeaderRow: 'border-emerald-700/15 bg-[#e7f6ee]',
    calendarBannerRing: 'border-emerald-700/20',
    calendarBannerTitle: 'text-emerald-950',
    calendarBannerBadge: 'bg-amber-100 text-amber-950',
    calendarBannerSubtext: 'text-emerald-800/80',
    avatarRingBg: 'border-emerald-600 bg-emerald-50',
    stepAccentIcon: 'text-emerald-700',
  },

  easter: {
    id: 'easter',
    name: 'Easter & Spring',
    shortName: 'Easter',
    emoji: '🐣',
    mascotEmoji: '🌷',
    studioLabel: 'Spring Easter Studio',
    editionLabel: '🐣 Easter & Spring Edition',
    recipeBookTitle: "K. K.'s Café Spring & Easter Recipe Book",
    recipeBookSubtitle:
      'Lemon pastel cupcakes, carrot cake bars, pastel egg sugar cookies, and sunny spring treats!',
    planBadgeLabel: '🐣 Easter 1-2-3 Baking Journey',
    planTitle: 'Plan, Prep & Bake Spring & Easter Treats! 🐣✨',
    calendarBadgeLabel: '🐣 Upcoming Easter Baking Schedule',
    calendarTitle: "🐣 Chef K. K.'s Easter Baking Calendar & Shared Schedule",
    showcaseEditionLabel: '🐣 Easter & Spring Edition · K. K. Café Studio',
    showcaseSubtitle:
      'Pastel showcase of your spring bakes, frosted egg cookies, photos, baker rankings, and family favorites.',
    footerGreeting: 'Happy Easter & Sunny Family Baking!',
    holidayWishPrefix: 'Happy Easter',
    particleKind: 'petals',
    particleLabel: 'Spring Petals',
    swatches: ['#7c3aed', '#ec4899', '#faf5ff'],
    pageBg:
      'bg-gradient-to-b from-[#f5f0ff] via-[#fffdf8] to-[#fff0f7] text-[#3b1c5a] selection:bg-purple-200 selection:text-[#3b1c5a]',
    headerSurface: 'bg-[#fdfaff]/95 border-purple-300/70',
    navBarSurface: 'bg-[#f3ebfe]',
    dividerLine:
      'border-purple-300/60 bg-gradient-to-r from-purple-400/20 via-pink-400/20 to-amber-300/20 h-[1px]',
    logoRing:
      'border-purple-500 shadow-[0_0_12px_rgba(147,51,234,0.25)] ring-2 ring-amber-300/90 bg-purple-50',
    brandTitleText: 'text-[#3b1c5a]',
    brandSubText: 'text-purple-700',
    activeNavBtn: 'bg-gradient-to-r from-[#6d28d9] via-[#a855f7] to-[#ec4899] text-white shadow-xs',
    inactiveNavBtn: 'text-[#4c2473]/85 hover:text-[#3b1c5a] hover:bg-white/85',
    inactiveSubTabBtn: 'text-[#4c2473]/85 hover:bg-purple-50 hover:text-purple-800',
    subTabContainer: 'bg-white/95 border-purple-200',
    heroBannerGradient:
      'bg-gradient-to-br from-[#5b21b6] via-[#9333ea] to-[#db2777] border-2 border-amber-200/75',
    heroRingBg: 'border-amber-200 ring-4 ring-purple-300/50 bg-[#5b21b6]',
    heroSubtitleText: 'text-purple-100/95',
    heroMetaLabelText: 'text-pink-100/90',
    heroCtaText: 'text-purple-950 bg-amber-50 hover:bg-white',
    heroCtaIcon: 'text-purple-700',
    cardSurface: 'bg-white border-purple-200/90',
    headingText: 'text-[#3b1c5a]',
    mutedAccentText: 'text-purple-700',
    softBadgeBg: 'bg-purple-100 text-purple-900',
    alertBannerGradient: 'bg-gradient-to-r from-[#5b21b6] via-[#9333ea] to-[#db2777]',
    footerSurface:
      'border-purple-200 bg-gradient-to-b from-[#fdfaff] to-[#f4ecff] text-purple-900/75',
    footerDivider: 'border-purple-200/80',
    inquiryLabel: 'text-purple-700',
    inquiryLink:
      'bg-white hover:bg-purple-50 border-purple-200 hover:border-purple-400 text-[#3b1c5a] hover:text-purple-800',
    headerGroupSurface: 'bg-purple-50/75 border-purple-200/90',
    headerGroupChip: 'text-purple-950 bg-white hover:bg-purple-100 border-purple-300/80',
    headerIconAccent: 'text-purple-600',
    themeBtnSurface: 'bg-purple-50 text-purple-900 hover:bg-purple-100 border-purple-200',
    askAiBtn: 'text-amber-950 bg-amber-50/90 hover:bg-amber-100 border-amber-300/90',
    askAiIcon: 'text-amber-600',
    profileBtn: 'bg-white hover:bg-purple-50 text-[#3b1c5a] border-purple-300/90',
    inputRing: 'border-purple-200 focus:ring-purple-500',
    primarySolidBtn: 'bg-purple-600 text-white',
    primaryStepActive: 'bg-purple-50 border-2 border-purple-500 shadow-xs',
    primaryStepTitle: 'text-purple-950 font-display',
    calendarTodayRing: 'bg-purple-50/85 ring-2 ring-purple-500/80 z-10',
    calendarHeaderRow: 'border-purple-200/80 bg-[#f3ebfe]',
    calendarBannerRing: 'border-purple-200',
    calendarBannerTitle: 'text-[#3b1c5a]',
    calendarBannerBadge: 'bg-purple-100 text-purple-900',
    calendarBannerSubtext: 'text-purple-800/80',
    avatarRingBg: 'border-purple-500 bg-purple-50',
    stepAccentIcon: 'text-purple-600',
  },

  july4: {
    id: 'july4',
    name: '4th of July',
    shortName: '4th of July',
    emoji: '🎇',
    mascotEmoji: '🇺🇸',
    studioLabel: 'Star-Spangled Studio',
    editionLabel: '🎇 4th of July Celebration',
    recipeBookTitle: "K. K.'s Café 4th of July Recipe Book",
    recipeBookSubtitle:
      'Red, white & blue berry shortcake, firework sprinkle cookies, blueberry pies, and summer picnic treats!',
    planBadgeLabel: '🎇 4th of July 1-2-3 Baking Journey',
    planTitle: 'Plan, Prep & Bake Summer Celebration Treats! 🎇✨',
    calendarBadgeLabel: '🎇 Upcoming 4th of July Baking Schedule',
    calendarTitle: "🎇 Chef K. K.'s 4th of July Baking Calendar & Shared Schedule",
    showcaseEditionLabel: '🎇 4th of July Edition · K. K. Café Studio',
    showcaseSubtitle:
      'Summer showcase of your berry tarts, patriotic sprinkle cookies, photos, and baker rankings.',
    footerGreeting: 'Happy 4th of July & Summer Family Baking!',
    holidayWishPrefix: 'Happy 4th of July',
    particleKind: 'sparkles',
    particleLabel: 'Star Sparkles',
    swatches: ['#1d4ed8', '#dc2626', '#eff6ff'],
    pageBg:
      'bg-gradient-to-b from-[#eff6ff] via-[#fffefe] to-[#fff1f2] text-slate-900 selection:bg-blue-200 selection:text-blue-950',
    headerSurface: 'bg-[#fcfdff]/95 border-blue-800/20',
    navBarSurface: 'bg-[#eef4ff]',
    dividerLine:
      'border-blue-800/15 bg-gradient-to-r from-blue-600/20 via-slate-300/25 to-red-600/20 h-[1px]',
    logoRing:
      'border-blue-700 shadow-[0_0_12px_rgba(29,78,216,0.28)] ring-2 ring-red-600/80 bg-blue-50',
    brandTitleText: 'text-blue-950',
    brandSubText: 'text-red-700',
    activeNavBtn: 'bg-gradient-to-r from-[#1e3a8a] via-[#2563eb] to-[#dc2626] text-white shadow-xs',
    inactiveNavBtn: 'text-blue-950/80 hover:text-blue-950 hover:bg-white/85',
    inactiveSubTabBtn: 'text-blue-950/80 hover:bg-blue-50 hover:text-blue-900',
    subTabContainer: 'bg-white/95 border-blue-800/20',
    heroBannerGradient:
      'bg-gradient-to-br from-[#1e3a8a] via-[#1d4ed8] to-[#b91c1c] border-2 border-blue-200/70',
    heroRingBg: 'border-white ring-4 ring-red-400/55 bg-[#1e3a8a]',
    heroSubtitleText: 'text-blue-100/95',
    heroMetaLabelText: 'text-red-100/90',
    heroCtaText: 'text-blue-950 bg-white hover:bg-blue-50',
    heroCtaIcon: 'text-red-600',
    cardSurface: 'bg-white border-blue-800/15',
    headingText: 'text-blue-950',
    mutedAccentText: 'text-blue-800',
    softBadgeBg: 'bg-blue-100 text-blue-950',
    alertBannerGradient: 'bg-gradient-to-r from-[#1e3a8a] via-[#1d4ed8] to-[#b91c1c]',
    footerSurface:
      'border-blue-800/20 bg-gradient-to-b from-[#fcfdff] to-[#eff4ff] text-blue-950/75',
    footerDivider: 'border-blue-800/15',
    inquiryLabel: 'text-red-700',
    inquiryLink:
      'bg-white hover:bg-blue-50 border-blue-800/20 hover:border-red-400 text-blue-950 hover:text-red-700',
    headerGroupSurface: 'bg-blue-50/75 border-blue-200/90',
    headerGroupChip: 'text-blue-950 bg-white hover:bg-blue-100 border-blue-300/80',
    headerIconAccent: 'text-blue-700',
    themeBtnSurface: 'bg-blue-50 text-blue-950 hover:bg-blue-100 border-blue-200',
    askAiBtn: 'text-red-900 bg-red-50/90 hover:bg-red-100 border-red-300/90',
    askAiIcon: 'text-red-600',
    profileBtn: 'bg-white hover:bg-blue-50 text-blue-950 border-blue-300/90',
    inputRing: 'border-blue-800/20 focus:ring-blue-600',
    primarySolidBtn: 'bg-red-600 text-white',
    primaryStepActive: 'bg-blue-50 border-2 border-blue-600 shadow-xs',
    primaryStepTitle: 'text-blue-950 font-display',
    calendarTodayRing: 'bg-blue-50/85 ring-2 ring-blue-600/80 z-10',
    calendarHeaderRow: 'border-blue-800/15 bg-[#eef4ff]',
    calendarBannerRing: 'border-blue-800/20',
    calendarBannerTitle: 'text-blue-950',
    calendarBannerBadge: 'bg-red-100 text-red-900',
    calendarBannerSubtext: 'text-blue-900/75',
    avatarRingBg: 'border-blue-600 bg-blue-50',
    stepAccentIcon: 'text-red-600',
  },

  halloween: {
    id: 'halloween',
    name: 'Halloween',
    shortName: 'Halloween',
    emoji: '🎃',
    mascotEmoji: '🦇',
    studioLabel: 'Spooky-Sweet Studio',
    editionLabel: '🎃 Spooky-Sweet Halloween',
    recipeBookTitle: "K. K.'s Café Halloween Recipe Book",
    recipeBookSubtitle:
      'Pumpkin spice cupcakes, monster pretzel bark, ghost meringue cookies, and cozy spooky-sweet treats!',
    planBadgeLabel: '🎃 Halloween 1-2-3 Baking Journey',
    planTitle: 'Plan, Prep & Bake Spooky-Sweet Treats! 🎃✨',
    calendarBadgeLabel: '🎃 Upcoming Halloween Baking Schedule',
    calendarTitle: "🎃 Chef K. K.'s Halloween Baking Calendar & Shared Schedule",
    showcaseEditionLabel: '🎃 Halloween Edition · K. K. Café Studio',
    showcaseSubtitle:
      'Trick-or-treat showcase of your pumpkin bakes, spooky frosted cookies, photos, and baker rankings.',
    footerGreeting: 'Happy Halloween & Spooky-Sweet Family Baking!',
    holidayWishPrefix: 'Happy Halloween',
    particleKind: 'leaves',
    particleLabel: 'Autumn Swirl',
    swatches: ['#ea580c', '#6b21a8', '#fff7ed'],
    pageBg:
      'bg-gradient-to-b from-[#fff5eb] via-[#fffcf8] to-[#f6efff] text-[#3b1c0a] selection:bg-orange-200 selection:text-[#3b1c0a]',
    headerSurface: 'bg-[#fffaf4]/95 border-orange-400/60',
    navBarSurface: 'bg-[#fdf0e3]',
    dividerLine:
      'border-orange-300/60 bg-gradient-to-r from-orange-500/20 via-purple-600/20 to-amber-500/20 h-[1px]',
    logoRing:
      'border-orange-600 shadow-[0_0_12px_rgba(234,88,12,0.3)] ring-2 ring-purple-700/75 bg-orange-50',
    brandTitleText: 'text-[#3b1c0a]',
    brandSubText: 'text-purple-800',
    activeNavBtn: 'bg-gradient-to-r from-[#c2410c] via-[#ea580c] to-[#6b21a8] text-white shadow-xs',
    inactiveNavBtn: 'text-[#5c2b10]/85 hover:text-[#3b1c0a] hover:bg-white/85',
    inactiveSubTabBtn: 'text-[#5c2b10]/85 hover:bg-orange-50 hover:text-orange-800',
    subTabContainer: 'bg-white/95 border-orange-300/80',
    heroBannerGradient:
      'bg-gradient-to-br from-[#4c1d95] via-[#9a3412] to-[#ea580c] border-2 border-amber-300/70',
    heroRingBg: 'border-orange-300 ring-4 ring-purple-400/50 bg-[#4c1d95]',
    heroSubtitleText: 'text-orange-100/95',
    heroMetaLabelText: 'text-amber-100/90',
    heroCtaText: 'text-orange-950 bg-orange-50 hover:bg-white',
    heroCtaIcon: 'text-orange-600',
    cardSurface: 'bg-white border-orange-200/90',
    headingText: 'text-[#3b1c0a]',
    mutedAccentText: 'text-orange-700',
    softBadgeBg: 'bg-orange-100 text-orange-950',
    alertBannerGradient: 'bg-gradient-to-r from-[#581c87] via-[#c2410c] to-[#ea580c]',
    footerSurface:
      'border-orange-200 bg-gradient-to-b from-[#fffaf4] to-[#fdecd9] text-[#6b3416]/85',
    footerDivider: 'border-orange-200/80',
    inquiryLabel: 'text-purple-800',
    inquiryLink:
      'bg-white hover:bg-orange-50 border-orange-300/80 hover:border-purple-400 text-[#3b1c0a] hover:text-purple-800',
    headerGroupSurface: 'bg-orange-50/75 border-orange-200/90',
    headerGroupChip: 'text-[#3b1c0a] bg-white hover:bg-orange-100 border-orange-300/80',
    headerIconAccent: 'text-orange-600',
    themeBtnSurface: 'bg-orange-50 text-orange-950 hover:bg-orange-100 border-orange-200',
    askAiBtn: 'text-purple-950 bg-purple-50/90 hover:bg-purple-100 border-purple-300/90',
    askAiIcon: 'text-purple-700',
    profileBtn: 'bg-white hover:bg-orange-50 text-[#3b1c0a] border-orange-300/90',
    inputRing: 'border-orange-300 focus:ring-orange-500',
    primarySolidBtn: 'bg-orange-600 text-white',
    primaryStepActive: 'bg-orange-50 border-2 border-orange-500 shadow-xs',
    primaryStepTitle: 'text-orange-950 font-display',
    calendarTodayRing: 'bg-orange-50/85 ring-2 ring-orange-500/80 z-10',
    calendarHeaderRow: 'border-orange-200/80 bg-[#fdf0e3]',
    calendarBannerRing: 'border-orange-200',
    calendarBannerTitle: 'text-[#3b1c0a]',
    calendarBannerBadge: 'bg-orange-100 text-orange-950',
    calendarBannerSubtext: 'text-[#7c3d19]',
    avatarRingBg: 'border-orange-500 bg-orange-50',
    stepAccentIcon: 'text-orange-600',
  },

  thanksgiving: {
    id: 'thanksgiving',
    name: 'Thanksgiving',
    shortName: 'Thanksgiving',
    emoji: '🥧',
    mascotEmoji: '🍂',
    studioLabel: 'Harvest Studio',
    editionLabel: '🥧 Warm Harvest Thanksgiving',
    recipeBookTitle: "K. K.'s Café Harvest Recipe Book",
    recipeBookSubtitle:
      'Pumpkin pie, warm apple crisp, cinnamon pecan rolls, and cozy maple treats for family gatherings!',
    planBadgeLabel: '🥧 Thanksgiving 1-2-3 Baking Journey',
    planTitle: 'Plan, Prep & Bake Harvest Pies & Treats! 🥧✨',
    calendarBadgeLabel: '🥧 Upcoming Thanksgiving Baking Schedule',
    calendarTitle: "🥧 Chef K. K.'s Thanksgiving Baking Calendar & Shared Schedule",
    showcaseEditionLabel: '🥧 Harvest Thanksgiving Edition · K. K. Café Studio',
    showcaseSubtitle:
      'Autumn harvest showcase of your pies, spiced loaves, photos, baker rankings, and family favorites.',
    footerGreeting: 'Happy Thanksgiving & Grateful Family Baking!',
    holidayWishPrefix: 'Happy Thanksgiving',
    particleKind: 'leaves',
    particleLabel: 'Autumn Leaves',
    swatches: ['#9a3412', '#b45309', '#fef3c7'],
    pageBg:
      'bg-gradient-to-b from-[#fdf3e4] via-[#fffbf4] to-[#faebd7] text-[#42200a] selection:bg-amber-200 selection:text-[#42200a]',
    headerSurface: 'bg-[#fffaf2]/95 border-amber-700/25',
    navBarSurface: 'bg-[#f8ead7]',
    dividerLine:
      'border-amber-800/15 bg-gradient-to-r from-amber-600/20 via-orange-600/20 to-rose-700/15 h-[1px]',
    logoRing:
      'border-amber-700 shadow-[0_0_12px_rgba(180,83,9,0.28)] ring-2 ring-orange-600/75 bg-amber-50',
    brandTitleText: 'text-[#42200a]',
    brandSubText: 'text-amber-800',
    activeNavBtn: 'bg-gradient-to-r from-[#7c2d12] via-[#b45309] to-[#9f1239] text-white shadow-xs',
    inactiveNavBtn: 'text-[#5c3012]/85 hover:text-[#42200a] hover:bg-white/85',
    inactiveSubTabBtn: 'text-[#5c3012]/85 hover:bg-amber-50 hover:text-amber-900',
    subTabContainer: 'bg-white/95 border-amber-700/20',
    heroBannerGradient:
      'bg-gradient-to-br from-[#6c2710] via-[#b45309] to-[#881337] border-2 border-amber-200/70',
    heroRingBg: 'border-amber-200 ring-4 ring-orange-400/50 bg-[#6c2710]',
    heroSubtitleText: 'text-amber-100/95',
    heroMetaLabelText: 'text-orange-100/90',
    heroCtaText: 'text-amber-950 bg-amber-50 hover:bg-white',
    heroCtaIcon: 'text-amber-700',
    cardSurface: 'bg-white border-amber-800/15',
    headingText: 'text-[#42200a]',
    mutedAccentText: 'text-amber-800',
    softBadgeBg: 'bg-amber-100 text-amber-950',
    alertBannerGradient: 'bg-gradient-to-r from-[#7c2d12] via-[#b45309] to-[#9f1239]',
    footerSurface:
      'border-amber-700/20 bg-gradient-to-b from-[#fffaf2] to-[#f7e7d0] text-[#6b3a17]',
    footerDivider: 'border-amber-700/15',
    inquiryLabel: 'text-amber-800',
    inquiryLink:
      'bg-white hover:bg-amber-50 border-amber-700/20 hover:border-amber-400 text-[#42200a] hover:text-amber-900',
    headerGroupSurface: 'bg-amber-50/75 border-amber-200/90',
    headerGroupChip: 'text-[#42200a] bg-white hover:bg-amber-100 border-amber-300/80',
    headerIconAccent: 'text-amber-700',
    themeBtnSurface: 'bg-amber-50 text-amber-950 hover:bg-amber-100 border-amber-200',
    askAiBtn: 'text-rose-950 bg-rose-50/90 hover:bg-rose-100 border-rose-300/90',
    askAiIcon: 'text-rose-700',
    profileBtn: 'bg-white hover:bg-amber-50 text-[#42200a] border-amber-300/90',
    inputRing: 'border-amber-700/20 focus:ring-amber-600',
    primarySolidBtn: 'bg-amber-700 text-white',
    primaryStepActive: 'bg-amber-50 border-2 border-amber-600 shadow-xs',
    primaryStepTitle: 'text-amber-950 font-display',
    calendarTodayRing: 'bg-amber-50/85 ring-2 ring-amber-600/80 z-10',
    calendarHeaderRow: 'border-amber-700/15 bg-[#f8ead7]',
    calendarBannerRing: 'border-amber-700/20',
    calendarBannerTitle: 'text-[#42200a]',
    calendarBannerBadge: 'bg-amber-100 text-amber-950',
    calendarBannerSubtext: 'text-[#73401c]',
    avatarRingBg: 'border-amber-600 bg-amber-50',
    stepAccentIcon: 'text-amber-700',
  },

  everyday: {
    id: 'everyday',
    name: 'Everyday Café',
    shortName: 'Everyday',
    emoji: '🧁',
    mascotEmoji: '',
    studioLabel: 'Studio',
    editionLabel: "Chef K. K.'s Digital Cookbook",
    recipeBookTitle: "K. K.'s Café Recipe Book",
    recipeBookSubtitle:
      'Every recipe with full ingredients list, step-by-step instructions, preparation & cooking times, and create your own treat card!',
    planBadgeLabel: 'Easy 1-2-3 Baking Journey',
    planTitle: 'Plan, Prep & Bake in 3 Simple Steps! ✨',
    calendarBadgeLabel: "Upcoming K. K.'s Café Baking Schedule",
    calendarTitle: "Chef K. K.'s Official Baking Calendar & Shared Schedule",
    showcaseEditionLabel: 'K. K. Café Treats Studio',
    showcaseSubtitle:
      'Your cozy café showcase of completed treat cards, baker milestones, photos, and delicious family bakes.',
    footerGreeting: 'Made with love for family baking days',
    holidayWishPrefix: 'Happy Baking',
    particleKind: 'none',
    particleLabel: 'Effects',
    swatches: ['#db2777', '#5c2c18', '#fffaf4'],
    pageBg:
      'bg-gradient-to-b from-[#fbf3e8] via-[#fffaf3] to-[#f8ebdc] text-[#3b2014] selection:bg-pink-200 selection:text-[#3b2014]',
    headerSurface: 'bg-[#fffaf4]/95 border-[#dfc0a5]/75',
    navBarSurface: 'bg-[#f6eadc]/90',
    dividerLine:
      'border-[#dfc0a5]/70 bg-gradient-to-r from-[#8b5e3c]/10 via-pink-400/15 to-amber-400/15 h-[1px]',
    logoRing:
      'border-pink-500 shadow-[0_0_12px_rgba(236,72,153,0.3)] ring-2 ring-amber-400/85 bg-[#fff2f7]',
    brandTitleText: 'text-[#3b2014]',
    brandSubText: 'text-[#8c2351]',
    activeNavBtn: 'bg-gradient-to-r from-[#5c2c18] via-[#9e275a] to-[#db2777] text-white shadow-xs',
    inactiveNavBtn: 'text-[#4a2617] hover:text-pink-700 hover:bg-white/85',
    inactiveSubTabBtn: 'text-[#4a2617] hover:bg-[#fff2f7] hover:text-pink-700',
    subTabContainer: 'bg-[#fffcf8] border-[#dfc0a5]/90',
    heroBannerGradient:
      'bg-gradient-to-br from-[#4a2617] via-[#7e2449] to-[#b82562] border-2 border-amber-300/55',
    heroRingBg: 'border-amber-300 ring-4 ring-pink-300/55 bg-[#4a2617]',
    heroSubtitleText: 'text-[#ffe8f0]',
    heroMetaLabelText: 'text-[#ffd8e8]',
    heroCtaText: 'text-[#3b2014] bg-[#fffaf4] hover:bg-white',
    heroCtaIcon: 'text-pink-600',
    cardSurface: 'bg-[#fffdf9] border-[#dfc0a5]/90',
    headingText: 'text-[#3b2014]',
    mutedAccentText: 'text-[#8c2351]',
    softBadgeBg: 'bg-pink-100 text-[#6b2142]',
    alertBannerGradient: 'bg-gradient-to-r from-[#4a2617] via-[#9e275a] to-[#db2777]',
    footerSurface:
      'border-[#dfc0a5] bg-gradient-to-b from-[#fffaf4] to-[#f4e4d1] text-[#6e4228]',
    footerDivider: 'border-[#dfc0a5]/70',
    inquiryLabel: 'text-[#8c2351]',
    inquiryLink:
      'bg-[#fffcf8] hover:bg-[#fff2f7] border-[#dfc0a5] hover:border-pink-300 text-[#3b2014] hover:text-[#8c2351]',
    headerGroupSurface: 'bg-[#fff7f0] border-[#e6cbb3]/80',
    headerGroupChip: 'text-[#4a2617] bg-white hover:bg-pink-100 border-pink-300/90',
    headerIconAccent: 'text-pink-600',
    themeBtnSurface: 'bg-pink-50 text-[#5c3624] hover:bg-pink-100 border-pink-200',
    askAiBtn: 'text-[#4a2617] bg-amber-50 hover:bg-amber-100 border-amber-300/90',
    askAiIcon: 'text-amber-600',
    profileBtn: 'bg-[#fffaf4] hover:bg-[#fae6d2] text-[#3b2014] border-[#deb898]',
    inputRing: 'border-[#dfc0a5] focus:ring-pink-500',
    primarySolidBtn: 'bg-pink-600 text-white',
    primaryStepActive: 'bg-pink-50 border-2 border-pink-500 shadow-xs',
    primaryStepTitle: 'text-pink-900 font-display',
    calendarTodayRing: 'bg-[#fff2f7] ring-2 ring-pink-500/80 z-10',
    calendarHeaderRow: 'border-[#dfc0a5]/60 bg-[#f6eadc]/70',
    calendarBannerRing: 'border-[#dfc0a5]',
    calendarBannerTitle: 'text-[#3b2014]',
    calendarBannerBadge: 'bg-amber-200 text-[#3b2014]',
    calendarBannerSubtext: 'text-[#6e4228]',
    avatarRingBg: 'border-pink-500 ring-1 ring-amber-400 bg-[#fff2f7]',
    stepAccentIcon: 'text-pink-600',
  },
};

export const HOLIDAY_THEME_LIST: HolidayThemeConfig[] = [
  HOLIDAY_THEMES.christmas,
  HOLIDAY_THEMES.newyear,
  HOLIDAY_THEMES.valentines,
  HOLIDAY_THEMES.stpatricks,
  HOLIDAY_THEMES.easter,
  HOLIDAY_THEMES.july4,
  HOLIDAY_THEMES.halloween,
  HOLIDAY_THEMES.thanksgiving,
  HOLIDAY_THEMES.everyday,
];

export function isValidHolidayThemeId(value: string | null | undefined): value is HolidayThemeId {
  return Boolean(value && value in HOLIDAY_THEMES);
}

export function getHolidayTheme(
  holidayThemeId?: HolidayThemeId | string | null,
  fallbackIsHoliday = true
): HolidayThemeConfig {
  if (isValidHolidayThemeId(holidayThemeId)) {
    return HOLIDAY_THEMES[holidayThemeId];
  }
  return fallbackIsHoliday ? HOLIDAY_THEMES.christmas : HOLIDAY_THEMES.everyday;
}
