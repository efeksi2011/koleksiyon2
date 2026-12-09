import type { Metadata } from 'next';
import { findDemoPublicShowcase } from '../../../lib/demo-showcase-data';
import { buildOpenGraphMetadata } from '../../../services/showcase/showcase-engine';
import { PublicShowcaseClient } from '../../../components/showcase/public-showcase-client';

interface ShowcasePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ShowcasePageProps): Promise<Metadata> {
  const { slug } = await params;
  const match = findDemoPublicShowcase(slug);

  if (!match) {
    return {
      title: 'Koleksiyon Vitrini | Koleksiyon Platformu',
      description: 'Paylaşılabilir koleksiyon sergisi.',
    };
  }

  return buildOpenGraphMetadata(match.exhibition);
}

export default async function PublicShowcasePage({ params }: ShowcasePageProps) {
  const { slug } = await params;
  const match = findDemoPublicShowcase(slug);

  return (
    <PublicShowcaseClient
      slug={slug}
      serverExhibition={match?.exhibition ?? null}
      serverEntries={match?.entries ?? []}
    />
  );
}
