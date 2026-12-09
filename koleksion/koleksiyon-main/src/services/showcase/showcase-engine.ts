import { CollectionEntryData, PrivacyLevel } from '../collection/collection-engine';

export type ShowcaseLayout = 'GRID' | 'MASONRY' | 'SHELF' | 'TIMELINE' | 'MAP';

export interface ShowcaseTheme {
  id: string;
  nameTr: string;
  nameEn: string;
  isDark: boolean;
  pageBgHex: string;
  pageGradientCss: string;
  pageTextHex: string;
  backgroundClass: string;
  surfaceClass: string;
  textClass: string;
  mutedTextClass: string;
  accentClass: string;
  borderClass: string;
  swatchColors: [string, string, string];
}

export interface ShowcaseFontPairing {
  id: string;
  nameTr: string;
  nameEn: string;
  headingClass: string;
  bodyClass: string;
}

export const SHOWCASE_THEMES: Record<string, ShowcaseTheme> = {
  'classic-slate': {
    id: 'classic-slate',
    nameTr: 'Klasik Arduvaz',
    nameEn: 'Classic Slate',
    isDark: false,
    pageBgHex: '#eef2f6',
    pageGradientCss: 'radial-gradient(circle at top center, #ffffff 0%, #eef2f6 55%, #e2e8f0 100%)',
    pageTextHex: '#0f172a',
    backgroundClass: 'bg-[#f4f7fa]',
    surfaceClass: 'bg-white',
    textClass: 'text-slate-900',
    mutedTextClass: 'text-slate-600',
    accentClass: 'bg-brand-600 text-white',
    borderClass: 'border-slate-200',
    swatchColors: ['#eef2f6', '#0f172a', '#0270c7'],
  },
  'museum-ivory': {
    id: 'museum-ivory',
    nameTr: 'Müze Fildişi',
    nameEn: 'Museum Ivory',
    isDark: false,
    pageBgHex: '#f6efe0',
    pageGradientCss: 'radial-gradient(circle at top center, #fffdf8 0%, #f6efe0 60%, #eadec6 100%)',
    pageTextHex: '#1c1917',
    backgroundClass: 'bg-[#fbf6ea]',
    surfaceClass: 'bg-[#fffdf8]',
    textClass: 'text-stone-900',
    mutedTextClass: 'text-stone-600',
    accentClass: 'bg-amber-800 text-amber-50',
    borderClass: 'border-amber-200',
    swatchColors: ['#f6efe0', '#1c1917', '#92400e'],
  },
  'midnight-gallery': {
    id: 'midnight-gallery',
    nameTr: 'Gece Galerisi',
    nameEn: 'Midnight Gallery',
    isDark: true,
    pageBgHex: '#09090b',
    pageGradientCss: 'radial-gradient(circle at top center, #1c1917 0%, #09090b 65%, #000000 100%)',
    pageTextHex: '#fafafa',
    backgroundClass: 'bg-[#111114]',
    surfaceClass: 'bg-[#1a1a1f]',
    textClass: 'text-zinc-50',
    mutedTextClass: 'text-zinc-400',
    accentClass: 'bg-amber-500 text-zinc-950',
    borderClass: 'border-zinc-800',
    swatchColors: ['#09090b', '#fafafa', '#f59e0b'],
  },
  'botanical-sage': {
    id: 'botanical-sage',
    nameTr: 'Botanik Adaçayı',
    nameEn: 'Botanical Sage',
    isDark: false,
    pageBgHex: '#e6f0ea',
    pageGradientCss: 'radial-gradient(circle at top center, #f6fbf8 0%, #e6f0ea 60%, #d3e4da 100%)',
    pageTextHex: '#022c22',
    backgroundClass: 'bg-[#eff6f1]',
    surfaceClass: 'bg-[#fafdfb]',
    textClass: 'text-emerald-950',
    mutedTextClass: 'text-emerald-800',
    accentClass: 'bg-emerald-700 text-white',
    borderClass: 'border-emerald-200',
    swatchColors: ['#e6f0ea', '#022c22', '#047857'],
  },
  'archival-burgundy': {
    id: 'archival-burgundy',
    nameTr: 'Arşiv Bordo',
    nameEn: 'Archival Burgundy',
    isDark: false,
    pageBgHex: '#f7eaed',
    pageGradientCss: 'radial-gradient(circle at top center, #fffafa 0%, #f7eaed 60%, #ebd4da 100%)',
    pageTextHex: '#4c0519',
    backgroundClass: 'bg-[#fbf1f3]',
    surfaceClass: 'bg-[#fffafa]',
    textClass: 'text-rose-950',
    mutedTextClass: 'text-rose-900',
    accentClass: 'bg-rose-900 text-rose-50',
    borderClass: 'border-rose-200',
    swatchColors: ['#f7eaed', '#4c0519', '#881337'],
  },
};

export const SHOWCASE_FONT_PAIRINGS: Record<string, ShowcaseFontPairing> = {
  'serif-sans': {
    id: 'serif-sans',
    nameTr: 'Klasik Müze (Serif + Sans)',
    nameEn: 'Classic Museum (Serif + Sans)',
    headingClass: 'font-serif',
    bodyClass: 'font-sans',
  },
  'modern-clean': {
    id: 'modern-clean',
    nameTr: 'Modern Galeri (Geometrik Sans)',
    nameEn: 'Modern Gallery (Clean Sans)',
    headingClass: 'font-sans tracking-tight',
    bodyClass: 'font-sans',
  },
  'editorial-serif': {
    id: 'editorial-serif',
    nameTr: 'Editoryal Arşiv (Tam Serif)',
    nameEn: 'Editorial Archive (Full Serif)',
    headingClass: 'font-serif',
    bodyClass: 'font-serif',
  },
  'archival-mono': {
    id: 'archival-mono',
    nameTr: 'Katalog Daktilo (Serif + Mono)',
    nameEn: 'Archival Typewriter (Serif + Mono)',
    headingClass: 'font-serif',
    bodyClass: 'font-mono',
  },
};

export interface ExhibitionItemConfig {
  entryId: string;
  sortOrder: number;
  tourStep?: number;
  customNote?: string;
}

export interface ExhibitionData {
  id: string;
  userId: string;
  ownerName?: string;
  collectionId: string;
  slug: string;
  title: string;
  shortBio?: string;
  coverImage?: string;
  layout: ShowcaseLayout;
  themeName: string;
  fontPairing: string;
  isVirtualTour: boolean;
  privacy: PrivacyLevel;
  featuredEntryIds: string[]; // En fazla 6 kayıt (Madde 7.4)
  items: ExhibitionItemConfig[];
  createdAt: Date;
  updatedAt: Date;
}

export const MAX_FEATURED_ENTRIES = 6;

/**
 * Başlıktan paylaşılabilir, düzgün URL slug üretir (Türkçe karakter dönüşümü dahil)
 */
export function generateShowcaseSlug(title: string, existingSlugs: string[] = []): string {
  const trMap: Record<string, string> = {
    ç: 'c',
    Ç: 'c',
    ğ: 'g',
    Ğ: 'g',
    ı: 'i',
    İ: 'i',
    ö: 'o',
    Ö: 'o',
    ş: 's',
    Ş: 's',
    ü: 'u',
    Ü: 'u',
  };

  let base = title
    .split('')
    .map((ch) => trMap[ch] ?? ch)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

  if (!base) {
    base = 'koleksiyon-vitrini';
  }

  let candidate = base;
  let counter = 2;
  const slugSet = new Set(existingSlugs.map((s) => s.toLowerCase()));
  while (slugSet.has(candidate)) {
    candidate = `${base}-${counter}`;
    counter++;
  }

  return candidate;
}

/**
 * Dünya haritası (SVG görünüm alanı 0..1000 x 0..500) üzerinde ülke koordinatları
 */
export interface CountryGeoPoint {
  code: string;
  nameTr: string;
  x: number; // SVG x (0-1000)
  y: number; // SVG y (0-500)
}

export const COUNTRY_COORDINATES: Record<string, CountryGeoPoint> = {
  türkiye: { code: 'TR', nameTr: 'Türkiye', x: 575, y: 175 },
  'osmanlı imparatorluğu': { code: 'OT', nameTr: 'Osmanlı İmparatorluğu', x: 570, y: 180 },
  almanya: { code: 'DE', nameTr: 'Almanya', x: 515, y: 130 },
  fransa: { code: 'FR', nameTr: 'Fransa', x: 485, y: 145 },
  ingiltere: { code: 'GB', nameTr: 'İngiltere', x: 472, y: 122 },
  'birleşik krallık': { code: 'GB', nameTr: 'Birleşik Krallık', x: 472, y: 122 },
  italya: { code: 'IT', nameTr: 'İtalya', x: 520, y: 162 },
  ispanya: { code: 'ES', nameTr: 'İspanya', x: 465, y: 168 },
  isviçre: { code: 'CH', nameTr: 'İsviçre', x: 505, y: 146 },
  rusya: { code: 'RU', nameTr: 'Rusya', x: 660, y: 105 },
  abd: { code: 'US', nameTr: 'ABD', x: 225, y: 175 },
  amerika: { code: 'US', nameTr: 'ABD', x: 225, y: 175 },
  kanada: { code: 'CA', nameTr: 'Kanada', x: 220, y: 115 },
  brezilya: { code: 'BR', nameTr: 'Brezilya', x: 330, y: 315 },
  mısır: { code: 'EG', nameTr: 'Mısır', x: 568, y: 220 },
  japonya: { code: 'JP', nameTr: 'Japonya', x: 855, y: 180 },
  çin: { code: 'CN', nameTr: 'Çin', x: 770, y: 185 },
  hindistan: { code: 'IN', nameTr: 'Hindistan', x: 705, y: 230 },
  avustralya: { code: 'AU', nameTr: 'Avustralya', x: 845, y: 360 },
};

export interface TimelineGroup {
  yearLabel: string;
  sortKey: number;
  entries: CollectionEntryData[];
}

export interface CountryMapGroup {
  countryName: string;
  geo: CountryGeoPoint;
  entries: CollectionEntryData[];
}

export interface PublicShowcaseEntry extends Omit<CollectionEntryData, 'paidPrice' | 'currency'> {
  tourStep?: number;
  customNote?: string;
}

export class ShowcaseEngine {
  private exhibitions: Map<string, ExhibitionData> = new Map();

  constructor(initial: ExhibitionData[] = []) {
    for (const ex of initial) {
      this.exhibitions.set(ex.id, ex);
    }
  }

  createExhibition(
    input: Omit<ExhibitionData, 'id' | 'slug' | 'featuredEntryIds' | 'items' | 'createdAt' | 'updatedAt'> & {
      slug?: string;
      featuredEntryIds?: string[];
      items?: ExhibitionItemConfig[];
    }
  ): ExhibitionData {
    const existingSlugs = Array.from(this.exhibitions.values()).map((e) => e.slug);
    const slug = input.slug
      ? generateShowcaseSlug(input.slug, existingSlugs)
      : generateShowcaseSlug(input.title, existingSlugs);

    const featured = input.featuredEntryIds ?? [];
    if (featured.length > MAX_FEATURED_ENTRIES) {
      throw new Error(`Bir sergide en fazla ${MAX_FEATURED_ENTRIES} kayıt öne çıkarılabilir.`);
    }

    const id = `ex_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const ex: ExhibitionData = {
      ...input,
      id,
      slug,
      themeName: SHOWCASE_THEMES[input.themeName] ? input.themeName : 'classic-slate',
      fontPairing: SHOWCASE_FONT_PAIRINGS[input.fontPairing] ? input.fontPairing : 'serif-sans',
      featuredEntryIds: featured,
      items: input.items ?? [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.exhibitions.set(id, ex);
    return ex;
  }

  getById(id: string): ExhibitionData | undefined {
    return this.exhibitions.get(id);
  }

  getBySlug(slug: string): ExhibitionData | undefined {
    return Array.from(this.exhibitions.values()).find((e) => e.slug === slug);
  }

  updateExhibition(id: string, updates: Partial<ExhibitionData>): ExhibitionData {
    const existing = this.exhibitions.get(id);
    if (!existing) throw new Error('Sergi bulunamadı.');

    if (updates.featuredEntryIds && updates.featuredEntryIds.length > MAX_FEATURED_ENTRIES) {
      throw new Error(`Bir sergide en fazla ${MAX_FEATURED_ENTRIES} kayıt öne çıkarılabilir.`);
    }

    let nextSlug = existing.slug;
    if (updates.slug && updates.slug !== existing.slug) {
      const otherSlugs = Array.from(this.exhibitions.values())
        .filter((e) => e.id !== id)
        .map((e) => e.slug);
      nextSlug = generateShowcaseSlug(updates.slug, otherSlugs);
    }

    const updated: ExhibitionData = {
      ...existing,
      ...updates,
      slug: nextSlug,
      updatedAt: new Date(),
    };
    this.exhibitions.set(id, updated);
    return updated;
  }

  /**
   * Öne çıkan kayıtları belirler (en fazla 6 adet - Madde 7.4)
   */
  setFeaturedEntries(exhibitionId: string, entryIds: string[]): ExhibitionData {
    const unique = Array.from(new Set(entryIds));
    if (unique.length > MAX_FEATURED_ENTRIES) {
      throw new Error(`Bir sergide en fazla ${MAX_FEATURED_ENTRIES} kayıt öne çıkarılabilir.`);
    }
    return this.updateExhibition(exhibitionId, { featuredEntryIds: unique });
  }

  /**
   * Sürükle-bırak sıralama güncellemesi (Madde 7.4)
   */
  reorderItems(exhibitionId: string, orderedEntryIds: string[]): ExhibitionData {
    const ex = this.exhibitions.get(exhibitionId);
    if (!ex) throw new Error('Sergi bulunamadı.');

    const existingMap = new Map(ex.items.map((item) => [item.entryId, item]));
    const reordered: ExhibitionItemConfig[] = orderedEntryIds.map((entryId, index) => {
      const prev = existingMap.get(entryId);
      return {
        entryId,
        sortOrder: index + 1,
        tourStep: index + 1,
        customNote: prev?.customNote,
      };
    });

    return this.updateExhibition(exhibitionId, { items: reordered });
  }

  /**
   * Ziyaretçi görünümü için gizlilik filtresi uygular:
   * - Özel sergiye erişimi engeller
   * - Parça düzeyindeki PRIVATE kayıtları gizler
   * - Ödenen tutar (paidPrice, currency) bilgisini KESİNLİKLE kaldırır
   */
  buildPublicEntries(
    exhibition: ExhibitionData,
    allEntries: CollectionEntryData[],
    isOwner = false
  ): PublicShowcaseEntry[] {
    if (!isOwner && exhibition.privacy === 'PRIVATE') {
      return [];
    }

    const configMap = new Map(exhibition.items.map((item) => [item.entryId, item]));

    const visibleEntries = allEntries
      .filter((e) => e.collectionId === exhibition.collectionId)
      .filter((e) => isOwner || e.privacy === 'PUBLIC')
      .map((e) => {
        const cfg = configMap.get(e.id);
        // Finansal bilgileri (paidPrice, currency) ziyaretçi görünümünden tamamen çıkar
        const { paidPrice: _p, currency: _c, ...safeEntry } = e;
        return {
          ...safeEntry,
          customOrder: cfg ? cfg.sortOrder : e.customOrder,
          tourStep: cfg?.tourStep ?? e.customOrder,
          customNote: cfg?.customNote,
        };
      });

    return visibleEntries.sort((a, b) => a.customOrder - b.customOrder);
  }
}

/**
 * Zaman Çizelgesi düzeni: kayıtları edinme tarihine göre dizer (Madde 7.7)
 */
export function groupEntriesForTimeline(entries: PublicShowcaseEntry[]): TimelineGroup[] {
  const withDate = entries.filter((e) => Boolean(e.acquisitionDate));
  const withoutDate = entries.filter((e) => !e.acquisitionDate);

  const sorted = [...withDate].sort((a, b) => {
    const tA = new Date(a.acquisitionDate!).getTime();
    const tB = new Date(b.acquisitionDate!).getTime();
    return tA - tB;
  });

  const groupsMap = new Map<string, TimelineGroup>();
  for (const entry of sorted) {
    const year = String(new Date(entry.acquisitionDate!).getFullYear());
    if (!groupsMap.has(year)) {
      groupsMap.set(year, {
        yearLabel: year,
        sortKey: Number(year),
        entries: [],
      });
    }
    groupsMap.get(year)!.entries.push(entry);
  }

  const groups = Array.from(groupsMap.values()).sort((a, b) => a.sortKey - b.sortKey);

  if (withoutDate.length > 0) {
    groups.push({
      yearLabel: 'Edinme Tarihi Belirtilmemiş',
      sortKey: 99999,
      entries: withoutDate,
    });
  }

  return groups;
}

/**
 * Harita düzeni: kayıtları menşe ülkesine göre dünya haritasında gruplar (Madde 7.8)
 */
export function groupEntriesForMap(entries: PublicShowcaseEntry[]): CountryMapGroup[] {
  const groups = new Map<string, CountryMapGroup>();

  for (const entry of entries) {
    const rawCountry = entry.catalogItem?.country?.trim();
    if (!rawCountry) continue;

    const normalized = rawCountry.toLowerCase();
    const geo = COUNTRY_COORDINATES[normalized] ?? {
      code: rawCountry.slice(0, 2).toUpperCase(),
      nameTr: rawCountry,
      x: 500,
      y: 220,
    };

    if (!groups.has(geo.nameTr)) {
      groups.set(geo.nameTr, {
        countryName: geo.nameTr,
        geo,
        entries: [],
      });
    }
    groups.get(geo.nameTr)!.entries.push(entry);
  }

  return Array.from(groups.values()).sort((a, b) => b.entries.length - a.entries.length);
}

/**
 * Sosyal medya paylaşımı için Open Graph meta verileri üretir (Madde 7.10)
 */
export function buildOpenGraphMetadata(exhibition: ExhibitionData, baseUrl = 'https://koleksiyon-platformu.vercel.app') {
  const description =
    exhibition.shortBio?.trim() ||
    `${exhibition.title} koleksiyon sergisi — ${exhibition.items.length} nadide parça ile vitrinde.`;
  const canonicalUrl = `${baseUrl}/showcase/${exhibition.slug}`;
  const ogImage = exhibition.coverImage || `${baseUrl}/api/showcase-og?slug=${encodeURIComponent(exhibition.slug)}`;

  return {
    title: `${exhibition.title} | Koleksiyon Vitrini`,
    description,
    openGraph: {
      title: exhibition.title,
      description,
      url: canonicalUrl,
      type: 'website' as const,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: exhibition.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image' as const,
      title: exhibition.title,
      description,
      images: [ogImage],
    },
  };
}
