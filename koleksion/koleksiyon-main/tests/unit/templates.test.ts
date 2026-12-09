import { describe, it, expect } from 'vitest';
import {
  INITIAL_CATEGORY_TEMPLATES,
  getCategoryTemplate,
} from '../../src/config/category-templates';
import { validateCustomFields } from '../../src/services/catalog/catalog-engine';

describe('Aşama 1: Kategori Şablonları ve Doğrulama Testleri', () => {
  it('Şartnamede belirtilen tüm kategoriler tanımlı olmalıdır', () => {
    const requiredCategories = ['pul', 'para', 'kart', 'kitap', 'plak', 'film', 'saat', 'parfum', 'lego', 'genel'];
    for (const cat of requiredCategories) {
      expect(INITIAL_CATEGORY_TEMPLATES[cat]).toBeDefined();
    }
  });

  it('Pul şablonunda dişleme, filigran, basım yöntemi, seri ve nominal değer bulunmalıdır', () => {
    const pul = INITIAL_CATEGORY_TEMPLATES.pul;
    const keys = pul.fields.map((f) => f.key);
    expect(keys).toContain('perforation');
    expect(keys).toContain('watermark');
    expect(keys).toContain('printMethod');
    expect(keys).toContain('series');
    expect(keys).toContain('faceValue');
  });

  it('Para şablonunda metal, çap, ağırlık, darphane, tiraj ve kenar tipi bulunmalıdır', () => {
    const para = INITIAL_CATEGORY_TEMPLATES.para;
    const keys = para.fields.map((f) => f.key);
    expect(keys).toContain('metal');
    expect(keys).toContain('diameter');
    expect(keys).toContain('weight');
    expect(keys).toContain('mint');
    expect(keys).toContain('mintage');
    expect(keys).toContain('edgeType');
  });

  it('Kart şablonunda seri, numara, baskı/edisyon, nadirlik ve dil bulunmalıdır', () => {
    const kart = INITIAL_CATEGORY_TEMPLATES.kart;
    const keys = kart.fields.map((f) => f.key);
    expect(keys).toContain('series');
    expect(keys).toContain('number');
    expect(keys).toContain('edition');
    expect(keys).toContain('rarity');
    expect(keys).toContain('language');
  });

  it('Tanımlı olmayan kategoriler için "genel" şablon dönmelidir', () => {
    const template = getCategoryTemplate('bilinmeyen_kategori');
    expect(template.categorySlug).toBe('genel');
  });

  it('Zorunlu alanlar doldurulmadığında doğrulama hatası vermelidir', () => {
    const result = validateCustomFields('pul', { perforation: '11x12' });
    expect(result.isValid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors.some((e) => e.includes('Nominal Değer'))).toBe(true);
  });

  it('Tüm zorunlu alanlar sağlandığında doğrulama başarılı olmalıdır', () => {
    const result = validateCustomFields('pul', {
      perforation: '11½ x 12',
      faceValue: '20 Kuruş',
    });
    expect(result.isValid).toBe(true);
    expect(result.errors.length).toBe(0);
  });
});
