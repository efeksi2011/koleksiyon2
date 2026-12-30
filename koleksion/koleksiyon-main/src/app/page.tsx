'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { INITIAL_CATEGORY_TEMPLATES } from '../config/category-templates';
import { TemplateFieldRenderer } from '../components/catalog/template-field-renderer';
import { DuplicateWarning } from '../components/catalog/duplicate-warning';
import { EditorReviewQueue } from '../components/catalog/editor-review-queue';
import { MultiAnglePhotoUploader, PhotoSlot } from '../components/catalog/multi-angle-photo-uploader';
import { CollectionManager } from '../components/collection/collection-manager';
import { CollectionData, CollectionEntryData } from '../services/collection/collection-engine';
import {
  CatalogEngine,
  CatalogItemData,
  SuggestionRecord,
  detectDuplicates,
  DuplicateMatch,
} from '../services/catalog/catalog-engine';
import {
  BookOpen,
  PlusCircle,
  Shield,
  Layers,
  History,
  Check,
  Search,
  Filter,
  Bookmark,
  Sparkles,
} from 'lucide-react';

import { INITIAL_CATALOG_ITEMS as INITIAL_ITEMS } from '../lib/demo-catalog-data';
import {
  ACTIVE_USERNAME,
  INITIAL_COLLECTIONS,
  INITIAL_ENTRIES,
  computeDistinctCollectionCategories,
  loadCollectionsFromStorage,
  loadEntriesFromStorage,
  loadProfilesFromStorage,
  loadXpConfigFromStorage,
  loadXpStatesFromStorage,
  recordUserLoginDay,
  saveCollectionsToStorage,
  saveEntriesToStorage,
  saveProfilesToStorage,
  saveXpStatesToStorage,
} from '../lib/demo-profile-data';
import {
  UserBadge,
  XpActionKey,
  awardXp,
  calculateConsecutiveLoginDays,
  createInitialXpState,
  detectNewlyEarnedBadges,
  evaluateBadges,
} from '../services/xp/xp-engine';

const SAMPLE_COLLECTIONS: CollectionData[] = [
  {
    id: 'col_1',
    userId: 'aktif_kullanici',
    name: 'Nadir Türk Pullarım',
    description: '1920-1960 yılları arası cumhuriyet dönemi damgasız ve şarniyersiz özel pullar.',
    categorySlug: 'pul',
    privacy: 'PUBLIC',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'col_2',
    userId: 'aktif_kullanici',
    name: 'Kişisel Karma Hazine',
    description: 'Plak, nadir kitap ve madeni para seçkisi.',
    privacy: 'PRIVATE',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const SAMPLE_ENTRIES: CollectionEntryData[] = [
  {
    id: 'ent_1',
    collectionId: 'col_1',
    catalogItemId: 'item_1',
    catalogItem: INITIAL_ITEMS[0],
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
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'ent_2',
    collectionId: 'col_1',
    catalogItemId: 'item_1',
    catalogItem: INITIAL_ITEMS[0],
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
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export default function HomePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'catalog' | 'propose' | 'collections' | 'editor'>('catalog');
  const [selectedCategory, setSelectedCategory] = useState<string>('pul');
  const [searchQuery, setSearchQuery] = useState('');
  const [userCollections, setUserCollections] = useState<CollectionData[]>(INITIAL_COLLECTIONS);
  const [userEntries, setUserEntries] = useState<CollectionEntryData[]>(INITIAL_ENTRIES);
  const [completedCollectionIds, setCompletedCollectionIds] = useState<string[]>([]);
  const [xpToast, setXpToast] = useState<string | null>(null);
  const [badgeToast, setBadgeToast] = useState<string | null>(null);

  useEffect(() => {
    const loadedCols = loadCollectionsFromStorage();
    const loadedEnts = loadEntriesFromStorage();
    setUserCollections(loadedCols);
    setUserEntries(loadedEnts);
    const profiles = recordUserLoginDay(ACTIVE_USERNAME);
    setCompletedCollectionIds(profiles[ACTIVE_USERNAME]?.completedCollectionIds ?? []);

    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    const categoryParam = params.get('category');

    if (
      tabParam === 'catalog' ||
      tabParam === 'propose' ||
      tabParam === 'collections' ||
      tabParam === 'editor'
    ) {
      setActiveTab(tabParam);
    }

    if (categoryParam && INITIAL_CATEGORY_TEMPLATES[categoryParam]) {
      setSelectedCategory(categoryParam);
    }
  }, []);

  const grantUserXp = (username: string, actionKey: XpActionKey, note?: string): number => {
    const config = loadXpConfigFromStorage();
    const states = loadXpStatesFromStorage();
    const current = states[username] ?? createInitialXpState();
    const { nextState, awardedPoints } = awardXp(current, actionKey, config, note);

    if (awardedPoints > 0) {
      saveXpStatesToStorage({ ...states, [username]: nextState });
      if (username === ACTIVE_USERNAME) {
        setXpToast(`+${awardedPoints} XP kazanıldı: ${config[actionKey].labelTr}`);
      }
    }
    return awardedPoints;
  };

  const getActiveBadgesSnapshot = (
    cols: CollectionData[],
    ents: CollectionEntryData[],
    profileOverride?: Partial<{
      completedCollectionIds: string[];
      submittedSuggestionCount: number;
      approvedSuggestionCount: number;
    }>
  ): UserBadge[] => {
    const profiles = loadProfilesFromStorage();
    const activeProfile = profiles[ACTIVE_USERNAME];
    const xpStates = loadXpStatesFromStorage();
    const userCols = cols.filter((c) => c.userId === ACTIVE_USERNAME);
    const userColIds = new Set(userCols.map((c) => c.id));
    const userEnts = ents.filter((e) => userColIds.has(e.collectionId));

    return evaluateBadges({
      collectionCount: userCols.length,
      itemCount: userEnts.length,
      distinctCategoryCount: computeDistinctCollectionCategories(userCols),
      completedCollectionCount:
        profileOverride?.completedCollectionIds?.length ??
        activeProfile?.completedCollectionIds.length ??
        0,
      submittedSuggestionCount:
        profileOverride?.submittedSuggestionCount ?? activeProfile?.submittedSuggestionCount ?? 0,
      approvedSuggestionCount:
        profileOverride?.approvedSuggestionCount ?? activeProfile?.approvedSuggestionCount ?? 0,
      loginDaysCount: activeProfile?.loginDates?.length ?? 1,
      consecutiveLoginDays: calculateConsecutiveLoginDays(activeProfile?.loginDates ?? []),
      trustScore: activeProfile?.trustScore ?? 0,
      isRegistered: true,
      totalXp: xpStates[ACTIVE_USERNAME]?.totalXp ?? 0,
    });
  };

  const notifyNewBadges = (prevBadges: UserBadge[], nextBadges: UserBadge[]) => {
    const newlyEarned = detectNewlyEarnedBadges(prevBadges, nextBadges);
    if (newlyEarned.length > 0) {
      setBadgeToast(
        `Yeni Rozet Kazanıldı: ${newlyEarned.map((b) => `${b.nameTr} (+${b.xpReward} XP)`).join(', ')}`
      );
    }
  };

  const incrementActiveSubmittedSuggestion = () => {
    const prevBadges = getActiveBadgesSnapshot(userCollections, userEntries);
    const profiles = loadProfilesFromStorage();
    const current = profiles[ACTIVE_USERNAME];
    if (!current) return;

    const nextCount = (current.submittedSuggestionCount ?? 0) + 1;
    saveProfilesToStorage({
      ...profiles,
      [ACTIVE_USERNAME]: {
        ...current,
        submittedSuggestionCount: nextCount,
      },
    });
    const nextBadges = getActiveBadgesSnapshot(userCollections, userEntries, {
      submittedSuggestionCount: nextCount,
    });
    notifyNewBadges(prevBadges, nextBadges);
  };

  // Form durumu
  const [formTitle, setFormTitle] = useState('');
  const [formCountry, setFormCountry] = useState('Türkiye');
  const [formYear, setFormYear] = useState<number | ''>(1950);
  const [formBarcode, setFormBarcode] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [customFields, setCustomFields] = useState<Record<string, any>>({});
  const [duplicateMatches, setDuplicateMatches] = useState<DuplicateMatch[]>([]);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [isProposingCategory, setIsProposingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryNotes, setNewCategoryNotes] = useState('');
  const [categoryProposalSuccess, setCategoryProposalSuccess] = useState<string | null>(null);

  // En az iki açıdan fotoğraf yükleme gereksinimi (Şartname Madde 4.2 & Kullanıcı Tercihi)
  const [photoSlots, setPhotoSlots] = useState<PhotoSlot[]>([
    { id: 'front', angleLabelTr: '1. Açı: Ön Yüz / Kapak', angleLabelEn: 'Angle 1: Front / Cover', required: true },
    { id: 'back', angleLabelTr: '2. Açı: Arka Yüz / Alt', angleLabelEn: 'Angle 2: Back / Reverse', required: true },
    { id: 'detail', angleLabelTr: '3. Açı: Damga / Seri / Detay', angleLabelEn: 'Angle 3: Mark / Detail', required: false },
  ]);
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Örnek bekleyen öneriler
  const [suggestions, setSuggestions] = useState<SuggestionRecord[]>([
    {
      id: 'sug_101',
      type: 'CREATE',
      userId: 'ahmet_koleksiyoner',
      proposedData: {
        title: '1958 Çanakkale Zaferi Anma Pulu',
        categorySlug: 'pul',
        country: 'Türkiye',
        year: 1958,
        customFields: { perforation: '12', faceValue: '50 Kuruş' },
      },
      status: 'PENDING',
      createdAt: new Date(),
    },
    {
      id: 'sug_102',
      type: 'UPDATE',
      catalogItemId: 'item_1',
      userId: 'mehmet_tarih',
      proposedData: {
        description: 'Detaylı basım bilgisi: Damga matbaasında litografi yöntemiyle basılmıştır.',
      },
      status: 'PENDING',
      createdAt: new Date(),
    },
  ]);

  const template = INITIAL_CATEGORY_TEMPLATES[selectedCategory] ?? INITIAL_CATEGORY_TEMPLATES.genel;

  // Başlık değiştikçe mükerrer kayıt kontrolü
  const handleTitleChange = (val: string) => {
    setFormTitle(val);
    if (val.trim().length >= 3) {
      const matches = detectDuplicates(
        { title: val, year: formYear === '' ? undefined : formYear, barcode: formBarcode },
        INITIAL_ITEMS
      );
      setDuplicateMatches(matches);
    } else {
      setDuplicateMatches([]);
    }
  };

  const handleCustomFieldChange = (key: string, value: any) => {
    setCustomFields((prev) => ({ ...prev, [key]: value }));
  };

  const handleProposeSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // En az 2 açı kontrolü
    const uploaded = photoSlots.filter((s) => Boolean(s.dataUrl));
    if (uploaded.length < 2) {
      setPhotoError(
        'Katalog doğruluğu ve topluluk incelemesi için en az iki farklı açıdan (Ön Yüz ve Arka Yüz/Detay) fotoğraf yüklemeniz zorunludur.'
      );
      return;
    }

    setPhotoError(null);
    incrementActiveSubmittedSuggestion();
    setSubmitSuccess(
      'Katalog öneriniz ve 2 açılı fotoğraflarınız başarıyla kaydedildi ve Editör İnceleme Kuyruğuna iletildi. Onaylandığında +10 Güven Puanı kazanacaksınız.'
    );
    setFormTitle('');
    setCustomFields({});
    setDuplicateMatches([]);
    setPhotoSlots([
      { id: 'front', angleLabelTr: '1. Açı: Ön Yüz / Kapak', angleLabelEn: 'Angle 1: Front / Cover', required: true },
      { id: 'back', angleLabelTr: '2. Açı: Arka Yüz / Alt', angleLabelEn: 'Angle 2: Back / Reverse', required: true },
      { id: 'detail', angleLabelTr: '3. Açı: Damga / Seri / Detay', angleLabelEn: 'Angle 3: Mark / Detail', required: false },
    ]);
  };

  const filteredItems = INITIAL_ITEMS.filter((item) => {
    const matchesCat = item.categorySlug === selectedCategory;
    const matchesSearch =
      searchQuery === '' ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Karşılama ve Modüler Sekmeler */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-current/15 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Collexy Katalog ve Wiki
          </h1>
          <p className="text-sm opacity-75 mt-1">
            Topluluk tarafından düzenlenen, sürüm geçmişine sahip açık koleksiyon arşivi.
          </p>
        </div>

        {/* Ana Sekme Butonları */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-black/10 rounded-lg text-xs font-semibold">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-3 py-2 rounded-md transition-all min-h-touch flex items-center gap-1.5 ${
              activeTab === 'catalog'
                ? 'bg-white text-surface-900 shadow-sm font-bold'
                : 'opacity-75 hover:opacity-100'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Katalog Tarayıcı
          </button>
          <button
            onClick={() => setActiveTab('collections')}
            className={`px-3 py-2 rounded-md transition-all min-h-touch flex items-center gap-1.5 ${
              activeTab === 'collections'
                ? 'bg-white text-surface-900 shadow-sm font-bold'
                : 'opacity-75 hover:opacity-100'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5 text-brand-600" />
            Koleksiyonum
          </button>
          <button
            onClick={() => setActiveTab('propose')}
            className={`px-3 py-2 rounded-md transition-all min-h-touch flex items-center gap-1.5 ${
              activeTab === 'propose'
                ? 'bg-white text-surface-900 shadow-sm font-bold'
                : 'opacity-75 hover:opacity-100'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Yeni Öğe Öner
          </button>
          <button
            onClick={() => setActiveTab('editor')}
            className={`px-3 py-2 rounded-md transition-all min-h-touch flex items-center gap-1.5 ${
              activeTab === 'editor'
                ? 'bg-white text-surface-900 shadow-sm font-bold'
                : 'opacity-75 hover:opacity-100'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            Editör Kuyruğu ({suggestions.length})
          </button>
        </div>
      </div>

      {/* XP ve Rozet Kazanım Bildirimleri */}
      {(xpToast || badgeToast) && (
        <div className="space-y-2">
          {xpToast && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-semibold">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                <span>{xpToast}</span>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/profile" className="text-xs font-bold underline hover:no-underline px-2 py-1">
                  Profile Git
                </Link>
                <button
                  type="button"
                  onClick={() => setXpToast(null)}
                  className="px-3 py-1.5 text-xs font-bold text-amber-950 bg-amber-200 hover:bg-amber-300 rounded-md min-h-touch"
                >
                  Tamam
                </button>
              </div>
            </div>
          )}
          {badgeToast && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-semibold">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{badgeToast}</span>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/profile" className="text-xs font-bold underline hover:no-underline px-2 py-1">
                  Rozetleri Gör
                </Link>
                <button
                  type="button"
                  onClick={() => setBadgeToast(null)}
                  className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md min-h-touch"
                >
                  Tamam
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Kategori Seçici Barı (10 Dinamik Şablon - Yalnızca Katalog ve Öneri Sekmelerinde) */}
      {(activeTab === 'catalog' || activeTab === 'propose') && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {Object.entries(INITIAL_CATEGORY_TEMPLATES)
            .filter(([slug]) => slug !== 'genel')
            .map(([slug, tmpl]) => {
            const isSelected =
              selectedCategory === slug && !(activeTab === 'propose' && isProposingCategory);
            return (
              <button
                key={slug}
                onClick={() => {
                  setSelectedCategory(slug);
                  setIsProposingCategory(false);
                }}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all min-h-touch flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-brand-600 text-white shadow-sm ring-2 ring-brand-500/30'
                    : 'bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-300 hover:bg-surface-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{tmpl.nameTr}</span>
              </button>
            );
          })}

          {activeTab === 'propose' && (
            <button
              type="button"
              onClick={() => {
                setIsProposingCategory(true);
                setCategoryProposalSuccess(null);
              }}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all min-h-touch flex items-center gap-1.5 border ${
                isProposingCategory
                  ? 'bg-brand-600 text-white border-brand-600 shadow-sm ring-2 ring-brand-500/30'
                  : 'border-dashed border-brand-400 dark:border-brand-600 text-brand-700 dark:text-brand-300 bg-brand-50/60 dark:bg-brand-950/30 hover:bg-brand-100 dark:hover:bg-brand-950/60'
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Yeni Kategori Öner</span>
            </button>
          )}
        </div>
      )}

      {/* TAB 1: KATALOG TARAYICI */}
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3 top-3 text-surface-400" />
              <input
                type="text"
                placeholder={`${template.nameTr} içinde ara...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 dark:border-surface-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-touch placeholder:text-surface-400"
              />
            </div>
            <div className="text-xs text-surface-500">
              Şablon: <span className="font-semibold text-surface-700 dark:text-surface-300">{template.nameTr}</span> ({template.fields.length} özel alan tanımlı)
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="group relative p-5 rounded-xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 hover:border-brand-400 dark:hover:border-brand-600 hover:shadow-md transition-all shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300">
                    Sürüm #{item.currentVersion} • Onaylı
                  </span>
                  <span className="text-xs text-surface-500">{item.country} • {item.year}</span>
                </div>

                <h3 className="text-base font-bold text-surface-900 dark:text-surface-50 leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                  <Link
                    href={`/catalog/${item.id}`}
                    className="after:absolute after:inset-0 focus:outline-none"
                  >
                    {item.title}
                  </Link>
                </h3>

                {item.description && (
                  <p className="text-xs text-surface-600 dark:text-surface-400 line-clamp-2">
                    {item.description}
                  </p>
                )}

                {/* Kategoriye özel alanlar */}
                <div className="pt-2 border-t border-surface-100 dark:border-surface-800/60 grid grid-cols-2 gap-2 text-[11px]">
                  {Object.entries(item.customFields ?? {}).map(([k, v]) => (
                    <div key={k}>
                      <span className="text-surface-400 capitalize">{k}:</span>{' '}
                      <span className="font-medium text-surface-700 dark:text-surface-300">{String(v)}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-xs text-brand-600 dark:text-brand-400 font-semibold group-hover:underline">
                    Detayları Gör →
                  </span>
                  <button
                    type="button"
                    onClick={() => alert(`"${item.title}" için Hata Bildirimi editör inceleme kuyruğuna iletildi.`)}
                    className="relative z-10 text-xs text-surface-500 hover:text-rose-600 min-h-touch px-2"
                  >
                    Hata Bildir
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredItems.length === 0 && (
            <div className="p-12 text-center rounded-xl border border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-900/50">
              <p className="text-sm text-surface-600 dark:text-surface-400">
                Seçilen kategoride henüz kayıt bulunmuyor.
              </p>
              <button
                onClick={() => setActiveTab('propose')}
                className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg min-h-touch shadow-sm"
              >
                <PlusCircle className="w-4 h-4" />
                Bu Kategoriye İlk Kaydı Öner
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: YENİ ÖĞE ÖNER & MÜKERRER KONTROLÜ */}
      {activeTab === 'propose' && (
        <div className="max-w-2xl mx-auto p-6 bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 shadow-sm space-y-6">
          {categoryProposalSuccess && (
            <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{categoryProposalSuccess}</span>
            </div>
          )}

          {isProposingCategory ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const trimmedName = newCategoryName.trim();
                if (!trimmedName) return;

                const newSuggestion: SuggestionRecord = {
                  id: `sug_cat_${Date.now()}`,
                  type: 'CATEGORY_PROPOSAL',
                  userId: 'aktif_kullanici',
                  proposedData: {
                    title: trimmedName,
                    categorySlug: trimmedName
                      .toLowerCase()
                      .replace(/[^a-z0-9ğüşıöç]+/gi, '-')
                      .replace(/^-|-$/g, ''),
                    description: newCategoryNotes.trim() || undefined,
                  },
                  status: 'PENDING',
                  createdAt: new Date(),
                };

                setSuggestions((prev) => [newSuggestion, ...prev]);
                incrementActiveSubmittedSuggestion();
                setCategoryProposalSuccess(
                  `"${trimmedName}" kategori öneriniz Editör Kuyruğuna iletildi.`
                );
                setNewCategoryName('');
                setNewCategoryNotes('');
                setIsProposingCategory(false);
              }}
              className="space-y-5"
            >
              <div>
                <h2 className="text-lg font-bold text-surface-900 dark:text-surface-50">
                  Yeni Kategori Önerisi
                </h2>
                <p className="text-xs text-surface-500 mt-0.5">
                  Katalogda yer almasını istediğiniz yeni koleksiyon kategorisini yazın; öneriniz doğrudan Editör Kuyruğuna gönderilecektir.
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-surface-700 dark:text-surface-300 flex items-center justify-between mb-1">
                  <span>Kategori Adı</span>
                  <span className="text-[10px] text-rose-500">Zorunlu</span>
                </label>
                <input
                  type="text"
                  required
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Örn: Antika Saatler, Madalya ve Nişanlar, Çizgi Roman"
                  className="w-full px-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 dark:border-surface-600 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-touch placeholder:text-surface-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1 block">
                  Açıklama veya Önerilen Alanlar (İsteğe Bağlı)
                </label>
                <textarea
                  rows={3}
                  value={newCategoryNotes}
                  onChange={(e) => setNewCategoryNotes(e.target.value)}
                  placeholder="Bu kategoride hangi teknik alanların (ör. marka, kalibre, basım yılı) yer almasını önerirsiniz?"
                  className="w-full px-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 dark:border-surface-600 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-touch placeholder:text-surface-400"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsProposingCategory(false)}
                  className="px-4 py-2 text-xs font-semibold text-surface-600 dark:text-surface-300 bg-surface-100 dark:bg-surface-800 hover:bg-surface-200 rounded-md min-h-touch"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-md shadow-sm min-h-touch flex items-center gap-1.5"
                >
                  <PlusCircle className="w-4 h-4" />
                  Editör Kuyruğuna Gönder
                </button>
              </div>
            </form>
          ) : (
            <>
          <div>
            <h2 className="text-lg font-bold text-surface-900 dark:text-surface-50">
              Yeni Katalog Öğesi Önerisi ({template.nameTr})
            </h2>
            <p className="text-xs text-surface-500 mt-0.5">
              Topluluk onayından geçen öneriler doğrudan katalogda yayınlanır ve profilinize +10 Güven Puanı kazandırır.
            </p>
          </div>

          {submitSuccess && (
            <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{submitSuccess}</span>
            </div>
          )}

          <form onSubmit={handleProposeSubmit} className="space-y-5">
            {/* Fotoğraf Yükleme Bölümü (En az 2 açı zorunlu) */}
            <div className="p-4 rounded-xl border border-surface-200 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-950/50">
              <MultiAnglePhotoUploader
                slots={photoSlots}
                onChange={setPhotoSlots}
                error={photoError ?? undefined}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-surface-700 dark:text-surface-300 flex items-center justify-between mb-1">
                <span>Başlık</span>
                <span className="text-[10px] text-rose-500">Zorunlu</span>
              </label>
              <input
                type="text"
                required
                value={formTitle}
                placeholder="Örn: 1923 Türkiye Büyük Millet Meclisi 1. Baskı Pul"
                onChange={(e) => handleTitleChange(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 dark:border-surface-600 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-touch placeholder:text-surface-400"
              />
            </div>

            {/* Gerçek Zamanlı Mükerrer Kayıt Uyarısı (Şartname Madde 4.14) */}
            <DuplicateWarning
              matches={duplicateMatches}
              onSelectExisting={(id) => router.push(`/catalog/${id}`)}
              onProceedAnyway={() => setDuplicateMatches([])}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1 block">
                  Menşe Ülke
                </label>
                <input
                  type="text"
                  value={formCountry}
                  onChange={(e) => setFormCountry(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 dark:border-surface-600 rounded-md min-h-touch placeholder:text-surface-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1 block">
                  Yıl
                </label>
                <input
                  type="number"
                  value={formYear}
                  onChange={(e) => setFormYear(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 dark:border-surface-600 rounded-md min-h-touch placeholder:text-surface-400"
                />
              </div>
            </div>

            {template.hasBarcodes && (
              <div>
                <label className="text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1 block">
                  Barkod / ISBN / UPC
                </label>
                <input
                  type="text"
                  value={formBarcode}
                  placeholder="Barkod veya tanımlayıcı kod..."
                  onChange={(e) => setFormBarcode(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 dark:border-surface-600 rounded-md min-h-touch placeholder:text-surface-400"
                />
              </div>
            )}

            {/* Dinamik Şablon Alanları */}
            <div className="pt-2 border-t border-surface-200 dark:border-surface-800">
              <h4 className="text-xs font-bold text-surface-900 dark:text-surface-100 mb-3">
                {template.nameTr} Özel Alanları
              </h4>
              <TemplateFieldRenderer
                fields={template.fields}
                values={customFields}
                onChange={handleCustomFieldChange}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1 block">
                Açıklama ve Tarihçe
              </label>
              <textarea
                rows={3}
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Öğenin tarihi, özellikleri veya baskı detayları..."
                className="w-full px-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 dark:border-surface-600 rounded-md min-h-touch placeholder:text-surface-400"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-md shadow-sm min-h-touch flex items-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4" />
                Öneriyi İncelemeye Gönder
              </button>
            </div>
          </form>
            </>
          )}
        </div>
      )}

      {/* TAB: KOLEKSİYONUM (Aşama 2) */}
      {activeTab === 'collections' && (
        <CollectionManager
          initialCollections={userCollections}
          initialEntries={userEntries}
          completedCollectionIds={completedCollectionIds}
          onCollectionsChange={(cols) => {
            const prevBadges = getActiveBadgesSnapshot(userCollections, userEntries);
            setUserCollections(cols);
            saveCollectionsToStorage(cols);
            notifyNewBadges(prevBadges, getActiveBadgesSnapshot(cols, userEntries));
          }}
          onEntriesChange={(ents) => {
            const prevBadges = getActiveBadgesSnapshot(userCollections, userEntries);
            setUserEntries(ents);
            saveEntriesToStorage(ents);
            notifyNewBadges(prevBadges, getActiveBadgesSnapshot(userCollections, ents));
          }}
          onCollectionCreated={(col) => {
            grantUserXp(ACTIVE_USERNAME, 'FIRST_COLLECTION', col.name);
          }}
          onEntryAdded={(entry) => {
            const firstAward = grantUserXp(ACTIVE_USERNAME, 'FIRST_ITEM', entry.catalogItem?.title);
            if (firstAward === 0) {
              grantUserXp(ACTIVE_USERNAME, 'ADD_ITEM', entry.catalogItem?.title);
            }
          }}
          onCollectionCompleted={(col) => {
            const prevBadges = getActiveBadgesSnapshot(userCollections, userEntries);
            const nextCompleted = completedCollectionIds.includes(col.id)
              ? completedCollectionIds
              : [...completedCollectionIds, col.id];
            setCompletedCollectionIds(nextCompleted);

            const profiles = loadProfilesFromStorage();
            const currentProfile = profiles[ACTIVE_USERNAME];
            if (currentProfile) {
              saveProfilesToStorage({
                ...profiles,
                [ACTIVE_USERNAME]: {
                  ...currentProfile,
                  completedCollectionIds: nextCompleted,
                },
              });
            }

            grantUserXp(ACTIVE_USERNAME, 'FIRST_COLLECTION_COMPLETE', col.name);
            notifyNewBadges(
              prevBadges,
              getActiveBadgesSnapshot(userCollections, userEntries, {
                completedCollectionIds: nextCompleted,
              })
            );
          }}
        />
      )}

      {/* TAB 3: EDİTÖR KUYRUĞU */}
      {activeTab === 'editor' && (
        <div className="space-y-4">
          <div className="border-b border-surface-200 dark:border-surface-800 pb-3">
            <h2 className="text-lg font-bold text-surface-900 dark:text-surface-50">
              Editör İnceleme ve Onay Masası
            </h2>
            <p className="text-xs text-surface-500">
              Kullanıcıların gönderdiği yeni öğe, düzenleme ve hata bildirimlerini inceleyin.
            </p>
          </div>

          <EditorReviewQueue
            suggestions={suggestions}
            onApprove={(id, note) => {
              const approvedSuggestion = suggestions.find((s) => s.id === id);
              setSuggestions((prev) => prev.filter((s) => s.id !== id));

              let xpAwarded = 0;
              if (approvedSuggestion) {
                const targetUser = approvedSuggestion.userId;
                xpAwarded = grantUserXp(
                  targetUser,
                  'APPROVED_SUGGESTION',
                  approvedSuggestion.proposedData.title
                );

                const profiles = loadProfilesFromStorage();
                const targetProfile = profiles[targetUser];
                if (targetProfile) {
                  saveProfilesToStorage({
                    ...profiles,
                    [targetUser]: {
                      ...targetProfile,
                      trustScore: targetProfile.trustScore + 10,
                      approvedSuggestionCount: targetProfile.approvedSuggestionCount + 1,
                    },
                  });
                }
              }

              alert(
                `Öneri onaylandı ve yayınlandı (+10 Güven Puanı${xpAwarded > 0 ? `, +${xpAwarded} XP` : ''} eklendi). Not: ${note ?? 'Yok'}`
              );
            }}
            onReject={(id, note) => {
              setSuggestions((prev) => prev.filter((s) => s.id !== id));
              alert(`Öneri reddedildi (-5 Güven Puanı düşürüldü). Gerekçe: ${note}`);
            }}
          />
        </div>
      )}
    </div>
  );
}
