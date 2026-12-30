'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { SuggestionRecord, CatalogItemData } from '../../services/catalog/catalog-engine';
import { CheckCircle2, XCircle, AlertCircle, Clock, ShieldCheck } from 'lucide-react';

interface EditorReviewQueueProps {
  suggestions: SuggestionRecord[];
  onApprove: (suggestionId: string, reviewerNote?: string) => void;
  onReject: (suggestionId: string, reviewerNote: string) => void;
}

export const EditorReviewQueue: React.FC<EditorReviewQueueProps> = ({
  suggestions,
  onApprove,
  onReject,
}) => {
  const [activeSuggestionId, setActiveSuggestionId] = useState<string | null>(
    suggestions[0]?.id ?? null
  );
  const [reviewerNote, setReviewerNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const active = suggestions.find((s) => s.id === activeSuggestionId);

  const handleApprove = (id: string) => {
    setErrorMsg(null);
    onApprove(id, reviewerNote);
    setReviewerNote('');
  };

  const handleReject = (id: string) => {
    if (!reviewerNote.trim()) {
      setErrorMsg('Öneriyi reddederken kullanıcıya iletilecek açıklama notu zorunludur.');
      return;
    }
    setErrorMsg(null);
    onReject(id, reviewerNote);
    setReviewerNote('');
  };

  if (suggestions.length === 0) {
    return (
      <div className="p-8 text-center rounded-xl border border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-900/50">
        <ShieldCheck className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-80" />
        <h4 className="text-base font-semibold text-surface-900 dark:text-surface-100">
          İnceleme Kuyruğu Temiz
        </h4>
        <p className="text-xs text-surface-500 mt-1">
          Şu anda onay bekleyen yeni katalog öğesi veya düzenleme önerisi bulunmuyor.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-1 space-y-2">
        <h3 className="text-sm font-semibold text-surface-700 dark:text-surface-300 mb-3 flex items-center justify-between">
          <span>Bekleyen Öneriler ({suggestions.length})</span>
          <Clock className="w-4 h-4 text-surface-400" />
        </h3>

        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
          {suggestions.map((s) => {
            const isSelected = s.id === activeSuggestionId;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setActiveSuggestionId(s.id);
                  setErrorMsg(null);
                }}
                className={`w-full text-left p-3 rounded-lg border transition-all text-xs min-h-touch ${
                  isSelected
                    ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/30'
                    : 'border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 hover:border-surface-300'
                }`}
              >
                <div className="flex items-center justify-between font-semibold text-surface-900 dark:text-surface-100">
                  <span className="truncate">{(s.proposedData as CatalogItemData).title ?? 'Düzenleme Önerisi'}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                      s.type === 'CREATE'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                        : s.type === 'CATEGORY_PROPOSAL'
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                        : s.type === 'REPORT_ERROR'
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    }`}
                  >
                    {s.type === 'CREATE'
                      ? 'Yeni Öğe'
                      : s.type === 'CATEGORY_PROPOSAL'
                      ? 'Yeni Kategori'
                      : s.type === 'REPORT_ERROR'
                      ? 'Hata Bildirimi'
                      : 'Güncelleme'}
                  </span>
                </div>
                <div className="text-[11px] text-surface-500 mt-1 flex items-center gap-1">
                  <span>Öneren:</span>
                  <Link
                    href={`/profile/${s.userId}`}
                    onClick={(e) => e.stopPropagation()}
                    className="font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    @{s.userId}
                  </Link>
                  <span>• {new Date(s.createdAt).toLocaleDateString('tr-TR')}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="md:col-span-2 p-5 bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800">
        {active ? (
          <div className="space-y-4">
            <div className="border-b border-surface-200 dark:border-surface-800 pb-3">
              <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
                {active.type === 'CREATE'
                  ? 'Yeni Katalog Kayıt Önerisi'
                  : active.type === 'CATEGORY_PROPOSAL'
                  ? 'Yeni Kategori Önerisi'
                  : active.type === 'REPORT_ERROR'
                  ? 'Hata Bildirimi İncelemesi'
                  : 'Katalog Düzenleme Önerisi'}
              </span>
              <h2 className="text-lg font-bold text-surface-900 dark:text-surface-50 mt-1">
                {(active.proposedData as CatalogItemData).title ?? 'Katalog Öğesi Düzenlemesi'}
              </h2>
            </div>

            <div className="p-3 bg-surface-50 dark:bg-surface-950 rounded-lg border border-surface-200 dark:border-surface-800 text-xs">
              <pre className="font-mono text-surface-800 dark:text-surface-200 overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(active.proposedData, null, 2)}
              </pre>
            </div>

            <div className="space-y-2 pt-2">
              <label className="text-xs font-semibold text-surface-700 dark:text-surface-300">
                Editör İnceleme Notu
              </label>
              <textarea
                value={reviewerNote}
                onChange={(e) => setReviewerNote(e.target.value)}
                placeholder="Onaylama veya ret gerekçenizi yazın (ret işlemlerinde zorunludur)..."
                rows={3}
                className="w-full px-3 py-2 text-xs bg-white text-black border border-surface-300 dark:border-surface-600 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium"
              />
              {errorMsg && <p className="text-xs text-rose-600">{errorMsg}</p>}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-surface-200 dark:border-surface-800">
              <button
                type="button"
                onClick={() => handleReject(active.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-rose-700 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-300 dark:border-rose-800 rounded-md hover:bg-rose-100 min-h-touch"
              >
                <XCircle className="w-4 h-4" />
                Reddet (-5 Güven Puanı)
              </button>
              <button
                type="button"
                onClick={() => handleApprove(active.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-md shadow-sm min-h-touch"
              >
                <CheckCircle2 className="w-4 h-4" />
                Onayla ve Yayınla (+10 Güven Puanı)
              </button>
            </div>
          </div>
        ) : (
          <div className="text-xs text-surface-500 py-10 text-center">
            İncelemek için sol taraftan bir öneri seçin.
          </div>
        )}
      </div>
    </div>
  );
};
