import { diffWords, Change } from 'diff';

export type DiffChangeType = 'added' | 'removed' | 'modified' | 'unchanged';

export interface FieldDiff {
  fieldName: string;
  fieldLabelTr: string;
  fieldLabelEn: string;
  changeType: DiffChangeType;
  oldValue: any;
  newValue: any;
  textDiff?: Change[]; // Metin alanları için kelime bazlı diff
}

export interface VersionDiffResult {
  hasChanges: boolean;
  versionA: number;
  versionB: number;
  changedFields: FieldDiff[];
}

const FIELD_LABELS: Record<string, { tr: string; en: string }> = {
  title: { tr: 'Başlık', en: 'Title' },
  originalTitle: { tr: 'Orijinal Başlık', en: 'Original Title' },
  country: { tr: 'Menşe Ülke', en: 'Country' },
  year: { tr: 'Yıl', en: 'Year' },
  barcode: { tr: 'Barkod / Tanımlayıcı', en: 'Barcode / Identifier' },
  description: { tr: 'Açıklama', en: 'Description' },
  customFields: { tr: 'Kategoriye Özel Alanlar', en: 'Custom Fields' },
};

export function compareSnapshots(
  snapshotA: Record<string, any>,
  snapshotB: Record<string, any>,
  versionA = 1,
  versionB = 2
): VersionDiffResult {
  const allKeys = Array.from(new Set([...Object.keys(snapshotA ?? {}), ...Object.keys(snapshotB ?? {})]));
  const changedFields: FieldDiff[] = [];

  for (const key of allKeys) {
    if (key === 'id' || key === 'createdAt' || key === 'updatedAt' || key === 'currentVersion') {
      continue;
    }

    const valA = snapshotA?.[key];
    const valB = snapshotB?.[key];

    // Handle nested customFields
    if (key === 'customFields' && (typeof valA === 'object' || typeof valB === 'object')) {
      const customKeys = Array.from(
        new Set([...Object.keys(valA ?? {}), ...Object.keys(valB ?? {})])
      );

      for (const cKey of customKeys) {
        const cValA = valA?.[cKey];
        const cValB = valB?.[cKey];

        if (JSON.stringify(cValA) !== JSON.stringify(cValB)) {
          let changeType: DiffChangeType = 'modified';
          if (cValA === undefined || cValA === null) changeType = 'added';
          else if (cValB === undefined || cValB === null) changeType = 'removed';

          changedFields.push({
            fieldName: `customFields.${cKey}`,
            fieldLabelTr: `${cKey}`,
            fieldLabelEn: `${cKey}`,
            changeType,
            oldValue: cValA,
            newValue: cValB,
          });
        }
      }
      continue;
    }

    if (JSON.stringify(valA) !== JSON.stringify(valB)) {
      let changeType: DiffChangeType = 'modified';
      if (valA === undefined || valA === null) changeType = 'added';
      else if (valB === undefined || valB === null) changeType = 'removed';

      let textDiff: Change[] | undefined;
      if (typeof valA === 'string' && typeof valB === 'string') {
        textDiff = diffWords(valA, valB);
      }

      changedFields.push({
        fieldName: key,
        fieldLabelTr: FIELD_LABELS[key]?.tr ?? key,
        fieldLabelEn: FIELD_LABELS[key]?.en ?? key,
        changeType,
        oldValue: valA,
        newValue: valB,
        textDiff,
      });
    }
  }

  return {
    hasChanges: changedFields.length > 0,
    versionA,
    versionB,
    changedFields,
  };
}
