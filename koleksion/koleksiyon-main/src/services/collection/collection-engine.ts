import { CatalogItemData } from '../catalog/catalog-engine';
import { getCategoryTemplate } from '../../config/category-templates';

export type PrivacyLevel = 'PRIVATE' | 'UNLISTED' | 'PUBLIC';

export interface CollectionData {
  id: string;
  userId: string;
  name: string;
  description?: string;
  categorySlug?: string; // Boş ise karışık koleksiyon
  coverImage?: string;
  privacy: PrivacyLevel;
  createdAt: Date;
  updatedAt: Date;
}

export interface CollectionEntryData {
  id: string;
  collectionId: string;
  catalogItemId: string;
  catalogItem?: CatalogItemData;

  // Kondisyon (kategori şablonundan dinamik gelir)
  condition: string;
  acquisitionDate?: Date | string;
  acquisitionPlace?: string;

  // Kişisel Finansal Bilgi - KESİNLİKLE GİZLİ (Madde 6.6)
  paidPrice?: number;
  currency?: string; // TRY, USD, EUR, GBP
  isPricePrivate: boolean; // Varsayılan: true

  // Kişisel Hikâye ve Notlar
  personalNotes?: string;
  storyMarkdown?: string;
  userPhotos: string[];
  privacy: PrivacyLevel;
  tags: string[];
  customOrder: number;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface FilterOptions {
  categorySlug?: string;
  country?: string;
  yearMin?: number;
  yearMax?: number;
  condition?: string;
  tag?: string;
  searchQuery?: string;
}

export type SortField = 'title' | 'year' | 'acquisitionDate' | 'paidPrice' | 'customOrder';
export type SortDirection = 'asc' | 'desc';

export interface SortOptions {
  field: SortField;
  direction: SortDirection;
}

export class CollectionEngine {
  private collections: Map<string, CollectionData> = new Map();
  private entries: Map<string, CollectionEntryData> = new Map();

  constructor(initialCollections: CollectionData[] = [], initialEntries: CollectionEntryData[] = []) {
    for (const c of initialCollections) {
      this.collections.set(c.id, c);
    }
    for (const e of initialEntries) {
      this.entries.set(e.id, e);
    }
  }

  // -------------------------------------------------------------
  // KOLEKSİYON YÖNETİMİ
  // -------------------------------------------------------------

  createCollection(data: Omit<CollectionData, 'id' | 'createdAt' | 'updatedAt'>): CollectionData {
    const id = `col_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const collection: CollectionData = {
      ...data,
      id,
      privacy: data.privacy ?? 'PUBLIC',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.collections.set(id, collection);
    return collection;
  }

  getCollection(id: string): CollectionData | undefined {
    return this.collections.get(id);
  }

  getUserCollections(userId: string): CollectionData[] {
    return Array.from(this.collections.values()).filter((c) => c.userId === userId);
  }

  deleteCollection(id: string): boolean {
    // Koleksiyona bağlı parçaları da sil
    for (const [entryId, entry] of this.entries.entries()) {
      if (entry.collectionId === id) {
        this.entries.delete(entryId);
      }
    }
    return this.collections.delete(id);
  }

  // -------------------------------------------------------------
  // SAHİP OLUNAN KOPYA (COLLECTION ENTRY) İŞLEMLERİ
  // -------------------------------------------------------------

  /**
   * Koleksiyona yeni sahip olunan kopya ekler.
   * Madde 6.4: Aynı katalog öğesinden birden fazla kopya eklenebilir.
   * Madde 6.6: isPricePrivate varsayılan olarak her zaman true'dur.
   */
  addEntry(
    data: Omit<CollectionEntryData, 'id' | 'createdAt' | 'updatedAt' | 'customOrder' | 'isFeatured'> & {
      customOrder?: number;
      isFeatured?: boolean;
    }
  ): CollectionEntryData {
    const col = this.collections.get(data.collectionId);
    if (!col) throw new Error('Koleksiyon bulunamadı.');

    const id = `ent_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newEntry: CollectionEntryData = {
      ...data,
      id,
      isPricePrivate: data.isPricePrivate !== undefined ? data.isPricePrivate : true, // KESİNLİKLE GİZLİ
      privacy: data.privacy ?? 'PUBLIC',
      tags: data.tags ?? [],
      userPhotos: data.userPhotos ?? [],
      currency: data.currency ?? 'TRY',
      customOrder: data.customOrder ?? this.getEntriesByCollection(data.collectionId).length + 1,
      isFeatured: data.isFeatured ?? false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.entries.set(id, newEntry);
    return newEntry;
  }

  getEntry(id: string): CollectionEntryData | undefined {
    return this.entries.get(id);
  }

  updateEntry(id: string, updates: Partial<CollectionEntryData>): CollectionEntryData {
    const existing = this.entries.get(id);
    if (!existing) throw new Error('Kayıt bulunamadı.');

    const updated: CollectionEntryData = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.entries.set(id, updated);
    return updated;
  }

  deleteEntry(id: string): boolean {
    return this.entries.delete(id);
  }

  getEntriesByCollection(collectionId: string): CollectionEntryData[] {
    return Array.from(this.entries.values()).filter((e) => e.collectionId === collectionId);
  }

  // -------------------------------------------------------------
  // TOPLU İŞLEMLER (Madde 6.7)
  // -------------------------------------------------------------

  bulkAddTags(entryIds: string[], tagsToAdd: string[]): number {
    let count = 0;
    for (const id of entryIds) {
      const entry = this.entries.get(id);
      if (entry) {
        const merged = Array.from(new Set([...entry.tags, ...tagsToAdd]));
        entry.tags = merged;
        entry.updatedAt = new Date();
        count++;
      }
    }
    return count;
  }

  bulkUpdateCondition(entryIds: string[], newCondition: string): number {
    let count = 0;
    for (const id of entryIds) {
      const entry = this.entries.get(id);
      if (entry) {
        entry.condition = newCondition;
        entry.updatedAt = new Date();
        count++;
      }
    }
    return count;
  }

  bulkDelete(entryIds: string[]): number {
    let count = 0;
    for (const id of entryIds) {
      if (this.entries.delete(id)) {
        count++;
      }
    }
    return count;
  }

  // -------------------------------------------------------------
  // FİLTRELEME VE SIRALAMA (Madde 6.8)
  // -------------------------------------------------------------

  filterAndSortEntries(
    collectionId: string,
    filter?: FilterOptions,
    sort?: SortOptions,
    viewerUserId?: string
  ): CollectionEntryData[] {
    const col = this.collections.get(collectionId);
    if (!col) return [];

    const isOwner = viewerUserId && viewerUserId === col.userId;

    let list = this.getEntriesByCollection(collectionId);

    // Gizlilik filtrelemesi: Sahibi değilse özel olanları gizle
    if (!isOwner) {
      list = list.filter((e) => e.privacy === 'PUBLIC');
    }

    // Filtreleme
    if (filter) {
      if (filter.searchQuery) {
        const q = filter.searchQuery.toLowerCase();
        list = list.filter(
          (e) =>
            e.catalogItem?.title.toLowerCase().includes(q) ||
            e.personalNotes?.toLowerCase().includes(q) ||
            e.storyMarkdown?.toLowerCase().includes(q)
        );
      }

      if (filter.categorySlug) {
        list = list.filter((e) => e.catalogItem?.categorySlug === filter.categorySlug);
      }

      if (filter.country) {
        list = list.filter((e) => e.catalogItem?.country?.toLowerCase() === filter.country?.toLowerCase());
      }

      if (filter.yearMin !== undefined) {
        list = list.filter((e) => (e.catalogItem?.year ?? 0) >= filter.yearMin!);
      }

      if (filter.yearMax !== undefined) {
        list = list.filter((e) => (e.catalogItem?.year ?? 0) <= filter.yearMax!);
      }

      if (filter.condition) {
        list = list.filter((e) => e.condition === filter.condition);
      }

      if (filter.tag) {
        list = list.filter((e) => e.tags.includes(filter.tag!));
      }
    }

    // Sıralama
    if (sort) {
      const dir = sort.direction === 'desc' ? -1 : 1;
      list.sort((a, b) => {
        switch (sort.field) {
          case 'title':
            return dir * (a.catalogItem?.title ?? '').localeCompare(b.catalogItem?.title ?? '');
          case 'year':
            return dir * ((a.catalogItem?.year ?? 0) - (b.catalogItem?.year ?? 0));
          case 'acquisitionDate': {
            const dateA = a.acquisitionDate ? new Date(a.acquisitionDate).getTime() : 0;
            const dateB = b.acquisitionDate ? new Date(b.acquisitionDate).getTime() : 0;
            return dir * (dateA - dateB);
          }
          case 'paidPrice':
            return dir * ((a.paidPrice ?? 0) - (b.paidPrice ?? 0));
          case 'customOrder':
            return dir * (a.customOrder - b.customOrder);
          default:
            return 0;
        }
      });
    }

    // Gizlilik Güvenliği (Madde 6.6): Sahibi değilse ve isPricePrivate true ise paidPrice gizlenir
    return list.map((e) => {
      if (!isOwner && e.isPricePrivate) {
        return {
          ...e,
          paidPrice: undefined,
          currency: undefined,
        };
      }
      return e;
    });
  }
}
