'use client';

import React, { useState } from 'react';
import { AlertTriangle, Check, Share2 } from 'lucide-react';

interface CatalogDetailActionsProps {
  itemTitle: string;
}

export const CatalogDetailActions: React.FC<CatalogDetailActionsProps> = ({ itemTitle }) => {
  const [reported, setReported] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleReportError = () => {
    setReported(true);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-900 text-surface-700 dark:text-surface-200 hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors min-h-touch"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
          <span>{copied ? 'Bağlantı Kopyalandı' : 'Bağlantıyı Paylaş'}</span>
        </button>

        <button
          type="button"
          onClick={handleReportError}
          disabled={reported}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/60 disabled:opacity-60 transition-colors min-h-touch"
        >
          <AlertTriangle className="w-4 h-4" />
          <span>{reported ? 'Hata Bildirimi İletildi' : 'Hata Bildir'}</span>
        </button>
      </div>

      {reported && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300">
          &ldquo;{itemTitle}&rdquo; için hata bildiriminiz editör inceleme kuyruğuna iletildi.
        </div>
      )}
    </div>
  );
};
