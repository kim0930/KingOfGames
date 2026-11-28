export const ONLINE_SECONDS = 65;
export const ONLINE_STEP = .05;
export const ONLINE_ATTEMPT_LIMIT = 3;
export const ONLINE_RULES_VERSION = 3;

export function isOnlineBattle(battle) {
  return battle?.mode === 'multiplayer' || battle?.mode === 'weekend';
}

const hour = 3_600_000;
const week = hour * 24 * 7;
const korea = hour * 9;
const firstFriday = Date.UTC(1970, 0, 2, 18);

export function weekendPeriod(now) {
  const koreanTime = now + korea;
  const start = firstFriday + Math.floor((koreanTime - firstFriday) / week) * week - korea;
  const end = start + 54 * hour;
  return { start, end, open: now < end, next: start + week };
}
