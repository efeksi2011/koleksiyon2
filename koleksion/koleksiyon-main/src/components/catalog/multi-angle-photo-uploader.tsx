'use client';

import React, { useRef } from 'react';
import { Camera, Upload, Trash2, Check, AlertCircle, Image as ImageIcon } from 'lucide-react';

export interface PhotoSlot {
  id: string;
  angleLabelTr: string;
  angleLabelEn: string;
  required: boolean;
  dataUrl?: string;
  fileName?: string;
}

interface MultiAnglePhotoUploaderProps {
  slots: PhotoSlot[];
  onChange: (slots: PhotoSlot[]) => void;
  error?: string;
}

export const MultiAnglePhotoUploader: React.FC<MultiAnglePhotoUploaderProps> = ({
  slots,
  onChange,
  error,
}) => {
  const uploadedCount = slots.filter((s) => Boolean(s.dataUrl)).length;
  const isSatisfied = uploadedCount >= 2;

  const handleFileSelect = (slotId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Fotoğrafı istemci tarafında veri URL'sine çevir
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const updated = slots.map((s) =>
        s.id === slotId ? { ...s, dataUrl, fileName: file.name } : s
      );
      onChange(updated);
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = (slotId: string) => {
    const updated = slots.map((s) =>
      s.id === slotId ? { ...s, dataUrl: undefined, fileName: undefined } : s
    );
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <label className="text-xs font-bold text-surface-900 dark:text-surface-100 flex items-center gap-1.5">
            <Camera className="w-4 h-4 text-brand-600" />
            <span>Katalog Görselleri (En az 2 farklı açı zorunludur)</span>
          </label>
          <p className="text-[11px] text-surface-500 mt-0.5">
            Katalog doğruluğu ve görsel arama için öğenin ön ve arka/detay olmak üzere en az iki fotoğrafını ekleyin.
          </p>
        </div>
        <div
          className={`text-xs px-2.5 py-1 rounded-full font-semibold flex items-center gap-1 ${
            isSatisfied
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
          }`}
        >
          {isSatisfied ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
          <span>{uploadedCount} / 2 açı yüklendi</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {slots.map((slot) => {
          const inputId = `file_input_${slot.id}`;
          return (
            <div
              key={slot.id}
              className={`p-3 rounded-lg border-2 transition-all flex flex-col justify-between min-h-[170px] ${
                slot.dataUrl
                  ? 'border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/20'
                  : slot.required
                  ? 'border-dashed border-surface-300 dark:border-surface-700 bg-surface-50 dark:bg-surface-900/50 hover:border-brand-400'
                  : 'border-dashed border-surface-200 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-900/20'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-surface-800 dark:text-surface-200">
                  {slot.angleLabelTr}
                </span>
                {slot.required ? (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 font-medium">
                    Zorunlu
                  </span>
                ) : (
                  <span className="text-[10px] text-surface-400">İsteğe Bağlı</span>
                )}
              </div>

              {slot.dataUrl ? (
                <div className="relative group rounded overflow-hidden aspect-video bg-black flex items-center justify-center">
                  <img
                    src={slot.dataUrl}
                    alt={slot.angleLabelTr}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRemove(slot.id)}
                      className="p-1.5 rounded-full bg-rose-600 text-white hover:bg-rose-700 min-h-touch min-w-touch flex items-center justify-center"
                      title="Görseli kaldır"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <label
                  htmlFor={inputId}
                  className="flex-1 flex flex-col items-center justify-center gap-1.5 cursor-pointer py-4 text-center hover:text-brand-600 transition-colors"
                >
                  <Upload className="w-6 h-6 text-surface-400 group-hover:text-brand-600" />
                  <span className="text-xs font-medium text-surface-600 dark:text-surface-300">
                    Fotoğraf Seç veya Çek
                  </span>
                  <span className="text-[10px] text-surface-400">JPG, PNG, WebP</span>
                </label>
              )}

              <input
                id={inputId}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileSelect(slot.id, e)}
              />

              {slot.dataUrl && (
                <div className="text-[10px] text-surface-500 truncate mt-1">
                  {slot.fileName}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {error && (
        <div className="p-2.5 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
