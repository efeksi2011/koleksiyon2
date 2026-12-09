import { describe, it, expect } from 'vitest';
import {
  evaluateTrust,
  calculateNewTrustScore,
  TRUST_CONSTANTS,
} from '../../src/services/trust/trust-engine';

describe('Aşama 1: Güven Puanı ve Editör Terfi Testleri', () => {
  it('0 puanlı standart üye doğrudan yayınlama yetkisine sahip olmamalıdır', () => {
    const evaluation = evaluateTrust(0, 'MEMBER');
    expect(evaluation.canDirectPublish).toBe(false);
    expect(evaluation.isEditor).toBe(false);
    expect(evaluation.nextTierRemaining).toBe(TRUST_CONSTANTS.EDITOR_THRESHOLD);
  });

  it('50 puan ve üzeri üyeler otomatik olarak doğrudan yayınlayabilmelidir', () => {
    const evaluation = evaluateTrust(55, 'MEMBER');
    expect(evaluation.canDirectPublish).toBe(true);
    expect(evaluation.isEditor).toBe(true);
    expect(evaluation.nextTierRemaining).toBe(0);
    expect(evaluation.statusLabelTr).toBe('Kıdemli Editör');
  });

  it('Rolü ADMIN veya EDITOR olanlar puandan bağımsız doğrudan yayınlayabilmelidir', () => {
    const adminEval = evaluateTrust(0, 'ADMIN');
    expect(adminEval.canDirectPublish).toBe(true);

    const editorEval = evaluateTrust(10, 'EDITOR');
    expect(editorEval.canDirectPublish).toBe(true);
  });

  it('Öneri onaylandığında puan 10 artmalıdır', () => {
    const score = calculateNewTrustScore(20, 'APPROVE');
    expect(score).toBe(30);
  });

  it('Öneri reddedildiğinde puan 5 düşmelidir', () => {
    const score = calculateNewTrustScore(20, 'REJECT');
    expect(score).toBe(15);
  });

  it('Düzenleme geri alındığında (rollback) puan 15 düşmelidir', () => {
    const score = calculateNewTrustScore(20, 'ROLLBACK');
    expect(score).toBe(5);
  });
});
