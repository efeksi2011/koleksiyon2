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
  completedCollectionCount: number;
  approvedSuggestionCount: number;
  totalXp: number;
}

export interface UserBadge {
  id: string;
  nameTr: string;
  descriptionTr: string;
  icon: 'folder' | 'sparkles' | 'trophy' | 'shield' | 'award';
  earned: boolean;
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

export function calculateLevel(totalXp: number): LevelInfo {
  const safeXp = Math.max(0, totalXp);
  const xpPerLevel = 100;
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const currentLevelXp = safeXp % xpPerLevel;
  const progressPercent = Math.min(100, Math.round((currentLevelXp / xpPerLevel) * 100));

  let titleTr = 'Çırak Koleksiyoner';
  if (level >= 10) titleTr = 'Büyük Arşivci';
  else if (level >= 6) titleTr = 'Usta Küratör';
  else if (level >= 4) titleTr = 'Uzman Koleksiyoner';
  else if (level >= 2) titleTr = 'Meraklı Kaşif';

  return {
    level,
    titleTr,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    progressPercent,
  };
}

export function evaluateBadges(stats: BadgeEvaluationStats): UserBadge[] {
  return [
    {
      id: 'badge_first_collection',
      nameTr: 'İlk Koleksiyon',
      descriptionTr: 'İlk koleksiyonunu oluşturdu.',
      icon: 'folder',
      earned: stats.collectionCount >= 1,
    },
    {
      id: 'badge_first_item',
      nameTr: 'İlk Parça',
      descriptionTr: 'Koleksiyonuna ilk öğeyi ekledi.',
      icon: 'sparkles',
      earned: stats.itemCount >= 1,
    },
    {
      id: 'badge_collector_5',
      nameTr: 'Arşiv Kurucusu',
      descriptionTr: 'Koleksiyonlarında en az 5 parça biriktirdi.',
      icon: 'award',
      earned: stats.itemCount >= 5,
    },
    {
      id: 'badge_completed_collection',
      nameTr: 'Tamamlayıcı',
      descriptionTr: 'İlk koleksiyonunu tamamladı.',
      icon: 'trophy',
      earned: stats.completedCollectionCount >= 1,
    },
    {
      id: 'badge_catalog_contributor',
      nameTr: 'Katalog Katkıcısı',
      descriptionTr: 'En az 1 katalog önerisi onaylandı.',
      icon: 'shield',
      earned: stats.approvedSuggestionCount >= 1,
    },
  ];
}
