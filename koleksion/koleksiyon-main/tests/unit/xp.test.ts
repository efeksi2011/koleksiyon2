import { describe, it, expect } from 'vitest';
import {
  DEFAULT_XP_CONFIG,
  awardXp,
  calculateLevel,
  cloneDefaultXpConfig,
  createInitialXpState,
  evaluateBadges,
  updateXpRulePoints,
} from '../../src/services/xp/xp-engine';

describe('XP ve Rozet Sistemi Testleri', () => {
  it('varsayılan XP kuralları beklenen başlangıç değerlerine sahip olmalıdır', () => {
    expect(DEFAULT_XP_CONFIG.FIRST_COLLECTION.points).toBe(50);
    expect(DEFAULT_XP_CONFIG.FIRST_ITEM.points).toBe(10);
    expect(DEFAULT_XP_CONFIG.ADD_ITEM.points).toBe(5);
    expect(DEFAULT_XP_CONFIG.FIRST_COLLECTION_COMPLETE.points).toBe(100);
    expect(DEFAULT_XP_CONFIG.APPROVED_SUGGESTION.points).toBe(25);
  });

  it('tek seferlik XP etkinlikleri yalnızca bir kez puan kazandırmalıdır', () => {
    let state = createInitialXpState();
    const first = awardXp(state, 'FIRST_COLLECTION', DEFAULT_XP_CONFIG);
    expect(first.awardedPoints).toBe(50);
    expect(first.nextState.totalXp).toBe(50);

    const second = awardXp(first.nextState, 'FIRST_COLLECTION', DEFAULT_XP_CONFIG);
    expect(second.awardedPoints).toBe(0);
    expect(second.nextState.totalXp).toBe(50);
  });

  it('tekrarlanabilir XP etkinlikleri her seferinde puan kazandırmalıdır', () => {
    let state = createInitialXpState();
    state = awardXp(state, 'ADD_ITEM', DEFAULT_XP_CONFIG).nextState;
    state = awardXp(state, 'ADD_ITEM', DEFAULT_XP_CONFIG).nextState;
    state = awardXp(state, 'APPROVED_SUGGESTION', DEFAULT_XP_CONFIG).nextState;
    expect(state.totalXp).toBe(35);
    expect(state.events).toHaveLength(3);
  });

  it('yönetilebilir XP değerleri güncellendiğinde yeni kazanımlar güncel değeri kullanmalıdır', () => {
    const customConfig = updateXpRulePoints(cloneDefaultXpConfig(), 'ADD_ITEM', 15);
    expect(customConfig.ADD_ITEM.points).toBe(15);

    const res = awardXp(createInitialXpState(), 'ADD_ITEM', customConfig);
    expect(res.awardedPoints).toBe(15);
    expect(res.nextState.totalXp).toBe(15);
  });

  it('seviye ve rozet hesaplaması doğru çalışmalıdır', () => {
    const level = calculateLevel(160);
    expect(level.level).toBe(2);
    expect(level.currentLevelXp).toBe(60);
    expect(level.titleTr).toBe('Meraklı Kaşif');

    const badges = evaluateBadges({
      collectionCount: 1,
      itemCount: 5,
      completedCollectionCount: 1,
      approvedSuggestionCount: 1,
      totalXp: 190,
    });
    expect(badges.every((b) => b.earned)).toBe(true);
  });
});
