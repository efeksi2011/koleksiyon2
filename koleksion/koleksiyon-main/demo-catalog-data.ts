import { CatalogItemData } from '../services/catalog/catalog-engine';
import { DEMO_SHOWCASE_ENTRIES } from './demo-showcase-data';

export const INITIAL_CATALOG_ITEMS: CatalogItemData[] = [
  {
    id: 'item_1',
    categoryId: 'pul',
    categorySlug: 'pul',
    title: '1923 Türkiye Büyük Millet Meclisi 1. Baskı Pul',
    country: 'Türkiye',
    year: 1923,
    barcode: 'PUL-1923-TBMM',
    description: 'TBMM açılışı anısına tedavüle çıkarılan ilk seriden 20 kuruşluk nadir pul.',
    customFields: {
      perforation: '11½ x 12',
      faceValue: '20 Kuruş',
      series: '1. Meclis',
      printMethod: 'Gravür',
    },
    currentVersion: 2,
    isApproved: true,
  },
  {
    id: 'item_2',
    categoryId: 'para',
    categorySlug: 'para',
    title: '1934 100 Kuruş Gümüş Cumhuriyet Parası',
    country: 'Türkiye',
    year: 1934,
    description: 'Cumhuriyetin 10. yılı anısına darphanede sınırlı basılan gümüş hatıra parası.',
    customFields: {
      metal: 'Gümüş (%830)',
      diameter: 30,
      weight: 12.0,
      mint: 'İstanbul',
      mintage: 50000,
    },
    currentVersion: 1,
    isApproved: true,
  },
  {
    id: 'item_3',
    categoryId: 'kitap',
    categorySlug: 'kitap',
    title: 'Kürk Mantolu Madonna (1. Baskı)',
    country: 'Türkiye',
    year: 1943,
    barcode: '9789750712345',
    description: 'Sabahattin Ali başyapıtının Remzi Kitabevi tarafından yapılan orijinal ilk baskısı.',
    customFields: {
      author: 'Sabahattin Ali',
      publisher: 'Remzi Kitabevi',
      pageCount: 168,
      bindingType: 'Karton Kapak',
    },
    currentVersion: 1,
    isApproved: true,
  },
];

/**
 * Verilen kimliğe göre katalog öğesini bulur.
 */
export function findDemoCatalogItem(id: string): CatalogItemData | null {
  const directMatch = INITIAL_CATALOG_ITEMS.find((item) => item.id === id);
  if (directMatch) {
    return directMatch;
  }

  const showcaseEntry = DEMO_SHOWCASE_ENTRIES.find(
    (entry) => entry.catalogItem?.id === id || entry.catalogItemId === id
  );
  return showcaseEntry?.catalogItem ?? null;
}
