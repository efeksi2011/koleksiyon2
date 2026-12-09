export interface FieldDefinition {
  key: string;
  labelTr: string;
  labelEn: string;
  type: 'string' | 'number' | 'select' | 'boolean';
  required?: boolean;
  options?: { value: string; labelTr: string; labelEn: string }[];
  placeholderTr?: string;
  placeholderEn?: string;
}

export interface ConditionOption {
  code: string;
  labelTr: string;
  labelEn: string;
  descriptionTr: string;
  descriptionEn: string;
}

export interface CategoryTemplateDefinition {
  categorySlug: string;
  nameTr: string;
  nameEn: string;
  icon: string;
  hasBarcodes: boolean;
  fields: FieldDefinition[];
  conditions: ConditionOption[];
}

export const INITIAL_CATEGORY_TEMPLATES: Record<string, CategoryTemplateDefinition> = {
  pul: {
    categorySlug: 'pul',
    nameTr: 'Pul',
    nameEn: 'Stamp',
    icon: 'Mail',
    hasBarcodes: false,
    fields: [
      { key: 'perforation', labelTr: 'Dişleme', labelEn: 'Perforation', type: 'string', required: true, placeholderTr: 'Örn: 11½ x 12' },
      { key: 'watermark', labelTr: 'Filigran', labelEn: 'Watermark', type: 'string', placeholderTr: 'Örn: Ay Yıldız' },
      { key: 'printMethod', labelTr: 'Basım Yöntemi', labelEn: 'Printing Method', type: 'string', placeholderTr: 'Örn: Gravür, Ofset' },
      { key: 'series', labelTr: 'Seri', labelEn: 'Series', type: 'string', placeholderTr: 'Örn: Atatürk Serisi' },
      { key: 'faceValue', labelTr: 'Nominal Değer', labelEn: 'Face Value', type: 'string', required: true, placeholderTr: 'Örn: 20 Kuruş' },
    ],
    conditions: [
      { code: 'MNH', labelTr: 'Damgasız Şarniyersiz (MNH)', labelEn: 'Mint Never Hinged (MNH)', descriptionTr: 'Orijinal zamklı, lekesiz, şarniyer izi yok.', descriptionEn: 'Original gum, no hinge marks.' },
      { code: 'MLH', labelTr: 'Şarniyerli (MLH)', labelEn: 'Mint Lightly Hinged (MLH)', descriptionTr: 'Zamkında hafif şarniyer izi mevcut.', descriptionEn: 'Has light hinge mark on gum.' },
      { code: 'USED', labelTr: 'Damgalı (Used)', labelEn: 'Used', descriptionTr: 'Postadan geçmiş, damgalı.', descriptionEn: 'Postally used with postmark.' },
      { code: 'CTO', labelTr: 'İptal Damgalı (CTO)', labelEn: 'Cancelled to Order (CTO)', descriptionTr: 'Koleksiyon amacıyla damgalanmış zamklı pul.', descriptionEn: 'Collector cancelled with full gum.' },
    ],
  },
  para: {
    categorySlug: 'para',
    nameTr: 'Madeni Para ve Banknot',
    nameEn: 'Coin & Banknote',
    icon: 'Coins',
    hasBarcodes: false,
    fields: [
      { key: 'metal', labelTr: 'Metal / Alaşım', labelEn: 'Metal / Composition', type: 'string', required: true, placeholderTr: 'Örn: Gümüş (%900), Bakır-Nikel' },
      { key: 'diameter', labelTr: 'Çap (mm)', labelEn: 'Diameter (mm)', type: 'number', placeholderTr: 'Örn: 38.5' },
      { key: 'weight', labelTr: 'Ağırlık (g)', labelEn: 'Weight (g)', type: 'number', placeholderTr: 'Örn: 25.0' },
      { key: 'mint', labelTr: 'Darphane', labelEn: 'Mint', type: 'string', placeholderTr: 'Örn: İstanbul Darphanesi' },
      { key: 'mintage', labelTr: 'Tiraj (Baskı Adedi)', labelEn: 'Mintage', type: 'number', placeholderTr: 'Örn: 50000' },
      { key: 'edgeType', labelTr: 'Kenar Tipi', labelEn: 'Edge Type', type: 'string', placeholderTr: 'Örn: Tırtıllı, Yazılı, Düz' },
    ],
    conditions: [
      { code: 'UNC', labelTr: 'Çil (UNC)', labelEn: 'Uncirculated (UNC)', descriptionTr: 'Dolaşıma girmemiş, darphane parlaklığını koruyan kusursuz kondisyon.', descriptionEn: 'No wear, original mint luster.' },
      { code: 'AU', labelTr: 'Çilaltı (AU)', labelEn: 'About Uncirculated (AU)', descriptionTr: 'Çok hafif temas izi olan, parlaklığı yerinde parça.', descriptionEn: 'Slight friction on high points.' },
      { code: 'XF', labelTr: 'Çok Temiz (XF)', labelEn: 'Extremely Fine (XF)', descriptionTr: 'Detayları net, hafif aşınmış.', descriptionEn: 'Sharp details, light overall wear.' },
      { code: 'VF', labelTr: 'Temiz (VF)', labelEn: 'Very Fine (VF)', descriptionTr: 'Orta düzeyde dolaşım görmüş ancak tüm ana hatlar okunur.', descriptionEn: 'Moderate wear, all features clear.' },
      { code: 'G', labelTr: 'İyi (Good)', labelEn: 'Good', descriptionTr: 'Aşınmış fakat yılı ve türü ayırt edilebilir.', descriptionEn: 'Heavily worn but identifiable.' },
    ],
  },
  kart: {
    categorySlug: 'kart',
    nameTr: 'Koleksiyon Kartı',
    nameEn: 'Trading & Sports Card',
    icon: 'Layers',
    hasBarcodes: true,
    fields: [
      { key: 'series', labelTr: 'Seri / Set', labelEn: 'Series / Set', type: 'string', required: true, placeholderTr: 'Örn: 2024 Panini Prizm' },
      { key: 'number', labelTr: 'Kart Numarası', labelEn: 'Card Number', type: 'string', required: true, placeholderTr: 'Örn: #105, 12/99' },
      { key: 'edition', labelTr: 'Baskı / Edisyon', labelEn: 'Print / Edition', type: 'string', placeholderTr: 'Örn: 1. Baskı, Holografik, Paralel' },
      { key: 'rarity', labelTr: 'Nadirlik', labelEn: 'Rarity', type: 'string', placeholderTr: 'Örn: Secret Rare, Ultra Rare' },
      { key: 'language', labelTr: 'Dil', labelEn: 'Language', type: 'string', placeholderTr: 'Örn: Türkçe, İngilizce, Japonca' },
    ],
    conditions: [
      { code: 'GEM_MINT', labelTr: 'Kusursuz (Gem Mint 10)', labelEn: 'Gem Mint 10', descriptionTr: 'Dört köşe keskin, yüzeyde çizik yok, merkezleme kusursuz.', descriptionEn: 'Four sharp corners, perfect surface and centering.' },
      { code: 'MINT', labelTr: 'Sıfır Kondisyon (Mint 9)', labelEn: 'Mint 9', descriptionTr: 'Gözle görülmesi zor minör kusurlu.', descriptionEn: 'High-end card with minor microscopic flaw.' },
      { code: 'NM', labelTr: 'Temize Yakın (Near Mint 7-8)', labelEn: 'Near Mint 7-8', descriptionTr: 'Köşelerde çok hafif beyazlama olabilir.', descriptionEn: 'Slight edge whitening or faint surface mark.' },
      { code: 'PLAYED', labelTr: 'Oynanmış / İzli (Played)', labelEn: 'Played', descriptionTr: 'Kırışık, çizik veya belirgin kenar aşınması var.', descriptionEn: 'Visible creases, surface wear or scuffs.' },
    ],
  },
  kitap: {
    categorySlug: 'kitap',
    nameTr: 'Nadir Kitap',
    nameEn: 'Rare Book',
    icon: 'BookOpen',
    hasBarcodes: true,
    fields: [
      { key: 'isbn', labelTr: 'ISBN', labelEn: 'ISBN', type: 'string', placeholderTr: 'Örn: 978-975-07-1234-5' },
      { key: 'author', labelTr: 'Yazar', labelEn: 'Author', type: 'string', required: true, placeholderTr: 'Örn: Sabahattin Ali' },
      { key: 'publisher', labelTr: 'Yayınevi', labelEn: 'Publisher', type: 'string', placeholderTr: 'Örn: Remzi Kitabevi' },
      { key: 'pageCount', labelTr: 'Sayfa Sayısı', labelEn: 'Page Count', type: 'number', placeholderTr: 'Örn: 240' },
      { key: 'bindingType', labelTr: 'Cilt Tipi', labelEn: 'Binding Type', type: 'string', placeholderTr: 'Örn: Ciltli Deri, Şömizli, Karton Kapak' },
      { key: 'editionNumber', labelTr: 'Baskı Numarası', labelEn: 'Edition Number', type: 'string', placeholderTr: 'Örn: 1. Baskı (İmzalı)' },
    ],
    conditions: [
      { code: 'AS_NEW', labelTr: 'Yeni Gibi (As New)', labelEn: 'As New', descriptionTr: 'Okunmamış, sayfaları sararmamış, şömizi eksiksiz.', descriptionEn: 'Immaculate condition without defects.' },
      { code: 'VERY_GOOD', labelTr: 'Çok İyi (Very Good)', labelEn: 'Very Good', descriptionTr: 'Küçük yaşlanma belirtileri dışında temiz ve diri.', descriptionEn: 'Light signs of handling, sound binding.' },
      { code: 'GOOD', labelTr: 'İyi (Good)', labelEn: 'Good', descriptionTr: 'Kütüphane damgası, ciltte hafif yıpranma veya sararma mevcut.', descriptionEn: 'Complete with age tanning or small spine wear.' },
      { code: 'FAIR', labelTr: 'Kabul Edilebilir (Fair)', labelEn: 'Fair', descriptionTr: 'Metin tam fakat cilt gevşek, lekeli veya yırtıklı.', descriptionEn: 'Reading copy with loose pages or wear.' },
    ],
  },
  plak: {
    categorySlug: 'plak',
    nameTr: 'Plak / Vinil',
    nameEn: 'Vinyl Record',
    icon: 'Disc',
    hasBarcodes: true,
    fields: [
      { key: 'catalogNo', labelTr: 'Katalog No', labelEn: 'Catalog No', type: 'string', placeholderTr: 'Örn: LP-1002' },
      { key: 'artist', labelTr: 'Sanatçı / Grup', labelEn: 'Artist / Band', type: 'string', required: true, placeholderTr: 'Örn: Barış Manço' },
      { key: 'recordLabel', labelTr: 'Plak Şirketi', labelEn: 'Record Label', type: 'string', placeholderTr: 'Örn: Yavuz Plak' },
      { key: 'rpm', labelTr: 'Devir (RPM)', labelEn: 'RPM', type: 'string', placeholderTr: '33 RPM, 45 RPM, 78 RPM Taş Plak' },
      { key: 'format', labelTr: 'Format', labelEn: 'Format', type: 'string', placeholderTr: 'Örn: 12" LP, 7" 45lik, Gatefold' },
    ],
    conditions: [
      { code: 'M', labelTr: 'Mint (M)', labelEn: 'Mint (M)', descriptionTr: 'Açılmamış, kusursuz ses yüzeyi ve kapak.', descriptionEn: 'Perfect in every way, unplayed.' },
      { code: 'NM', labelTr: 'Near Mint (NM)', labelEn: 'Near Mint (NM)', descriptionTr: 'Çiziksiz, dip gürültüsü bulunmayan tertemiz plak.', descriptionEn: 'Nearly perfect, no surface noise.' },
      { code: 'VG_PLUS', labelTr: 'Very Good Plus (VG+)', labelEn: 'Very Good Plus (VG+)', descriptionTr: 'Çok az yüzey çiziği var fakat çalmayı etkilemez.', descriptionEn: 'Minor cosmetic marks that do not affect play.' },
      { code: 'VG', labelTr: 'Very Good (VG)', labelEn: 'Very Good (VG)', descriptionTr: 'Arka planda hafif cızırtı duyulur, kapakta aşınma var.', descriptionEn: 'Surface noise audible in quiet passages.' },
    ],
  },
  film: {
    categorySlug: 'film',
    nameTr: 'Film ve Sinema',
    nameEn: 'Film & Home Video',
    icon: 'Film',
    hasBarcodes: true,
    fields: [
      { key: 'format', labelTr: 'Medya Formatı', labelEn: 'Media Format', type: 'string', required: true, placeholderTr: 'Örn: 4K UHD, Blu-ray Steelbook, VHS, DVD' },
      { key: 'director', labelTr: 'Yönetmen', labelEn: 'Director', type: 'string', placeholderTr: 'Örn: Nuri Bilge Ceylan' },
      { key: 'studio', labelTr: 'Stüdyo / Dağıtımcı', labelEn: 'Studio / Distributor', type: 'string', placeholderTr: 'Örn: Criterion Collection, Warner' },
      { key: 'regionCode', labelTr: 'Bölge Kodu', labelEn: 'Region Code', type: 'string', placeholderTr: 'Örn: Bölge B (Avrupa), Region Free' },
      { key: 'runtime', labelTr: 'Süre (Dakika)', labelEn: 'Runtime (Min)', type: 'number', placeholderTr: 'Örn: 145' },
    ],
    conditions: [
      { code: 'SEALED', labelTr: 'Ambalajında Sıfır', labelEn: 'Brand New Sealed', descriptionTr: 'Fabrika jelatini açılmamış.', descriptionEn: 'Factory sealed in original shrinkwrap.' },
      { code: 'VG', labelTr: 'Çok İyi', labelEn: 'Very Good', descriptionTr: 'Kutu ve disk çiziksiz, kitapçık tam.', descriptionEn: 'Flawless disc and slipcover.' },
      { code: 'GOOD', labelTr: 'İyi', labelEn: 'Good', descriptionTr: 'Kutuda raf izi, diskte hafif yüzeysel temas izi.', descriptionEn: 'Playable without skips, shelf wear on case.' },
    ],
  },
  saat: {
    categorySlug: 'saat',
    nameTr: 'Koleksiyon Saati',
    nameEn: 'Vintage & Luxury Watch',
    icon: 'Watch',
    hasBarcodes: false,
    fields: [
      { key: 'brand', labelTr: 'Marka', labelEn: 'Brand', type: 'string', required: true, placeholderTr: 'Örn: Omega, Seiko, Zenith' },
      { key: 'referenceNo', labelTr: 'Referans Numarası', labelEn: 'Reference Number', type: 'string', placeholderTr: 'Örn: 105.012-66' },
      { key: 'movement', labelTr: 'Mekanizma', labelEn: 'Movement', type: 'string', placeholderTr: 'Örn: Otomatik, Kurmalı, Calibre 321' },
      { key: 'caseDiameter', labelTr: 'Kasa Çapı (mm)', labelEn: 'Case Diameter (mm)', type: 'number', placeholderTr: 'Örn: 42' },
      { key: 'caseMaterial', labelTr: 'Kasa Materyali', labelEn: 'Case Material', type: 'string', placeholderTr: 'Örn: Paslanmaz Çelik, 18K Altın' },
    ],
    conditions: [
      { code: 'NEW', labelTr: 'Sıfır Kutusunda (New)', labelEn: 'New with Box & Papers', descriptionTr: 'Kullanılmamış, garanti belgesi ve orijinal kutusu tam.', descriptionEn: 'Unworn with original box and guarantee.' },
      { code: 'EXCELLENT', labelTr: 'Mükemmel (Excellent)', labelEn: 'Excellent', descriptionTr: 'Polisaj görmemiş veya kusursuz, zaman tutuşu dakik.', descriptionEn: 'Sharp case lines, running accurately.' },
      { code: 'GOOD', labelTr: 'İyi (Good)', labelEn: 'Good', descriptionTr: 'Kasa ve camda günlük kullanımdan kaynaklı çizikler.', descriptionEn: 'Honest wear with intact dial.' },
      { code: 'NEEDS_SERVICE', labelTr: 'Bakım Gerektiren', labelEn: 'Needs Service', descriptionTr: 'Çalışmayan veya yağlanma ihtiyacı olan parça.', descriptionEn: 'Movement requires watchmaker overhaul.' },
    ],
  },
  parfum: {
    categorySlug: 'parfum',
    nameTr: 'Parfüm Şişesi',
    nameEn: 'Vintage Perfume Bottle',
    icon: 'Sparkles',
    hasBarcodes: false,
    fields: [
      { key: 'house', labelTr: 'Parfüm Evi / Marka', labelEn: 'Perfume House', type: 'string', required: true, placeholderTr: 'Örn: Guerlain, Chanel, Lalique' },
      { key: 'volume', labelTr: 'Hacim (ml / oz)', labelEn: 'Volume (ml / oz)', type: 'string', placeholderTr: 'Örn: 100 ml / 3.4 oz' },
      { key: 'concentration', labelTr: 'Konsantrasyon', labelEn: 'Concentration', type: 'string', placeholderTr: 'Örn: Parfum / Extrait, Eau de Toilette' },
      { key: 'bottleDesign', labelTr: 'Şişe Tasarımcısı', labelEn: 'Bottle Designer', type: 'string', placeholderTr: 'Örn: Baccarat kristal, René Lalique' },
      { key: 'vintageBatch', labelTr: 'Dönem / Batch Kodu', labelEn: 'Vintage Era / Batch', type: 'string', placeholderTr: 'Örn: 1970ler formülasyonu' },
    ],
    conditions: [
      { code: 'FULL_BOXED', labelTr: 'Dolu ve Kutulu', labelEn: 'Full with Box', descriptionTr: 'Açılmamış, buharlaşma yok, kutusu sağlam.', descriptionEn: 'Unopened, full level, box intact.' },
      { code: 'PARTIAL', labelTr: 'Kısmi Dolu', labelEn: 'Partially Full', descriptionTr: 'İçerisinde orijinal parfüm bulunan koleksiyonluk şişe.', descriptionEn: 'Partially filled with original juice.' },
      { code: 'EMPTY_DISPLAY', labelTr: 'Boş Vitrin Şişesi', labelEn: 'Empty Display Bottle', descriptionTr: 'Şişesi ve kapağı hasarsız, koleksiyonluk temiz.', descriptionEn: 'Empty bottle, perfect display condition.' },
    ],
  },
  lego: {
    categorySlug: 'lego',
    nameTr: 'LEGO Seti',
    nameEn: 'LEGO Set',
    icon: 'Boxes',
    hasBarcodes: true,
    fields: [
      { key: 'setNumber', labelTr: 'Set Numarası', labelEn: 'Set Number', type: 'string', required: true, placeholderTr: 'Örn: 75192, 10182' },
      { key: 'theme', labelTr: 'Tema', labelEn: 'Theme', type: 'string', placeholderTr: 'Örn: Star Wars, Modular Buildings, Technic' },
      { key: 'pieceCount', labelTr: 'Parça Sayısı', labelEn: 'Piece Count', type: 'number', placeholderTr: 'Örn: 7541' },
      { key: 'minifigCount', labelTr: 'Minifigür Sayısı', labelEn: 'Minifigure Count', type: 'number', placeholderTr: 'Örn: 4' },
    ],
    conditions: [
      { code: 'MISB', labelTr: 'Kutusunda Sıfır Mühürlü (MISB)', labelEn: 'Mint in Sealed Box (MISB)', descriptionTr: 'Orijinal güvenlik bantları açılmamış kusursuz kutu.', descriptionEn: 'Factory sealed box in pristine condition.' },
      { code: 'COMPLETE_BOXED', labelTr: 'Kutulu ve Eksiksiz', labelEn: 'Complete with Box & Manual', descriptionTr: 'Tüm parçaları, minifigürleri ve kılavuzu tam.', descriptionEn: '100% complete with manual and original box.' },
      { code: 'COMPLETE_NO_BOX', labelTr: 'Kutusuz Eksiksiz', labelEn: 'Complete No Box', descriptionTr: 'Kutusu yok fakat parçaları eksiksiz.', descriptionEn: 'All bricks present, manual included, no box.' },
      { code: 'INCOMPLETE', labelTr: 'Eksik Parçalı', labelEn: 'Incomplete', descriptionTr: 'Bazı parçaları veya figürleri noksan.', descriptionEn: 'Missing some parts or figures.' },
    ],
  },
  genel: {
    categorySlug: 'genel',
    nameTr: 'Genel Koleksiyon',
    nameEn: 'General Collectible',
    icon: 'Package',
    hasBarcodes: false,
    fields: [
      { key: 'material', labelTr: 'Materyal', labelEn: 'Material', type: 'string', placeholderTr: 'Örn: Porselen, Ahşap, Bronz' },
      { key: 'dimensions', labelTr: 'Boyutlar', labelEn: 'Dimensions', type: 'string', placeholderTr: 'Örn: 20 x 15 x 8 cm' },
      { key: 'origin', labelTr: 'Menşe', labelEn: 'Origin', type: 'string', placeholderTr: 'Örn: Osmanlı Dönemi, İtalya' },
      { key: 'era', labelTr: 'Dönem / Çağ', labelEn: 'Era / Period', type: 'string', placeholderTr: 'Örn: 19. Yüzyıl, Art Deco' },
    ],
    conditions: [
      { code: 'PRISTINE', labelTr: 'Kusursuz', labelEn: 'Pristine', descriptionTr: 'Zamanın yıpratmadığı mükemmel koruma durumu.', descriptionEn: 'Flawless preservation.' },
      { code: 'VERY_GOOD', labelTr: 'Çok İyi', labelEn: 'Very Good', descriptionTr: 'Yaşına göre son derece diri, hafif patina.', descriptionEn: 'Sound condition with natural age patina.' },
      { code: 'GOOD', labelTr: 'İyi', labelEn: 'Good', descriptionTr: 'Küçük tamir veya hafif aşınma izleri mevcut.', descriptionEn: 'Minor repair or acceptable wear.' },
      { code: 'WORN', labelTr: 'Yıpranmış / Parça', labelEn: 'Worn / Fragment', descriptionTr: 'Belirgin hasarlı veya eksikli.', descriptionEn: 'Distressed or incomplete.' },
    ],
  },
};

export function getCategoryTemplate(categorySlug: string): CategoryTemplateDefinition {
  return INITIAL_CATEGORY_TEMPLATES[categorySlug] ?? INITIAL_CATEGORY_TEMPLATES.genel;
}
