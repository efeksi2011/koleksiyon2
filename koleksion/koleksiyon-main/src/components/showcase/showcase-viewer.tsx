'use client';

import React, { useState } from 'react';
import {
  ExhibitionData,
  PublicShowcaseEntry,
  ShowcaseLayout,
  SHOWCASE_THEMES,
  SHOWCASE_FONT_PAIRINGS,
  groupEntriesForTimeline,
} from '../../services/showcase/showcase-engine';
import { downloadShowcasePdf } from '../../services/showcase/showcase-pdf';
import { EntryDetailModal } from './entry-detail-modal';
import { ShowcaseWorldMap } from './showcase-world-map';
import { StoryMarkdownRenderer } from './story-markdown-renderer';
import {
  LayoutGrid,
  Columns3,
  Archive,
  Clock,
  Globe,
  Play,
  Printer,
  FileDown,
  Share2,
  Check,
  Star,
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  Calendar,
} from 'lucide-react';

interface ShowcaseViewerProps {
  exhibition: ExhibitionData;
  entries: PublicShowcaseEntry[];
  allowVisitorLayoutSwitch?: boolean;
}

const LAYOUT_OPTIONS: { id: ShowcaseLayout; labelTr: string; icon: React.ReactNode }[] = [
  { id: 'GRID', labelTr: 'Izgara', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
  { id: 'MASONRY', labelTr: 'Duvar', icon: <Columns3 className="w-3.5 h-3.5" /> },
  { id: 'SHELF', labelTr: 'Vitrin Rafı', icon: <Archive className="w-3.5 h-3.5" /> },
  { id: 'TIMELINE', labelTr: 'Zaman Çizelgesi', icon: <Clock className="w-3.5 h-3.5" /> },
  { id: 'MAP', labelTr: 'Harita', icon: <Globe className="w-3.5 h-3.5" /> },
];

export const ShowcaseViewer: React.FC<ShowcaseViewerProps> = ({
  exhibition,
  entries,
  allowVisitorLayoutSwitch = true,
}) => {
  const [activeLayout, setActiveLayout] = useState<ShowcaseLayout>(exhibition.layout);
  const [selectedEntry, setSelectedEntry] = useState<PublicShowcaseEntry | null>(null);
  const [virtualTourActive, setVirtualTourActive] = useState<boolean>(exhibition.isVirtualTour);
  const [tourIndex, setTourIndex] = useState<number>(0);
  const [copied, setCopied] = useState(false);

  const theme = SHOWCASE_THEMES[exhibition.themeName] ?? SHOWCASE_THEMES['classic-slate'];
  const fontPairing =
    SHOWCASE_FONT_PAIRINGS[exhibition.fontPairing] ?? SHOWCASE_FONT_PAIRINGS['serif-sans'];

  const featuredEntries = entries.filter((e) => exhibition.featuredEntryIds.includes(e.id));
  const timelineGroups = groupEntriesForTimeline(entries);

  const handleCopyShareLink = async () => {
    const url = `${window.location.origin}/showcase/${exhibition.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      alert(`Paylaşım bağlantısı: ${url}`);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    downloadShowcasePdf(exhibition, entries);
  };

  // Sanal Sergi (Sayfa Sayfa Rehberli Tur - Madde 7.9)
  const tourEntries = entries;
  const activeTourEntry = tourEntries[tourIndex];

  if (virtualTourActive && tourEntries.length > 0 && activeTourEntry) {
    return (
      <div className={`min-h-[80vh] rounded-2xl border ${theme.borderClass} ${theme.backgroundClass} ${theme.textClass} ${fontPairing.bodyClass} p-4 sm:p-8 transition-colors`}>
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Sanal Sergi Üst Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-current/10">
            <div>
              <span className={`text-[11px] font-bold uppercase tracking-widest ${theme.mutedTextClass}`}>
                Sanal Sergi Modu • {exhibition.title}
              </span>
              <div className="text-sm font-bold mt-0.5">
                Durak {tourIndex + 1} / {tourEntries.length}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setVirtualTourActive(false)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border ${theme.borderClass} ${theme.surfaceClass} hover:opacity-90 min-h-touch`}
            >
              <X className="w-4 h-4" />
              Vitrin Görünümüne Dön
            </button>
          </div>

          {/* İlerleme Çubuğu */}
          <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-brand-600 transition-all duration-300"
              style={{ width: `${((tourIndex + 1) / tourEntries.length) * 100}%` }}
            />
          </div>

          {/* Sergi Sayfası İçeriği */}
          <div className={`grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl border ${theme.borderClass} ${theme.surfaceClass} p-4 sm:p-6 shadow-lg`}>
            <div className="lg:col-span-7">
              <button
                type="button"
                onClick={() => setSelectedEntry(activeTourEntry)}
                className="group relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-zinc-950 flex items-center justify-center"
              >
                {activeTourEntry.userPhotos?.[0] ? (
                  <img
                    src={activeTourEntry.userPhotos[0]}
                    alt={activeTourEntry.catalogItem?.title ?? 'Sergi Parçası'}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <span className="text-xs text-zinc-400">Görsel bulunmuyor</span>
                )}
                <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-black/70 text-white text-xs font-semibold flex items-center gap-1.5">
                  <ZoomIn className="w-3.5 h-3.5" />
                  Yakınlaştır ve Galeri ({activeTourEntry.userPhotos?.length ?? 0})
                </span>
              </button>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div>
                  <span className={`text-xs font-semibold uppercase tracking-wider ${theme.mutedTextClass}`}>
                    {activeTourEntry.catalogItem?.country ?? 'Koleksiyon'} •{' '}
                    {activeTourEntry.catalogItem?.year ?? ''}
                  </span>
                  <h2 className={`text-2xl font-bold mt-1 leading-snug ${fontPairing.headingClass}`}>
                    {activeTourEntry.catalogItem?.title}
                  </h2>
                  <span className="inline-block mt-2 text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold">
                    Kondisyon: {activeTourEntry.condition}
                  </span>
                </div>

                {activeTourEntry.customNote && (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs">
                    <span className="font-bold uppercase tracking-wider text-[10px] block mb-1">
                      Sergi Açıklaması
                    </span>
                    <p className="leading-relaxed">{activeTourEntry.customNote}</p>
                  </div>
                )}

                <div className="pt-2 border-t border-current/10">
                  <h4 className={`text-xs font-bold uppercase tracking-wider mb-2 ${theme.mutedTextClass}`}>
                    Parça Hikâyesi
                  </h4>
                  <StoryMarkdownRenderer markdown={activeTourEntry.storyMarkdown} />
                </div>
              </div>

              {/* Sayfa Gezinme Düğmeleri */}
              <div className="flex items-center justify-between gap-3 pt-4 border-t border-current/10">
                <button
                  type="button"
                  onClick={() => setTourIndex((i) => Math.max(0, i - 1))}
                  disabled={tourIndex === 0}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold border ${theme.borderClass} disabled:opacity-40 min-h-touch`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Önceki Parça
                </button>

                <button
                  type="button"
                  onClick={() => setTourIndex((i) => Math.min(tourEntries.length - 1, i + 1))}
                  disabled={tourIndex === tourEntries.length - 1}
                  className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-bold ${theme.accentClass} disabled:opacity-40 min-h-touch shadow-sm`}
                >
                  Sonraki Parça
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {selectedEntry && (
          <EntryDetailModal entry={selectedEntry} onClose={() => setSelectedEntry(null)} />
        )}
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border ${theme.borderClass} ${theme.backgroundClass} ${theme.textClass} ${fontPairing.bodyClass} overflow-hidden shadow-sm transition-colors print:border-none print:bg-white print:text-black`}
    >
      {/* KAPAK GÖRSELİ VE BAŞLIK ALANI */}
      <div className="relative">
        {exhibition.coverImage ? (
          <div className="h-48 sm:h-64 w-full overflow-hidden bg-zinc-900 relative">
            <img
              src={exhibition.coverImage}
              alt={exhibition.title}
              className="w-full h-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          </div>
        ) : (
          <div className="h-32 w-full bg-gradient-to-r from-brand-800 to-brand-600" />
        )}

        <div className="px-5 sm:px-8 pb-6 -mt-14 relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className={`p-5 rounded-xl border ${theme.borderClass} ${theme.surfaceClass} shadow-lg max-w-2xl`}>
            <div className="flex items-center gap-2 text-xs font-semibold mb-1.5">
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] ${theme.accentClass}`}>
                Herkese Açık Vitrin
              </span>
              {exhibition.ownerName && (
                <span className={theme.mutedTextClass}>Küratör: {exhibition.ownerName}</span>
              )}
              <span className={theme.mutedTextClass}>• {entries.length} Parça</span>
            </div>

            <h1 className={`text-2xl sm:text-3xl font-extrabold leading-tight ${fontPairing.headingClass}`}>
              {exhibition.title}
            </h1>

            {exhibition.shortBio && (
              <p className={`text-sm mt-2 leading-relaxed ${theme.mutedTextClass}`}>
                {exhibition.shortBio}
              </p>
            )}
          </div>

          {/* Vitrin Eylemleri (Sanal Sergi, Paylaş, Yazdır, PDF) */}
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setTourIndex(0);
                  setVirtualTourActive(true);
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold shadow-sm min-h-touch ${theme.accentClass}`}
              >
                <Play className="w-3.5 h-3.5" />
                Sanal Sergiyi Başlat
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyShareLink}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold border ${theme.borderClass} ${theme.surfaceClass} min-h-touch`}
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
              {copied ? 'Kopyalandı' : 'Paylaş'}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold border ${theme.borderClass} ${theme.surfaceClass} min-h-touch`}
            >
              <Printer className="w-3.5 h-3.5" />
              Yazdır
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold border ${theme.borderClass} ${theme.surfaceClass} min-h-touch`}
            >
              <FileDown className="w-3.5 h-3.5" />
              PDF İndir
            </button>
          </div>
        </div>
      </div>

      {/* GÖVDE İÇERİĞİ */}
      <div className="px-5 sm:px-8 pb-8 space-y-8">
        {/* ÖNE ÇIKANLAR (En fazla 6 parça - Madde 7.4) */}
        {featuredEntries.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <h2 className={`text-base font-bold ${fontPairing.headingClass}`}>
                Öne Çıkan Parçalar ({featuredEntries.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredEntries.map((entry) => (
                <button
                  key={`feat_${entry.id}`}
                  type="button"
                  onClick={() => setSelectedEntry(entry)}
                  className={`text-left rounded-xl border-2 border-amber-400/60 ${theme.surfaceClass} overflow-hidden shadow-sm hover:shadow-md transition-all group`}
                >
                  <div className="relative aspect-[16/10] w-full bg-zinc-900 overflow-hidden">
                    {entry.userPhotos?.[0] && (
                      <img
                        src={entry.userPhotos[0]}
                        alt={entry.catalogItem?.title ?? 'Öne çıkan parça'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-amber-500 text-zinc-950 text-[10px] font-extrabold flex items-center gap-1 shadow">
                      <Star className="w-3 h-3 fill-zinc-950" /> Öne Çıkan
                    </span>
                  </div>
                  <div className="p-3.5">
                    <h3 className="text-sm font-bold line-clamp-1">
                      {entry.catalogItem?.title}
                    </h3>
                    <p className={`text-xs mt-0.5 ${theme.mutedTextClass}`}>
                      {entry.catalogItem?.country} • {entry.catalogItem?.year} • {entry.condition}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* DÜZEN SEÇİCİ BAR (5 Düzen - Madde 7.2) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-current/10 print:hidden">
          <h2 className={`text-base font-bold ${fontPairing.headingClass}`}>
            Tüm Sergi Parçaları
          </h2>

          {allowVisitorLayoutSwitch && (
            <div className="flex items-center gap-1 p-1 rounded-lg bg-black/5 dark:bg-white/5 overflow-x-auto max-w-full">
              {LAYOUT_OPTIONS.map((opt) => {
                const isActive = activeLayout === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setActiveLayout(opt.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all min-h-touch ${
                      isActive
                        ? `${theme.surfaceClass} shadow-sm font-bold`
                        : `${theme.mutedTextClass} hover:opacity-100`
                    }`}
                  >
                    {opt.icon}
                    <span>{opt.labelTr}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* BOŞ DURUM */}
        {entries.length === 0 && (
          <div className={`p-12 text-center rounded-xl border ${theme.borderClass} ${theme.surfaceClass}`}>
            <p className={`text-sm ${theme.mutedTextClass}`}>
              Bu sergide henüz görüntülenecek herkese açık parça bulunmuyor.
            </p>
          </div>
        )}

        {/* DÜZEN 1: IZGARA (GRID) */}
        {entries.length > 0 && activeLayout === 'GRID' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {entries.map((entry) => (
              <article
                key={entry.id}
                onClick={() => setSelectedEntry(entry)}
                className={`cursor-pointer rounded-xl border ${theme.borderClass} ${theme.surfaceClass} overflow-hidden shadow-sm hover:shadow-md transition-all group`}
              >
                <div className="relative aspect-[4/3] w-full bg-zinc-900 overflow-hidden">
                  {entry.userPhotos?.[0] ? (
                    <img
                      src={entry.userPhotos[0]}
                      alt={entry.catalogItem?.title ?? 'Parça'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500">
                      Görsel Yok
                    </div>
                  )}
                  <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/65 text-white text-[10px] font-semibold">
                    {entry.condition}
                  </span>
                </div>
                <div className="p-4 space-y-1.5">
                  <div className={`text-[11px] font-medium ${theme.mutedTextClass}`}>
                    {entry.catalogItem?.country ?? ''} {entry.catalogItem?.year ? `• ${entry.catalogItem.year}` : ''}
                  </div>
                  <h3 className={`text-base font-bold leading-snug ${fontPairing.headingClass}`}>
                    {entry.catalogItem?.title}
                  </h3>
                  {entry.storyMarkdown && (
                    <p className={`text-xs line-clamp-2 ${theme.mutedTextClass}`}>
                      {entry.storyMarkdown.replace(/[*_>`[\]]/g, '')}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* DÜZEN 2: DUVAR (MASONRY) */}
        {entries.length > 0 && activeLayout === 'MASONRY' && (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {entries.map((entry, idx) => (
              <article
                key={entry.id}
                onClick={() => setSelectedEntry(entry)}
                className={`break-inside-avoid cursor-pointer rounded-xl border ${theme.borderClass} ${theme.surfaceClass} overflow-hidden shadow-sm hover:shadow-md transition-all group`}
              >
                {entry.userPhotos?.[0] && (
                  <div className={`w-full bg-zinc-900 overflow-hidden ${idx % 2 === 0 ? 'aspect-[4/3]' : 'aspect-square'}`}>
                    <img
                      src={entry.userPhotos[0]}
                      alt={entry.catalogItem?.title ?? 'Parça'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}
                <div className="p-4 space-y-2">
                  <h3 className={`text-base font-bold ${fontPairing.headingClass}`}>
                    {entry.catalogItem?.title}
                  </h3>
                  <div className={`text-xs ${theme.mutedTextClass}`}>
                    {entry.catalogItem?.country} • {entry.catalogItem?.year} • {entry.condition}
                  </div>
                  {entry.storyMarkdown && (
                    <div className="pt-1 border-t border-current/10 text-xs">
                      <StoryMarkdownRenderer markdown={entry.storyMarkdown} />
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* DÜZEN 3: VİTRİN RAFI (SHELF) */}
        {entries.length > 0 && activeLayout === 'SHELF' && (
          <div className="space-y-8">
            {Array.from({ length: Math.ceil(entries.length / 3) }).map((_, rowIdx) => {
              const rowItems = entries.slice(rowIdx * 3, rowIdx * 3 + 3);
              return (
                <div key={rowIdx} className="space-y-0">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 px-4 pt-2 items-end">
                    {rowItems.map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => setSelectedEntry(entry)}
                        className="group text-center flex flex-col items-center space-y-2 focus:outline-none"
                      >
                        <div className={`w-full aspect-[4/3] rounded-t-xl border ${theme.borderClass} ${theme.surfaceClass} p-2 shadow-md group-hover:-translate-y-1.5 transition-transform duration-200`}>
                          {entry.userPhotos?.[0] ? (
                            <img
                              src={entry.userPhotos[0]}
                              alt={entry.catalogItem?.title ?? 'Parça'}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs opacity-50">
                              Görsel Yok
                            </div>
                          )}
                        </div>
                        <div className="px-2 pb-2">
                          <div className="text-xs font-bold line-clamp-1">
                            {entry.catalogItem?.title}
                          </div>
                          <div className={`text-[10px] ${theme.mutedTextClass}`}>
                            {entry.catalogItem?.year} • {entry.condition}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                  {/* Vitrin Rafı Ahşap / Mermer Çizgisi */}
                  <div className="h-4 w-full rounded-md bg-gradient-to-b from-amber-800 via-amber-900 to-amber-950 shadow-md border-t border-amber-700/60" />
                </div>
              );
            })}
          </div>
        )}

        {/* DÜZEN 4: ZAMAN ÇİZELGESİ (TIMELINE - Edinme tarihine göre sıralı, Madde 7.7) */}
        {entries.length > 0 && activeLayout === 'TIMELINE' && (
          <div className="relative pl-6 sm:pl-10 space-y-8 before:content-[''] before:absolute before:left-2.5 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-brand-500/40">
            {timelineGroups.map((group) => (
              <div key={group.yearLabel} className="relative space-y-3">
                <div className="flex items-center gap-3 -ml-6 sm:-ml-10">
                  <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center shadow ring-4 ring-white dark:ring-zinc-900">
                    <Calendar className="w-3.5 h-3.5" />
                  </span>
                  <h3 className={`text-lg font-extrabold ${fontPairing.headingClass}`}>
                    {group.yearLabel}
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {group.entries.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => setSelectedEntry(entry)}
                      className={`text-left flex gap-4 p-3.5 rounded-xl border ${theme.borderClass} ${theme.surfaceClass} shadow-sm hover:shadow-md transition-all`}
                    >
                      {entry.userPhotos?.[0] && (
                        <img
                          src={entry.userPhotos[0]}
                          alt={entry.catalogItem?.title ?? 'Parça'}
                          className="w-24 h-24 rounded-lg object-cover shrink-0 bg-zinc-900"
                        />
                      )}
                      <div className="min-w-0 space-y-1">
                        <div className={`text-[11px] font-semibold ${theme.mutedTextClass}`}>
                          {entry.acquisitionDate
                            ? `Edinme: ${new Date(entry.acquisitionDate).toLocaleDateString('tr-TR')}`
                            : 'Tarihsiz'}
                          {entry.acquisitionPlace ? ` • ${entry.acquisitionPlace}` : ''}
                        </div>
                        <h4 className="text-sm font-bold line-clamp-1">
                          {entry.catalogItem?.title}
                        </h4>
                        <div className={`text-xs ${theme.mutedTextClass}`}>
                          Kondisyon: {entry.condition}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* DÜZEN 5: HARİTA (MAP - Menşe ülkesine göre dünya haritası, Madde 7.8) */}
        {entries.length > 0 && activeLayout === 'MAP' && (
          <ShowcaseWorldMap
            entries={entries}
            onSelectEntry={(entry) => setSelectedEntry(entry)}
            surfaceClass={theme.surfaceClass}
            borderClass={theme.borderClass}
            mutedTextClass={theme.mutedTextClass}
          />
        )}
      </div>

      {/* PARÇA DETAY MODALI (Büyük görsel, yakınlaştırma, çoklu galeri, biçimli parça hikâyesi) */}
      {selectedEntry && (
        <EntryDetailModal entry={selectedEntry} onClose={() => setSelectedEntry(null)} />
      )}
    </div>
  );
};
