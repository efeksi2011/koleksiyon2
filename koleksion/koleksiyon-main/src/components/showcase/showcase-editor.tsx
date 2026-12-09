'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ExhibitionData,
  ShowcaseLayout,
  SHOWCASE_THEMES,
  SHOWCASE_FONT_PAIRINGS,
  MAX_FEATURED_ENTRIES,
  generateShowcaseSlug,
  ShowcaseEngine,
} from '../../services/showcase/showcase-engine';
import { CollectionEntryData } from '../../services/collection/collection-engine';
import { SHOWCASE_COVER_PRESETS } from '../../lib/demo-showcase-data';
import { useThemeBackdrop } from '../../hooks/use-theme-backdrop';
import { ShowcaseViewer } from './showcase-viewer';
import {
  Sparkles,
  ExternalLink,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Star,
  LayoutGrid,
  Columns3,
  Archive,
  Clock,
  Globe,
  Eye,
  Palette,
  Type,
  Upload,
  Check,
  AlertCircle,
} from 'lucide-react';

interface ShowcaseEditorProps {
  initialExhibition: ExhibitionData;
  collectionEntries: CollectionEntryData[];
  onSaveExhibition: (updated: ExhibitionData) => void;
}

const LAYOUT_CARDS: { id: ShowcaseLayout; labelTr: string; descTr: string; icon: React.ReactNode }[] = [
  { id: 'GRID', labelTr: 'Izgara', descTr: 'Dengeli müze kartları', icon: <LayoutGrid className="w-4 h-4" /> },
  { id: 'MASONRY', labelTr: 'Duvar (Masonry)', descTr: 'Dinamik galeri duvarı', icon: <Columns3 className="w-4 h-4" /> },
  { id: 'SHELF', labelTr: 'Vitrin Rafı', descTr: 'Ahşap raf üzerinde sergileme', icon: <Archive className="w-4 h-4" /> },
  { id: 'TIMELINE', labelTr: 'Zaman Çizelgesi', descTr: 'Edinme tarihine göre akış', icon: <Clock className="w-4 h-4" /> },
  { id: 'MAP', labelTr: 'Dünya Haritası', descTr: 'Menşe ülkeye göre harita', icon: <Globe className="w-4 h-4" /> },
];

export const ShowcaseEditor: React.FC<ShowcaseEditorProps> = ({
  initialExhibition,
  collectionEntries,
  onSaveExhibition,
}) => {
  const [exhibition, setExhibition] = useState<ExhibitionData>(initialExhibition);
  const [draggedEntryId, setDraggedEntryId] = useState<string | null>(null);
  const [featuredWarning, setFeaturedWarning] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [showLivePreview, setShowLivePreview] = useState(true);

  useThemeBackdrop(exhibition.themeName);
  const activeTheme = SHOWCASE_THEMES[exhibition.themeName] ?? SHOWCASE_THEMES['classic-slate'];

  const engine = new ShowcaseEngine([exhibition]);
  const publicEntries = engine.buildPublicEntries(exhibition, collectionEntries, false);

  // Sıralı öğe listesi (exhibition.items sırasına göre)
  const orderedIds =
    exhibition.items.length > 0
      ? exhibition.items.map((i) => i.entryId)
      : collectionEntries.map((e) => e.id);

  const orderedEntries = orderedIds
    .map((id) => collectionEntries.find((e) => e.id === id))
    .filter((e): e is CollectionEntryData => Boolean(e));

  // Eksik yeni parçalar varsa sona ekle
  for (const e of collectionEntries) {
    if (!orderedEntries.some((oe) => oe.id === e.id)) {
      orderedEntries.push(e);
    }
  }

  const updateAndPersist = (next: ExhibitionData) => {
    setExhibition(next);
    onSaveExhibition(next);
    setSaveFeedback('Vitrin ayarları otomatik kaydedildi.');
    setTimeout(() => setSaveFeedback(null), 2000);
  };

  const handleTitleChange = (title: string) => {
    updateAndPersist({
      ...exhibition,
      title,
      updatedAt: new Date(),
    });
  };

  const handleSlugRegenerate = () => {
    const newSlug = generateShowcaseSlug(exhibition.title);
    updateAndPersist({
      ...exhibition,
      slug: newSlug,
      updatedAt: new Date(),
    });
  };

  const handleSlugChange = (rawSlug: string) => {
    const clean = rawSlug
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-');
    updateAndPersist({
      ...exhibition,
      slug: clean,
      updatedAt: new Date(),
    });
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      updateAndPersist({ ...exhibition, coverImage: dataUrl, updatedAt: new Date() });
    };
    reader.readAsDataURL(file);
  };

  // Öne çıkan 6 kayıt sınırı (Madde 7.4)
  const toggleFeatured = (entryId: string) => {
    setFeaturedWarning(null);
    const exists = exhibition.featuredEntryIds.includes(entryId);
    if (exists) {
      updateAndPersist({
        ...exhibition,
        featuredEntryIds: exhibition.featuredEntryIds.filter((id) => id !== entryId),
        updatedAt: new Date(),
      });
    } else {
      if (exhibition.featuredEntryIds.length >= MAX_FEATURED_ENTRIES) {
        setFeaturedWarning(
          `En fazla ${MAX_FEATURED_ENTRIES} kayıt öne çıkarılabilir. Yeni bir kayıt eklemek için mevcut öne çıkanlardan birini kaldırın.`
        );
        return;
      }
      updateAndPersist({
        ...exhibition,
        featuredEntryIds: [...exhibition.featuredEntryIds, entryId],
        updatedAt: new Date(),
      });
    }
  };

  // Sürükle-bırak ve klavye ile sıralama (Madde 7.4 & WCAG 2.2 AA)
  const applyNewOrder = (newOrderedIds: string[]) => {
    const noteMap = new Map(exhibition.items.map((i) => [i.entryId, i.customNote]));
    const nextItems = newOrderedIds.map((entryId, idx) => ({
      entryId,
      sortOrder: idx + 1,
      tourStep: idx + 1,
      customNote: noteMap.get(entryId),
    }));
    updateAndPersist({ ...exhibition, items: nextItems, updatedAt: new Date() });
  };

  const handleDropOnItem = (targetId: string) => {
    if (!draggedEntryId || draggedEntryId === targetId) return;
    const currentOrder = orderedEntries.map((e) => e.id);
    const fromIdx = currentOrder.indexOf(draggedEntryId);
    const toIdx = currentOrder.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;

    const updated = [...currentOrder];
    const [moved] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, moved);
    setDraggedEntryId(null);
    applyNewOrder(updated);
  };

  const moveItemByDelta = (entryId: string, delta: -1 | 1) => {
    const currentOrder = orderedEntries.map((e) => e.id);
    const idx = currentOrder.indexOf(entryId);
    const targetIdx = idx + delta;
    if (idx === -1 || targetIdx < 0 || targetIdx >= currentOrder.length) return;

    const updated = [...currentOrder];
    const [moved] = updated.splice(idx, 1);
    updated.splice(targetIdx, 0, moved);
    applyNewOrder(updated);
  };

  const handleCuratorNoteChange = (entryId: string, note: string) => {
    const currentOrder = orderedEntries.map((e) => e.id);
    const noteMap = new Map(exhibition.items.map((i) => [i.entryId, i.customNote]));
    noteMap.set(entryId, note);

    const nextItems = currentOrder.map((id, idx) => ({
      entryId: id,
      sortOrder: idx + 1,
      tourStep: idx + 1,
      customNote: noteMap.get(id),
    }));
    updateAndPersist({ ...exhibition, items: nextItems, updatedAt: new Date() });
  };

  return (
    <div className={`space-y-8 ${activeTheme.textClass}`}>
      {/* Üst Başlık ve Herkese Açık Link */}
      <div className={`flex flex-col md:flex-row md:items-center justify-between gap-4 border-b ${activeTheme.borderClass} pb-5`}>
        <div>
          <h2 className="text-xl font-extrabold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-600" />
            Vitrin ve Sanal Sergi Özelleştirme
          </h2>
          <p className={`text-xs ${activeTheme.mutedTextClass} mt-1`}>
            Koleksiyonunuzu dünyayla paylaşacağınız sergi düzenini, temasını, sıralamasını ve sanal tur notlarını ayarlayın.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {saveFeedback && (
            <span className="text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full font-medium flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> {saveFeedback}
            </span>
          )}

          <button
            type="button"
            onClick={() => setShowLivePreview(!showLivePreview)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border ${activeTheme.borderClass} ${activeTheme.surfaceClass} ${activeTheme.textClass} hover:opacity-90 rounded-lg min-h-touch`}
          >
            <Eye className="w-4 h-4" />
            {showLivePreview ? 'Önizlemeyi Gizle' : 'Canlı Önizlemeyi Göster'}
          </button>

          <Link
            href={`/showcase/${exhibition.slug}`}
            target="_blank"
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold ${activeTheme.accentClass} hover:opacity-90 rounded-lg shadow-sm min-h-touch`}
          >
            <span>Herkese Açık Vitrini Aç</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Özelleştirme Paneli */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sol: Genel Ayarlar, Tema, Font ve Düzen */}
        <div className={`lg:col-span-6 space-y-5 p-5 ${activeTheme.surfaceClass} ${activeTheme.textClass} rounded-xl border ${activeTheme.borderClass} shadow-sm transition-colors`}>
          <div className="space-y-3">
            <h3 className="text-sm font-bold">
              1. Sergi Kimliği ve Paylaşılabilir Adres
            </h3>

            <div>
              <label className="text-xs font-semibold block mb-1">Sergi Başlığı</label>
              <input
                type="text"
                value={exhibition.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
              />
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">Kısa Tanıtım Metni (Open Graph Açıklaması)</label>
              <textarea
                rows={2}
                value={exhibition.shortBio ?? ''}
                onChange={(e) =>
                  updateAndPersist({ ...exhibition, shortBio: e.target.value, updatedAt: new Date() })
                }
                placeholder="Ziyaretçilere ve sosyal medya önizlemelerine gösterilecek tanıtım metni..."
                className="w-full px-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold">Paylaşılabilir Adres (Slug)</label>
                <button
                  type="button"
                  onClick={handleSlugRegenerate}
                  className="text-[11px] text-brand-600 hover:underline font-semibold"
                >
                  Başlıktan Yeniden Üret
                </button>
              </div>
              <div className="flex items-center">
                <span className="px-2.5 py-2 text-xs bg-surface-100 border border-r-0 border-surface-300 rounded-l-md text-surface-600 font-mono min-h-touch flex items-center">
                  /showcase/
                </span>
                <input
                  type="text"
                  value={exhibition.slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs bg-white text-black font-mono border border-surface-300 rounded-r-md min-h-touch"
                />
              </div>
            </div>

            {/* Kapak Görseli Seçimi */}
            <div className="space-y-2 pt-1">
              <label className="text-xs font-semibold block">Kapak Görseli</label>
              <div className="grid grid-cols-3 gap-2">
                {SHOWCASE_COVER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      updateAndPersist({ ...exhibition, coverImage: preset.url, updatedAt: new Date() })
                    }
                    className={`rounded-lg overflow-hidden border-2 text-left transition-all ${
                      exhibition.coverImage === preset.url
                        ? 'border-brand-600 ring-2 ring-brand-500/30'
                        : 'border-surface-200 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img src={preset.url} alt={preset.labelTr} className="w-full h-14 object-cover" />
                    <div className="p-1 text-[10px] font-medium truncate text-center">
                      {preset.labelTr}
                    </div>
                  </button>
                ))}
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 cursor-pointer hover:underline pt-1">
                <Upload className="w-3.5 h-3.5" />
                <span>Özel Kapak Fotoğrafı Yükle</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
              </label>
            </div>
          </div>

          {/* Vitrin Düzeni Seçimi (5 Düzen) */}
          <div className={`space-y-2.5 pt-4 border-t ${activeTheme.borderClass}`}>
            <h3 className="text-sm font-bold">
              2. Varsayılan Vitrin Düzeni
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {LAYOUT_CARDS.map((card) => {
                const isSelected = exhibition.layout === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() =>
                      updateAndPersist({ ...exhibition, layout: card.id, updatedAt: new Date() })
                    }
                    className={`p-3 rounded-lg border text-left transition-all min-h-touch flex items-start gap-2.5 ${
                      isSelected
                        ? `border-brand-600 ${activeTheme.backgroundClass} ring-1 ring-brand-500`
                        : `${activeTheme.borderClass} hover:opacity-90`
                    }`}
                  >
                    <span className="mt-0.5 text-brand-600">{card.icon}</span>
                    <div>
                      <div className="text-xs font-bold">{card.labelTr}</div>
                      <div className={`text-[11px] ${activeTheme.mutedTextClass}`}>{card.descTr}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Renk Teması ve Yazı Tipi Çifti */}
          <div className={`space-y-4 pt-4 border-t ${activeTheme.borderClass}`}>
            <div>
              <h3 className="text-sm font-bold flex items-center gap-1.5 mb-2.5">
                <Palette className="w-4 h-4 text-brand-600" />
                3. Hazır Renk Teması
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {Object.values(SHOWCASE_THEMES).map((th) => {
                  const isSelected = exhibition.themeName === th.id;
                  return (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() =>
                        updateAndPersist({ ...exhibition, themeName: th.id, updatedAt: new Date() })
                      }
                      className={`p-2.5 rounded-lg border text-left text-xs transition-all min-h-touch ${
                        isSelected
                          ? `border-brand-600 ${activeTheme.backgroundClass} ring-2 ring-brand-500/30 font-bold`
                          : `${activeTheme.borderClass}`
                      }`}
                    >
                      <div className="flex items-center gap-1 mb-1.5">
                        {th.swatchColors.map((hex, i) => (
                          <span
                            key={i}
                            className="w-4 h-4 rounded-full border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <span className="block truncate">{th.nameTr}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold flex items-center gap-1.5 mb-2">
                <Type className="w-4 h-4 text-brand-600" />
                4. Yazı Tipi Çifti
              </h3>
              <select
                value={exhibition.fontPairing}
                onChange={(e) =>
                  updateAndPersist({ ...exhibition, fontPairing: e.target.value, updatedAt: new Date() })
                }
                className="w-full px-3 py-2 text-xs bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
              >
                {Object.values(SHOWCASE_FONT_PAIRINGS).map((fp) => (
                  <option key={fp.id} value={fp.id}>
                    {fp.nameTr}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Sağ: Sürükle-Bırak Sıralama, Öne Çıkanlar (Max 6) ve Sanal Sergi Notları */}
        <div className={`lg:col-span-6 space-y-4 p-5 ${activeTheme.surfaceClass} ${activeTheme.textClass} rounded-xl border ${activeTheme.borderClass} shadow-sm transition-colors`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold">
                5. Parça Sıralaması (Sürükle-Bırak), Öne Çıkanlar ve Sergi Notları
              </h3>
              <p className={`text-[11px] ${activeTheme.mutedTextClass} mt-0.5`}>
                Kayıtları sürükleyerek veya oklarla sıralayın. En fazla {MAX_FEATURED_ENTRIES} kayıt öne çıkarılabilir.
              </p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 font-bold shrink-0">
              {exhibition.featuredEntryIds.length} / {MAX_FEATURED_ENTRIES} Öne Çıkan
            </span>
          </div>

          {featuredWarning && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{featuredWarning}</span>
            </div>
          )}

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
            {orderedEntries.map((entry, idx) => {
              const isFeatured = exhibition.featuredEntryIds.includes(entry.id);
              const itemCfg = exhibition.items.find((i) => i.entryId === entry.id);

              return (
                <div
                  key={entry.id}
                  draggable
                  onDragStart={() => setDraggedEntryId(entry.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropOnItem(entry.id)}
                  className={`p-3 rounded-xl border transition-all space-y-2.5 ${
                    draggedEntryId === entry.id
                      ? 'opacity-50 border-brand-500'
                      : `${activeTheme.borderClass} ${activeTheme.backgroundClass}`
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="cursor-grab text-surface-400 hover:text-surface-700 p-1"
                        title="Sürükleyerek sırala"
                      >
                        <GripVertical className="w-4 h-4" />
                      </span>
                      <span className="w-6 h-6 rounded-full bg-surface-200 dark:bg-surface-800 text-[11px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      {entry.userPhotos?.[0] && (
                        <img
                          src={entry.userPhotos[0]}
                          alt={entry.catalogItem?.title ?? 'Parça'}
                          className="w-10 h-10 rounded object-cover shrink-0 bg-zinc-900"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">
                          {entry.catalogItem?.title ?? 'Koleksiyon Parçası'}
                        </div>
                        <div className="text-[10px] text-surface-500">
                          {entry.catalogItem?.country} • {entry.condition}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveItemByDelta(entry.id, -1)}
                        disabled={idx === 0}
                        aria-label="Yukarı taşı"
                        className="p-1.5 rounded hover:bg-surface-200 dark:hover:bg-surface-800 disabled:opacity-30 min-h-touch min-w-touch flex items-center justify-center"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItemByDelta(entry.id, 1)}
                        disabled={idx === orderedEntries.length - 1}
                        aria-label="Aşağı taşı"
                        className="p-1.5 rounded hover:bg-surface-200 dark:hover:bg-surface-800 disabled:opacity-30 min-h-touch min-w-touch flex items-center justify-center"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFeatured(entry.id)}
                        aria-label={isFeatured ? 'Öne çıkarılanlardan kaldır' : 'Öne çıkar'}
                        className={`p-1.5 rounded min-h-touch min-w-touch flex items-center justify-center ${
                          isFeatured
                            ? 'bg-amber-100 text-amber-600'
                            : 'text-surface-400 hover:bg-surface-200'
                        }`}
                        title={isFeatured ? 'Öne Çıkan (Kaldır)' : 'Öne Çıkar'}
                      >
                        <Star className={`w-4 h-4 ${isFeatured ? 'fill-amber-500' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Sanal Sergi Turu Açıklama Notu */}
                  <input
                    type="text"
                    value={itemCfg?.customNote ?? ''}
                    onChange={(e) => handleCuratorNoteChange(entry.id, e.target.value)}
                    placeholder="Sanal sergi durağı için özel küratör açıklaması (isteğe bağlı)..."
                    className="w-full px-3 py-1.5 text-xs bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* CANLI VİTRİN ÖNİZLEMESİ */}
      {showLivePreview && (
        <div className="space-y-3 pt-4">
          <div className="flex items-center justify-between">
            <h3 className={`text-sm font-bold ${activeTheme.mutedTextClass} uppercase tracking-wider`}>
              Canlı Vitrin Önizlemesi (Ziyaretçi Gözüyle)
            </h3>
            <span className={`text-xs ${activeTheme.mutedTextClass} font-mono`}>
              /showcase/{exhibition.slug}
            </span>
          </div>
          <ShowcaseViewer exhibition={exhibition} entries={publicEntries} />
        </div>
      )}
    </div>
  );
};
