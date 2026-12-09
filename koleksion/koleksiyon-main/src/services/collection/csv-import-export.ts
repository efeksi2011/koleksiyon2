import { CollectionEntryData, CollectionData } from './collection-engine';

export interface ColumnMapping {
  title?: string;
  category?: string;
  condition?: string;
  acquisitionDate?: string;
  acquisitionPlace?: string;
  paidPrice?: string;
  currency?: string;
  personalNotes?: string;
  tags?: string;
}

export interface CsvRowPreview {
  rowNumber: number;
  raw: Record<string, string>;
  parsed?: {
    title: string;
    category?: string;
    condition: string;
    acquisitionDate?: string;
    acquisitionPlace?: string;
    paidPrice?: number;
    currency?: string;
    personalNotes?: string;
    tags: string[];
  };
  isValid: boolean;
  errors: string[];
}

export interface CsvValidationResult {
  totalRows: number;
  validCount: number;
  invalidCount: number;
  headers: string[];
  previewRows: CsvRowPreview[];
}

/**
 * Tırnak içi virgülleri destekleyen basit ve güvenilir CSV satır ayrıştırıcı
 */
export function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let currentValue = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        currentValue += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      values.push(currentValue.trim());
      currentValue = '';
    } else {
      currentValue += char;
    }
  }
  values.push(currentValue.trim());
  return values;
}

export function parseCsvText(csvText: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = parseCsvLine(lines[0]);
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const rowValues = parseCsvLine(lines[i]);
    const rowObj: Record<string, string> = {};
    headers.forEach((header, idx) => {
      rowObj[header] = rowValues[idx] ?? '';
    });
    rows.push(rowObj);
  }

  return { headers, rows };
}

/**
 * Otomatik sütun eşleme tahmini (başlık benzerliğine göre)
 */
export function autoDetectMapping(headers: string[]): ColumnMapping {
  const mapping: ColumnMapping = {};

  const findMatch = (...candidates: string[]) => {
    return headers.find((h) => {
      const lower = h.toLowerCase().trim();
      return candidates.some((c) => lower.includes(c));
    });
  };

  mapping.title = findMatch('başlık', 'ad', 'isim', 'title', 'name', 'öğe');
  mapping.category = findMatch('kategori', 'category', 'tür', 'type');
  mapping.condition = findMatch('kondisyon', 'durum', 'condition', 'grade', 'state');
  mapping.acquisitionDate = findMatch('edinme tarihi', 'tarih', 'date', 'acquired');
  mapping.acquisitionPlace = findMatch('edinme yeri', 'nereden', 'yer', 'place', 'source');
  mapping.paidPrice = findMatch('ödenen', 'tutar', 'fiyat', 'price', 'paid', 'cost');
  mapping.currency = findMatch('para birimi', 'birim', 'currency');
  mapping.personalNotes = findMatch('not', 'notlar', 'açıklama', 'notes', 'description');
  mapping.tags = findMatch('etiket', 'etiketler', 'tags');

  return mapping;
}

/**
 * CSV verisini eşleme kurallarına göre doğrular ve önizleme sunar (Madde 6.9)
 */
export function validateCsvRows(
  rows: Record<string, string>[],
  mapping: ColumnMapping,
  defaultCondition = 'İyi'
): CsvValidationResult {
  const previewRows: CsvRowPreview[] = [];
  let validCount = 0;
  let invalidCount = 0;

  rows.forEach((raw, index) => {
    const rowNumber = index + 2; // Başlık satırı hariç
    const errors: string[] = [];

    // 1. Başlık kontrolü (Zorunlu)
    const titleVal = mapping.title ? raw[mapping.title]?.trim() : '';
    if (!titleVal) {
      errors.push('Başlık sütunu eşlenmemiş veya bu satırda başlık boş.');
    }

    // 2. Fiyat kontrolü
    let paidPrice: number | undefined;
    if (mapping.paidPrice && raw[mapping.paidPrice]?.trim()) {
      const priceCleaned = raw[mapping.paidPrice].replace(/[^0-9.,]/g, '').replace(',', '.');
      const num = parseFloat(priceCleaned);
      if (isNaN(num) || num < 0) {
        errors.push(`Ödenen tutar geçerli bir sayı olmalıdır: "${raw[mapping.paidPrice]}"`);
      } else {
        paidPrice = num;
      }
    }

    // 3. Tarih kontrolü
    let acquisitionDate: string | undefined;
    if (mapping.acquisitionDate && raw[mapping.acquisitionDate]?.trim()) {
      const parsedDate = new Date(raw[mapping.acquisitionDate].trim());
      if (isNaN(parsedDate.getTime())) {
        errors.push(`Geçersiz tarih formatı: "${raw[mapping.acquisitionDate]}" (GG.AA.YYYY veya YYYY-AA-GG formatı önerilir).`);
      } else {
        acquisitionDate = parsedDate.toISOString().split('T')[0];
      }
    }

    // 4. Etiketler
    const tags = mapping.tags && raw[mapping.tags]
      ? raw[mapping.tags]
          .split(/[,;]/)
          .map((t) => t.trim())
          .filter((t) => t.length > 0)
      : [];

    const condition = (mapping.condition ? raw[mapping.condition]?.trim() : '') || defaultCondition;
    const isValid = errors.length === 0;

    if (isValid) {
      validCount++;
      previewRows.push({
        rowNumber,
        raw,
        isValid: true,
        errors: [],
        parsed: {
          title: titleVal,
          category: mapping.category ? raw[mapping.category]?.trim() : undefined,
          condition,
          acquisitionDate,
          acquisitionPlace: mapping.acquisitionPlace ? raw[mapping.acquisitionPlace]?.trim() : undefined,
          paidPrice,
          currency: mapping.currency ? raw[mapping.currency]?.trim() || 'TRY' : 'TRY',
          personalNotes: mapping.personalNotes ? raw[mapping.personalNotes]?.trim() : undefined,
          tags,
        },
      });
    } else {
      invalidCount++;
      previewRows.push({
        rowNumber,
        raw,
        isValid: false,
        errors,
      });
    }
  });

  return {
    totalRows: rows.length,
    validCount,
    invalidCount,
    headers: Object.keys(rows[0] ?? {}),
    previewRows,
  };
}

// -------------------------------------------------------------
// DIŞA AKTARMA (Madde 6.10)
// -------------------------------------------------------------

export function exportEntriesToCsv(entries: CollectionEntryData[]): string {
  const headers = [
    'Başlık',
    'Kategori',
    'Menşe Ülke',
    'Yıl',
    'Kondisyon',
    'Edinme Tarihi',
    'Edinme Yeri',
    'Ödenen Tutar',
    'Para Birimi',
    'Etiketler',
    'Kişisel Notlar',
  ];

  const escapeCsv = (val: any) => {
    if (val === undefined || val === null) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = entries.map((e) => [
    escapeCsv(e.catalogItem?.title ?? ''),
    escapeCsv(e.catalogItem?.categorySlug ?? ''),
    escapeCsv(e.catalogItem?.country ?? ''),
    escapeCsv(e.catalogItem?.year ?? ''),
    escapeCsv(e.condition),
    escapeCsv(e.acquisitionDate ? new Date(e.acquisitionDate).toISOString().split('T')[0] : ''),
    escapeCsv(e.acquisitionPlace ?? ''),
    escapeCsv(e.paidPrice !== undefined ? e.paidPrice : ''),
    escapeCsv(e.currency ?? 'TRY'),
    escapeCsv(e.tags.join(', ')),
    escapeCsv(e.personalNotes ?? ''),
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
}

export function exportEntriesToJson(collection: CollectionData, entries: CollectionEntryData[]): string {
  const exportPayload = {
    platform: 'Koleksiyon Platformu',
    exportDate: new Date().toISOString(),
    collection: {
      name: collection.name,
      description: collection.description,
      categorySlug: collection.categorySlug,
      privacy: collection.privacy,
    },
    entriesCount: entries.length,
    entries: entries.map((e) => ({
      catalogTitle: e.catalogItem?.title,
      category: e.catalogItem?.categorySlug,
      country: e.catalogItem?.country,
      year: e.catalogItem?.year,
      condition: e.condition,
      acquisitionDate: e.acquisitionDate,
      acquisitionPlace: e.acquisitionPlace,
      paidPrice: e.paidPrice,
      currency: e.currency,
      personalNotes: e.personalNotes,
      storyMarkdown: e.storyMarkdown,
      tags: e.tags,
      isFeatured: e.isFeatured,
    })),
  };

  return JSON.stringify(exportPayload, null, 2);
}
