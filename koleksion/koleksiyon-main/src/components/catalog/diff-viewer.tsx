'use client';

import React from 'react';
import { VersionDiffResult, FieldDiff } from '../../lib/diff';
import { AlertCircle, Plus, Minus, RefreshCw } from 'lucide-react';

interface DiffViewerProps {
  diff: VersionDiffResult;
  onRollback?: (versionNumber: number) => void;
  canRollback?: boolean;
}

export const DiffViewer: React.FC<DiffViewerProps> = ({ diff, onRollback, canRollback = false }) => {
  if (!diff.hasChanges) {
    return (
      <div className="p-4 rounded-lg bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 text-sm">
        Sürüm #{diff.versionA} ile Sürüm #{diff.versionB} arasında herhangi bir değişiklik bulunmuyor.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-surface-200 dark:border-surface-700 pb-3">
        <div>
          <h4 className="text-base font-semibold text-surface-900 dark:text-surface-50">
            Sürüm Karşılaştırması (#{diff.versionA} → #{diff.versionB})
          </h4>
          <p className="text-xs text-surface-500">
            Toplam {diff.changedFields.length} alanda değişiklik yapıldı.
          </p>
        </div>
        {canRollback && onRollback && (
          <button
            onClick={() => onRollback(diff.versionA)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-md hover:bg-amber-100 min-h-touch"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sürüm #{diff.versionA}'e Geri Al
          </button>
        )}
      </div>

      <div className="divide-y divide-surface-200 dark:divide-surface-700">
        {diff.changedFields.map((field, idx) => (
          <div key={idx} className="py-3 text-sm">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-medium text-surface-800 dark:text-surface-200">
                {field.fieldLabelTr} ({field.fieldName})
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded font-medium ${
                  field.changeType === 'added'
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                    : field.changeType === 'removed'
                    ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                    : 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300'
                }`}
              >
                {field.changeType === 'added' ? 'Eklendi' : field.changeType === 'removed' ? 'Kaldırıldı' : 'Değiştirildi'}
              </span>
            </div>

            {field.textDiff ? (
              <div className="p-3 bg-surface-50 dark:bg-surface-900 rounded border border-surface-200 dark:border-surface-800 font-mono text-xs leading-relaxed">
                {field.textDiff.map((part, pIdx) => (
                  <span
                    key={pIdx}
                    className={
                      part.added
                        ? 'bg-emerald-200 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 px-1 py-0.5 rounded'
                        : part.removed
                        ? 'bg-rose-200 dark:bg-rose-900/60 text-rose-900 dark:text-rose-200 line-through px-1 py-0.5 rounded'
                        : 'text-surface-700 dark:text-surface-300'
                    }
                  >
                    {part.value}
                  </span>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 mt-1">
                <div className="p-2 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded text-xs text-rose-900 dark:text-rose-200">
                  <div className="flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-400 mb-1">
                    <Minus className="w-3 h-3" /> Eski Değer
                  </div>
                  <div>{field.oldValue !== undefined && field.oldValue !== null ? String(field.oldValue) : '(Boş)'}</div>
                </div>
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 rounded text-xs text-emerald-900 dark:text-emerald-200">
                  <div className="flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                    <Plus className="w-3 h-3" /> Yeni Değer
                  </div>
                  <div>{field.newValue !== undefined && field.newValue !== null ? String(field.newValue) : '(Boş)'}</div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
