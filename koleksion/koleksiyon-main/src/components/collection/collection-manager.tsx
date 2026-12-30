'use client';

import React, { useState } from 'react';
import {
  CollectionData,
  CollectionEntryData,
  FilterOptions,
  SortOptions,
} from '../../services/collection/collection-engine';
import { INITIAL_CATEGORY_TEMPLATES, getCategoryTemplate } from '../../config/category-templates';
import { CsvWizard } from './csv-wizard';
import {
  Plus,
  Lock,
  Globe,
  Tag,
  Calendar,
  MapPin,
  Trash2,
  Edit,
  Filter,
  CheckSquare,
  Square,
  Sparkles,
  Search,
  BookOpen,
  FileSpreadsheet,
  Layers,
  Star,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface CollectionManagerProps {
  initialCollections: CollectionData[];
  initialEntries: CollectionEntryData[];
  completedCollectionIds?: string[];
  onCollectionsChange?: (collections: CollectionData[]) => void;
  onEntriesChange?: (entries: CollectionEntryData[]) => void;
  onCollectionCreated?: (collection: CollectionData) => void;
  onEntryAdded?: (entry: CollectionEntryData) => void;
  onCollectionCompleted?: (collection: CollectionData) => void;
}

export const CollectionManager: React.FC<CollectionManagerProps> = ({
  initialCollections,
  initialEntries,
  completedCollectionIds = [],
  onCollectionsChange,
  onEntriesChange,
  onCollectionCreated,
  onEntryAdded,
  onCollectionCompleted,
}) => {
  const [collections, setCollections] = useState<CollectionData[]>(initialCollections);
  const [selectedColId, setSelectedColId] = useState<string>(initialCollections[0]?.id ?? '');
  const [entries, setEntries] = useState<CollectionEntryData[]>(initialEntries);

  // Toplu seçim
  const [selectedEntryIds, setSelectedEntryIds] = useState<string[]>([]);
  const [bulkTagInput, setBulkTagInput] = useState('');
  const [bulkConditionInput, setBulkConditionInput] = useState('');
  const [showBulkTagModal, setShowBulkTagModal] = useState(false);
  const [showBulkCondModal, setShowBulkCondModal] = useState(false);

  // Yeni Koleksiyon Modalı
  const [showNewColModal, setShowNewColModal] = useState(false);
  const [newColName, setNewColName] = useState('');
  const [newColDesc, setNewColDesc] = useState('');
  const [newColCategory, setNewColCategory] = useState<string>(''); // Boş ise karışık
  const [newColPrivacy, setNewColPrivacy] = useState<'PUBLIC' | 'PRIVATE' | 'UNLISTED'>('PUBLIC');

  // Yeni Parça Ekleme Modalı
  const [showNewEntryModal, setShowNewEntryModal] = useState(false);
  const [entryTitle, setEntryTitle] = useState('');
  const [entryCategory, setEntryCategory] = useState('pul');
  const [entryYear, setEntryYear] = useState<number | ''>(1930);
  const [entryCountry, setEntryCountry] = useState('Türkiye');
  const [entryCondition, setEntryCondition] = useState('');
  const [entryAcqDate, setEntryAcqDate] = useState('');
  const [entryAcqPlace, setEntryAcqPlace] = useState('');
  const [entryPaidPrice, setEntryPaidPrice] = useState<number | ''>('');
  const [entryCurrency, setEntryCurrency] = useState('TRY');
  const [entryNotes, setEntryNotes] = useState('');
  const [entryStory, setEntryStory] = useState('');
  const [entryTags, setEntryTags] = useState('');
  const [entryIsFeatured, setEntryIsFeatured] = useState(false);

  // CSV Sihirbazı Aç/Kapat
  const [showCsvWizard, setShowCsvWizard] = useState(false);

  // Koleksiyon Tamamlama Onay Modalı
  const [completeConfirmCol, setCompleteConfirmCol] = useState<CollectionData | null>(null);

  // Filtre ve Sıralama
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCondition, setFilterCondition] = useState('');
  const [sortField, setSortField] = useState<'title' | 'year' | 'acquisitionDate' | 'paidPrice'>('title');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const currentCollection = collections.find((c) => c.id === selectedColId) ?? collections[0];
  const isCollectionCompleted = Boolean(
    currentCollection && completedCollectionIds.includes(currentCollection.id)
  );
  const template = getCategoryTemplate(currentCollection?.categorySlug || entryCategory || 'genel');

  // Koleksiyon parçaları
  const colEntries = entries.filter((e) => e.collectionId === currentCollection?.id);

  // Filtrelenmiş ve Sıralanmış Liste
  const displayEntries = colEntries
    .filter((e) => {
      const matchSearch =
        searchQuery === '' ||
        e.catalogItem?.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.personalNotes?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchCond = filterCondition === '' || e.condition === filterCondition;
      return matchSearch && matchCond;
    })
    .sort((a, b) => {
      const dir = sortDirection === 'desc' ? -1 : 1;
      switch (sortField) {
        case 'title':
          return dir * (a.catalogItem?.title ?? '').localeCompare(b.catalogItem?.title ?? '');
        case 'year':
          return dir * ((a.catalogItem?.year ?? 0) - (b.catalogItem?.year ?? 0));
        case 'acquisitionDate': {
          const dA = a.acquisitionDate ? new Date(a.acquisitionDate).getTime() : 0;
          const dB = b.acquisitionDate ? new Date(b.acquisitionDate).getTime() : 0;
          return dir * (dA - dB);
        }
        case 'paidPrice':
          return dir * ((a.paidPrice ?? 0) - (b.paidPrice ?? 0));
        default:
          return 0;
      }
    });

  // Toplu Seçim İşlemleri
  const toggleSelectAll = () => {
    if (selectedEntryIds.length === displayEntries.length) {
      setSelectedEntryIds([]);
    } else {
      setSelectedEntryIds(displayEntries.map((e) => e.id));
    }
  };

  const toggleSelectEntry = (id: string) => {
    setSelectedEntryIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleBulkAddTags = () => {
    if (isCollectionCompleted) return;
    if (!bulkTagInput.trim()) return;
    const newTags = bulkTagInput.split(',').map((t) => t.trim()).filter(Boolean);
    setEntries((prev) =>
      prev.map((e) =>
        selectedEntryIds.includes(e.id)
          ? { ...e, tags: Array.from(new Set([...e.tags, ...newTags])) }
          : e
      )
    );
    setBulkTagInput('');
    setShowBulkTagModal(false);
    setSelectedEntryIds([]);
  };

  const handleBulkChangeCondition = () => {
    if (isCollectionCompleted) return;
    if (!bulkConditionInput) return;
    setEntries((prev) =>
      prev.map((e) =>
        selectedEntryIds.includes(e.id) ? { ...e, condition: bulkConditionInput } : e
      )
    );
    setShowBulkCondModal(false);
    setSelectedEntryIds([]);
  };

  const handleBulkDelete = () => {
    if (isCollectionCompleted) return;
    if (!confirm(`Seçilen ${selectedEntryIds.length} kaydı silmek istediğinize emin misiniz?`)) return;
    setEntries((prev) => prev.filter((e) => !selectedEntryIds.includes(e.id)));
    setSelectedEntryIds([]);
  };

  // Yeni Koleksiyon Kaydı
  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;

    const newCol: CollectionData = {
      id: `col_${Date.now()}`,
      userId: 'aktif_kullanici',
      name: newColName,
      description: newColDesc,
      categorySlug: newColCategory || undefined,
      privacy: newColPrivacy,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const nextCollections = [...collections, newCol];
    setCollections(nextCollections);
    onCollectionsChange?.(nextCollections);
    onCollectionCreated?.(newCol);
    setSelectedColId(newCol.id);
    setNewColName('');
    setNewColDesc('');
    setShowNewColModal(false);
  };

  // Yeni Parça Ekleme (Madde 6.2, 6.4, 6.6)
  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (isCollectionCompleted) return;
    if (!entryTitle.trim()) return;

    const newEntry: CollectionEntryData = {
      id: `ent_${Date.now()}`,
      collectionId: currentCollection.id,
      catalogItemId: `cat_item_${Date.now()}`,
      catalogItem: {
        id: `cat_item_${Date.now()}`,
        categoryId: entryCategory,
        categorySlug: entryCategory,
        title: entryTitle,
        country: entryCountry,
        year: entryYear === '' ? undefined : entryYear,
      },
      condition: entryCondition || template.conditions[0]?.labelTr || 'İyi',
      acquisitionDate: entryAcqDate ? new Date(entryAcqDate) : undefined,
      acquisitionPlace: entryAcqPlace || undefined,
      paidPrice: entryPaidPrice === '' ? undefined : entryPaidPrice,
      currency: entryCurrency,
      isPricePrivate: true, // KESİNLİKLE GİZLİ
      personalNotes: entryNotes || undefined,
      storyMarkdown: entryStory || undefined,
      tags: entryTags.split(',').map((t) => t.trim()).filter(Boolean),
      isFeatured: entryIsFeatured,
      customOrder: colEntries.length + 1,
      privacy: 'PUBLIC',
      userPhotos: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const nextEntries = [newEntry, ...entries];
    setEntries(nextEntries);
    onEntriesChange?.(nextEntries);
    onEntryAdded?.(newEntry);
    setShowNewEntryModal(false);
    // Formu temizle
    setEntryTitle('');
    setEntryNotes('');
    setEntryStory('');
    setEntryPaidPrice('');
    setEntryTags('');
  };

  // CSV İçe Aktarma Tamamlama
  const handleCsvImportComplete = (validRows: any[]) => {
    const importedEntries: CollectionEntryData[] = validRows.map((r, idx) => ({
      id: `csv_ent_${Date.now()}_${idx}`,
      collectionId: currentCollection.id,
      catalogItemId: `csv_cat_${Date.now()}_${idx}`,
      catalogItem: {
        id: `csv_cat_${Date.now()}_${idx}`,
        categoryId: r.category || currentCollection.categorySlug || 'genel',
        categorySlug: r.category || currentCollection.categorySlug || 'genel',
        title: r.title,
      },
      condition: r.condition,
      acquisitionDate: r.acquisitionDate ? new Date(r.acquisitionDate) : undefined,
      acquisitionPlace: r.acquisitionPlace,
      paidPrice: r.paidPrice,
      currency: r.currency || 'TRY',
      isPricePrivate: true,
      personalNotes: r.personalNotes,
      tags: r.tags || [],
      customOrder: colEntries.length + idx + 1,
      isFeatured: false,
      privacy: 'PUBLIC',
      userPhotos: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    setEntries((prev) => [...importedEntries, ...prev]);
    setShowCsvWizard(false);
    alert(`${importedEntries.length} parça başarıyla koleksiyonunuza eklendi.`);
  };

  return (
    <div className="space-y-6">
      {/* ÜST BİLGİ VE KOLEKSİYON SEÇİCİ */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-600 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-surface-900 dark:text-surface-50">
                {currentCollection?.name ?? 'Koleksiyonlarım'}
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface-100 dark:bg-surface-800 text-surface-600 font-semibold flex items-center gap-1">
                {currentCollection?.privacy === 'PUBLIC' ? <Globe className="w-3 h-3 text-emerald-600" /> : <Lock className="w-3 h-3 text-amber-600" />}
                {currentCollection?.privacy === 'PUBLIC' ? 'Herkese Açık' : 'Özel'}
              </span>
              {currentCollection?.categorySlug ? (
                <span className="text-[10px] px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 font-medium">
                  {getCategoryTemplate(currentCollection.categorySlug).nameTr}
                </span>
              ) : (
                <span className="text-[10px] px-2 py-0.5 rounded bg-surface-200 dark:bg-surface-800 text-surface-700 dark:text-surface-300 font-medium">
                  Karışık Koleksiyon
                </span>
              )}
            </div>
            {currentCollection?.description && (
              <p className="text-xs text-surface-500 mt-0.5">{currentCollection.description}</p>
            )}
          </div>
        </div>

        {/* Aksiyon Düğmeleri */}
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={selectedColId}
            onChange={(e) => setSelectedColId(e.target.value)}
            className="px-3 py-1.5 text-xs bg-white text-black font-semibold border border-surface-300 rounded-lg min-h-touch"
          >
            {collections.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({entries.filter((e) => e.collectionId === c.id).length} Parça)
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowNewColModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-surface-700 bg-surface-100 hover:bg-surface-200 rounded-lg min-h-touch"
          >
            <Plus className="w-3.5 h-3.5" />
            Yeni Koleksiyon
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isCollectionCompleted) setShowCsvWizard(!showCsvWizard);
            }}
            disabled={isCollectionCompleted}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-brand-700 bg-brand-50 dark:bg-brand-950/60 dark:text-brand-300 hover:bg-brand-100 rounded-lg min-h-touch disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            CSV İçe / Dışa Aktar
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isCollectionCompleted) setShowNewEntryModal(true);
            }}
            disabled={isCollectionCompleted}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-lg shadow-sm min-h-touch disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            Koleksiyonuma Parça Ekle
          </button>

          {currentCollection && onCollectionCompleted && (
            isCollectionCompleted ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg min-h-touch">
                <Lock className="w-3.5 h-3.5" />
                Tamamlandı (Kilitli)
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setCompleteConfirmCol(currentCollection)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800 rounded-lg min-h-touch"
              >
                <CheckCircle2 className="w-4 h-4" />
                Koleksiyonu Tamamla
              </button>
            )
          )}
        </div>
      </div>

      {isCollectionCompleted && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2.5">
          <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            Bu koleksiyon <strong>tamamlandı</strong> olarak işaretlenmiştir ve kalıcı olarak kilitlidir. Üzerinde yeni parça ekleme, düzenleme veya silme işlemi yapılamaz.
          </span>
        </div>
      )}

      {/* CSV SİHİRBAZI PANELİ */}
      {showCsvWizard && !isCollectionCompleted && (
        <CsvWizard
          collection={currentCollection}
          existingEntries={colEntries}
          onImportComplete={handleCsvImportComplete}
        />
      )}

      {/* FİLTRELEME, ARAMA VE SIRALAMA ÇUBUĞU (Madde 6.8) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 text-xs">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-surface-400" />
            <input
              type="text"
              placeholder="Başlık, not veya etiket ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch placeholder:text-surface-400"
            />
          </div>

          <select
            value={filterCondition}
            onChange={(e) => setFilterCondition(e.target.value)}
            className="px-2.5 py-1.5 bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
          >
            <option value="">Tüm Kondisyonlar</option>
            {template.conditions.map((c) => (
              <option key={c.code} value={c.code}>
                {c.labelTr}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-surface-500">Sırala:</span>
          <select
            value={sortField}
            onChange={(e) => setSortField(e.target.value as any)}
            className="px-2.5 py-1.5 bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
          >
            <option value="title">Başlık (A-Z)</option>
            <option value="year">Üretim Yılı</option>
            <option value="acquisitionDate">Edinme Tarihi</option>
            <option value="paidPrice">Ödenen Değer</option>
          </select>

          <button
            type="button"
            onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
            className="px-2.5 py-1.5 bg-surface-100 hover:bg-surface-200 rounded-md font-semibold min-h-touch"
          >
            {sortDirection === 'asc' ? '↑ Artan' : '↓ Azalan'}
          </button>
        </div>
      </div>

      {/* TOPLU İŞLEM ÇUBUĞU (Madde 6.7) */}
      {!isCollectionCompleted && (
      <div className="flex items-center justify-between p-2.5 bg-surface-50 dark:bg-surface-900/60 rounded-lg border border-surface-200 dark:border-surface-800 text-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleSelectAll}
            className="inline-flex items-center gap-1.5 font-semibold text-surface-700 dark:text-surface-300 hover:text-brand-600 min-h-touch"
          >
            {selectedEntryIds.length === displayEntries.length && displayEntries.length > 0 ? (
              <CheckSquare className="w-4 h-4 text-brand-600" />
            ) : (
              <Square className="w-4 h-4 text-surface-400" />
            )}
            <span>Tümünü Seç ({displayEntries.length})</span>
          </button>

          {selectedEntryIds.length > 0 && (
            <span className="font-bold text-brand-600">
              {selectedEntryIds.length} parça seçildi
            </span>
          )}
        </div>

        {selectedEntryIds.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowBulkTagModal(true)}
              className="inline-flex items-center gap-1 px-3 py-1 font-semibold text-brand-700 bg-brand-50 rounded hover:bg-brand-100 min-h-touch"
            >
              <Tag className="w-3.5 h-3.5" />
              Toplu Etiket Ekle
            </button>
            <button
              type="button"
              onClick={() => setShowBulkCondModal(true)}
              className="inline-flex items-center gap-1 px-3 py-1 font-semibold text-surface-700 bg-surface-200 rounded hover:bg-surface-300 min-h-touch"
            >
              Toplu Kondisyon Değiştir
            </button>
            <button
              type="button"
              onClick={handleBulkDelete}
              className="inline-flex items-center gap-1 px-3 py-1 font-semibold text-rose-700 bg-rose-50 rounded hover:bg-rose-100 min-h-touch"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Toplu Sil
            </button>
          </div>
        )}
      </div>
      )}

      {/* PARÇA KARTLARI LİSTESİ */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {displayEntries.map((entry) => {
          const isSelected = selectedEntryIds.includes(entry.id);
          return (
            <div
              key={entry.id}
              className={`p-4 rounded-xl border transition-all space-y-3 relative ${
                isSelected
                  ? 'border-brand-500 bg-brand-50/20 shadow-sm'
                  : 'border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 hover:border-surface-300 shadow-sm'
              }`}
            >
              {/* Seçim Onay Kutusu */}
              <div className="flex items-start justify-between">
                {!isCollectionCompleted ? (
                  <button
                    type="button"
                    onClick={() => toggleSelectEntry(entry.id)}
                    className="p-1 -m-1 text-surface-400 hover:text-brand-600 min-h-touch min-w-touch flex items-center justify-center"
                  >
                    {isSelected ? (
                      <CheckSquare className="w-5 h-5 text-brand-600" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-surface-400">
                    <Lock className="w-3.5 h-3.5" />
                    Kilitli
                  </span>
                )}

                <div className="flex items-center gap-1.5">
                  {entry.isFeatured && (
                    <span className="p-1 text-amber-500" title="Öne Çıkan Parça">
                      <Star className="w-4 h-4 fill-amber-500" />
                    </span>
                  )}
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                    Kondisyon: {entry.condition}
                  </span>
                </div>
              </div>

              {/* Başlık ve Temel Bilgi */}
              <div>
                <h3 className="text-base font-bold text-surface-900 dark:text-surface-50 leading-snug">
                  {entry.catalogItem?.title ?? 'Koleksiyon Parçası'}
                </h3>
                <div className="text-xs text-surface-500 mt-0.5 flex items-center gap-2">
                  {entry.catalogItem?.country && <span>{entry.catalogItem.country}</span>}
                  {entry.catalogItem?.year && <span>• {entry.catalogItem.year}</span>}
                </div>
              </div>

              {/* Hikâye veya Kişisel Notlar */}
              {entry.storyMarkdown && (
                <p className="text-xs text-surface-600 dark:text-surface-400 italic line-clamp-2 bg-surface-50 dark:bg-surface-950 p-2 rounded">
                  "{entry.storyMarkdown}"
                </p>
              )}

              {/* Edinme ve Fiyat Bilgisi (ÖDENEN TUTAR KESİNLİKLE GİZLİ) */}
              <div className="pt-2 border-t border-surface-100 dark:border-surface-800 text-[11px] space-y-1">
                {entry.acquisitionDate && (
                  <div className="flex items-center gap-1 text-surface-500">
                    <Calendar className="w-3 h-3" />
                    <span>Edinme: {new Date(entry.acquisitionDate).toLocaleDateString('tr-TR')}</span>
                    {entry.acquisitionPlace && <span>({entry.acquisitionPlace})</span>}
                  </div>
                )}

                {/* Ödenen Tutar Gizlilik Göstergesi */}
                <div className="flex items-center justify-between text-surface-700 dark:text-surface-300">
                  <span className="flex items-center gap-1 text-surface-500">
                    <Lock className="w-3 h-3 text-amber-600" />
                    <span className="font-semibold">Ödenen Tutar (Gizli):</span>
                  </span>
                  <span className="font-bold text-surface-900 dark:text-surface-100">
                    {entry.paidPrice !== undefined ? `${entry.paidPrice} ${entry.currency ?? 'TRY'}` : 'Girilmedi'}
                  </span>
                </div>
              </div>

              {/* Etiketler */}
              {entry.tags.length > 0 && (
                <div className="flex items-center gap-1 flex-wrap pt-1">
                  {entry.tags.map((t) => (
                    <span
                      key={t}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 font-medium"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {displayEntries.length === 0 && (
        <div className="p-12 text-center rounded-xl border border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-900/50 space-y-2">
          <BookOpen className="w-8 h-8 text-surface-400 mx-auto" />
          <h4 className="text-sm font-semibold text-surface-800 dark:text-surface-200">
            Bu Koleksiyonda Henüz Parça Bulunmuyor
          </h4>
          <p className="text-xs text-surface-500 max-w-sm mx-auto">
            Yukarıdaki "Parça Ekle" düğmesini veya "CSV İçe Aktar" sihirbazını kullanarak ilk kaydınızı hemen ekleyebilirsiniz.
          </p>
        </div>
      )}

      {/* MODAL 1: YENİ KOLEKSİYON OLUŞTUR */}
      {showNewColModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-surface-900 dark:text-surface-50">Yeni Koleksiyon Oluştur</h3>
            <form onSubmit={handleCreateCollection} className="space-y-3">
              <div>
                <label className="text-xs font-semibold block mb-1">Koleksiyon Adı *</label>
                <input
                  type="text"
                  required
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  placeholder="Örn: 1960'lar Türk Pulları, Madeni Paralarım"
                  className="w-full px-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
                />
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">Kategori Tipi</label>
                <select
                  value={newColCategory}
                  onChange={(e) => setNewColCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
                >
                  <option value="">Karışık Koleksiyon (Her kategoriden parça eklenebilir)</option>
                  {Object.entries(INITIAL_CATEGORY_TEMPLATES).map(([slug, tmpl]) => (
                    <option key={slug} value={slug}>
                      {tmpl.nameTr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">Gizlilik Ayarı</label>
                <select
                  value={newColPrivacy}
                  onChange={(e) => setNewColPrivacy(e.target.value as any)}
                  className="w-full px-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
                >
                  <option value="PUBLIC">Herkese Açık (Profilde ve vitrinde görünür)</option>
                  <option value="UNLISTED">Bağlantıyı Bilenler (Yalnızca link ile erişilebilir)</option>
                  <option value="PRIVATE">Özel (Yalnızca siz görebilirsiniz)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">Kısa Açıklama</label>
                <textarea
                  rows={2}
                  value={newColDesc}
                  onChange={(e) => setNewColDesc(e.target.value)}
                  placeholder="Koleksiyonunuz hakkında kısa bir not..."
                  className="w-full px-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewColModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-surface-600 hover:text-surface-900 min-h-touch"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-md min-h-touch"
                >
                  Koleksiyonu Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: SAHİP OLUNAN PARÇA EKLE */}
      {showNewEntryModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg p-6 bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-800 shadow-xl space-y-4 my-8">
            <div className="border-b border-surface-200 dark:border-surface-800 pb-3">
              <h3 className="text-base font-bold text-surface-900 dark:text-surface-50">
                Koleksiyonuma Sahip Olunan Parça Ekle
              </h3>
              <p className="text-xs text-surface-500 mt-0.5">
                Koleksiyon: <span className="font-semibold">{currentCollection.name}</span>
              </p>
            </div>

            <form onSubmit={handleAddEntry} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold block mb-1">Parça / Katalog Başlığı *</label>
                <input
                  type="text"
                  required
                  value={entryTitle}
                  onChange={(e) => setEntryTitle(e.target.value)}
                  placeholder="Örn: 1923 Türkiye Büyük Millet Meclisi 1. Baskı Pul"
                  className="w-full px-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Kategori Şablonu</label>
                  <select
                    value={entryCategory}
                    onChange={(e) => setEntryCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
                  >
                    {Object.entries(INITIAL_CATEGORY_TEMPLATES).map(([slug, tmpl]) => (
                      <option key={slug} value={slug}>
                        {tmpl.nameTr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Kondisyon / Durum</label>
                  <select
                    value={entryCondition}
                    onChange={(e) => setEntryCondition(e.target.value)}
                    className="w-full px-3 py-2 bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
                  >
                    {template.conditions.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.labelTr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Edinme Tarihi</label>
                  <input
                    type="date"
                    value={entryAcqDate}
                    onChange={(e) => setEntryAcqDate(e.target.value)}
                    className="w-full px-3 py-2 bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Edinme Yeri</label>
                  <input
                    type="text"
                    value={entryAcqPlace}
                    onChange={(e) => setEntryAcqPlace(e.target.value)}
                    placeholder="Örn: Kadıköy Antika Pazarı"
                    className="w-full px-3 py-2 bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
                  />
                </div>
              </div>

              {/* FİNANSAL BİLGİ VE GİZLİLİK GÜVENCESİ (Madde 6.6) */}
              <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-2">
                <div className="flex items-center gap-1.5 text-amber-900 dark:text-amber-200 font-semibold">
                  <Lock className="w-3.5 h-3.5 text-amber-600" />
                  <span>Ödenen Tutar (Kesinlikle Gizlidir)</span>
                </div>
                <p className="text-[11px] text-amber-800 dark:text-amber-300">
                  Girdiğiniz maliyet yalnızca sizin kişisel envanter ve sigorta raporlarınızda yer alır. Sergilerde, profilde veya diğer üyelerle ASLA paylaşılmaz.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Ödenen tutar..."
                    value={entryPaidPrice}
                    onChange={(e) => setEntryPaidPrice(e.target.value === '' ? '' : Number(e.target.value))}
                    className="px-3 py-2 bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
                  />
                  <select
                    value={entryCurrency}
                    onChange={(e) => setEntryCurrency(e.target.value)}
                    className="px-3 py-2 bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
                  >
                    <option value="TRY">TRY (₺)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">Parça Hikâyesi (Hikâye Metni)</label>
                <textarea
                  rows={2}
                  value={entryStory}
                  onChange={(e) => setEntryStory(e.target.value)}
                  placeholder="Bu parçayı nasıl buldunuz, sizin için özel bir anısı var mı?"
                  className="w-full px-3 py-2 bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Etiketler (Virgülle ayırın)</label>
                <input
                  type="text"
                  value={entryTags}
                  onChange={(e) => setEntryTags(e.target.value)}
                  placeholder="Örn: 1. Baskı, Nadir, İmzalı"
                  className="w-full px-3 py-2 bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-surface-200 dark:border-surface-800">
                <button
                  type="button"
                  onClick={() => setShowNewEntryModal(false)}
                  className="px-4 py-2 font-semibold text-surface-600 hover:text-surface-900 min-h-touch"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-md min-h-touch"
                >
                  Koleksiyona Ekle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: TOPLU ETİKET EKLE */}
      {showBulkTagModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm p-5 bg-white dark:bg-surface-900 rounded-xl border border-surface-200 shadow-xl space-y-3">
            <h4 className="text-sm font-bold text-surface-900 dark:text-surface-100">
              Toplu Etiket Ekle ({selectedEntryIds.length} Parça)
            </h4>
            <input
              type="text"
              value={bulkTagInput}
              onChange={(e) => setBulkTagInput(e.target.value)}
              placeholder="Eklenecek etiketler (virgülle ayırın)..."
              className="w-full px-3 py-2 text-xs bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBulkTagModal(false)}
                className="px-3 py-1.5 text-xs text-surface-600"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={handleBulkAddTags}
                className="px-4 py-1.5 text-xs font-bold text-white bg-brand-600 rounded-md"
              >
                Etiketleri Ekle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: TOPLU KONDİSYON DEĞİŞTİR */}
      {showBulkCondModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm p-5 bg-white dark:bg-surface-900 rounded-xl border border-surface-200 shadow-xl space-y-3">
            <h4 className="text-sm font-bold text-surface-900 dark:text-surface-100">
              Toplu Kondisyon Değiştir ({selectedEntryIds.length} Parça)
            </h4>
            <select
              value={bulkConditionInput}
              onChange={(e) => setBulkConditionInput(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
            >
              <option value="">Seçiniz...</option>
              {template.conditions.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.labelTr}
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBulkCondModal(false)}
                className="px-3 py-1.5 text-xs text-surface-600"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={handleBulkChangeCondition}
                disabled={!bulkConditionInput}
                className="px-4 py-1.5 text-xs font-bold text-white bg-brand-600 rounded-md disabled:opacity-50"
              >
                Kondisyonu Güncelle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: KOLEKSİYONU TAMAMLA ONAY EKRANI */}
      {completeConfirmCol && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 bg-white dark:bg-surface-900 rounded-xl border border-amber-300 dark:border-amber-800 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-surface-900 dark:text-surface-100">
                  Koleksiyonu Tamamlamak Üzeresiniz
                </h4>
                <p className="text-xs text-surface-600 dark:text-surface-300 leading-relaxed">
                  <strong>&ldquo;{completeConfirmCol.name}&rdquo;</strong> koleksiyonunu tamamladığınızda bu koleksiyon bir daha <strong>değiştirilemeyecektir</strong> (parça ekleme, düzenleme, toplu işlem ve silme kilitlenir).
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2 border-t border-surface-100 dark:border-surface-800">
              <button
                type="button"
                onClick={() => setCompleteConfirmCol(null)}
                className="px-4 py-2 text-xs font-semibold text-surface-700 dark:text-surface-300 bg-surface-100 dark:bg-surface-800 hover:bg-surface-200 rounded-lg min-h-touch"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => {
                  onCollectionCompleted?.(completeConfirmCol);
                  setCompleteConfirmCol(null);
                  setShowCsvWizard(false);
                  setSelectedEntryIds([]);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm min-h-touch"
              >
                Onayla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
