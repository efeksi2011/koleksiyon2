import { CollectionData, CollectionEntryData } from '../services/collection/collection-engine';
import { INITIAL_CATALOG_ITEMS } from './demo-catalog-data';
import {
  DEFAULT_XP_CONFIG,
  UserXpState,
  XpActionKey,
  XpConfigMap,
  awardXp,
  cloneDefaultXpConfig,
  createInitialXpState,
} from '../services/xp/xp-engine';

export interface UserProfileData {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarDataUrl?: string;
  createdAt: string;
  role: 'MEMBER' | 'EDITOR' | 'ADMIN';
  trustScore: number;
  completedCollectionIds: string[];
  submittedSuggestionCount: number;
  approvedSuggestionCount: number;
  loginDates: string[];
}

export const ACTIVE_USERNAME = 'aktif_kullanici';

export const INITIAL_COLLECTIONS: CollectionData[] = [
  {
    id: 'col_1',
    userId: 'aktif_kullanici',
    name: 'Nadir Türk Pullarım',
    description: '1920-1960 yılları arası cumhuriyet dönemi damgasız ve şarniyersiz özel pullar.',
    categorySlug: 'pul',
    privacy: 'PUBLIC',
    createdAt: new Date('2024-03-10T10:00:00Z'),
    updatedAt: new Date('2024-03-10T10:00:00Z'),
  },
  {
    id: 'col_2',
    userId: 'aktif_kullanici',
    name: 'Kişisel Karma Hazine',
    description: 'Plak, nadir kitap ve madeni para seçkisi.',
    privacy: 'PRIVATE',
    createdAt: new Date('2024-06-15T12:00:00Z'),
    updatedAt: new Date('2024-06-15T12:00:00Z'),
  },
];

export const INITIAL_ENTRIES: CollectionEntryData[] = [
  {
    id: 'ent_1',
    collectionId: 'col_1',
    catalogItemId: 'item_1',
    catalogItem: INITIAL_CATALOG_ITEMS[0],
    condition: 'MNH',
    acquisitionDate: new Date('2018-04-15'),
    acquisitionPlace: 'Ankara Pul Evi',
    paidPrice: 1200,
    currency: 'TRY',
    isPricePrivate: true,
    personalNotes: 'Dört tarafı mükemmel dişlenmiş, lekesiz zamk.',
    storyMarkdown: 'Bu pulu üniversitedeki tarih hocamın tavsiyesiyle ilk müzayede deneyimimde edindim.',
    tags: ['Cumhuriyet', 'Meclis', 'Nadir'],
    customOrder: 1,
    isFeatured: true,
    privacy: 'PUBLIC',
    userPhotos: [],
    createdAt: new Date('2024-03-11T09:00:00Z'),
    updatedAt: new Date('2024-03-11T09:00:00Z'),
  },
  {
    id: 'ent_2',
    collectionId: 'col_1',
    catalogItemId: 'item_1',
    catalogItem: INITIAL_CATALOG_ITEMS[0],
    condition: 'Used',
    acquisitionDate: new Date('2021-09-10'),
    acquisitionPlace: 'Bit Pazarı',
    paidPrice: 180,
    currency: 'TRY',
    isPricePrivate: true,
    personalNotes: 'Temiz damgalı ikinci yedek kopya.',
    tags: ['Damgalı', 'Yedek'],
    customOrder: 2,
    isFeatured: false,
    privacy: 'PUBLIC',
    userPhotos: [],
    createdAt: new Date('2024-03-12T14:30:00Z'),
    updatedAt: new Date('2024-03-12T14:30:00Z'),
  },
];

function createDefaultActiveXpState(): UserXpState {
  let state = createInitialXpState();
  state = awardXp(state, 'FIRST_COLLECTION', DEFAULT_XP_CONFIG, 'Nadir Türk Pullarım').nextState;
  state = awardXp(state, 'FIRST_ITEM', DEFAULT_XP_CONFIG, '1923 TBMM 1. Baskı Pul').nextState;
  state = awardXp(state, 'ADD_ITEM', DEFAULT_XP_CONFIG, 'Damgalı yedek kopya').nextState;
  return state;
}

export const DEMO_USERS: Record<string, UserProfileData> = {
  aktif_kullanici: {
    id: 'user_1',
    username: 'aktif_kullanici',
    displayName: 'Efe Koleksiyoner',
    bio: 'Cumhuriyet dönemi filateli, nadir kitap ve madeni para koleksiyoneri.',
    createdAt: '2024-03-01T09:00:00Z',
    role: 'EDITOR',
    trustScore: 65,
    completedCollectionIds: [],
    submittedSuggestionCount: 0,
    approvedSuggestionCount: 0,
    loginDates: ['2026-12-30'],
  },
  ahmet_koleksiyoner: {
    id: 'user_2',
    username: 'ahmet_koleksiyoner',
    displayName: 'Ahmet Yılmaz',
    bio: '1950 sonrası Türk anma pulları ve posta tarihi araştırmacısı.',
    createdAt: '2024-05-12T11:30:00Z',
    role: 'MEMBER',
    trustScore: 30,
    completedCollectionIds: ['col_ahmet_1'],
    submittedSuggestionCount: 3,
    approvedSuggestionCount: 2,
    loginDates: [
      '2026-12-20',
      '2026-12-21',
      '2026-12-22',
      '2026-12-23',
      '2026-12-24',
      '2026-12-25',
      '2026-12-26',
    ],
  },
  mehmet_tarih: {
    id: 'user_3',
    username: 'mehmet_tarih',
    displayName: 'Mehmet Demir',
    bio: 'Osmanlı ve erken Cumhuriyet dönemi matbaa tarihi meraklısı.',
    createdAt: '2024-02-18T16:15:00Z',
    role: 'EDITOR',
    trustScore: 80,
    completedCollectionIds: ['col_mehmet_1'],
    submittedSuggestionCount: 5,
    approvedSuggestionCount: 4,
    loginDates: ['2026-12-28', '2026-12-29', '2026-12-30'],
  },
};

const STORAGE_KEYS = {
  profiles: 'koleksiyon_profiles_v1',
  xpStates: 'koleksiyon_xp_states_v1',
  xpConfig: 'koleksiyon_xp_config_v1',
  collections: 'koleksiyon_user_collections_v1',
  entries: 'koleksiyon_user_entries_v1',
};

export function loadProfilesFromStorage(): Record<string, UserProfileData> {
  if (typeof window === 'undefined') return DEMO_USERS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.profiles);
    if (!raw) return DEMO_USERS;
    const parsed = JSON.parse(raw) as Record<string, UserProfileData>;
    return { ...DEMO_USERS, ...parsed };
  } catch {
    return DEMO_USERS;
  }
}

export function computeDistinctCollectionCategories(collections: CollectionData[]): number {
  const categories = new Set(
    collections.map((c) => c.categorySlug?.trim()).filter((slug): slug is string => Boolean(slug))
  );
  return categories.size;
}

export function recordUserLoginDay(username: string): Record<string, UserProfileData> {
  const profiles = loadProfilesFromStorage();
  const profile = profiles[username];
  if (!profile) return profiles;

  const today = new Date().toISOString().slice(0, 10);
  const existingDates = Array.isArray(profile.loginDates) ? profile.loginDates : [];
  if (existingDates.includes(today)) {
    return profiles;
  }

  const nextProfiles: Record<string, UserProfileData> = {
    ...profiles,
    [username]: {
      ...profile,
      loginDates: [...existingDates, today],
    },
  };
  saveProfilesToStorage(nextProfiles);
  return nextProfiles;
}

export function saveProfilesToStorage(profiles: Record<string, UserProfileData>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.profiles, JSON.stringify(profiles));
  } catch {
    // ignore storage errors
  }
}

export function loadXpConfigFromStorage(): XpConfigMap {
  if (typeof window === 'undefined') return cloneDefaultXpConfig();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.xpConfig);
    if (!raw) return cloneDefaultXpConfig();
    const parsed = JSON.parse(raw) as Partial<XpConfigMap>;
    const base = cloneDefaultXpConfig();
    (Object.keys(base) as XpActionKey[]).forEach((key) => {
      if (parsed[key] && typeof parsed[key]?.points === 'number') {
        base[key] = { ...base[key], points: Math.max(0, Math.round(parsed[key]!.points)) };
      }
    });
    return base;
  } catch {
    return cloneDefaultXpConfig();
  }
}

export function saveXpConfigToStorage(config: XpConfigMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.xpConfig, JSON.stringify(config));
  } catch {
    // ignore
  }
}

export function loadXpStatesFromStorage(): Record<string, UserXpState> {
  const defaults: Record<string, UserXpState> = {
    aktif_kullanici: createDefaultActiveXpState(),
    ahmet_koleksiyoner: awardXp(
      awardXp(createInitialXpState(), 'FIRST_COLLECTION', DEFAULT_XP_CONFIG).nextState,
      'APPROVED_SUGGESTION',
      DEFAULT_XP_CONFIG,
      '1958 Çanakkale Pulu'
    ).nextState,
    mehmet_tarih: awardXp(
      awardXp(createInitialXpState(), 'FIRST_COLLECTION_COMPLETE', DEFAULT_XP_CONFIG).nextState,
      'APPROVED_SUGGESTION',
      DEFAULT_XP_CONFIG
    ).nextState,
  };

  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.xpStates);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Record<string, UserXpState>;
    return { ...defaults, ...parsed };
  } catch {
    return defaults;
  }
}

export function saveXpStatesToStorage(states: Record<string, UserXpState>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.xpStates, JSON.stringify(states));
  } catch {
    // ignore
  }
}

export function loadCollectionsFromStorage(): CollectionData[] {
  if (typeof window === 'undefined') return INITIAL_COLLECTIONS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.collections);
    if (!raw) return INITIAL_COLLECTIONS;
    const parsed = JSON.parse(raw) as CollectionData[];
    return parsed.map((c) => ({
      ...c,
      createdAt: new Date(c.createdAt),
      updatedAt: new Date(c.updatedAt),
    }));
  } catch {
    return INITIAL_COLLECTIONS;
  }
}

export function saveCollectionsToStorage(collections: CollectionData[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.collections, JSON.stringify(collections));
  } catch {
    // ignore
  }
}

export function loadEntriesFromStorage(): CollectionEntryData[] {
  if (typeof window === 'undefined') return INITIAL_ENTRIES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.entries);
    if (!raw) return INITIAL_ENTRIES;
    const parsed = JSON.parse(raw) as CollectionEntryData[];
    return parsed.map((e) => ({
      ...e,
      acquisitionDate: e.acquisitionDate ? new Date(e.acquisitionDate) : undefined,
      createdAt: new Date(e.createdAt),
      updatedAt: new Date(e.updatedAt),
    }));
  } catch {
    return INITIAL_ENTRIES;
  }
}

export function saveEntriesToStorage(entries: CollectionEntryData[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.entries, JSON.stringify(entries));
  } catch {
    // ignore
  }
}
