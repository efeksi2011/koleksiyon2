import { jsPDF } from 'jspdf';
import { ExhibitionData, PublicShowcaseEntry } from './showcase-engine';

/**
 * jsPDF standart fontu için Türkçe karakterleri güvenli ASCII karşılıklarına dönüştürür
 */
export function toPdfSafeText(text: string): string {
  const map: Record<string, string> = {
    ç: 'c',
    Ç: 'C',
    ğ: 'g',
    Ğ: 'G',
    ı: 'i',
    İ: 'I',
    ö: 'o',
    Ö: 'O',
    ş: 's',
    Ş: 'S',
    ü: 'u',
    Ü: 'U',
    '—': '-',
    '–': '-',
    '•': '*',
    '“': '"',
    '”': '"',
    '’': "'",
  };
  return text.replace(/[çÇğĞıİöÖşŞüÜ—–•“”’]/g, (ch) => map[ch] ?? ch);
}

/**
 * Herkese açık vitrin için PDF katalog dokümanı oluşturur (Madde 7.11).
 * Gizlilik kuralı: Ödenen tutar asla PDF çıktısına dahil edilmez.
 */
export function buildShowcasePdfDocument(
  exhibition: ExhibitionData,
  entries: PublicShowcaseEntry[]
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  const maxWidth = pageWidth - margin * 2;
  let y = 20;

  // Başlık
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(toPdfSafeText(exhibition.title), margin, y);
  y += 8;

  // Alt bilgi / küratör
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(90, 90, 90);
  const metaLine = `Sergi Adresi: /showcase/${exhibition.slug}  |  Toplam Parca: ${entries.length}`;
  doc.text(toPdfSafeText(metaLine), margin, y);
  y += 6;

  if (exhibition.shortBio) {
    const bioLines = doc.splitTextToSize(toPdfSafeText(exhibition.shortBio), maxWidth);
    doc.text(bioLines, margin, y);
    y += bioLines.length * 5 + 4;
  }

  // Ayırıcı çizgi
  doc.setDrawColor(200, 200, 200);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // Parça Listesi
  doc.setTextColor(20, 20, 20);
  entries.forEach((entry, idx) => {
    if (y > 265) {
      doc.addPage();
      y = 20;
    }

    const title = `${idx + 1}. ${entry.catalogItem?.title ?? 'Koleksiyon Parcasi'}`;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    const titleLines = doc.splitTextToSize(toPdfSafeText(title), maxWidth);
    doc.text(titleLines, margin, y);
    y += titleLines.length * 5 + 1;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(80, 80, 80);

    const details: string[] = [];
    if (entry.catalogItem?.country) details.push(`Ulke: ${entry.catalogItem.country}`);
    if (entry.catalogItem?.year) details.push(`Yil: ${entry.catalogItem.year}`);
    details.push(`Kondisyon: ${entry.condition}`);
    if (entry.acquisitionDate) {
      details.push(`Edinme: ${new Date(entry.acquisitionDate).toLocaleDateString('tr-TR')}`);
    }

    doc.text(toPdfSafeText(details.join('  |  ')), margin, y);
    y += 5;

    const story = entry.customNote || entry.storyMarkdown;
    if (story) {
      doc.setTextColor(50, 50, 50);
      const cleanStory = story.replace(/[*_>`[\]]/g, '');
      const storyLines = doc.splitTextToSize(toPdfSafeText(cleanStory), maxWidth);
      doc.text(storyLines, margin, y);
      y += storyLines.length * 4.5 + 2;
    }

    doc.setTextColor(20, 20, 20);
    y += 4;
  });

  return doc;
}

export function downloadShowcasePdf(exhibition: ExhibitionData, entries: PublicShowcaseEntry[]): void {
  const doc = buildShowcasePdfDocument(exhibition, entries);
  doc.save(`${exhibition.slug}-vitrin.pdf`);
}
