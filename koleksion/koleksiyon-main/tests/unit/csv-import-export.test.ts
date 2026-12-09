import { describe, it, expect } from 'vitest';
import {
  parseCsvText,
  autoDetectMapping,
  validateCsvRows,
  exportEntriesToCsv,
  exportEntriesToJson,
} from '../../src/services/collection/csv-import-export';
import { CollectionEntryData, CollectionData } from '../../src/services/collection/collection-engine';

describe('Aşama 2: CSV İçe/Dışa Aktarma ve Sütun Eşleme Testleri', () => {
  const sampleCsv = `Başlık,Kategori,Kondisyon,Edinme Tarihi,Ödenen Tutar,Etiketler
1923 TBMM Pul,pul,MNH,1995-05-12,250,"Nadir, Cumhuriyet"
Cumhuriyet 100 Kuruş,para,Çil,2010-08-20,1200,"Gümüş"
Geçersiz Satır Örneği,pul,Used,geçersiz-tarih,hatalı-fiyat,"Test"
,pul,Used,2020-01-01,100,"Başlıksız"`;

  it('CSV metnini başlık ve satırlara doğru ayrıştırmalıdır', () => {
    const parsed = parseCsvText(sampleCsv);
    expect(parsed.headers).toEqual(['Başlık', 'Kategori', 'Kondisyon', 'Edinme Tarihi', 'Ödenen Tutar', 'Etiketler']);
    expect(parsed.rows).toHaveLength(4);
    expect(parsed.rows[0]['Başlık']).toBe('1923 TBMM Pul');
    expect(parsed.rows[0]['Etiketler']).toBe('Nadir, Cumhuriyet');
  });

  it('Sütun başlıklarını otomatik olarak sistem alanlarıyla eşleyebilmelidir', () => {
    const parsed = parseCsvText(sampleCsv);
    const mapping = autoDetectMapping(parsed.headers);

    expect(mapping.title).toBe('Başlık');
    expect(mapping.category).toBe('Kategori');
    expect(mapping.condition).toBe('Kondisyon');
    expect(mapping.acquisitionDate).toBe('Edinme Tarihi');
    expect(mapping.paidPrice).toBe('Ödenen Tutar');
    expect(mapping.tags).toBe('Etiketler');
  });

  it('İçe aktarma öncesinde satırları doğrulamalı ve hatalı satırları işaretlemelidir', () => {
    const parsed = parseCsvText(sampleCsv);
    const mapping = autoDetectMapping(parsed.headers);
    const validation = validateCsvRows(parsed.rows, mapping);

    expect(validation.totalRows).toBe(4);
    expect(validation.validCount).toBe(2);
    expect(validation.invalidCount).toBe(2);

    // Satır 1: Geçerli
    expect(validation.previewRows[0].isValid).toBe(true);
    expect(validation.previewRows[0].parsed?.paidPrice).toBe(250);
    expect(validation.previewRows[0].parsed?.tags).toEqual(['Nadir', 'Cumhuriyet']);

    // Satır 3: Hatalı tarih ve hatalı fiyat
    expect(validation.previewRows[2].isValid).toBe(false);
    expect(validation.previewRows[2].errors.length).toBeGreaterThanOrEqual(1);

    // Satır 4: Başlık boş
    expect(validation.previewRows[3].isValid).toBe(false);
    expect(validation.previewRows[3].errors.some((e) => e.includes('başlık boş'))).toBe(true);
  });

  it('Koleksiyon parçalarını CSV formatında dışa aktarabilmelidir', () => {
    const sampleEntries: CollectionEntryData[] = [
      {
        id: 'e1',
        collectionId: 'col_1',
        catalogItemId: 'cat_1',
        catalogItem: {
          id: 'cat_1',
          categoryId: 'pul',
          categorySlug: 'pul',
          title: '1923 TBMM Pul',
          country: 'Türkiye',
          year: 1923,
        },
        condition: 'MNH',
        acquisitionDate: '1995-05-12',
        paidPrice: 250,
        currency: 'TRY',
        isPricePrivate: true,
        userPhotos: [],
        privacy: 'PUBLIC',
        tags: ['Cumhuriyet', 'Nadir'],
        customOrder: 1,
        isFeatured: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const csvOutput = exportEntriesToCsv(sampleEntries);
    expect(csvOutput).toContain('Başlık');
    expect(csvOutput).toContain('1923 TBMM Pul');
    expect(csvOutput).toContain('MNH');
    expect(csvOutput).toContain('250');
  });

  it('Koleksiyon parçalarını JSON formatında dışa aktarabilmelidir', () => {
    const collection: CollectionData = {
      id: 'col_1',
      userId: 'user_1',
      name: 'Örnek Pul Koleksiyonum',
      privacy: 'PUBLIC',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const sampleEntries: CollectionEntryData[] = [
      {
        id: 'e1',
        collectionId: 'col_1',
        catalogItemId: 'cat_1',
        catalogItem: { id: 'cat_1', categoryId: 'pul', categorySlug: 'pul', title: '1923 Pul' },
        condition: 'MNH',
        paidPrice: 100,
        currency: 'TRY',
        isPricePrivate: true,
        userPhotos: [],
        privacy: 'PUBLIC',
        tags: ['Pul'],
        customOrder: 1,
        isFeatured: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const jsonOutput = exportEntriesToJson(collection, sampleEntries);
    const parsed = JSON.parse(jsonOutput);
    expect(parsed.platform).toBe('Koleksiyon Platformu');
    expect(parsed.collection.name).toBe('Örnek Pul Koleksiyonum');
    expect(parsed.entries).toHaveLength(1);
    expect(parsed.entries[0].catalogTitle).toBe('1923 Pul');
  });
});
