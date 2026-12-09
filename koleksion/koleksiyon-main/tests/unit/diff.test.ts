import { describe, it, expect } from 'vitest';
import { compareSnapshots } from '../../src/lib/diff';

describe('Aşama 1: Sürüm Diff Motoru Testleri', () => {
  it('Değişiklik olmayan iki kopya karşılaştırıldığında hasChanges false dönmelidir', () => {
    const snapA = { title: '1923 Türkiye Hilal-i Ahmer', year: 1923, country: 'Türkiye' };
    const snapB = { title: '1923 Türkiye Hilal-i Ahmer', year: 1923, country: 'Türkiye' };

    const diff = compareSnapshots(snapA, snapB, 1, 2);
    expect(diff.hasChanges).toBe(false);
    expect(diff.changedFields).toHaveLength(0);
  });

  it('Başlık ve yıl değiştiğinde modified olarak tespit etmelidir', () => {
    const snapA = { title: '1923 Hilal-i Ahmer', year: 1923 };
    const snapB = { title: '1923 Türkiye Hilal-i Ahmer Pul', year: 1924 };

    const diff = compareSnapshots(snapA, snapB, 1, 2);
    expect(diff.hasChanges).toBe(true);
    expect(diff.changedFields).toHaveLength(2);

    const titleField = diff.changedFields.find((f) => f.fieldName === 'title');
    expect(titleField).toBeDefined();
    expect(titleField?.changeType).toBe('modified');
    expect(titleField?.textDiff).toBeDefined();

    const yearField = diff.changedFields.find((f) => f.fieldName === 'year');
    expect(yearField).toBeDefined();
    expect(yearField?.oldValue).toBe(1923);
    expect(yearField?.newValue).toBe(1924);
  });

  it('Kategoriye özel alanlardaki (customFields) iç değişiklikleri tespit etmelidir', () => {
    const snapA = {
      title: 'Cumhuriyet 50 Kuruş',
      customFields: { metal: 'Gümüş', diameter: 30 },
    };
    const snapB = {
      title: 'Cumhuriyet 50 Kuruş',
      customFields: { metal: 'Gümüş (%830)', diameter: 30, mint: 'Darphane' },
    };

    const diff = compareSnapshots(snapA, snapB, 1, 2);
    expect(diff.hasChanges).toBe(true);

    const metalDiff = diff.changedFields.find((f) => f.fieldName === 'customFields.metal');
    expect(metalDiff?.changeType).toBe('modified');

    const mintDiff = diff.changedFields.find((f) => f.fieldName === 'customFields.mint');
    expect(mintDiff?.changeType).toBe('added');
  });
});
