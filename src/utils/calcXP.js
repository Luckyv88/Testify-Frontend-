const MULTIPLIERS = { easy: 1, medium: 1.5, hard: 2 };

export const calcXP = (percentage, difficulty, totalQuestions) => {
  return Math.round((percentage / 100) * (MULTIPLIERS[difficulty] || 1) * 10 * totalQuestions);
};

export const getLevel = (xp) => Math.floor(xp / 500) + 1;
export const getXpToNextLevel = (xp) => 500 - (xp % 500);
export const getXpProgress = (xp) => ((xp % 500) / 500) * 100;
