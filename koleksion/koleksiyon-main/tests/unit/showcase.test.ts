import { describe, it, expect } from 'vitest';
import {
  ShowcaseEngine,
  generateShowcaseSlug,
  groupEntriesForTimeline,
  groupEntriesForMap,
  buildOpenGraphMetadata,
  MAX_FEATURED_ENTRIES,
  SHOWCASE_THEMES,
  SHOWCASE_FONT_PAIRINGS,
} from '../../src/services/showcase/showcase-engine';
import { parseStoryMarkdown, sanitizeLinkUrl } from '../../src/lib/story-markdown';
import { buildShowcasePdfDocument, toPdfSafeText } from '../../src/services/showcase/showcase-pdf';
import { CollectionEntryData } from '../../src/services/collection/collection-engine';

const makeEntry = (overrides: Partial<CollectionEntryData> & { id: string }): CollectionEntryData => ({
  collectionId: 'col_1',
  catalogItemId: `cat_${overrides.id}`,
  catalogItem: {
    id: `cat_${overrides.id}`,
    categoryId: 'pul',
    categorySlug: 'pul',
    title: `Parça ${overrides.id}`,
    country: 'Türkiye',
    year: 1930,
  },
  condition: 'MNH',
  paidPrice: 1500,
  currency: 'TRY',
  isPricePrivate: true,
  userPhotos: ['data:image/png;base64,AAA'],
  privacy: 'PUBLIC',
  tags: [],
  customOrder: 1,
  isFeatured: false,
  createdAt: new Date('2022-01-01'),
  updatedAt: new Date('2022-01-01'),
  ...overrides,
});

describe('Aşama 3: Sergileme (Vitrin) Motoru Testleri', () => {
  it('Türkçe karakterleri dönüştürerek benzersiz ve temiz slug üretmelidir', () => {
    const slug1 = generateShowcaseSlug('Cumhuriyet Dönemi Şahane Pullarım!');
    expect(slug1).toBe('cumhuriyet-donemi-sahane-pullarim');

    const slug2 = generateShowcaseSlug('Cumhuriyet Dönemi Şahane Pullarım!', [slug1]);
    expect(slug2).toBe('cumhuriyet-donemi-sahane-pullarim-2');
  });

  it('Öne çıkan kayıt sayısı en fazla 6 ile sınırlandırılmalıdır', () => {
    const engine = new ShowcaseEngine();
    const ex = engine.createExhibition({
      userId: 'u1',
      collectionId: 'col_1',
      title: 'Test Sergisi',
      layout: 'GRID',
      themeName: 'classic-slate',
      fontPairing: 'serif-sans',
      isVirtualTour: false,
      privacy: 'PUBLIC',
    });

    const sixIds = ['1', '2', '3', '4', '5', '6'];
    const updated = engine.setFeaturedEntries(ex.id, sixIds);
    expect(updated.featuredEntryIds).toHaveLength(MAX_FEATURED_ENTRIES);

    expect(() => engine.setFeaturedEntries(ex.id, [...sixIds, '7'])).toThrow(/en fazla 6/i);
  });

  it('Sürükle-bırak sıralama işlemi sortOrder ve tourStep değerlerini güncellemelidir', () => {
    const engine = new ShowcaseEngine();
    const ex = engine.createExhibition({
      userId: 'u1',
      collectionId: 'col_1',
      title: 'Sıralama Testi',
      layout: 'SHELF',
      themeName: 'museum-ivory',
      fontPairing: 'serif-sans',
      isVirtualTour: false,
      privacy: 'PUBLIC',
      items: [
        { entryId: 'e1', sortOrder: 1, tourStep: 1, customNote: 'İlk not' },
        { entryId: 'e2', sortOrder: 2, tourStep: 2 },
        { entryId: 'e3', sortOrder: 3, tourStep: 3 },
      ],
    });

    const reordered = engine.reorderItems(ex.id, ['e3', 'e1', 'e2']);
    expect(reordered.items.map((i) => i.entryId)).toEqual(['e3', 'e1', 'e2']);
    expect(reordered.items[0].sortOrder).toBe(1);
    expect(reordered.items[1].customNote).toBe('İlk not');
  });

  it('Ziyaretçi görünümü özel kayıtları ve ödenen tutar bilgisini kesinlikle gizlemelidir', () => {
    const engine = new ShowcaseEngine();
    const ex = engine.createExhibition({
      userId: 'u1',
      collectionId: 'col_1',
      title: 'Gizlilik Vitrini',
      layout: 'GRID',
      themeName: 'midnight-gallery',
      fontPairing: 'modern-clean',
      isVirtualTour: false,
      privacy: 'PUBLIC',
    });

    const entries: CollectionEntryData[] = [
      makeEntry({ id: 'pub_1', privacy: 'PUBLIC', paidPrice: 2500, currency: 'TRY' }),
      makeEntry({ id: 'priv_1', privacy: 'PRIVATE', paidPrice: 5000, currency: 'USD' }),
    ];

    const publicView = engine.buildPublicEntries(ex, entries, false);
    expect(publicView).toHaveLength(1);
    expect(publicView[0].id).toBe('pub_1');
    expect((publicView[0] as any).paidPrice).toBeUndefined();
    expect((publicView[0] as any).currency).toBeUndefined();
  });

  it('Zaman çizelgesi düzeni kayıtları edinme tarihine göre kronolojik dizmelidir', () => {
    const entries = [
      makeEntry({ id: 'e_2023', acquisitionDate: new Date('2023-05-10') }),
      makeEntry({ id: 'e_2018', acquisitionDate: new Date('2018-03-01') }),
      makeEntry({ id: 'e_nodate', acquisitionDate: undefined }),
    ];

    const groups = groupEntriesForTimeline(entries);
    expect(groups.map((g) => g.yearLabel)).toEqual([
      '2018',
      '2023',
      'Edinme Tarihi Belirtilmemiş',
    ]);
  });

  it('Harita düzeni kayıtları menşe ülkeye göre gruplayıp koordinat eşlemelidir', () => {
    const entries = [
      makeEntry({
        id: 'e_tr1',
        catalogItem: { id: 'c1', categoryId: 'pul', categorySlug: 'pul', title: 'Pul 1', country: 'Türkiye' },
      }),
      makeEntry({
        id: 'e_tr2',
        catalogItem: { id: 'c2', categoryId: 'pul', categorySlug: 'pul', title: 'Pul 2', country: 'Türkiye' },
      }),
      makeEntry({
        id: 'e_jp',
        catalogItem: { id: 'c3', categoryId: 'plak', categorySlug: 'plak', title: 'Plak 1', country: 'Japonya' },
      }),
    ];

    const mapGroups = groupEntriesForMap(entries);
    expect(mapGroups).toHaveLength(2);
    expect(mapGroups[0].countryName).toBe('Türkiye');
    expect(mapGroups[0].entries).toHaveLength(2);
    expect(mapGroups[1].countryName).toBe('Japonya');
    expect(mapGroups[1].geo.code).toBe('JP');
  });

  it('Hazır renk temaları, yazı tipi çiftleri ve Open Graph meta verileri üretilmelidir', () => {
    expect(Object.keys(SHOWCASE_THEMES).length).toBeGreaterThanOrEqual(5);
    expect(Object.keys(SHOWCASE_FONT_PAIRINGS).length).toBeGreaterThanOrEqual(4);

    const engine = new ShowcaseEngine();
    const ex = engine.createExhibition({
      userId: 'u1',
      collectionId: 'col_1',
      title: 'Osmanlı Nümismatik Sergisi',
      shortBio: 'Nadir altın ve gümüş paralar.',
      layout: 'MAP',
      themeName: 'museum-ivory',
      fontPairing: 'editorial-serif',
      isVirtualTour: false,
      privacy: 'PUBLIC',
    });

    const og = buildOpenGraphMetadata(ex);
    expect(og.title).toContain('Osmanlı Nümismatik Sergisi');
    expect(og.openGraph.description).toBe('Nadir altın ve gümüş paralar.');
    expect(og.openGraph.images[0].url).toContain(ex.slug);
  });

  it('Parça hikâyesi kalın, italik, güvenli bağlantı ve alıntı biçimlendirmesini desteklemelidir', () => {
    const md = '**Özel baskı** ve *nadir* parça.\n> Atatürk koleksiyonundan.\n[Kaynak](https://example.com) ve [XSS](javascript:alert(1))';
    const blocks = parseStoryMarkdown(md);

    expect(blocks).toHaveLength(3);
    expect(blocks[0].type).toBe('paragraph');
    expect(blocks[0].tokens.some((t) => t.type === 'bold' && t.text === 'Özel baskı')).toBe(true);
    expect(blocks[0].tokens.some((t) => t.type === 'italic' && t.text === 'nadir')).toBe(true);

    expect(blocks[1].type).toBe('blockquote');

    const linkToken = blocks[2].tokens.find((t) => t.type === 'link');
    expect(linkToken).toEqual({ type: 'link', label: 'Kaynak', url: 'https://example.com' });
    // Güvensiz javascript: bağlantısı düz metne indirgenmeli
    expect(sanitizeLinkUrl('javascript:alert(1)')).toBeNull();
    expect(blocks[2].tokens.some((t) => t.type === 'text' && t.text === 'XSS')).toBe(true);
  });

  it('Vitrin PDF çıktısı Türkçe metinleri güvenle dönüştürmeli ve doküman üretmelidir', () => {
    expect(toPdfSafeText('Cumhuriyet Şaheserleri — ĞÜŞİÖÇ')).toBe('Cumhuriyet Saheserleri - GUSIOC');

    const engine = new ShowcaseEngine();
    const ex = engine.createExhibition({
      userId: 'u1',
      collectionId: 'col_1',
      title: 'PDF Test Sergisi',
      layout: 'GRID',
      themeName: 'classic-slate',
      fontPairing: 'serif-sans',
      isVirtualTour: false,
      privacy: 'PUBLIC',
    });

    const publicEntries = engine.buildPublicEntries(ex, [makeEntry({ id: 'e1' })], false);
    const pdf = buildShowcasePdfDocument(ex, publicEntries);
    expect(pdf.getNumberOfPages()).toBe(1);
  });
});
