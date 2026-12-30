import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';
import { Compass, BookOpen, PlusCircle, Bookmark, User } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Koleksiyon Platformu - Katalog ve Vitrin',
  description: 'Her türlü koleksiyonu kataloglama, sergileme ve paylaşma platformu.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className="h-full">
      <body className="flex flex-col min-h-full pb-20 md:pb-0">
        {/* Üst Bar (Desktop & Mobile Header) */}
        <header className="sticky top-0 z-40 w-full border-b border-surface-200 dark:border-surface-800 bg-white/90 dark:bg-surface-950/90 backdrop-blur-md print:hidden">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5 font-bold text-lg text-surface-900 dark:text-surface-50 min-h-touch">
              <span className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center text-sm font-black shadow-sm">
                KP
              </span>
              <span>Koleksiyon Platformu</span>
            </Link>

            <div className="flex items-center gap-2.5">
              <div className="text-xs px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 font-medium">
                Güven Puanı: 65 (Editör)
              </div>
              <Link
                href="/profile"
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800 hover:bg-brand-100 transition-colors min-h-touch"
              >
                <User className="w-3.5 h-3.5" />
                <span>Profilim</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Ana İçerik */}
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>

        {/* Mobil 5 Sekmeli Alt Gezinme Çubuğu (WCAG 2.2 AA - min 44px dokunma hedefi) */}
        <nav
          aria-label="Mobil Gezinme"
          className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-surface-950/95 border-t border-surface-200 dark:border-surface-800 backdrop-blur-lg px-2 print:hidden"
        >
          <div className="grid grid-cols-5 h-16 items-center">
            <Link
              href="/"
              className="flex flex-col items-center justify-center gap-1 text-[10px] font-medium text-surface-600 dark:text-surface-400 hover:text-brand-600 dark:hover:text-brand-400 min-h-touch"
            >
              <Compass className="w-5 h-5" />
              <span>Akış</span>
            </Link>

            <Link
              href="/?tab=catalog"
              className="flex flex-col items-center justify-center gap-1 text-[10px] font-medium text-surface-600 dark:text-surface-400 hover:text-brand-600 dark:hover:text-brand-400 min-h-touch"
            >
              <BookOpen className="w-5 h-5" />
              <span>Katalog</span>
            </Link>

            {/* Orta Ekle (Kamera / Tanıma) Düğmesi */}
            <Link
              href="/?tab=propose"
              className="flex flex-col items-center justify-center -mt-4 text-[10px] font-medium text-white min-h-touch"
            >
              <div className="w-12 h-12 rounded-full bg-brand-600 shadow-lg flex items-center justify-center hover:bg-brand-700 transition-colors">
                <PlusCircle className="w-6 h-6" />
              </div>
              <span className="text-surface-700 dark:text-surface-300 font-bold mt-1">Ekle</span>
            </Link>

            <Link
              href="/?tab=collections"
              className="flex flex-col items-center justify-center gap-1 text-[10px] font-medium text-surface-600 dark:text-surface-400 hover:text-brand-600 dark:hover:text-brand-400 min-h-touch"
            >
              <Bookmark className="w-5 h-5" />
              <span>Koleksiyonum</span>
            </Link>

            <Link
              href="/profile"
              className="flex flex-col items-center justify-center gap-1 text-[10px] font-medium text-surface-600 dark:text-surface-400 hover:text-brand-600 dark:hover:text-brand-400 min-h-touch"
            >
              <User className="w-5 h-5" />
              <span>Profil</span>
            </Link>
          </div>
        </nav>
      </body>
    </html>
  );
}
