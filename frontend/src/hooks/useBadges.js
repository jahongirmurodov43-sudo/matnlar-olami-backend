import { useMemo } from 'react';

// Yutuq nomlari va tavsiflari tarjima fayllarida: badges.<id>.label / badges.<id>.desc
export const BADGES = [
  { id: 'first_read',  icon: '📖', condition: (r) => r.length >= 1 },
  { id: 'read_5',      icon: '⭐', condition: (r) => r.length >= 5 },
  { id: 'read_10',     icon: '🌟', condition: (r) => r.length >= 10 },
  { id: 'read_25',     icon: '🏆', condition: (r) => r.length >= 25 },
  { id: 'streak_3',    icon: '🔥', condition: (r, s) => s >= 3 },
  { id: 'streak_7',    icon: '💫', condition: (r, s) => s >= 7 },
  { id: 'streak_30',   icon: '🚀', condition: (r, s) => s >= 30 },
  { id: 'favorites_3', icon: '❤️', condition: (r, s, f) => f >= 3 },
  { id: 'all_grade1',  icon: '1️⃣', condition: (r, s, f, counts) => counts[1] > 0 && r.filter(id => id.startsWith('1')).length >= counts[1] },
];

export function useBadges(readIds = [], streak = 0, favCount = 0, gradeCounts = {}) {
  const earned = useMemo(() =>
    BADGES.filter(b => b.condition(readIds, streak, favCount, gradeCounts)),
    [readIds, streak, favCount]
  );
  return { earned, all: BADGES };
}
