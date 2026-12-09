import { describe, it, expect, beforeEach } from 'vitest';
import {
  CatalogEngine,
  detectDuplicates,
  calculateTitleSimilarity,
} from '../../src/services/catalog/catalog-engine';

describe('Aşama 1: Katalog ve Sürüm Sistemi (Wiki) Testleri', () => {
  let engine: CatalogEngine;

  beforeEach(() => {
    engine = new CatalogEngine([
      {
        id: 'item_101',
        categoryId: 'cat_pul',
        categorySlug: 'pul',
        title: '1923 Türkiye Büyük Millet Meclisi 1. Baskı Pul',
        country: 'Türkiye',
        year: 1923,
        barcode: 'PUL-1923-TBMM',
        customFields: { perforation: '11½ x 12', faceValue: '10 Kuruş' },
        currentVersion: 1,
        isApproved: true,
      },
    ]);
  });

  it('Standart üye yeni öğe eklediğinde bekleyen öneri (PENDING) oluşturulmalıdır', () => {
    const result = engine.proposeItem(
      { id: 'user_member', role: 'MEMBER' },
      {
        categoryId: 'cat_pul',
        categorySlug: 'pul',
        title: '1926 Tayyare Cemiyeti Pul',
        country: 'Türkiye',
        year: 1926,
        customFields: { perforation: '12', faceValue: '5 Kuruş' },
      }
    );

    expect(result.requiresReview).toBe(true);
    expect(result.suggestion).toBeDefined();
    expect(result.suggestion?.status).toBe('PENDING');
  });

  it('Editör yeni öğe eklediğinde doğrudan yayınlanmalıdır', () => {
    const result = engine.proposeItem(
      { id: 'user_editor', role: 'EDITOR' },
      {
        categoryId: 'cat_pul',
        categorySlug: 'pul',
        title: '1930 Sivas Demiryolu Pul',
        country: 'Türkiye',
        year: 1930,
        customFields: { perforation: '11', faceValue: '50 Kuruş' },
      }
    );

    expect(result.requiresReview).toBe(false);
    expect(result.item?.isApproved).toBe(true);
    expect(result.item?.currentVersion).toBe(1);
  });

  it('Editör bekleyen öneriyi onayladığında öğe yayınlanmalı ve öneren üyenin puanı 10 artmalıdır', () => {
    const prop = engine.proposeItem(
      { id: 'user_contributor', role: 'MEMBER' },
      {
        categoryId: 'cat_pul',
        categorySlug: 'pul',
        title: '1938 Atatürk Anısına Pul',
        country: 'Türkiye',
        year: 1938,
        customFields: { perforation: '12', faceValue: '1 Kuruş' },
      }
    );

    const suggestionId = prop.suggestion!.id;
    const initialScore = engine.getUserScore('user_contributor');
    expect(initialScore).toBe(0);

    const approvedItem = engine.approveSuggestion(suggestionId, 'user_editor', 'Kayıt ve görseller incelendi, onaylandı.');
    expect(approvedItem.isApproved).toBe(true);

    const updatedScore = engine.getUserScore('user_contributor');
    expect(updatedScore).toBe(10);
  });

  it('Editör öneriyi reddettiğinde üyenin puanı 5 düşmelidir', () => {
    const prop = engine.proposeItem(
      { id: 'user_contributor', role: 'MEMBER' },
      {
        categoryId: 'cat_pul',
        categorySlug: 'pul',
        title: 'Hatalı Başlık Kaydı',
        customFields: { perforation: '12', faceValue: '1 Kuruş' },
      }
    );

    engine.setUserScore('user_contributor', 20);
    engine.rejectSuggestion(prop.suggestion!.id, 'user_editor', 'Görseller ve bilgiler yetersiz.');

    expect(engine.getUserScore('user_contributor')).toBe(15);
  });

  it('Öğe düzenlendiğinde yeni sürüm kaydedilmeli ve diff görüntülenebilmelidir', () => {
    // Editör doğrudan güncelleme yapar
    const editResult = engine.proposeEdit(
      { id: 'user_editor', role: 'EDITOR' },
      'item_101',
      {
        description: 'Türkiye Büyük Millet Meclisi açılışı anısına basılan nadir pul.',
        year: 1923,
      },
      'Açıklama detayı eklendi'
    );

    expect(editResult.requiresReview).toBe(false);
    expect(editResult.updatedItem?.currentVersion).toBe(2);

    const versions = engine.getItemVersions('item_101');
    expect(versions).toHaveLength(2);

    // Sürüm 1 ve 2 arasındaki diff
    const diff = engine.getDiff('item_101', 1, 2);
    expect(diff.hasChanges).toBe(true);
    const descDiff = diff.changedFields.find((f) => f.fieldName === 'description');
    expect(descDiff?.changeType).toBe('added');
  });

  it('Hatalı sürüm geri alındığında (rollback) önceki sürüme dönmeli ve hatalı yazara -15 ceza verilmelidir', () => {
    // Kötü niyetli kullanıcı düzenleme yapıyor
    engine.setUserScore('user_vandal', 50); // Editör eşiğini aşmış varsayalım
    engine.proposeEdit(
      { id: 'user_vandal', role: 'MEMBER' },
      'item_101',
      { title: 'Tahrif Edilmiş Başlık' },
      'Hatalı düzenleme'
    );

    expect(engine.getItem('item_101')?.title).toBe('Tahrif Edilmiş Başlık');
    expect(engine.getItem('item_101')?.currentVersion).toBe(2);

    // Kıdemli editör sürüm 1'e geri alıyor
    const rolledBack = engine.rollbackToVersion('item_101', 1, 'senior_admin');
    expect(rolledBack.title).toBe('1923 Türkiye Büyük Millet Meclisi 1. Baskı Pul');
    expect(rolledBack.currentVersion).toBe(3);

    // Kötü niyetli yazarın güven puanı 50 - 15 = 35 olmalı
    expect(engine.getUserScore('user_vandal')).toBe(35);
  });

  it('Aynı veya benzer başlık ve barkod girildiğinde benzerlik uyarısı vermelidir', () => {
    const existing = engine.getAllItems();

    // 1. Birebir barkod eşleşmesi
    const dupByBarcode = detectDuplicates(
      { title: 'Farklı Bir Başlık', barcode: 'PUL-1923-TBMM' },
      existing
    );
    expect(dupByBarcode.length).toBeGreaterThan(0);
    expect(dupByBarcode[0].reason).toBe('EXACT_BARCODE');
    expect(dupByBarcode[0].score).toBe(1.0);

    // 2. Yüksek başlık benzerliği
    const dupByTitle = detectDuplicates(
      { title: '1923 TBMM 1. Baskı Pul', year: 1923 },
      existing
    );
    expect(dupByTitle.length).toBeGreaterThan(0);
    expect(dupByTitle[0].score).toBeGreaterThan(0.65);
  });

  it('Hata bildirme fonksiyonu editör kuyruğuna REPORT_ERROR kaydı eklemelidir', () => {
    const report = engine.reportError('user_member', 'item_101', {
      reason: 'Dişleme bilgisi 11.5 değil 12 olmalıdır.',
      suggestedFix: '12',
    });

    expect(report.type).toBe('REPORT_ERROR');
    expect(report.status).toBe('PENDING');
    expect(report.catalogItemId).toBe('item_101');
  });
});
