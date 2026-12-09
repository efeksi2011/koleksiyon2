import { CollectionEntryData } from '../services/collection/collection-engine';
import { ExhibitionData, ShowcaseEngine, PublicShowcaseEntry } from '../services/showcase/showcase-engine';

/**
 * Çevrimdışı ve sunucu bağımsız çalışan yüksek çözünürlüklü vektörel koleksiyon görselleri
 */
function createCollectorArtworkDataUrl(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
  badgeText: string
): string {
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeSub = subtitle.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeBadge = badgeText.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgHex}" />
        <stop offset="100%" stop-color="#18181b" />
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#g)" />
    <rect x="44" y="44" width="712" height="512" rx="18" fill="none" stroke="${accentHex}" stroke-width="3" stroke-dasharray="10 6" opacity="0.65" />
    <circle cx="400" cy="240" r="95" fill="${accentHex}" opacity="0.18" />
    <circle cx="400" cy="240" r="68" fill="none" stroke="${accentHex}" stroke-width="4" />
    <text x="400" y="250" text-anchor="middle" fill="${accentHex}" font-family="Georgia, serif" font-size="28" font-weight="bold">${safeBadge}</text>
    <text x="400" y="405" text-anchor="middle" fill="#ffffff" font-family="Georgia, serif" font-size="28" font-weight="bold">${safeTitle}</text>
    <text x="400" y="448" text-anchor="middle" fill="#e4e4e7" font-family="system-ui, sans-serif" font-size="18">${safeSub}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const SHOWCASE_COVER_PRESETS: { id: string; labelTr: string; url: string }[] = [
  {
    id: 'museum-blue',
    labelTr: 'Müze Laciverti Arşiv',
    url: createCollectorArtworkDataUrl('Cumhuriyet ve Anadolu Seçkisi', 'Kişisel Koleksiyon Vitrini', '#0c3f6e', '#7cc7fb', 'ARŞİV'),
  },
  {
    id: 'ottoman-gold',
    labelTr: 'Tarihi Altın Varak',
    url: createCollectorArtworkDataUrl('Nadir Nümismatik ve Filateli', 'Özel Sergi Koleksiyonu', '#451a03', '#fbbf24', 'SERGİ'),
  },
  {
    id: 'botanical-green',
    labelTr: 'Zümrüt Arşiv Salonu',
    url: createCollectorArtworkDataUrl('Dünya Kültür Mirası Parçaları', 'Küratörlü Sanal Sergi', '#064e3b', '#6ee7b7', 'VİTRİN'),
  },
];

export const DEMO_SHOWCASE_ENTRIES: CollectionEntryData[] = [
  {
    id: 'sh_ent_1',
    collectionId: 'col_showcase_main',
    catalogItemId: 'cat_tbmm_1923',
    catalogItem: {
      id: 'cat_tbmm_1923',
      categoryId: 'pul',
      categorySlug: 'pul',
      title: '1923 TBMM 1. Baskı 20 Kuruş Pul',
      country: 'Türkiye',
      year: 1923,
      description: 'Türkiye Büyük Millet Meclisi açılışı anısına basılan ilk Cumhuriyet dönemi serisi.',
      customFields: { perforation: '11½ x 12', faceValue: '20 Kuruş', printMethod: 'Gravür' },
    },
    condition: 'MNH',
    acquisitionDate: new Date('2018-04-15'),
    acquisitionPlace: 'Ankara Pul Evi',
    paidPrice: 1200,
    currency: 'TRY',
    isPricePrivate: true,
    personalNotes: 'Dört tarafı mükemmel dişlenmiş, lekesiz zamk.',
    storyMarkdown:
      'Bu pulu üniversitedeki tarih hocamın tavsiyesiyle **ilk müzayede** deneyimimde edindim.\n> Cumhuriyetin ilk yıllarından bugüne kusursuz ulaşan nadir bir *filateli* belgesidir.\nDetaylı katalog bilgisi için [Türkiye Filateli Arşivi](https://tr.wikipedia.org) sayfasını inceleyebilirsiniz.',
    userPhotos: [
      createCollectorArtworkDataUrl('1923 TBMM 20 Kuruş', 'Ön Yüz • MNH Şarniyersiz', '#1e3a8a', '#93c5fd', '1923'),
      createCollectorArtworkDataUrl('Arka Zamk İncelemesi', '2. Açı • Orijinal Zamk', '#312e81', '#c4b5fd', 'ZAMK'),
      createCollectorArtworkDataUrl('Dişleme Makro Detay', '3. Açı • 11½ x 12 Perfore', '#0f172a', '#38bdf8', 'DETAY'),
    ],
    privacy: 'PUBLIC',
    tags: ['Cumhuriyet', 'Meclis', 'Nadir'],
    customOrder: 1,
    isFeatured: true,
    createdAt: new Date('2018-04-15'),
    updatedAt: new Date('2018-04-15'),
  },
  {
    id: 'sh_ent_2',
    collectionId: 'col_showcase_main',
    catalogItemId: 'cat_coin_1934',
    catalogItem: {
      id: 'cat_coin_1934',
      categoryId: 'para',
      categorySlug: 'para',
      title: '1934 100 Kuruş Gümüş Cumhuriyet Parası',
      country: 'Türkiye',
      year: 1934,
      description: 'Cumhuriyetin 10. yılı anısına darphanede basılan gümüş hatıra parası.',
      customFields: { metal: 'Gümüş (%830)', diameter: 30, weight: 12, mint: 'İstanbul' },
    },
    condition: 'UNC',
    acquisitionDate: new Date('2020-07-22'),
    acquisitionPlace: 'İstanbul Kapalıçarşı',
    paidPrice: 2450,
    currency: 'TRY',
    isPricePrivate: true,
    storyMarkdown:
      '**Darphane parlaklığını** tamamen koruyan bu gümüş para, aile yadigârı koleksiyonumun temel taşıdır.\n> Kenar yazıları ve Atatürk rölyefi ilk günkü keskinliğindedir.',
    userPhotos: [
      createCollectorArtworkDataUrl('1934 100 Kuruş Gümüş', 'Ön Yüz • Çil (UNC)', '#78350f', '#fcd34d', '100 KR'),
      createCollectorArtworkDataUrl('Tura ve Çelenk Yüzü', 'Arka Yüz • İstanbul Darphanesi', '#451a03', '#fbbf24', '1934'),
    ],
    privacy: 'PUBLIC',
    tags: ['Gümüş', 'Nümismatik', 'Çil'],
    customOrder: 2,
    isFeatured: true,
    createdAt: new Date('2020-07-22'),
    updatedAt: new Date('2020-07-22'),
  },
  {
    id: 'sh_ent_3',
    collectionId: 'col_showcase_main',
    catalogItemId: 'cat_penny_black',
    catalogItem: {
      id: 'cat_penny_black',
      categoryId: 'pul',
      categorySlug: 'pul',
      title: '1840 Penny Black (Dünyanın İlk Posta Pulu)',
      country: 'İngiltere',
      year: 1840,
      description: 'Büyük Britanya tarafından basılan dünyanın ilk yapışkanlı posta pulu.',
      customFields: { perforation: 'Dişsiz (Imperforate)', faceValue: '1 Penny', series: 'Kraliçe Victoria' },
    },
    condition: 'USED',
    acquisitionDate: new Date('2022-03-11'),
    acquisitionPlace: 'Londra Stanley Gibbons',
    paidPrice: 9500,
    currency: 'TRY',
    isPricePrivate: true,
    storyMarkdown:
      'Dünya posta tarihini başlatan *Penny Black*, kırmızı Malta Haçı damgasıyla birlikte sergimin baş köşesinde yer alıyor.\n> Dört kenar marjı da tam kesilmiş nadir bir örnektir.',
    userPhotos: [
      createCollectorArtworkDataUrl('1840 Penny Black', 'Ön Yüz • Kırmızı Malta Haçı', '#18181b', '#f43f5e', '1840'),
      createCollectorArtworkDataUrl('Kağıt Filigran Detayı', 'Arka Yüz • Küçük Taç Filigranı', '#27272a', '#e4e4e7', 'TAC'),
    ],
    privacy: 'PUBLIC',
    tags: ['İngiltere', 'Klasik', 'İlk Baskı'],
    customOrder: 3,
    isFeatured: true,
    createdAt: new Date('2022-03-11'),
    updatedAt: new Date('2022-03-11'),
  },
  {
    id: 'sh_ent_4',
    collectionId: 'col_showcase_main',
    catalogItemId: 'cat_watch_omega',
    catalogItem: {
      id: 'cat_watch_omega',
      categoryId: 'saat',
      categorySlug: 'saat',
      title: '1968 Omega Speedmaster Calibre 321',
      country: 'İsviçre',
      year: 1968,
      description: 'Kurmalı kronograf mekanizmalı klasik İsviçre kol saati.',
      customFields: { brand: 'Omega', movement: 'Calibre 321', caseDiameter: 42, caseMaterial: 'Çelik' },
    },
    condition: 'EXCELLENT',
    acquisitionDate: new Date('2023-11-05'),
    acquisitionPlace: 'Cenevre Saat Fuarı',
    paidPrice: 120000,
    currency: 'TRY',
    isPricePrivate: true,
    storyMarkdown:
      'Polisaj görmemiş keskin kasa hatları ve **orijinal trityum kadranı** ile 1960’ların uzay çağı tasarımını yansıtıyor.',
    userPhotos: [
      createCollectorArtworkDataUrl('Omega Speedmaster 1968', 'Ön Kadran • Stepped Dial', '#0f172a', '#94a3b8', '1968'),
      createCollectorArtworkDataUrl('Calibre 321 Mekanizma', 'Arka Kapak & Mekanizma', '#1e293b', '#fbbf24', 'CAL 321'),
    ],
    privacy: 'PUBLIC',
    tags: ['Saat', 'Kronograf', 'İsviçre'],
    customOrder: 4,
    isFeatured: false,
    createdAt: new Date('2023-11-05'),
    updatedAt: new Date('2023-11-05'),
  },
  {
    id: 'sh_ent_5',
    collectionId: 'col_showcase_main',
    catalogItemId: 'cat_vinyl_japan',
    catalogItem: {
      id: 'cat_vinyl_japan',
      categoryId: 'plak',
      categorySlug: 'plak',
      title: '1979 Tatsuro Yamashita - Moonglow (1. Baskı OBI)',
      country: 'Japonya',
      year: 1979,
      description: 'Orijinal OBI şeritli Japon City Pop döneminin kült plak baskısı.',
      customFields: { artist: 'Tatsuro Yamashita', recordLabel: 'Air Records', rpm: '33 RPM' },
    },
    condition: 'NM',
    acquisitionDate: new Date('2024-06-18'),
    acquisitionPlace: 'Tokyo Shibuya Plak Dükkanı',
    paidPrice: 3800,
    currency: 'TRY',
    isPricePrivate: true,
    storyMarkdown:
      'Tokyo gezim sırasında **Shibuya’daki** küçük bir ikinci el plakçıda *orijinal OBI kuşağı* eksiksiz halde buldum.',
    userPhotos: [
      createCollectorArtworkDataUrl('Moonglow 1979 LP', 'Kapak ve OBI Şeridi', '#4c1d95', '#f472b6', '1979 LP'),
      createCollectorArtworkDataUrl('Plak Etiketi', 'A Yüzü • Air Records', '#3b0764', '#38bdf8', '33 RPM'),
    ],
    privacy: 'PUBLIC',
    tags: ['Plak', 'Japonya', 'City Pop'],
    customOrder: 5,
    isFeatured: false,
    createdAt: new Date('2024-06-18'),
    updatedAt: new Date('2024-06-18'),
  },
];

export const DEMO_EXHIBITIONS: ExhibitionData[] = [
  {
    id: 'ex_demo_1',
    userId: 'aktif_kullanici',
    ownerName: 'Deniz Koleksiyoner',
    collectionId: 'col_showcase_main',
    slug: 'cumhuriyet-ve-dunya-klasikleri-vitrini',
    title: 'Cumhuriyet ve Dünya Klasikleri Vitrini',
    shortBio:
      '1840’tan 1970’lere uzanan filateli, nümismatik, horoloji ve plak tarihinden seçilmiş özel sergi.',
    coverImage: SHOWCASE_COVER_PRESETS[0].url,
    layout: 'GRID',
    themeName: 'museum-ivory',
    fontPairing: 'serif-sans',
    isVirtualTour: false,
    privacy: 'PUBLIC',
    featuredEntryIds: ['sh_ent_1', 'sh_ent_2', 'sh_ent_3'],
    items: DEMO_SHOWCASE_ENTRIES.map((e, idx) => ({
      entryId: e.id,
      sortOrder: idx + 1,
      tourStep: idx + 1,
      customNote:
        idx === 0
          ? 'Serginin açılış parçası: Cumhuriyet döneminin ilk posta belgelerinden biri.'
          : idx === 1
          ? '10. yıl anısına basılan, kondisyonu bozulmamış gümüş hatıra.'
          : idx === 2
          ? 'Modern posta sisteminin başlangıç noktası olan Penny Black.'
          : undefined,
    })),
    createdAt: new Date('2025-01-10'),
    updatedAt: new Date('2025-01-10'),
  },
];

const LOCAL_STORAGE_KEY = 'kp_showcases_v1';

export function loadShowcasesFromStorage(): ExhibitionData[] {
  if (typeof window === 'undefined') return DEMO_EXHIBITIONS;
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return DEMO_EXHIBITIONS;
    const parsed = JSON.parse(raw) as ExhibitionData[];
    if (!Array.isArray(parsed) || parsed.length === 0) return DEMO_EXHIBITIONS;
    return parsed.map((ex) => ({
      ...ex,
      createdAt: new Date(ex.createdAt),
      updatedAt: new Date(ex.updatedAt),
    }));
  } catch {
    return DEMO_EXHIBITIONS;
  }
}

export function saveShowcasesToStorage(exhibitions: ExhibitionData[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(exhibitions));
  } catch {
    // Depolama kotası aşılırsa sessizce geç
  }
}

export function findDemoPublicShowcase(slug: string): {
  exhibition: ExhibitionData;
  entries: PublicShowcaseEntry[];
} | null {
  const engine = new ShowcaseEngine(DEMO_EXHIBITIONS);
  const exhibition = engine.getBySlug(slug);
  if (!exhibition) return null;
  const entries = engine.buildPublicEntries(exhibition, DEMO_SHOWCASE_ENTRIES, false);
  return { exhibition, entries };
}
