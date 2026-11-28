export const WINTER_HELPERS = 3;

export const WINTER_STAGES = [
  { name: '첫눈', heat: 38, seats: 6, seconds: 12, reward: { aether: 24, renown: 2 } },
  { name: '눈바람', heat: 58, seats: 8, seconds: 18, reward: { aether: 42, renown: 4 } },
  { name: '마지막 한파', heat: 81, seats: 10, seconds: 24, reward: { aether: 72, renown: 7 } },
];

export const WINTER_ITEMS = {
  fuel: { max: 3, gain: 14, cost: { ember: 25 } },
  hearth: { max: 3, gain: 16, costByLevel: [{ ember: 90, aether: 25 }, { ember: 135, aether: 50 }] },
  blankets: { max: 2, gain: 2, cost: { aether: 24 } },
};

export function winterCost(key, value) {
  const item = WINTER_ITEMS[key];
  return item.cost ?? item.costByLevel?.[value - 1];
}

export function winterForecast(plan, now = Date.now()) {
  if (!plan) return { phase: 'intro' };
  const stage = WINTER_STAGES[plan.stage];
  if (!stage) return { phase: 'finished' };
  const heat = 25 + WINTER_ITEMS.hearth.gain * (plan.hearth - 1) + WINTER_ITEMS.fuel.gain * plan.fuel + plan.helpers * 7;
  const seats = 2 + (WINTER_HELPERS - plan.helpers + plan.blankets) * WINTER_ITEMS.blankets.gain;
  const remaining = Math.min(stage.seconds, Math.max(0, (plan.end - now) / 1000));
  const phase = plan.end === null ? 'prepare' : remaining > 0 ? 'storm' : 'reward';
  return { stage, phase, heat, seats, remaining, ready: heat >= stage.heat && seats >= stage.seats };
}
