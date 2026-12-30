'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Award,
  Bookmark,
  Calendar,
  Camera,
  Check,
  Edit3,
  FolderOpen,
  History,
  Layers,
  PlusCircle,
  RotateCcw,
  Save,
  Settings,
  Shield,
  Sparkles,
  Trophy,
  User as UserIcon,
} from 'lucide-react';
import {
  ACTIVE_USERNAME,
  DEMO_USERS,
  UserProfileData,
  computeDistinctCollectionCategories,
  loadCollectionsFromStorage,
  loadEntriesFromStorage,
  loadProfilesFromStorage,
  loadXpConfigFromStorage,
  loadXpStatesFromStorage,
  recordUserLoginDay,
  saveProfilesToStorage,
  saveXpConfigToStorage,
} from '../../lib/demo-profile-data';
import {
  UserBadge,
  UserXpState,
  XpActionKey,
  XpConfigMap,
  calculateLevel,
  cloneDefaultXpConfig,
  createInitialXpState,
  evaluateBadges,
  updateXpRulePoints,
} from '../../services/xp/xp-engine';

interface UserProfileViewProps {
  username: string;
}

export const UserProfileView: React.FC<UserProfileViewProps> = ({ username }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [profiles, setProfiles] = useState<Record<string, UserProfileData>>(DEMO_USERS);
  const [xpStates, setXpStates] = useState<Record<string, UserXpState>>({});
  const [xpConfig, setXpConfig] = useState<XpConfigMap>(cloneDefaultXpConfig);
  const [collectionCount, setCollectionCount] = useState(0);
  const [itemCount, setItemCount] = useState(0);
  const [distinctCategoryCount, setDistinctCategoryCount] = useState(0);

  // Profil düzenleme durumu
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);

  // XP yönetim paneli durumu
  const [showXpManager, setShowXpManager] = useState(false);
  const [draftXpConfig, setDraftXpConfig] = useState<XpConfigMap>(cloneDefaultXpConfig);
  const [xpSavedMsg, setXpSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    const loadedProfiles =
      username === ACTIVE_USERNAME ? recordUserLoginDay(ACTIVE_USERNAME) : loadProfilesFromStorage();
    const loadedXpStates = loadXpStatesFromStorage();
    const loadedXpConfig = loadXpConfigFromStorage();
    const loadedCollections = loadCollectionsFromStorage();
    const loadedEntries = loadEntriesFromStorage();

    setProfiles(loadedProfiles);
    setXpStates(loadedXpStates);
    setXpConfig(loadedXpConfig);
    setDraftXpConfig(loadedXpConfig);

    const userCols = loadedCollections.filter((c) => c.userId === username);
    const userColIds = new Set(userCols.map((c) => c.id));
    const userEntries = loadedEntries.filter((e) => userColIds.has(e.collectionId));

    if (username === ACTIVE_USERNAME) {
      setCollectionCount(userCols.length);
      setItemCount(userEntries.length);
      setDistinctCategoryCount(computeDistinctCollectionCategories(userCols));
    } else {
      setCollectionCount(userCols.length || 1);
      setItemCount(userEntries.length || 3);
      setDistinctCategoryCount(computeDistinctCollectionCategories(userCols) || 1);
    }

    const current = loadedProfiles[username];
    if (current) {
      setEditDisplayName(current.displayName);
      setEditBio(current.bio);
    }
  }, [username]);

  const profile = profiles[username];
  const isOwnProfile = username === ACTIVE_USERNAME;

  if (!profile) {
    return (
      <div className="max-w-2xl mx-auto p-8 rounded-2xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 text-center space-y-4 shadow-sm">
        <h1 className="text-xl font-bold text-surface-900 dark:text-surface-50">
          Kullanıcı Profili Bulunamadı
        </h1>
        <p className="text-sm text-surface-600 dark:text-surface-400">
          &ldquo;@{username}&rdquo; kullanıcı adına sahip kayıtlı bir üye bulunamadı.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg min-h-touch transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Ana Sayfaya Dön
        </Link>
      </div>
    );
  }

  const userXp = xpStates[username] ?? createInitialXpState();
  const levelInfo = calculateLevel(userXp.totalXp);
  const badges = evaluateBadges({
    collectionCount,
    itemCount,
    distinctCategoryCount,
    completedCollectionCount: profile.completedCollectionIds.length,
    submittedSuggestionCount: profile.submittedSuggestionCount ?? 0,
    approvedSuggestionCount: profile.approvedSuggestionCount,
    loginDaysCount: profile.loginDates?.length ?? 1,
    isRegistered: true,
    totalXp: userXp.totalXp,
  });
  const earnedBadges = badges.filter((b) => b.earned);
  const collectionBadges = badges.filter((b) => b.category === 'COLLECTION');
  const platformBadges = badges.filter((b) => b.category === 'PLATFORM');

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
      if (!dataUrl) return;

      const updatedProfile: UserProfileData = { ...profile, avatarDataUrl: dataUrl };
      const nextProfiles = { ...profiles, [username]: updatedProfile };
      setProfiles(nextProfiles);
      saveProfilesToStorage(nextProfiles);
      setProfileSavedMsg('Profil fotoğrafınız güncellendi.');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    const updatedProfile: UserProfileData = { ...profile, avatarDataUrl: undefined };
    const nextProfiles = { ...profiles, [username]: updatedProfile };
    setProfiles(nextProfiles);
    saveProfilesToStorage(nextProfiles);
    setProfileSavedMsg('Profil fotoğrafı varsayılana sıfırlandı.');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDisplayName.trim()) return;

    const updatedProfile: UserProfileData = {
      ...profile,
      displayName: editDisplayName.trim(),
      bio: editBio.trim(),
    };
    const nextProfiles = { ...profiles, [username]: updatedProfile };
    setProfiles(nextProfiles);
    saveProfilesToStorage(nextProfiles);
    setIsEditingProfile(false);
    setProfileSavedMsg('Profil bilgileriniz kaydedildi.');
  };

  const handleXpRuleChange = (key: XpActionKey, value: string) => {
    const numeric = value === '' ? 0 : Number(value);
    setDraftXpConfig((prev) => updateXpRulePoints(prev, key, numeric));
  };

  const handleSaveXpConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setXpConfig(draftXpConfig);
    saveXpConfigToStorage(draftXpConfig);
    setXpSavedMsg('XP değerleri güncellendi. Yeni etkinlikler bu puanlarla hesaplanacak.');
  };

  const handleResetXpConfig = () => {
    const defaults = cloneDefaultXpConfig();
    setDraftXpConfig(defaults);
    setXpConfig(defaults);
    saveXpConfigToStorage(defaults);
    setXpSavedMsg('XP değerleri varsayılan ayarlara sıfırlandı.');
  };

  const renderBadgeIcon = (badge: UserBadge) => {
    const cls = badge.earned ? 'w-5 h-5 text-amber-500' : 'w-5 h-5 text-surface-400';
    switch (badge.icon) {
      case 'folder':
        return <FolderOpen className={cls} />;
      case 'sparkles':
        return <Sparkles className={cls} />;
      case 'trophy':
        return <Trophy className={cls} />;
      case 'shield':
        return <Shield className={cls} />;
      case 'layers':
        return <Layers className={cls} />;
      case 'calendar':
        return <Calendar className={cls} />;
      case 'user':
        return <UserIcon className={cls} />;
      case 'plus':
        return <PlusCircle className={cls} />;
      default:
        return <Award className={cls} />;
    }
  };

  const initials = profile.displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Üst Geri Dönüş ve Kullanıcı Geçişi */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-surface-600 dark:text-surface-300 hover:text-brand-600 dark:hover:text-brand-400 min-h-touch px-3 py-2 rounded-lg bg-surface-100 dark:bg-surface-800/80 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Platforma Dön
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-surface-500">Kayıtlı Profiller:</span>
          {Object.values(profiles).map((u) => (
            <Link
              key={u.username}
              href={u.username === ACTIVE_USERNAME ? '/profile' : `/profile/${u.username}`}
              className={`px-2.5 py-1.5 rounded-full font-medium transition-colors min-h-touch inline-flex items-center ${
                u.username === username
                  ? 'bg-brand-600 text-white'
                  : 'bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-300 hover:bg-surface-200'
              }`}
            >
              @{u.username}
            </Link>
          ))}
        </div>
      </div>

      {profileSavedMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{profileSavedMsg}</span>
        </div>
      )}

      {/* Ana Profil Kartı */}
      <section className="p-6 sm:p-8 rounded-2xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-start gap-6">
          {/* Profil Fotoğrafı */}
          <div className="flex flex-col items-center gap-2.5 shrink-0">
            <div className="relative w-28 h-28 rounded-full overflow-hidden border-4 border-brand-100 dark:border-brand-900 bg-brand-600 text-white flex items-center justify-center text-2xl font-black shadow-md">
              {profile.avatarDataUrl ? (
                <img
                  src={profile.avatarDataUrl}
                  alt={profile.displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{initials || <UserIcon className="w-10 h-10" />}</span>
              )}
            </div>

            {isOwnProfile && (
              <div className="flex flex-col items-center gap-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-950/60 hover:bg-brand-100 rounded-lg border border-brand-200 dark:border-brand-800 min-h-touch transition-colors"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Fotoğrafı Değiştir
                </button>
                {profile.avatarDataUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="text-[11px] text-surface-500 hover:text-rose-600"
                  >
                    Fotoğrafı Kaldır
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Kullanıcı Bilgileri */}
          <div className="flex-1 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-surface-900 dark:text-surface-50">
                    {profile.displayName}
                  </h1>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
                    Seviye {levelInfo.level} • {levelInfo.titleTr}
                  </span>
                </div>
                <p className="text-sm text-surface-500 dark:text-surface-400 font-medium mt-0.5">
                  @{profile.username}
                </p>
              </div>

              {isOwnProfile && !isEditingProfile && (
                <button
                  type="button"
                  onClick={() => {
                    setEditDisplayName(profile.displayName);
                    setEditBio(profile.bio);
                    setIsEditingProfile(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-surface-700 dark:text-surface-200 bg-surface-100 dark:bg-surface-800 hover:bg-surface-200 rounded-lg min-h-touch"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Profili Düzenle
                </button>
              )}
            </div>

            {isEditingProfile ? (
              <form onSubmit={handleSaveProfile} className="space-y-3 p-4 rounded-xl bg-surface-50 dark:bg-surface-950/60 border border-surface-200 dark:border-surface-800">
                <div>
                  <label className="text-xs font-semibold text-surface-700 dark:text-surface-300 block mb-1">
                    Görünen Ad
                  </label>
                  <input
                    type="text"
                    required
                    value={editDisplayName}
                    onChange={(e) => setEditDisplayName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 rounded-md min-h-touch"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-surface-700 dark:text-surface-300 block mb-1">
                    Kısa Biyografi
                  </label>
                  <textarea
                    rows={2}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    placeholder="Koleksiyon ilgi alanlarınızdan bahsedin..."
                    className="w-full px-3 py-2 text-sm bg-white text-black font-medium border border-surface-300 rounded-md"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="px-3 py-2 text-xs font-semibold text-surface-600 bg-surface-200 rounded-md min-h-touch"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-md min-h-touch"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Kaydet
                  </button>
                </div>
              </form>
            ) : (
              <p className="text-sm text-surface-700 dark:text-surface-300 leading-relaxed">
                {profile.bio || 'Henüz biyografi eklenmemiş.'}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs text-surface-500 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Kayıt Tarihi:{' '}
                <strong className="text-surface-800 dark:text-surface-200">
                  {new Date(profile.createdAt).toLocaleDateString('tr-TR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-600" />
                Güven Puanı:{' '}
                <strong className="text-surface-800 dark:text-surface-200">
                  {profile.trustScore}
                </strong>
              </span>
            </div>

            {/* XP İlerleme Çubuğu */}
            <div className="p-3.5 rounded-xl bg-surface-50 dark:bg-surface-950/60 border border-surface-200/80 dark:border-surface-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-surface-900 dark:text-surface-100 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Deneyim Puanı: {userXp.totalXp} XP
                </span>
                <span className="text-surface-500">
                  Sonraki Seviye: {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-surface-200 dark:bg-surface-800 overflow-hidden">
                <div
                  className="h-full bg-brand-600 rounded-full transition-all duration-300"
                  style={{ width: `${levelInfo.progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* İstatistik Kartları */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-surface-100 dark:border-surface-800">
          <div className="p-4 rounded-xl bg-surface-50 dark:bg-surface-950/50 border border-surface-200/70 dark:border-surface-800">
            <div className="text-xs text-surface-500 flex items-center gap-1.5">
              <Bookmark className="w-3.5 h-3.5 text-brand-600" />
              <span>Toplam Öğe</span>
            </div>
            <div className="text-2xl font-extrabold text-surface-900 dark:text-surface-50 mt-1">
              {itemCount}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-50 dark:bg-surface-950/50 border border-surface-200/70 dark:border-surface-800">
            <div className="text-xs text-surface-500 flex items-center gap-1.5">
              <FolderOpen className="w-3.5 h-3.5 text-brand-600" />
              <span>Oluşturulan Koleksiyon</span>
            </div>
            <div className="text-2xl font-extrabold text-surface-900 dark:text-surface-50 mt-1">
              {collectionCount}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-50 dark:bg-surface-950/50 border border-surface-200/70 dark:border-surface-800">
            <div className="text-xs text-surface-500 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-500" />
              <span>Kazanılan Rozet</span>
            </div>
            <div className="text-2xl font-extrabold text-surface-900 dark:text-surface-50 mt-1">
              {earnedBadges.length} / {badges.length}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-50 dark:bg-surface-950/50 border border-surface-200/70 dark:border-surface-800">
            <div className="text-xs text-surface-500 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-emerald-600" />
              <span>Toplam XP</span>
            </div>
            <div className="text-2xl font-extrabold text-surface-900 dark:text-surface-50 mt-1">
              {userXp.totalXp} XP
            </div>
          </div>
        </div>
      </section>

      {/* Rozetler Bölümü */}
      <section className="p-6 rounded-2xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-surface-900 dark:text-surface-50">
              Kazandığı Rozetler
            </h2>
            <p className="text-xs text-surface-500">
              Belirli hedefleri gerçekleştirdikçe otomatik olarak kazanılan başarımlar.
            </p>
          </div>
          <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">
            {earnedBadges.length} / {badges.length} kazanıldı
          </span>
        </div>

        {/* Koleksiyon Başarıları */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-surface-500">
            Koleksiyon Başarıları
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {collectionBadges.map((badge) => (
              <div
                key={badge.id}
                className={`p-4 rounded-xl border flex items-start gap-3 transition-all ${
                  badge.earned
                    ? 'border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/20'
                    : 'border-surface-200 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-950/30 opacity-70'
                }`}
              >
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    badge.earned
                      ? 'bg-amber-100 dark:bg-amber-900/50'
                      : 'bg-surface-200 dark:bg-surface-800'
                  }`}
                >
                  {renderBadgeIcon(badge)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-surface-900 dark:text-surface-100 truncate">
                      {badge.nameTr}
                    </h4>
                    {badge.earned && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 shrink-0">
                        Kazanıldı
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-surface-500 dark:text-surface-400 mt-1">
                    {badge.descriptionTr}
                  </p>
                  {badge.progressText && (
                    <div className="text-[10px] font-semibold text-surface-400 mt-1.5">
                      İlerleme: {badge.progressText}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Platform Başarıları */}
        <div className="space-y-3 pt-2 border-t border-surface-100 dark:border-surface-800">
          <h3 className="text-xs font-bold uppercase tracking-wider text-surface-500">
            Platform Başarıları
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {platformBadges.map((badge) => (
              <div
                key={badge.id}
                className={`p-4 rounded-xl border flex items-start gap-3 transition-all ${
                  badge.earned
                    ? 'border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/20'
                    : 'border-surface-200 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-950/30 opacity-70'
                }`}
              >
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    badge.earned
                      ? 'bg-amber-100 dark:bg-amber-900/50'
                      : 'bg-surface-200 dark:bg-surface-800'
                  }`}
                >
                  {renderBadgeIcon(badge)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-surface-900 dark:text-surface-100 truncate">
                      {badge.nameTr}
                    </h4>
                    {badge.earned && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 shrink-0">
                        Kazanıldı
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-surface-500 dark:text-surface-400 mt-1">
                    {badge.descriptionTr}
                  </p>
                  {badge.progressText && (
                    <div className="text-[10px] font-semibold text-surface-400 mt-1.5">
                      İlerleme: {badge.progressText}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* XP Geçmişi ve Yönetilebilir XP Değerleri */}
      <section className="p-6 rounded-2xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-surface-900 dark:text-surface-50 flex items-center gap-2">
              <History className="w-4 h-4 text-brand-600" />
              <span>XP Kazanım Geçmişi ve Puan Yönetimi</span>
            </h2>
            <p className="text-xs text-surface-500">
              Platform etkinliklerinden kazanılan XP geçmişi ve yönetilebilir XP kural değerleri.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowXpManager((prev) => !prev);
              setXpSavedMsg(null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-950/50 hover:bg-brand-100 rounded-lg border border-brand-200 dark:border-brand-800 min-h-touch"
          >
            <Settings className="w-3.5 h-3.5" />
            {showXpManager ? 'XP Yönetimini Gizle' : 'XP Değerlerini Yönet'}
          </button>
        </div>

        {/* Yönetilebilir XP Değerleri Paneli */}
        {showXpManager && (
          <form
            onSubmit={handleSaveXpConfig}
            className="p-4 sm:p-5 rounded-xl border border-brand-200 dark:border-brand-800 bg-brand-50/30 dark:bg-brand-950/20 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-surface-900 dark:text-surface-100">
                Yönetilebilir XP Kazanım Kuralları
              </h3>
              <button
                type="button"
                onClick={handleResetXpConfig}
                className="inline-flex items-center gap-1 text-xs font-medium text-surface-600 hover:text-surface-900 dark:text-surface-400"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Varsayılanlara Sıfırla
              </button>
            </div>

            {xpSavedMsg && (
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{xpSavedMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(Object.values(draftXpConfig) as XpConfigMap[XpActionKey][]).map((rule) => (
                <div
                  key={rule.key}
                  className="p-3 rounded-lg bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-surface-900 dark:text-surface-100">
                      {rule.labelTr}
                    </div>
                    <div className="text-[11px] text-surface-500 truncate">
                      {rule.repeatable ? 'Tekrarlanabilir' : 'Tek Seferlik'} • {rule.descriptionTr}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={rule.points}
                      onChange={(e) => handleXpRuleChange(rule.key, e.target.value)}
                      className="w-20 px-2.5 py-1.5 text-xs font-bold text-right bg-white text-black border border-surface-300 rounded-md min-h-touch"
                    />
                    <span className="text-xs font-semibold text-surface-500">XP</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-lg shadow-sm min-h-touch"
              >
                <Save className="w-3.5 h-3.5" />
                XP Değerlerini Kaydet
              </button>
            </div>
          </form>
        )}

        {/* XP Etkinlik Listesi */}
        {userXp.events.length > 0 ? (
          <div className="divide-y divide-surface-100 dark:divide-surface-800">
            {userXp.events.map((ev) => (
              <div key={ev.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-semibold text-surface-900 dark:text-surface-100">
                    {ev.labelTr}
                  </span>
                  {ev.note && (
                    <span className="text-surface-500 ml-2">({ev.note})</span>
                  )}
                  <div className="text-[11px] text-surface-400">
                    {new Date(ev.createdAt).toLocaleString('tr-TR')}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-bold shrink-0">
                  +{ev.points} XP
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-surface-500 py-4 text-center">
            Henüz XP kazanım kaydı bulunmuyor.
          </p>
        )}
      </section>
    </div>
  );
};
