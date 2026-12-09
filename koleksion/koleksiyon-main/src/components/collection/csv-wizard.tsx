'use client';

import React, { useState } from 'react';
import {
  parseCsvText,
  autoDetectMapping,
  validateCsvRows,
  ColumnMapping,
  CsvValidationResult,
  exportEntriesToCsv,
  exportEntriesToJson,
} from '../../services/collection/csv-import-export';
import { CollectionEntryData, CollectionData } from '../../services/collection/collection-engine';
import { Upload, FileText, CheckCircle2, AlertTriangle, Download, ArrowRight, Settings2 } from 'lucide-react';

interface CsvWizardProps {
  collection: CollectionData;
  existingEntries: CollectionEntryData[];
  onImportComplete: (validRows: any[]) => void;
}

export const CsvWizard: React.FC<CsvWizardProps> = ({
  collection,
  existingEntries,
  onImportComplete,
}) => {
  const [step, setStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [csvContent, setCsvContent] = useState<string>('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, string>[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({});
  const [validationResult, setValidationResult] = useState<CsvValidationResult | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setCsvContent(text);
      const parsed = parseCsvText(text);
      setHeaders(parsed.headers);
      setRawRows(parsed.rows);
      const autoMap = autoDetectMapping(parsed.headers);
      setMapping(autoMap);
      setStep('mapping');
    };
    reader.readAsText(file);
  };

  const handleValidate = () => {
    const result = validateCsvRows(rawRows, mapping);
    setValidationResult(result);
    setStep('preview');
  };

  const handleFinalImport = () => {
    if (!validationResult) return;
    const valid = validationResult.previewRows
      .filter((r) => r.isValid && r.parsed)
      .map((r) => r.parsed);
    onImportComplete(valid);
    setStep('upload');
    setCsvContent('');
    setValidationResult(null);
  };

  const handleExportCsv = () => {
    const csvStr = exportEntriesToCsv(existingEntries);
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${collection.name}-koleksiyon.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportJson = () => {
    const jsonStr = exportEntriesToJson(collection, existingEntries);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${collection.name}-koleksiyon.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 shadow-sm space-y-6">
      {/* Başlık ve Dışa Aktarma Araçları */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-surface-900 dark:text-surface-50 flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-600" />
            CSV İçe Aktarma ve Veri Dışa Aktarımı
          </h3>
          <p className="text-xs text-surface-500 mt-0.5">
            Mevcut listelerinizi sütun eşleme sihirbazı ile içe aktarın veya koleksiyonunuzu CSV / JSON olarak indirin.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={existingEntries.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-surface-700 bg-surface-100 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-200 rounded-md min-h-touch disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            CSV Olarak İndir
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            disabled={existingEntries.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-surface-700 bg-surface-100 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-200 rounded-md min-h-touch disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            JSON Olarak İndir
          </button>
        </div>
      </div>

      {/* ADIM 1: DOSYA YÜKLEME */}
      {step === 'upload' && (
        <div className="border-2 border-dashed border-surface-300 dark:border-surface-700 rounded-xl p-8 text-center bg-surface-50/50 dark:bg-surface-950/30 space-y-3">
          <Upload className="w-10 h-10 text-brand-600 mx-auto opacity-80" />
          <h4 className="text-sm font-semibold text-surface-800 dark:text-surface-200">
            CSV Dosyası Seçin veya Buraya Bırakın
          </h4>
          <p className="text-xs text-surface-500 max-w-md mx-auto">
            Excel veya diğer kataloglardan aldığınız CSV dosyasını seçin. Sütun isimleri otomatik eşleştirilecektir.
          </p>
          <div className="pt-2">
            <label className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-md cursor-pointer shadow-sm min-h-touch">
              <span>CSV Dosyası Yükle</span>
              <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleFileUpload} />
            </label>
          </div>
        </div>
      )}

      {/* ADIM 2: SÜTUN EŞLEME */}
      {step === 'mapping' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-surface-800 dark:text-surface-200 flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-brand-600" />
              Sütun Eşleme Sihirbazı
            </h4>
            <span className="text-xs text-surface-500">{rawRows.length} satır veri tespit edildi</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 p-4 rounded-lg bg-surface-50 dark:bg-surface-950/60 border border-surface-200 dark:border-surface-800 text-xs">
            {/* Başlık (Zorunlu) */}
            <div>
              <label className="font-semibold text-surface-700 dark:text-surface-300 block mb-1">
                Başlık (Öğe Adı) <span className="text-rose-500">*</span>
              </label>
              <select
                value={mapping.title ?? ''}
                onChange={(e) => setMapping({ ...mapping, title: e.target.value })}
                className="w-full px-3 py-2 bg-white text-black font-medium border border-surface-300 rounded-md"
              >
                <option value="">Seçiniz...</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {/* Kategori */}
            <div>
              <label className="font-semibold text-surface-700 dark:text-surface-300 block mb-1">Kategori</label>
              <select
                value={mapping.category ?? ''}
                onChange={(e) => setMapping({ ...mapping, category: e.target.value })}
                className="w-full px-3 py-2 bg-white text-black font-medium border border-surface-300 rounded-md"
              >
                <option value="">Seçiniz...</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {/* Kondisyon */}
            <div>
              <label className="font-semibold text-surface-700 dark:text-surface-300 block mb-1">Kondisyon</label>
              <select
                value={mapping.condition ?? ''}
                onChange={(e) => setMapping({ ...mapping, condition: e.target.value })}
                className="w-full px-3 py-2 bg-white text-black font-medium border border-surface-300 rounded-md"
              >
                <option value="">Seçiniz...</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {/* Edinme Tarihi */}
            <div>
              <label className="font-semibold text-surface-700 dark:text-surface-300 block mb-1">Edinme Tarihi</label>
              <select
                value={mapping.acquisitionDate ?? ''}
                onChange={(e) => setMapping({ ...mapping, acquisitionDate: e.target.value })}
                className="w-full px-3 py-2 bg-white text-black font-medium border border-surface-300 rounded-md"
              >
                <option value="">Seçiniz...</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {/* Edinme Yeri */}
            <div>
              <label className="font-semibold text-surface-700 dark:text-surface-300 block mb-1">Edinme Yeri</label>
              <select
                value={mapping.acquisitionPlace ?? ''}
                onChange={(e) => setMapping({ ...mapping, acquisitionPlace: e.target.value })}
                className="w-full px-3 py-2 bg-white text-black font-medium border border-surface-300 rounded-md"
              >
                <option value="">Seçiniz...</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {/* Ödenen Tutar (Gizli) */}
            <div>
              <label className="font-semibold text-surface-700 dark:text-surface-300 block mb-1">
                Ödenen Tutar (Gizli)
              </label>
              <select
                value={mapping.paidPrice ?? ''}
                onChange={(e) => setMapping({ ...mapping, paidPrice: e.target.value })}
                className="w-full px-3 py-2 bg-white text-black font-medium border border-surface-300 rounded-md"
              >
                <option value="">Seçiniz...</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {/* Etiketler */}
            <div>
              <label className="font-semibold text-surface-700 dark:text-surface-300 block mb-1">Etiketler</label>
              <select
                value={mapping.tags ?? ''}
                onChange={(e) => setMapping({ ...mapping, tags: e.target.value })}
                className="w-full px-3 py-2 bg-white text-black font-medium border border-surface-300 rounded-md"
              >
                <option value="">Seçiniz...</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {/* Notlar */}
            <div>
              <label className="font-semibold text-surface-700 dark:text-surface-300 block mb-1">Kişisel Notlar</label>
              <select
                value={mapping.personalNotes ?? ''}
                onChange={(e) => setMapping({ ...mapping, personalNotes: e.target.value })}
                className="w-full px-3 py-2 bg-white text-black font-medium border border-surface-300 rounded-md"
              >
                <option value="">Seçiniz...</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep('upload')}
              className="px-4 py-2 text-xs font-semibold text-surface-600 hover:text-surface-900 min-h-touch"
            >
              Geri
            </button>
            <button
              type="button"
              onClick={handleValidate}
              disabled={!mapping.title}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-md min-h-touch disabled:opacity-50 shadow-sm"
            >
              <span>Önizleme ve Doğrulama</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ADIM 3: ÖNİZLEME VE HATA KONTROLÜ */}
      {step === 'preview' && validationResult && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-surface-800 dark:text-surface-200">
                İçe Aktarma Önizlemesi ve Hata Raporu
              </h4>
              <p className="text-xs text-surface-500 mt-0.5">
                Toplam {validationResult.totalRows} satırdan {validationResult.validCount} tanesi geçerli,{' '}
                {validationResult.invalidCount} tanesinde hata tespit edildi.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 font-semibold">
                {validationResult.validCount} Başarılı
              </span>
              {validationResult.invalidCount > 0 && (
                <span className="text-xs px-2.5 py-1 rounded bg-rose-100 text-rose-800 font-semibold">
                  {validationResult.invalidCount} Hatalı
                </span>
              )}
            </div>
          </div>

          <div className="border border-surface-200 dark:border-surface-800 rounded-lg overflow-x-auto max-h-72">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-300 font-semibold sticky top-0">
                <tr>
                  <th className="p-2.5 w-16">Satır</th>
                  <th className="p-2.5">Durum</th>
                  <th className="p-2.5">Başlık</th>
                  <th className="p-2.5">Kondisyon</th>
                  <th className="p-2.5">Tarih</th>
                  <th className="p-2.5">Fiyat</th>
                  <th className="p-2.5">Hata / Açıklama</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-200 dark:divide-surface-800">
                {validationResult.previewRows.map((row) => (
                  <tr
                    key={row.rowNumber}
                    className={
                      row.isValid
                        ? 'bg-white dark:bg-surface-900'
                        : 'bg-rose-50/50 dark:bg-rose-950/20'
                    }
                  >
                    <td className="p-2.5 text-surface-500 font-mono">#{row.rowNumber}</td>
                    <td className="p-2.5">
                      {row.isValid ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Geçerli
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-700 font-semibold">
                          <AlertTriangle className="w-3.5 h-3.5" /> Hatalı
                        </span>
                      )}
                    </td>
                    <td className="p-2.5 font-medium text-surface-900 dark:text-surface-100">
                      {row.parsed?.title || row.raw[mapping.title || ''] || '-'}
                    </td>
                    <td className="p-2.5 text-surface-600 dark:text-surface-400">
                      {row.parsed?.condition || '-'}
                    </td>
                    <td className="p-2.5 text-surface-600 dark:text-surface-400">
                      {row.parsed?.acquisitionDate || '-'}
                    </td>
                    <td className="p-2.5 text-surface-600 dark:text-surface-400">
                      {row.parsed?.paidPrice !== undefined ? `${row.parsed.paidPrice} ${row.parsed.currency}` : '-'}
                    </td>
                    <td className="p-2.5 text-xs text-rose-600 dark:text-rose-400">
                      {row.errors.join('; ') || 'Sorun yok'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep('mapping')}
              className="px-4 py-2 text-xs font-semibold text-surface-600 hover:text-surface-900 min-h-touch"
            >
              Eşlemeyi Değiştir
            </button>
            <button
              type="button"
              onClick={handleFinalImport}
              disabled={validationResult.validCount === 0}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md min-h-touch disabled:opacity-50 shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              {validationResult.validCount} Geçerli Kaydı Koleksiyonuma Ekle
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
