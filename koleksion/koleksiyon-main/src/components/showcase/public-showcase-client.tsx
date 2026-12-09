'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ExhibitionData,
  PublicShowcaseEntry,
  ShowcaseEngine,
} from '../../services/showcase/showcase-engine';
import {
  DEMO_EXHIBITIONS,
  DEMO_SHOWCASE_ENTRIES,
  loadShowcasesFromStorage,
} from '../../lib/demo-showcase-data';
import { useThemeBackdrop } from '../../hooks/use-theme-backdrop';
import { ShowcaseViewer } from './showcase-viewer';
import { ArrowLeft, BookOpen } from 'lucide-react';

interface PublicShowcaseClientProps {
  slug: string;
  serverExhibition: ExhibitionData | null;
  serverEntries: PublicShowcaseEntry[];
}

export const PublicShowcaseClient: React.FC<PublicShowcaseClientProps> = ({
  slug,
  serverExhibition,
  serverEntries,
}) => {
  const [exhibition, setExhibition] = useState<ExhibitionData | null>(serverExhibition);
  const [entries, setEntries] = useState<PublicShowcaseEntry[]>(serverEntries);
  const [checkedStorage, setCheckedStorage] = useState(false);

  useThemeBackdrop(exhibition?.themeName);

  useEffect(() => {
    const stored = loadShowcasesFromStorage();
    const matched = stored.find((e) => e.slug === slug);
    if (matched) {
      const engine = new ShowcaseEngine([matched]);
      const builtEntries = engine.buildPublicEntries(matched, DEMO_SHOWCASE_ENTRIES, false);
      setExhibition(matched);
      setEntries(builtEntries);
    } else if (!serverExhibition) {
      const demoFallback = DEMO_EXHIBITIONS.find((e) => e.slug === slug) ?? null;
      if (demoFallback) {
        const engine = new ShowcaseEngine([demoFallback]);
        setExhibition(demoFallback);
        setEntries(engine.buildPublicEntries(demoFallback, DEMO_SHOWCASE_ENTRIES, false));
      }
    }
    setCheckedStorage(true);
  }, [slug, serverExhibition]);

  if (!exhibition && checkedStorage) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 text-center rounded-2xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 space-y-4">
        <BookOpen className="w-10 h-10 text-surface-400 mx-auto" />
        <h1 className="text-xl font-bold">Sergi Bulunamadı veya Gizli</h1>
        <p className="text-xs text-surface-500">
          Aradığınız vitrin adresi mevcut değil ya da sahibi tarafından özel olarak işaretlenmiş.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-brand-600 rounded-lg min-h-touch"
        >
          <ArrowLeft className="w-4 h-4" />
          Ana Sayfaya Dön
        </Link>
      </div>
    );
  }

  if (!exhibition) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-56 rounded-2xl bg-surface-200 dark:bg-surface-800" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-48 rounded-xl bg-surface-200 dark:bg-surface-800" />
          <div className="h-48 rounded-xl bg-surface-200 dark:bg-surface-800" />
          <div className="h-48 rounded-xl bg-surface-200 dark:bg-surface-800" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between print:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-surface-600 hover:text-brand-600 min-h-touch"
        >
          <ArrowLeft className="w-4 h-4" />
          Platforma Dön
        </Link>
        <span className="text-xs text-surface-500 font-mono">/showcase/{exhibition.slug}</span>
      </div>

      <ShowcaseViewer exhibition={exhibition} entries={entries} />
    </div>
  );
};
