export const TRUST_CONSTANTS = {
  POINTS_APPROVAL: 10,
  POINTS_REJECTION: -5,
  POINTS_ROLLBACK: -15,
  EDITOR_THRESHOLD: 50,
};

export interface TrustEvaluation {
  currentScore: number;
  isEditor: boolean;
  canDirectPublish: boolean;
  nextTierRemaining: number;
  statusLabelTr: string;
  statusLabelEn: string;
}

export function evaluateTrust(score: number, role: 'VISITOR' | 'MEMBER' | 'EDITOR' | 'ADMIN'): TrustEvaluation {
  const isPrivilegedRole = role === 'EDITOR' || role === 'ADMIN';
  const qualifiesByScore = score >= TRUST_CONSTANTS.EDITOR_THRESHOLD;
  const canDirectPublish = isPrivilegedRole || qualifiesByScore;

  let nextTierRemaining = 0;
  if (!canDirectPublish) {
    nextTierRemaining = Math.max(0, TRUST_CONSTANTS.EDITOR_THRESHOLD - score);
  }

  let statusLabelTr = 'Koleksiyoner Üye';
  let statusLabelEn = 'Collector Member';

  if (role === 'ADMIN') {
    statusLabelTr = 'Yönetici';
    statusLabelEn = 'Administrator';
  } else if (canDirectPublish) {
    statusLabelTr = 'Kıdemli Editör';
    statusLabelEn = 'Senior Editor';
  }

  return {
    currentScore: score,
    isEditor: canDirectPublish,
    canDirectPublish,
    nextTierRemaining,
    statusLabelTr,
    statusLabelEn,
  };
}

export function calculateNewTrustScore(
  currentScore: number,
  event: 'APPROVE' | 'REJECT' | 'ROLLBACK'
): number {
  let delta = 0;
  switch (event) {
    case 'APPROVE':
      delta = TRUST_CONSTANTS.POINTS_APPROVAL;
      break;
    case 'REJECT':
      delta = TRUST_CONSTANTS.POINTS_REJECTION;
      break;
    case 'ROLLBACK':
      delta = TRUST_CONSTANTS.POINTS_ROLLBACK;
      break;
  }

  // Güven puanı eksiye düşebilir (hatalı veya kötü niyetli öneri yapanlar)
  return currentScore + delta;
}
