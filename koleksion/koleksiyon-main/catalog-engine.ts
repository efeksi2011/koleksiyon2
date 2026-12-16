import { getCategoryTemplate, CategoryTemplateDefinition } from '../../config/category-templates';
import { evaluateTrust, calculateNewTrustScore } from '../trust/trust-engine';
import { compareSnapshots, VersionDiffResult } from '../../lib/diff';

export interface CatalogItemData {
  id?: string;
  categoryId: string;
  categorySlug: string;
  subcategoryId?: string;
  title: string;
  originalTitle?: string;
  country?: string;
  year?: number;
  description?: string;
  barcode?: string;
  customFields?: Record<string, any>;
  currentVersion?: number;
  isApproved?: boolean;
}

export interface DuplicateMatch {
  item: CatalogItemData;
  score: number; // 0.0 - 1.0
  reason: 'EXACT_BARCODE' | 'HIGH_TITLE_SIMILARITY' | 'SAME_TITLE_AND_YEAR';
}

export interface SuggestionRecord {
  id: string;
  type: 'CREATE' | 'UPDATE' | 'REPORT_ERROR' | 'REFERENCE_VALUE' | 'CATEGORY_PROPOSAL';
  catalogItemId?: string;
  userId: string;
  proposedData: Partial<CatalogItemData>;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'ROLLED_BACK';
  reviewerNote?: string;
  reviewedBy?: string;
  createdAt: Date;
}

export interface VersionRecord {
  id: string;
  catalogItemId: string;
  versionNumber: number;
  authorId: string;
  changeSummary: string;
  snapshotData: CatalogItemData;
  createdAt: Date;
}

/**
 * Başlık benzerliğini hesaplamak için normalize edilmiş token benzerliği (Jaccard)
 */
export function calculateTitleSimilarity(str1: string, str2: string): number {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9ğüşıöç\s]/gi, '')
      .trim()
      .split(/\s+/);

  const tokens1 = new Set(normalize(str1));
  const tokens2 = new Set(normalize(str2));

  if (tokens1.size === 0 || tokens2.size === 0) return 0;

  let intersection = 0;
  for (const token of tokens1) {
    if (tokens2.has(token)) intersection++;
  }

  const union = new Set([...tokens1, ...tokens2]).size;
  const jaccard = union === 0 ? 0 : intersection / union;
  const overlap = Math.min(tokens1.size, tokens2.size) === 0 ? 0 : intersection / Math.min(tokens1.size, tokens2.size);

  // Hem genel benzerliği hem de kapsama oranını (overlap) harmanla
  return Math.max(jaccard, overlap * 0.85);
}

/**
 * Yeni öğe oluştururken mevcut katalogdaki benzer kayıtları tespit eder
 */
export function detectDuplicates(
  candidate: { title: string; year?: number; barcode?: string },
  existingItems: CatalogItemData[]
): DuplicateMatch[] {
  const matches: DuplicateMatch[] = [];

  for (const existing of existingItems) {
    // 1. Barkod kontrolü (birebir eşleşme)
    if (candidate.barcode && existing.barcode && candidate.barcode.trim() === existing.barcode.trim()) {
      matches.push({
        item: existing,
        score: 1.0,
        reason: 'EXACT_BARCODE',
      });
      continue;
    }

    // 2. Başlık ve Yıl kontrolü
    const sim = calculateTitleSimilarity(candidate.title, existing.title);
    if (sim >= 0.8 && candidate.year && existing.year && candidate.year === existing.year) {
      matches.push({
        item: existing,
        score: Math.min(1.0, sim + 0.15),
        reason: 'SAME_TITLE_AND_YEAR',
      });
    } else if (sim >= 0.65) {
      matches.push({
        item: existing,
        score: sim,
        reason: 'HIGH_TITLE_SIMILARITY',
      });
    }
  }

  return matches.sort((a, b) => b.score - a.score);
}

/**
 * Kategori şablonuna göre girilen verileri doğrular
 */
export function validateCustomFields(
  categorySlug: string,
  customFields: Record<string, any> = {}
): { isValid: boolean; errors: string[] } {
  const template = getCategoryTemplate(categorySlug);
  const errors: string[] = [];

  for (const field of template.fields) {
    if (field.required) {
      const val = customFields[field.key];
      if (val === undefined || val === null || val === '') {
        errors.push(`${field.labelTr} alanı zorunludur.`);
      }
    }
    if (field.type === 'number' && customFields[field.key] !== undefined) {
      const num = Number(customFields[field.key]);
      if (isNaN(num)) {
        errors.push(`${field.labelTr} alanı geçerli bir sayı olmalıdır.`);
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Bellek içi katalog ve sürüm yönetim motoru
 * (Veritabanı işlemleri ve birim testler için saf iş mantığı sağlar)
 */
export class CatalogEngine {
  private items: Map<string, CatalogItemData> = new Map();
  private versions: Map<string, VersionRecord[]> = new Map();
  private suggestions: Map<string, SuggestionRecord> = new Map();
  private userScores: Map<string, number> = new Map();

  constructor(initialItems: CatalogItemData[] = []) {
    for (const item of initialItems) {
      this.items.set(item.id!, item);
      this.versions.set(item.id!, [
        {
          id: `v1_${item.id}`,
          catalogItemId: item.id!,
          versionNumber: 1,
          authorId: 'system',
          changeSummary: 'İlk kayıt oluşturuldu',
          snapshotData: JSON.parse(JSON.stringify(item)),
          createdAt: new Date(),
        },
      ]);
    }
  }

  getUserScore(userId: string): number {
    return this.userScores.get(userId) ?? 0;
  }

  setUserScore(userId: string, score: number): void {
    this.userScores.set(userId, score);
  }

  getItem(id: string): CatalogItemData | undefined {
    return this.items.get(id);
  }

  getAllItems(): CatalogItemData[] {
    return Array.from(this.items.values());
  }

  getItemVersions(itemId: string): VersionRecord[] {
    return this.versions.get(itemId) ?? [];
  }

  /**
   * Yeni öğe ekleme isteği
   * Editör ise doğrudan yayınlar, normal üye ise 'PENDING' öneri oluşturur.
   */
  proposeItem(
    user: { id: string; role: 'VISITOR' | 'MEMBER' | 'EDITOR' | 'ADMIN' },
    itemData: CatalogItemData
  ): { item?: CatalogItemData; suggestion?: SuggestionRecord; requiresReview: boolean } {
    const userScore = this.getUserScore(user.id);
    const trust = evaluateTrust(userScore, user.role);

    const validation = validateCustomFields(itemData.categorySlug, itemData.customFields);
    if (!validation.isValid) {
      throw new Error(`Şablon doğrulama hatası: ${validation.errors.join(', ')}`);
    }

    const itemId = itemData.id ?? `item_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const fullItem: CatalogItemData = {
      ...itemData,
      id: itemId,
      currentVersion: 1,
      isApproved: trust.canDirectPublish,
    };

    if (trust.canDirectPublish) {
      this.items.set(itemId, fullItem);
      const vRecord: VersionRecord = {
        id: `v1_${itemId}`,
        catalogItemId: itemId,
        versionNumber: 1,
        authorId: user.id,
        changeSummary: 'Doğrudan yayınlandı (Editör)',
        snapshotData: JSON.parse(JSON.stringify(fullItem)),
        createdAt: new Date(),
      };
      this.versions.set(itemId, [vRecord]);

      return { item: fullItem, requiresReview: false };
    } else {
      const suggestionId = `sug_${Date.now()}`;
      const suggestion: SuggestionRecord = {
        id: suggestionId,
        type: 'CREATE',
        catalogItemId: itemId,
        userId: user.id,
        proposedData: fullItem,
        status: 'PENDING',
        createdAt: new Date(),
      };
      this.suggestions.set(suggestionId, suggestion);

      return { suggestion, requiresReview: true };
    }
  }

  /**
   * Mevcut öğeyi düzenleme önerisi
   */
  proposeEdit(
    user: { id: string; role: 'VISITOR' | 'MEMBER' | 'EDITOR' | 'ADMIN' },
    itemId: string,
    changes: Partial<CatalogItemData>,
    summary: string
  ): { updatedItem?: CatalogItemData; suggestion?: SuggestionRecord; requiresReview: boolean } {
    const current = this.items.get(itemId);
    if (!current) throw new Error('Katalog öğesi bulunamadı.');

    const userScore = this.getUserScore(user.id);
    const trust = evaluateTrust(userScore, user.role);

    if (trust.canDirectPublish) {
      const nextVersion = (current.currentVersion ?? 1) + 1;
      const updatedItem: CatalogItemData = {
        ...current,
        ...changes,
        currentVersion: nextVersion,
      };

      this.items.set(itemId, updatedItem);

      const vList = this.versions.get(itemId) ?? [];
      vList.push({
        id: `v${nextVersion}_${itemId}`,
        catalogItemId: itemId,
        versionNumber: nextVersion,
        authorId: user.id,
        changeSummary: summary,
        snapshotData: JSON.parse(JSON.stringify(updatedItem)),
        createdAt: new Date(),
      });
      this.versions.set(itemId, vList);

      return { updatedItem, requiresReview: false };
    } else {
      const suggestionId = `sug_${Date.now()}`;
      const suggestion: SuggestionRecord = {
        id: suggestionId,
        type: 'UPDATE',
        catalogItemId: itemId,
        userId: user.id,
        proposedData: changes,
        status: 'PENDING',
        createdAt: new Date(),
      };
      this.suggestions.set(suggestionId, suggestion);

      return { suggestion, requiresReview: true };
    }
  }

  /**
   * Editör öneriyi onaylar -> yeni sürüm oluşturulur, kullanıcı güven puanı artırılır (+10)
   */
  approveSuggestion(suggestionId: string, reviewerId: string, reviewerNote?: string): CatalogItemData {
    const sug = this.suggestions.get(suggestionId);
    if (!sug || sug.status !== 'PENDING') throw new Error('Bekleyen öneri bulunamadı.');

    sug.status = 'APPROVED';
    sug.reviewedBy = reviewerId;
    sug.reviewerNote = reviewerNote;

    let targetItem: CatalogItemData;

    if (sug.type === 'CREATE') {
      targetItem = {
        ...(sug.proposedData as CatalogItemData),
        isApproved: true,
        currentVersion: 1,
      };
      this.items.set(targetItem.id!, targetItem);
      this.versions.set(targetItem.id!, [
        {
          id: `v1_${targetItem.id}`,
          catalogItemId: targetItem.id!,
          versionNumber: 1,
          authorId: sug.userId,
          changeSummary: 'Editör onayıyla yayınlandı',
          snapshotData: JSON.parse(JSON.stringify(targetItem)),
          createdAt: new Date(),
        },
      ]);
    } else {
      const existing = this.items.get(sug.catalogItemId!);
      if (!existing) throw new Error('Katalog öğesi bulunamadı.');

      const nextVersion = (existing.currentVersion ?? 1) + 1;
      targetItem = {
        ...existing,
        ...sug.proposedData,
        currentVersion: nextVersion,
      };
      this.items.set(existing.id!, targetItem);

      const vList = this.versions.get(existing.id!) ?? [];
      vList.push({
        id: `v${nextVersion}_${existing.id}`,
        catalogItemId: existing.id!,
        versionNumber: nextVersion,
        authorId: sug.userId,
        changeSummary: reviewerNote ?? 'Editör onayıyla güncellendi',
        snapshotData: JSON.parse(JSON.stringify(targetItem)),
        createdAt: new Date(),
      });
      this.versions.set(existing.id!, vList);
    }

    // Güven puanı artışı (+10)
    const currentScore = this.getUserScore(sug.userId);
    this.setUserScore(sug.userId, calculateNewTrustScore(currentScore, 'APPROVE'));

    return targetItem;
  }

  /**
   * Editör öneriyi reddeder -> kullanıcı güven puanı düşürülür (-5)
   */
  rejectSuggestion(suggestionId: string, reviewerId: string, reviewerNote: string): void {
    const sug = this.suggestions.get(suggestionId);
    if (!sug || sug.status !== 'PENDING') throw new Error('Bekleyen öneri bulunamadı.');

    sug.status = 'REJECTED';
    sug.reviewedBy = reviewerId;
    sug.reviewerNote = reviewerNote;

    const currentScore = this.getUserScore(sug.userId);
    this.setUserScore(sug.userId, calculateNewTrustScore(currentScore, 'REJECT'));
  }

  /**
   * Hatalı sürümü geri alma (Rollback)
   * Önceki sürüme döner, yeni bir geri alma sürümü kaydeder ve hatalı düzenleme yapanın puanını düşürür (-15)
   */
  rollbackToVersion(itemId: string, targetVersionNumber: number, editorId: string): CatalogItemData {
    const versions = this.versions.get(itemId);
    if (!versions) throw new Error('Sürüm geçmişi bulunamadı.');

    const targetVersion = versions.find((v) => v.versionNumber === targetVersionNumber);
    if (!targetVersion) throw new Error(`Hedef sürüm #${targetVersionNumber} bulunamadı.`);

    const current = this.items.get(itemId);
    const lastVersion = versions[versions.length - 1];

    // Hatalı düzenlemeyi yapan kullanıcının puanını kır (-15)
    if (lastVersion && lastVersion.authorId !== 'system' && lastVersion.authorId !== editorId) {
      const authorScore = this.getUserScore(lastVersion.authorId);
      this.setUserScore(lastVersion.authorId, calculateNewTrustScore(authorScore, 'ROLLBACK'));
    }

    const nextVersionNumber = (current?.currentVersion ?? 1) + 1;
    const restoredItem: CatalogItemData = {
      ...targetVersion.snapshotData,
      currentVersion: nextVersionNumber,
    };

    this.items.set(itemId, restoredItem);

    versions.push({
      id: `v${nextVersionNumber}_${itemId}`,
      catalogItemId: itemId,
      versionNumber: nextVersionNumber,
      authorId: editorId,
      changeSummary: `Sürüm #${targetVersionNumber} durumuna geri alındı`,
      snapshotData: JSON.parse(JSON.stringify(restoredItem)),
      createdAt: new Date(),
    });

    return restoredItem;
  }

  /**
   * Sürüm diff karşılaştırması
   */
  getDiff(itemId: string, versionA: number, versionB: number): VersionDiffResult {
    const versions = this.versions.get(itemId);
    if (!versions) throw new Error('Sürüm geçmişi bulunamadı.');

    const vA = versions.find((v) => v.versionNumber === versionA);
    const vB = versions.find((v) => v.versionNumber === versionB);

    if (!vA || !vB) throw new Error('Karşılaştırılacak sürümler bulunamadı.');

    return compareSnapshots(vA.snapshotData, vB.snapshotData, versionA, versionB);
  }

  /**
   * Hata bildirimi oluşturma
   */
  reportError(
    userId: string,
    itemId: string,
    errorDetails: { reason: string; suggestedFix?: string }
  ): SuggestionRecord {
    const suggestionId = `err_${Date.now()}`;
    const report: SuggestionRecord = {
      id: suggestionId,
      type: 'REPORT_ERROR',
      catalogItemId: itemId,
      userId,
      proposedData: errorDetails as any,
      status: 'PENDING',
      createdAt: new Date(),
    };
    this.suggestions.set(suggestionId, report);
    return report;
  }
}
