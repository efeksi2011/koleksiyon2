'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Barcode,
  Calendar,
  CheckCircle2,
  Flag,
  Globe,
  Layers,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { CatalogItemData } from '../../services/catalog/catalog-engine';
import { INITIAL_CATEGORY_TEMPLATES } from '../../config/category-templates';

interface CatalogItemDetailProps {
  item: CatalogItemData | null;
}

export const CatalogItemDetail: React.FC<CatalogItemDetailProps> = ({ item }) => {
  const [reportSubmitted, setReportSubmitted] = useState(false);

  if (!item) {
    return (
      <div className="max-w-2xl mx-auto p-8 rounded-2xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 text-center space-y-4 shadow-sm">
        <h1 className="text-xl font-bold text-surface-900 dark:text-surface-50">
          Katalog Parçası Bulunamadı
        </h1>
        <p className="text-sm text-surface-600 dark:text-surface-400">
          Aradığınız koleksiyon parçası katalogda mevcut değil veya kaldırılmış olabilir.
        </p>
        <Link
          href="/?tab=catalog"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg min-h-touch transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Katalog Tarayıcıya Dön
        </Link>
      </div>
    );
  }

  const template =
    INITIAL_CATEGORY_TEMPLATES[item.categorySlug] ?? INITIAL_CATEGORY_TEMPLATES.genel;

  const fieldLabelMap = new Map(
    template.fields.map((field) => [field.key, field.labelTr])
  );

  const customFieldEntries = Object.entries(item.customFields ?? {}).filter(
    ([, value]) => value !== undefined && value !== null && String(value).trim() !== ''
  );

  const handleReportError = () => {
    setReportSubmitted(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Üst Geri Dönüş Çubuğu */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/?tab=catalog&category=${encodeURIComponent(item.categorySlug)}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-surface-600 dark:text-surface-300 hover:text-brand-600 dark:hover:text-brand-400 min-h-touch px-3 py-2 rounded-lg bg-surface-100 dark:bg-surface-800/80 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Katalog Tarayıcıya Dön
        </Link>

        <button
          type="button"
          onClick={handleReportError}
          disabled={reportSubmitted}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border border-surface-200 dark:border-surface-700 text-surface-600 dark:text-surface-300 hover:text-rose-600 hover:border-rose-300 disabled:opacity-60 min-h-touch transition-colors"
        >
          <Flag className="w-3.5 h-3.5" />
          {reportSubmitted ? 'Hata Bildirimi İletildi' : 'Hata Bildir'}
        </button>
      </div>

      {reportSubmitted && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            &ldquo;{item.title}&rdquo; için hata bildiriminiz editör inceleme kuyruğuna iletildi.
          </span>
        </div>
      )}

      {/* Ana Detay Kartı */}
      <section className="p-6 sm:p-8 rounded-2xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 shadow-sm space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-200">
              <Layers className="w-3.5 h-3.5 text-brand-600" />
              {template.nameTr}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              Sürüm #{item.currentVersion ?? 1} • {item.isApproved !== false ? 'Onaylı Kayıt' : 'İncelemede'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-surface-900 dark:text-surface-50">
            {item.title}
          </h1>

          {item.originalTitle && (
            <p className="text-sm text-surface-500 dark:text-surface-400">
              Orijinal Adı: <span className="font-medium">{item.originalTitle}</span>
            </p>
          )}
        </div>

        {/* Temel Bilgiler */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-surface-50 dark:bg-surface-950/60 border border-surface-200/80 dark:border-surface-800">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-surface-500">
              <Globe className="w-3.5 h-3.5" />
              <span>Menşe Ülke</span>
            </div>
            <div className="mt-1 text-sm font-bold text-surface-900 dark:text-surface-100">
              {item.country || 'Belirtilmemiş'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-surface-50 dark:bg-surface-950/60 border border-surface-200/80 dark:border-surface-800">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-surface-500">
              <Calendar className="w-3.5 h-3.5" />
              <span>Yıl</span>
            </div>
            <div className="mt-1 text-sm font-bold text-surface-900 dark:text-surface-100">
              {item.year ?? 'Belirtilmemiş'}
            </div>
          </div>

          {item.barcode && (
            <div className="p-3.5 rounded-xl bg-surface-50 dark:bg-surface-950/60 border border-surface-200/80 dark:border-surface-800">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-surface-500">
                <Barcode className="w-3.5 h-3.5" />
                <span>Barkod / Kod</span>
              </div>
              <div className="mt-1 text-sm font-bold text-surface-900 dark:text-surface-100 break-all">
                {item.barcode}
              </div>
            </div>
          )}

          {item.id && (
            <div className="p-3.5 rounded-xl bg-surface-50 dark:bg-surface-950/60 border border-surface-200/80 dark:border-surface-800">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-surface-500">
                <Tag className="w-3.5 h-3.5" />
                <span>Katalog Kodu</span>
              </div>
              <div className="mt-1 text-sm font-bold text-surface-900 dark:text-surface-100">
                {item.id}
              </div>
            </div>
          )}
        </div>

        {/* Açıklama ve Tarihçe */}
        {item.description && (
          <div className="pt-4 border-t border-surface-100 dark:border-surface-800 space-y-2">
            <h2 className="text-sm font-bold text-surface-900 dark:text-surface-100">
              Açıklama ve Tarihçe
            </h2>
            <p className="text-sm leading-relaxed text-surface-700 dark:text-surface-300">
              {item.description}
            </p>
          </div>
        )}

        {/* Kategoriye Özel Teknik Alanlar */}
        <div className="pt-4 border-t border-surface-100 dark:border-surface-800 space-y-3">
          <h2 className="text-sm font-bold text-surface-900 dark:text-surface-100">
            {template.nameTr} Özellikleri
          </h2>

          {customFieldEntries.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {customFieldEntries.map(([key, value]) => (
                <div
                  key={key}
                  className="flex items-center justify-between gap-4 p-3 rounded-lg bg-surface-50 dark:bg-surface-950/50 border border-surface-200/70 dark:border-surface-800/80 text-xs"
                >
                  <span className="text-surface-500 dark:text-surface-400 font-medium">
                    {fieldLabelMap.get(key) ?? key}
                  </span>
                  <span className="font-semibold text-surface-900 dark:text-surface-100 text-right">
                    {String(value)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-surface-500">
              Bu parça için ek teknik alan bilgisi girilmemiş.
            </p>
          )}
        </div>

        {/* Kategori Kondisyon Skalası */}
        {template.conditions.length > 0 && (
          <div className="pt-4 border-t border-surface-100 dark:border-surface-800 space-y-3">
            <h2 className="text-sm font-bold text-surface-900 dark:text-surface-100">
              Geçerli Kondisyon Dereceleri ({template.nameTr})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {template.conditions.map((cond) => (
                <div
                  key={cond.code}
                  className="p-3 rounded-lg border border-surface-200/70 dark:border-surface-800 text-xs space-y-1"
                >
                  <div className="font-semibold text-surface-900 dark:text-surface-100">
                    {cond.labelTr}
                  </div>
                  <p className="text-surface-500 dark:text-surface-400 leading-snug">
                    {cond.descriptionTr}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
