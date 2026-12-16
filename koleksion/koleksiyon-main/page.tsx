import type { Metadata } from 'next';
import { findDemoCatalogItem } from '../../../lib/demo-catalog-data';
import { CatalogItemDetail } from '../../../components/catalog/catalog-item-detail';

interface CatalogItemPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: CatalogItemPageProps): Promise<Metadata> {
  const { id } = await params;
  const item = findDemoCatalogItem(id);

  if (!item) {
    return {
      title: 'Katalog Parçası Bulunamadı | Koleksiyon Platformu',
      description: 'Aradığınız koleksiyon parçası katalogda bulunamadı.',
    };
  }

  return {
    title: `${item.title} | Koleksiyon Kataloğu`,
    description:
      item.description ??
      `${item.title} (${item.country ?? ''} ${item.year ?? ''}) katalog detayları.`,
  };
}

export default async function CatalogItemPage({ params }: CatalogItemPageProps) {
  const { id } = await params;
  const item = findDemoCatalogItem(id);

  return <CatalogItemDetail item={item} />;
}
