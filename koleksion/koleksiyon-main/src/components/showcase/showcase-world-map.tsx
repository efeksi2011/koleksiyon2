'use client';

import React, { useState } from 'react';
import {
  CountryMapGroup,
  PublicShowcaseEntry,
  groupEntriesForMap,
} from '../../services/showcase/showcase-engine';
import { Globe, MapPin } from 'lucide-react';

interface ShowcaseWorldMapProps {
  entries: PublicShowcaseEntry[];
  onSelectEntry: (entry: PublicShowcaseEntry) => void;
  surfaceClass?: string;
  borderClass?: string;
  mutedTextClass?: string;
}

export const ShowcaseWorldMap: React.FC<ShowcaseWorldMapProps> = ({
  entries,
  onSelectEntry,
  surfaceClass = 'bg-white',
  borderClass = 'border-slate-200',
  mutedTextClass = 'text-slate-600',
}) => {
  const countryGroups: CountryMapGroup[] = groupEntriesForMap(entries);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(
    countryGroups[0]?.countryName ?? null
  );

  const activeGroup =
    countryGroups.find((g) => g.countryName === selectedCountry) ?? countryGroups[0];

  if (countryGroups.length === 0) {
    return (
      <div className={`p-8 rounded-xl border ${borderClass} ${surfaceClass} text-center text-sm ${mutedTextClass}`}>
        Haritada gösterilecek menşe ülke bilgisi olan parça bulunmuyor.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Etkileşimli SVG Dünya Haritası */}
      <div className={`rounded-2xl border ${borderClass} ${surfaceClass} p-4 sm:p-6 shadow-sm overflow-hidden`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-brand-600" />
            <h3 className="text-sm font-bold">Menşe Ülkelere Göre Dünya Dağılımı</h3>
          </div>
          <span className={`text-xs ${mutedTextClass}`}>
            {countryGroups.length} farklı ülke • İncelemek için haritadaki noktaya tıklayın
          </span>
        </div>

        <div className="relative w-full aspect-[2/1] bg-sky-950/90 rounded-xl overflow-hidden border border-sky-900/50">
          <svg
            viewBox="0 0 1000 500"
            className="w-full h-full"
            role="img"
            aria-label="Koleksiyon menşe ülkeleri dünya haritası"
          >
            {/* Okyanus ızgarası */}
            <g stroke="#0c4a6e" strokeWidth="0.7" opacity="0.45">
              <line x1="0" y1="125" x2="1000" y2="125" />
              <line x1="0" y1="250" x2="1000" y2="250" />
              <line x1="0" y1="375" x2="1000" y2="375" />
              <line x1="250" y1="0" x2="250" y2="500" />
              <line x1="500" y1="0" x2="500" y2="500" />
              <line x1="750" y1="0" x2="750" y2="500" />
            </g>

            {/* Basitleştirilmiş Kıta Silüetleri */}
            <g fill="#1e3a5f" stroke="#38bdf8" strokeWidth="0.8" strokeOpacity="0.3">
              {/* Kuzey Amerika */}
              <path d="M90,70 L280,55 L325,110 L275,180 L235,220 L185,205 L145,155 L85,120 Z" />
              {/* Güney Amerika */}
              <path d="M265,245 L345,255 L385,320 L345,425 L300,455 L270,380 L250,300 Z" />
              {/* Avrupa */}
              <path d="M445,85 L560,70 L585,125 L555,165 L490,170 L445,150 Z" />
              {/* Afrika */}
              <path d="M455,185 L565,185 L615,245 L580,350 L530,415 L485,345 L445,260 Z" />
              {/* Asya */}
              <path d="M565,70 L820,65 L895,125 L865,215 L775,245 L685,255 L610,210 L575,165 Z" />
              {/* Japonya */}
              <path d="M845,155 L872,148 L870,190 L845,196 Z" />
              {/* Avustralya */}
              <path d="M775,325 L890,320 L905,395 L830,415 L765,375 Z" />
            </g>

            {/* Ülke İşaretçileri */}
            {countryGroups.map((group) => {
              const isSelected = activeGroup?.countryName === group.countryName;
              return (
                <g
                  key={group.countryName}
                  transform={`translate(${group.geo.x}, ${group.geo.y})`}
                  className="cursor-pointer"
                  onClick={() => setSelectedCountry(group.countryName)}
                >
                  {isSelected && (
                    <circle
                      r="22"
                      fill="#f59e0b"
                      opacity="0.28"
                    />
                  )}
                  <circle
                    r={isSelected ? 14 : 11}
                    fill={isSelected ? '#f59e0b' : '#0ea5e9'}
                    stroke="#ffffff"
                    strokeWidth="2.2"
                  />
                  <text
                    y="4"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="11"
                    fontWeight="bold"
                  >
                    {group.entries.length}
                  </text>
                  <text
                    y="-17"
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="11"
                    fontWeight={isSelected ? 'bold' : 'normal'}
                  >
                    {group.countryName}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Ülke Seçim Hapları */}
        <div className="flex items-center gap-2 flex-wrap mt-4">
          {countryGroups.map((group) => {
            const isSelected = activeGroup?.countryName === group.countryName;
            return (
              <button
                key={group.countryName}
                type="button"
                onClick={() => setSelectedCountry(group.countryName)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all min-h-touch ${
                  isSelected
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'bg-surface-100 text-surface-700 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-300'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{group.countryName}</span>
                <span className="px-1.5 py-0.2 rounded-full bg-black/15 text-[10px]">
                  {group.entries.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Seçilen Ülkeye Ait Parçalar */}
      {activeGroup && (
        <div className="space-y-3">
          <h4 className="text-sm font-bold flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-600" />
            <span>
              {activeGroup.countryName} Menşeli Parçalar ({activeGroup.entries.length})
            </span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeGroup.entries.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => onSelectEntry(entry)}
                className={`text-left rounded-xl border ${borderClass} ${surfaceClass} overflow-hidden shadow-sm hover:shadow-md transition-all min-h-touch`}
              >
                {entry.userPhotos?.[0] && (
                  <div className="aspect-[4/3] w-full bg-zinc-900 overflow-hidden">
                    <img
                      src={entry.userPhotos[0]}
                      alt={entry.catalogItem?.title ?? 'Parça'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-3.5 space-y-1">
                  <div className="text-sm font-bold line-clamp-1">
                    {entry.catalogItem?.title}
                  </div>
                  <div className={`text-xs ${mutedTextClass}`}>
                    {entry.catalogItem?.year ?? ''} • Kondisyon: {entry.condition}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
