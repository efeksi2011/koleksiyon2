'use client';

import React from 'react';
import { DuplicateMatch } from '../../services/catalog/catalog-engine';
import { AlertTriangle, ExternalLink } from 'lucide-react';

interface DuplicateWarningProps {
  matches: DuplicateMatch[];
  onSelectExisting?: (itemId: string) => void;
  onProceedAnyway?: () => void;
}

export const DuplicateWarning: React.FC<DuplicateWarningProps> = ({
  matches,
  onSelectExisting,
  onProceedAnyway,
}) => {
  if (matches.length === 0) return null;

  return (
    <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="flex-1">
          <h4 className="text-sm font-semibold">
            Olası Benzer Kayıtlar Tespit Edildi
          </h4>
          <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
            Eklemek istediğiniz parça katalogda zaten kayıtlı olabilir. Mükerrer kayıt oluşturmamak için lütfen aşağıdaki öğeleri kontrol edin.
          </p>

          <div className="mt-3 space-y-2">
            {matches.map((match, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 bg-white dark:bg-surface-900 rounded border border-amber-200 dark:border-amber-900/60 text-xs"
              >
                <div>
                  <span className="font-semibold text-surface-900 dark:text-surface-100">
                    {match.item.title}
                  </span>
                  <div className="text-[11px] text-surface-500 mt-0.5">
                    {match.item.country && `${match.item.country} • `}
                    {match.item.year && `${match.item.year} • `}
                    Benzerlik: %{Math.round(match.score * 100)} ({match.reason})
                  </div>
                </div>

                {onSelectExisting && (
                  <button
                    type="button"
                    onClick={() => onSelectExisting(match.item.id!)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 font-medium text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-950/50 rounded hover:bg-brand-100 min-h-touch"
                  >
                    Mevcut Öğeyi İncele
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {onProceedAnyway && (
            <div className="mt-3 pt-2 border-t border-amber-200 dark:border-amber-900 flex justify-end">
              <button
                type="button"
                onClick={onProceedAnyway}
                className="text-xs font-medium text-amber-900 dark:text-amber-200 underline hover:no-underline min-h-touch px-2"
              >
                Farklı bir parça olduğunu onaylıyorum, yine de devam et
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
