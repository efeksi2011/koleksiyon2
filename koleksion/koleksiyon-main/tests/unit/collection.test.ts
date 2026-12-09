import { describe, it, expect, beforeEach } from 'vitest';
import { CollectionEngine } from '../../src/services/collection/collection-engine';

describe('Aşama 2: Koleksiyon Yönetimi Motoru Testleri', () => {
  let engine: CollectionEngine;

  beforeEach(() => {
    engine = new CollectionEngine();
  });

  it('Üye birden fazla koleksiyon (kategoriye özel veya karışık) oluşturabilmelidir', () => {
    // 1. Kategoriye özel koleksiyon (Pul)
    const pulCol = engine.createCollection({
      userId: 'user_1',
      name: 'Cumhuriyet Dönemi Pullarım',
      categorySlug: 'pul',
      privacy: 'PUBLIC',
    });

    // 2. Karışık koleksiyon (categorySlug tanımsız)
    const mixedCol = engine.createCollection({
      userId: 'user_1',
      name: 'Nadir Parçalar Karışık Seçkisi',
      privacy: 'PRIVATE',
    });

    const userCols = engine.getUserCollections('user_1');
    expect(userCols).toHaveLength(2);
    expect(pulCol.categorySlug).toBe('pul');
    expect(mixedCol.categorySlug).toBeUndefined();
  });

  it('Aynı katalog öğesinden birden fazla kopya (farklı kondisyon ve fiyatta) eklenebilmelidir', () => {
    const col = engine.createCollection({
      userId: 'user_1',
      name: 'Osmanlı Madeni Paralar',
      categorySlug: 'para',
      privacy: 'PUBLIC',
    });

    // 1. Kopya: Çil (UNC)
    const copy1 = engine.addEntry({
      collectionId: col.id,
      catalogItemId: 'item_mecidiye_1880',
      catalogItem: {
        id: 'item_mecidiye_1880',
        categoryId: 'para',
        categorySlug: 'para',
        title: '1880 Sultan II. Abdülhamid Gümüş 20 Kuruş',
        country: 'Osmanlı İmparatorluğu',
        year: 1880,
      },
      condition: 'UNC',
      paidPrice: 1500,
      currency: 'TRY',
      isPricePrivate: true,
      personalNotes: 'Müzayededen alındı, darphane parlaklığında.',
      privacy: 'PUBLIC',
      tags: ['Gümüş', 'Nadir'],
      userPhotos: [],
    });

    // 2. Kopya: Temiz (VF) - daha ucuz
    const copy2 = engine.addEntry({
      collectionId: col.id,
      catalogItemId: 'item_mecidiye_1880',
      catalogItem: {
        id: 'item_mecidiye_1880',
        categoryId: 'para',
        categorySlug: 'para',
        title: '1880 Sultan II. Abdülhamid Gümüş 20 Kuruş',
        country: 'Osmanlı İmparatorluğu',
        year: 1880,
      },
      condition: 'VF',
      paidPrice: 400,
      currency: 'TRY',
      isPricePrivate: true,
      personalNotes: 'Bit pazarından bulunma dolaşım görmüş kopya.',
      privacy: 'PUBLIC',
      tags: ['Gümüş'],
      userPhotos: [],
    });

    const entries = engine.getEntriesByCollection(col.id);
    expect(entries).toHaveLength(2);
    expect(entries[0].catalogItemId).toBe(entries[1].catalogItemId);
    expect(entries[0].condition).toBe('UNC');
    expect(entries[1].condition).toBe('VF');
  });

  it('Ödenen tutar varsayılan olarak her zaman gizli olmalı ve başkalarına sızdırılmamalıdır', () => {
    const col = engine.createCollection({
      userId: 'collector_ali',
      name: 'Herkese Açık Plak Sergim',
      privacy: 'PUBLIC',
    });

    const entry = engine.addEntry({
      collectionId: col.id,
      catalogItemId: 'vinyl_cem_karaca',
      catalogItem: {
        id: 'vinyl_cem_karaca',
        categoryId: 'plak',
        categorySlug: 'plak',
        title: 'Cem Karaca - Yoksulluk Kader Olamaz',
        year: 1977,
      },
      condition: 'NM',
      paidPrice: 3500, // 3500 TL ödendi
      currency: 'TRY',
      isPricePrivate: true, // Varsayılan gizli
      userPhotos: [],
      privacy: 'PUBLIC',
      tags: ['Anadolu Rock'],
    });

    expect(entry.isPricePrivate).toBe(true);

    // Sahibi sorguladığında (viewer: collector_ali) fiyat görünür
    const ownerView = engine.filterAndSortEntries(col.id, undefined, undefined, 'collector_ali');
    expect(ownerView[0].paidPrice).toBe(3500);

    // Ziyaretçi / Başka kullanıcı sorguladığında (viewer: visitor_guest) fiyat gizlenir (undefined)
    const publicView = engine.filterAndSortEntries(col.id, undefined, undefined, 'visitor_guest');
    expect(publicView[0].paidPrice).toBeUndefined();
    expect(publicView[0].currency).toBeUndefined();
  });

  it('Toplu işlemler: çoklu etiket ekleme, toplu kondisyon değiştirme ve toplu silme çalışmalıdır', () => {
    const col = engine.createCollection({ userId: 'u1', name: 'Kartlarım', privacy: 'PUBLIC' });

    const e1 = engine.addEntry({
      collectionId: col.id,
      catalogItemId: 'c1',
      condition: 'Played',
      isPricePrivate: true,
      tags: ['Pokemon'],
      userPhotos: [],
      privacy: 'PUBLIC',
    });

    const e2 = engine.addEntry({
      collectionId: col.id,
      catalogItemId: 'c2',
      condition: 'Played',
      isPricePrivate: true,
      tags: ['Pokemon'],
      userPhotos: [],
      privacy: 'PUBLIC',
    });

    // 1. Toplu etiket ekleme
    const taggedCount = engine.bulkAddTags([e1.id, e2.id], ['1. Edisyon', 'Holo']);
    expect(taggedCount).toBe(2);
    expect(engine.getEntry(e1.id)?.tags).toContain('1. Edisyon');
    expect(engine.getEntry(e1.id)?.tags).toContain('Holo');

    // 2. Toplu kondisyon değiştirme
    const condCount = engine.bulkUpdateCondition([e1.id, e2.id], 'Near Mint');
    expect(condCount).toBe(2);
    expect(engine.getEntry(e1.id)?.condition).toBe('Near Mint');
    expect(engine.getEntry(e2.id)?.condition).toBe('Near Mint');

    // 3. Toplu silme
    const deletedCount = engine.bulkDelete([e1.id, e2.id]);
    expect(deletedCount).toBe(2);
    expect(engine.getEntriesByCollection(col.id)).toHaveLength(0);
  });

  it('Koleksiyon içinde filtreleme (kategori, yıl, etiket) ve sıralama (yıl, ad, fiyat) doğru çalışmalıdır', () => {
    const col = engine.createCollection({ userId: 'u1', name: 'Kitaplarım', privacy: 'PUBLIC' });

    engine.addEntry({
      collectionId: col.id,
      catalogItemId: 'b1',
      catalogItem: { id: 'b1', categoryId: 'kitap', categorySlug: 'kitap', title: 'Çalıkuşu', year: 1922 },
      condition: 'İyi',
      paidPrice: 500,
      isPricePrivate: true,
      tags: ['Roman', 'Klasik'],
      userPhotos: [],
      privacy: 'PUBLIC',
    });

    engine.addEntry({
      collectionId: col.id,
      catalogItemId: 'b2',
      catalogItem: { id: 'b2', categoryId: 'kitap', categorySlug: 'kitap', title: 'Saatleri Ayarlama Enstitüsü', year: 1961 },
      condition: 'Çok İyi',
      paidPrice: 1200,
      isPricePrivate: true,
      tags: ['Roman', 'Modern'],
      userPhotos: [],
      privacy: 'PUBLIC',
    });

    // Filtreleme: tag 'Modern'
    const modernBooks = engine.filterAndSortEntries(col.id, { tag: 'Modern' }, undefined, 'u1');
    expect(modernBooks).toHaveLength(1);
    expect(modernBooks[0].catalogItem?.title).toBe('Saatleri Ayarlama Enstitüsü');

    // Sıralama: yıla göre azalan (desc)
    const sortedByYear = engine.filterAndSortEntries(col.id, undefined, { field: 'year', direction: 'desc' }, 'u1');
    expect(sortedByYear[0].catalogItem?.year).toBe(1961);
    expect(sortedByYear[1].catalogItem?.year).toBe(1922);
  });
});
