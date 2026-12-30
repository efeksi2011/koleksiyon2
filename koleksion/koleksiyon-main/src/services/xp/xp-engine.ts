export type XpActionKey =
  | 'FIRST_COLLECTION'
  | 'FIRST_ITEM'
  | 'ADD_ITEM'
  | 'FIRST_COLLECTION_COMPLETE'
  | 'APPROVED_SUGGESTION';

export interface XpRuleConfig {
  key: XpActionKey;
  labelTr: string;
  descriptionTr: string;
  points: number;
  repeatable: boolean;
}

export type XpConfigMap = Record<XpActionKey, XpRuleConfig>;

export interface XpEventRecord {
  id: string;
  actionKey: XpActionKey;
  labelTr: string;
  points: number;
  createdAt: string;
  note?: string;
}

export interface UserXpState {
  totalXp: number;
  completedOneTimeActions: XpActionKey[];
  events: XpEventRecord[];
}

export interface LevelInfo {
  level: number;
  titleTr: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

export interface BadgeEvaluationStats {
  collectionCount: number;
  itemCount: number;
  distinctCategoryCount: number;
  completedCollectionCount: number;
  submittedSuggestionCount: number;
  approvedSuggestionCount: number;
  loginDaysCount: number;
  consecutiveLoginDays?: number;
  trustScore?: number;
  isRegistered?: boolean;
  totalXp: number;
}

export interface UserBadge {
  id: string;
  category: 'COLLECTION' | 'PLATFORM';
  categoryLabelTr: string;
  nameTr: string;
  descriptionTr: string;
  icon: 'folder' | 'sparkles' | 'trophy' | 'shield' | 'award' | 'layers' | 'calendar' | 'user' | 'plus';
  xpReward: number;
  earned: boolean;
  progressText?: string;
}

export const DEFAULT_XP_CONFIG: XpConfigMap = {
  FIRST_COLLECTION: {
    key: 'FIRST_COLLECTION',
    labelTr: 'İlk koleksiyonunu oluşturma',
    descriptionTr: 'Kullanıcı ilk kez bir koleksiyon oluşturduğunda kazanılır.',
    points: 50,
    repeatable: false,
  },
  FIRST_ITEM: {
    key: 'FIRST_ITEM',
    labelTr: 'İlk öğesini ekleme',
    descriptionTr: 'Kullanıcı koleksiyonuna ilk parçasını eklediğinde kazanılır.',
    points: 10,
    repeatable: false,
  },
  ADD_ITEM: {
    key: 'ADD_ITEM',
    labelTr: 'Koleksiyona yeni öğe ekleme',
    descriptionTr: 'Koleksiyona eklenen her yeni parça için kazanılır.',
    points: 5,
    repeatable: true,
  },
  FIRST_COLLECTION_COMPLETE: {
    key: 'FIRST_COLLECTION_COMPLETE',
    labelTr: 'İlk koleksiyonunu tamamlama',
    descriptionTr: 'Kullanıcı ilk kez bir koleksiyonunu tamamlandı olarak işaretlediğinde kazanılır.',
    points: 100,
    repeatable: false,
  },
  APPROVED_SUGGESTION: {
    key: 'APPROVED_SUGGESTION',
    labelTr: 'Onaylanan katalog önerisi',
    descriptionTr: 'Katalog önerisi editörler tarafından onaylandığında kazanılır.',
    points: 25,
    repeatable: true,
  },
};

export function cloneDefaultXpConfig(): XpConfigMap {
  return {
    FIRST_COLLECTION: { ...DEFAULT_XP_CONFIG.FIRST_COLLECTION },
    FIRST_ITEM: { ...DEFAULT_XP_CONFIG.FIRST_ITEM },
    ADD_ITEM: { ...DEFAULT_XP_CONFIG.ADD_ITEM },
    FIRST_COLLECTION_COMPLETE: { ...DEFAULT_XP_CONFIG.FIRST_COLLECTION_COMPLETE },
    APPROVED_SUGGESTION: { ...DEFAULT_XP_CONFIG.APPROVED_SUGGESTION },
  };
}

export function updateXpRulePoints(
  config: XpConfigMap,
  actionKey: XpActionKey,
  points: number
): XpConfigMap {
  const sanitized = Number.isFinite(points) ? Math.max(0, Math.round(points)) : 0;
  return {
    ...config,
    [actionKey]: {
      ...config[actionKey],
      points: sanitized,
    },
  };
}

export function createInitialXpState(): UserXpState {
  return {
    totalXp: 0,
    completedOneTimeActions: [],
    events: [],
  };
}

export function awardXp(
  state: UserXpState,
  actionKey: XpActionKey,
  config: XpConfigMap = DEFAULT_XP_CONFIG,
  note?: string
): { nextState: UserXpState; awardedPoints: number } {
  const rule = config[actionKey];
  if (!rule) {
    return { nextState: state, awardedPoints: 0 };
  }

  if (!rule.repeatable && state.completedOneTimeActions.includes(actionKey)) {
    return { nextState: state, awardedPoints: 0 };
  }

  const pointsToAward = Math.max(0, rule.points);
  const event: XpEventRecord = {
    id: `xp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    actionKey,
    labelTr: rule.labelTr,
    points: pointsToAward,
    createdAt: new Date().toISOString(),
    note,
  };

  const completedOneTimeActions = rule.repeatable
    ? state.completedOneTimeActions
    : [...state.completedOneTimeActions, actionKey];

  return {
    awardedPoints: pointsToAward,
    nextState: {
      totalXp: state.totalXp + pointsToAward,
      completedOneTimeActions,
      events: [event, ...state.events],
    },
  };
}

const LEVEL_TITLES_TR: string[] = [
  'Acemi Koleksiyoner',
  'Meraklı Koleksiyoner',
  'Tutkulu Koleksiyoner',
  'Deneyimli Koleksiyoner',
  'Uzman Koleksiyoner',
  'Usta Koleksiyoner',
  'Koleksiyon Üstadı',
  'Efsanevi Koleksiyoner',
];

export function calculateLevel(totalXp: number): LevelInfo {
  const safeXp = Math.max(0, totalXp);
  const xpPerLevel = 100;
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const currentLevelXp = safeXp % xpPerLevel;
  const progressPercent = Math.min(100, Math.round((currentLevelXp / xpPerLevel) * 100));

  const titleIndex = Math.min(level - 1, LEVEL_TITLES_TR.length - 1);
  const titleTr = LEVEL_TITLES_TR[titleIndex];

  return {
    level,
    titleTr,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    progressPercent,
  };
}

export function calculateConsecutiveLoginDays(loginDates: string[]): number {
  const uniqueDays = Array.from(
    new Set(loginDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))
  ).sort();

  if (uniqueDays.length === 0) return 0;

  let maxStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < uniqueDays.length; i++) {
    const prevMs = Date.parse(`${uniqueDays[i - 1]}T00:00:00Z`);
    const currMs = Date.parse(`${uniqueDays[i]}T00:00:00Z`);
    const diffDays = Math.round((currMs - prevMs) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      currentStreak += 1;
      if (currentStreak > maxStreak) maxStreak = currentStreak;
    } else {
      currentStreak = 1;
    }
  }

  return maxStreak;
}

export function evaluateBadges(stats: BadgeEvaluationStats): UserBadge[] {
  const isRegistered = stats.isRegistered ?? true;
  const consecutiveDays = stats.consecutiveLoginDays ?? 0;
  const trustScore = stats.trustScore ?? 0;

  return [
    // Koleksiyon Başarıları
    {
      id: 'badge_first_step',
      category: 'COLLECTION',
      categoryLabelTr: 'Koleksiyon Başarısı',
      nameTr: 'İlk Adım',
      descriptionTr: 'İlk koleksiyonunu oluştur.',
      icon: 'folder',
      xpReward: 50,
      earned: stats.collectionCount >= 1,
      progressText: `${Math.min(stats.collectionCount, 1)} / 1 koleksiyon`,
    },
    {
      id: 'badge_collector_10',
      category: 'COLLECTION',
      categoryLabelTr: 'Koleksiyon Başarısı',
      nameTr: 'Koleksiyoncu',
      descriptionTr: '10 öğeye ulaş.',
      icon: 'sparkles',
      xpReward: 30,
      earned: stats.itemCount >= 10,
      progressText: `${Math.min(stats.itemCount, 10)} / 10 öğe`,
    },
    {
      id: 'badge_passionate_collector_50',
      category: 'COLLECTION',
      categoryLabelTr: 'Koleksiyon Başarısı',
      nameTr: 'Tutkulu Koleksiyoncu',
      descriptionTr: '50 öğeye ulaş.',
      icon: 'award',
      xpReward: 75,
      earned: stats.itemCount >= 50,
      progressText: `${Math.min(stats.itemCount, 50)} / 50 öğe`,
    },
    {
      id: 'badge_master_collector_100',
      category: 'COLLECTION',
      categoryLabelTr: 'Koleksiyon Başarısı',
      nameTr: 'Usta Koleksiyoncu',
      descriptionTr: '100 öğeye ulaş.',
      icon: 'trophy',
      xpReward: 150,
      earned: stats.itemCount >= 100,
      progressText: `${Math.min(stats.itemCount, 100)} / 100 öğe`,
    },
    {
      id: 'badge_diversity_5',
      category: 'COLLECTION',
      categoryLabelTr: 'Koleksiyon Başarısı',
      nameTr: 'Çeşitlilik',
      descriptionTr: '5 farklı kategoride koleksiyon oluştur.',
      icon: 'layers',
      xpReward: 60,
      earned: stats.distinctCategoryCount >= 5,
      progressText: `${Math.min(stats.distinctCategoryCount, 5)} / 5 kategori`,
    },

    // Platform Başarıları
    {
      id: 'badge_new_member',
      category: 'PLATFORM',
      categoryLabelTr: 'Platform Başarısı',
      nameTr: 'Yeni Üye',
      descriptionTr: 'İlk kez kayıt ol.',
      icon: 'user',
      xpReward: 10,
      earned: isRegistered,
      progressText: isRegistered ? '1 / 1 kayıt' : '0 / 1 kayıt',
    },
    {
      id: 'badge_active_user_7',
      category: 'PLATFORM',
      categoryLabelTr: 'Platform Başarısı',
      nameTr: 'Aktif Kullanıcı',
      descriptionTr: '7 farklı günde platforma giriş yap.',
      icon: 'calendar',
      xpReward: 40,
      earned: stats.loginDaysCount >= 7,
      progressText: `${Math.min(stats.loginDaysCount, 7)} / 7 gün`,
    },
    {
      id: 'badge_continuous_user_10',
      category: 'PLATFORM',
      categoryLabelTr: 'Platform Başarısı',
      nameTr: 'Sürekli Kullanıcı',
      descriptionTr: '10 gün art arda platforma giriş yap.',
      icon: 'calendar',
      xpReward: 80,
      earned: consecutiveDays >= 10,
      progressText: `${Math.min(consecutiveDays, 10)} / 10 gün art arda`,
    },
    {
      id: 'badge_contributor',
      category: 'PLATFORM',
      categoryLabelTr: 'Platform Başarısı',
      nameTr: 'Katkıcı',
      descriptionTr: 'İlk katalog önerini yap.',
      icon: 'plus',
      xpReward: 15,
      earned: stats.submittedSuggestionCount >= 1,
      progressText: `${Math.min(stats.submittedSuggestionCount, 1)} / 1 öneri`,
    },
    {
      id: 'badge_innovator',
      category: 'PLATFORM',
      categoryLabelTr: 'Platform Başarısı',
      nameTr: 'Yenilikçi',
      descriptionTr: '1 yeni katalog önerin onaylansın.',
      icon: 'shield',
      xpReward: 25,
      earned: stats.approvedSuggestionCount >= 1,
      progressText: `${Math.min(stats.approvedSuggestionCount, 1)} / 1 onay`,
    },
    {
      id: 'badge_completer',
      category: 'PLATFORM',
      categoryLabelTr: 'Platform Başarısı',
      nameTr: 'Tamamlayıcı',
      descriptionTr: 'İlk koleksiyonunu tamamla.',
      icon: 'trophy',
      xpReward: 100,
      earned: stats.completedCollectionCount >= 1,
      progressText: `${Math.min(stats.completedCollectionCount, 1)} / 1 tamamlama`,
    },
    {
      id: 'badge_trustworthy_100',
      category: 'PLATFORM',
      categoryLabelTr: 'Platform Başarısı',
      nameTr: 'Güvenilir',
      descriptionTr: '100 güven puanına ulaş.',
      icon: 'shield',
      xpReward: 100,
      earned: trustScore >= 100,
      progressText: `${Math.min(Math.max(0, trustScore), 100)} / 100 puan`,
    },
  ];
}

export function detectNewlyEarnedBadges(
  previousBadges: UserBadge[],
  nextBadges: UserBadge[]
): UserBadge[] {
  const prevEarnedIds = new Set(previousBadges.filter((b) => b.earned).map((b) => b.id));
  return nextBadges.filter((b) => b.earned && !prevEarnedIds.has(b.id));
}
