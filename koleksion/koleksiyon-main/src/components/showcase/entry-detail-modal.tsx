'use client';

import React, { useState } from 'react';
import { PublicShowcaseEntry } from '../../services/showcase/showcase-engine';
import { StoryMarkdownRenderer } from './story-markdown-renderer';
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Calendar,
  MapPin,
  Globe,
  Layers,
  Tag,
  BookOpen,
} from 'lucide-react';

interface EntryDetailModalProps {
  entry: PublicShowcaseEntry;
  onClose: () => void;
}

export const EntryDetailModal: React.FC<EntryDetailModalProps> = ({ entry, onClose }) => {
  const photos = entry.userPhotos && entry.userPhotos.length > 0 ? entry.userPhotos : [];
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const currentPhoto = photos[activePhotoIndex];

  const handleZoomIn = () => {
    setZoomLevel((z) => Math.min(3, Number((z + 0.5).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoomLevel((z) => {
      const next = Math.max(1, Number((z - 0.5).toFixed(2)));
      if (next === 1) setPanOffset({ x: 0, y: 0 });
      return next;
    });
  };

  const handleResetZoom = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (zoomLevel <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setPanOffset({
      x: -relX * 45,
      y: -relY * 45,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={entry.catalogItem?.title ?? 'Parça Detayı'}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl bg-white dark:bg-surface-900 text-surface-900 dark:text-surface-50 rounded-2xl border border-surface-200 dark:border-surface-800 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Üst Başlık Barı */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-surface-200 dark:border-surface-800">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 shrink-0">
              {entry.catalogItem?.categorySlug ?? 'Koleksiyon'}
            </span>
            <h2 className="text-base sm:text-lg font-bold truncate">
              {entry.catalogItem?.title ?? 'Koleksiyon Parçası'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Detayı kapat"
            className="p-2 rounded-lg text-surface-500 hover:text-surface-900 dark:hover:text-white hover:bg-surface-100 dark:hover:bg-surface-800 min-h-touch min-w-touch flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Sol: Büyük Görsel + Yakınlaştırma + Çoklu Fotoğraf Galerisi */}
          <div className="lg:col-span-7 bg-zinc-950 p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between text-xs text-zinc-300">
              <span>
                Görsel {photos.length > 0 ? `${activePhotoIndex + 1} / ${photos.length}` : '0 / 0'}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  disabled={zoomLevel <= 1}
                  aria-label="Uzaklaştır"
                  className="p-2 rounded-md bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 min-h-touch min-w-touch flex items-center justify-center"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="px-2 font-mono text-[11px] min-w-[48px] text-center">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  disabled={zoomLevel >= 3}
                  aria-label="Yakınlaştır"
                  className="p-2 rounded-md bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 min-h-touch min-w-touch flex items-center justify-center"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                {zoomLevel > 1 && (
                  <button
                    type="button"
                    onClick={handleResetZoom}
                    aria-label="Yakınlaştırmayı sıfırla"
                    className="p-2 rounded-md bg-zinc-800 hover:bg-zinc-700 min-h-touch min-w-touch flex items-center justify-center"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div
              className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-zinc-900 flex items-center justify-center cursor-zoom-in select-none"
              onMouseMove={handleImageMouseMove}
              onClick={() => (zoomLevel === 1 ? handleZoomIn() : handleResetZoom())}
            >
              {currentPhoto ? (
                <img
                  src={currentPhoto}
                  alt={`${entry.catalogItem?.title ?? 'Parça'} - Fotoğraf ${activePhotoIndex + 1}`}
                  style={{
                    transform: `scale(${zoomLevel}) translate(${panOffset.x}%, ${panOffset.y}%)`,
                  }}
                  className="w-full h-full object-contain transition-transform duration-150 ease-out"
                />
              ) : (
                <div className="text-zinc-500 text-xs flex flex-col items-center gap-2">
                  <Layers className="w-8 h-8 opacity-50" />
                  <span>Bu parça için fotoğraf eklenmemiş</span>
                </div>
              )}
            </div>

            {/* Çoklu Fotoğraf Galerisi Küçük Önizlemeleri */}
            {photos.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pt-1">
                {photos.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setActivePhotoIndex(idx);
                      handleResetZoom();
                    }}
                    className={`w-20 h-14 rounded-lg overflow-hidden border-2 shrink-0 transition-all min-h-touch ${
                      idx === activePhotoIndex
                        ? 'border-brand-500 ring-2 ring-brand-500/40'
                        : 'border-zinc-700 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={src}
                      alt={`Açı ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sağ: Katalog Bilgisi ve Parça Hikâyesi */}
          <div className="lg:col-span-5 p-5 sm:p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            {/* Temel Özellikler */}
            <div className="grid grid-cols-2 gap-3 text-xs p-3.5 rounded-xl bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800">
              <div>
                <span className="text-surface-500 block">Kondisyon</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400">
                  {entry.condition}
                </span>
              </div>
              {entry.catalogItem?.year && (
                <div>
                  <span className="text-surface-500 block">Üretim Yılı</span>
                  <span className="font-semibold">{entry.catalogItem.year}</span>
                </div>
              )}
              {entry.catalogItem?.country && (
                <div className="flex items-start gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-surface-400 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-surface-500 block">Menşe Ülke</span>
                    <span className="font-semibold">{entry.catalogItem.country}</span>
                  </div>
                </div>
              )}
              {entry.acquisitionDate && (
                <div className="flex items-start gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-surface-400 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-surface-500 block">Edinme Tarihi</span>
                    <span className="font-semibold">
                      {new Date(entry.acquisitionDate).toLocaleDateString('tr-TR')}
                    </span>
                  </div>
                </div>
              )}
              {entry.acquisitionPlace && (
                <div className="col-span-2 flex items-start gap-1.5 pt-1 border-t border-surface-200 dark:border-surface-800">
                  <MapPin className="w-3.5 h-3.5 text-surface-400 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-surface-500">Edinme Yeri: </span>
                    <span className="font-semibold">{entry.acquisitionPlace}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Küratör / Sergi Notu */}
            {entry.customNote && (
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs space-y-1">
                <span className="font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider text-[10px]">
                  Küratör Sergi Notu
                </span>
                <p className="text-amber-950 dark:text-amber-100 leading-relaxed">
                  {entry.customNote}
                </p>
              </div>
            )}

            {/* Parça Hikâyesi (Biçimlendirilmiş Metin: kalın, italik, bağlantı, alıntı) */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-surface-500 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-brand-600" />
                <span>Parça Hikâyesi</span>
              </h3>
              <div className="p-4 rounded-xl bg-surface-50 dark:bg-surface-950/60 border border-surface-200 dark:border-surface-800">
                <StoryMarkdownRenderer markdown={entry.storyMarkdown} />
              </div>
            </div>

            {/* Katalog Teknik Alanları */}
            {entry.catalogItem?.customFields &&
              Object.keys(entry.catalogItem.customFields).length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-surface-500">
                    Katalog Teknik Detayları
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(entry.catalogItem.customFields).map(([key, val]) => (
                      <div
                        key={key}
                        className="p-2 rounded bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800"
                      >
                        <span className="text-[10px] text-surface-400 uppercase block">{key}</span>
                        <span className="font-semibold">{String(val)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {/* Etiketler */}
            {entry.tags.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-surface-200 dark:border-surface-800">
                <Tag className="w-3.5 h-3.5 text-surface-400" />
                {entry.tags.map((t) => (
                  <span
                    key={t}
                    className="text-[11px] px-2 py-0.5 rounded-full bg-surface-100 dark:bg-surface-800 font-medium"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
