import { describe, it, expect } from 'vitest';
import {
  DEFAULT_XP_CONFIG,
  awardXp,
  calculateConsecutiveLoginDays,
  calculateLevel,
  cloneDefaultXpConfig,
  createInitialXpState,
  detectNewlyEarnedBadges,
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

  it('seviye ve 10 rozetlik başarı değerlendirmesi doğru çalışmalıdır', () => {
    expect(calculateLevel(0).titleTr).toBe('Acemi Koleksiyoner');

    const level = calculateLevel(160);
    expect(level.level).toBe(2);
    expect(level.currentLevelXp).toBe(60);
    expect(level.titleTr).toBe('Meraklı Koleksiyoner');

    expect(calculateLevel(200).titleTr).toBe('Tutkulu Koleksiyoner');
    expect(calculateLevel(300).titleTr).toBe('Deneyimli Koleksiyoner');
    expect(calculateLevel(400).titleTr).toBe('Uzman Koleksiyoner');
    expect(calculateLevel(500).titleTr).toBe('Usta Koleksiyoner');
    expect(calculateLevel(600).titleTr).toBe('Koleksiyon Üstadı');
    expect(calculateLevel(700).titleTr).toBe('Efsanevi Koleksiyoner');
    expect(calculateLevel(1200).titleTr).toBe('Efsanevi Koleksiyoner');

    const partialBadges = evaluateBadges({
      collectionCount: 1,
      itemCount: 2,
      distinctCategoryCount: 1,
      completedCollectionCount: 0,
      submittedSuggestionCount: 0,
      approvedSuggestionCount: 0,
      loginDaysCount: 1,
      consecutiveLoginDays: 1,
      trustScore: 65,
      isRegistered: true,
      totalXp: 65,
    });
    expect(partialBadges).toHaveLength(12);
    expect(partialBadges.every((b) => b.xpReward > 0)).toBe(true);
    expect(partialBadges.find((b) => b.nameTr === 'İlk Adım')?.earned).toBe(true);
    expect(partialBadges.find((b) => b.nameTr === 'Yeni Üye')?.earned).toBe(true);
    expect(partialBadges.find((b) => b.nameTr === 'Koleksiyoncu')?.earned).toBe(false);
    expect(partialBadges.find((b) => b.nameTr === 'Sürekli Kullanıcı')?.earned).toBe(false);
    expect(partialBadges.find((b) => b.nameTr === 'Güvenilir')?.earned).toBe(false);

    const streak = calculateConsecutiveLoginDays([
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
      '2026-12-06',
      '2026-12-07',
      '2026-12-08',
      '2026-12-09',
      '2026-12-10',
    ]);
    expect(streak).toBe(10);

    const allEarnedBadges = evaluateBadges({
      collectionCount: 5,
      itemCount: 100,
      distinctCategoryCount: 5,
      completedCollectionCount: 1,
      submittedSuggestionCount: 1,
      approvedSuggestionCount: 1,
      loginDaysCount: 10,
      consecutiveLoginDays: streak,
      trustScore: 100,
      isRegistered: true,
      totalXp: 500,
    });
    expect(allEarnedBadges.every((b) => b.earned)).toBe(true);

    const newlyUnlocked = detectNewlyEarnedBadges(partialBadges, allEarnedBadges);
    expect(newlyUnlocked.length).toBe(10);
  });
});
