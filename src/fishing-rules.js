export const FISH = {
  goldfish: { name: '햇살 금붕어', group: '흔함', min: 8, max: 19, pulls: 3, period: 3.8 },
  minnow: { name: '민트 송사리', group: '흔함', min: 5, max: 13, pulls: 3, period: 3.6 },
  perch: { name: '산호 줄무늬 물고기', group: '가끔 만남', min: 13, max: 25, pulls: 3, period: 3.4 },
  carp: { name: '별빛 잉어', group: '가끔 만남', min: 20, max: 39, pulls: 4, period: 3.4 },
  puffer: { name: '구름 복어', group: '드묾', min: 12, max: 26, pulls: 4, period: 3.1 },
  trout: { name: '무지개 송어', group: '드묾', min: 24, max: 46, pulls: 4, period: 3.0 },
};

export const DEFAULT_FISHING_SPOT = 'lily';
export const FISHING_SPOTS = {
  lily: {
    name: '수련 옆', hint: '햇살 금붕어와 민트 송사리가 자주 와요.', x: 26, y: 68,
    weights: { goldfish: 43, minnow: 35, perch: 11, carp: 6, puffer: 4, trout: 1 },
  },
  falls: {
    name: '폭포 아래', hint: '산호 줄무늬 물고기와 무지개 송어를 만나기 좋아요.', x: 31, y: 36,
    weights: { goldfish: 12, minnow: 24, perch: 35, carp: 6, puffer: 8, trout: 15 },
  },
  deep: {
    name: '연못 가운데', hint: '별빛 잉어와 구름 복어를 만나기 좋아요.', x: 56, y: 51,
    weights: { goldfish: 10, minnow: 14, perch: 18, carp: 31, puffer: 23, trout: 4 },
  },
};

export const BITE_SECONDS = 2.9;
export const REEL_PAUSE = .38;
const pullCenters = [.52, .34, .66, .44];
const goldHalfWidth = .07;

export function makeCast(random = Math.random, spot = DEFAULT_FISHING_SPOT) {
  const weights = FISHING_SPOTS[spot].weights;
  let chance = random() * Object.values(weights).reduce((sum, weight) => sum + weight, 0);
  const kind = Object.keys(weights).find(key => (chance -= weights[key]) < 0) ?? 'goldfish';
  const fish = FISH[kind];
  return {
    phase: 'waiting', kind, length: fish.min + Math.floor(random() * (fish.max - fish.min + 1)),
    wait: 1.35 + random() * 1.5, elapsed: 0, pulls: 0, pullsBeforeTap: 0, cooldown: 0, result: '',
    goldStreak: 0, combos: 0,
  };
}

export function reelGauge(round) {
  const fish = FISH[round.kind];
  const center = pullCenters[round.pulls % pullCenters.length];
  const half = fish.group === '흔함' ? .18 : .15;
  const marker = .5 + Math.sin(round.elapsed / fish.period * 2 * Math.PI - Math.PI / 2) * .43;
  const offset = Math.abs(marker - center);
  return {
    marker, left: center - half, right: center + half, inBand: offset <= half,
    goldLeft: center - goldHalfWidth, goldRight: center + goldHalfWidth, inGold: offset <= goldHalfWidth,
  };
}

export function tickFishing(round, delta) {
  if (round.phase === 'ready' || round.phase === 'escaped' || round.phase === 'caught') return false;
  round.elapsed += delta;
  if (round.phase === 'waiting' && round.elapsed >= round.wait) {
    round.phase = 'bite';
    round.elapsed = 0;
    return true;
  }
  if (round.phase === 'bite' && round.elapsed >= BITE_SECONDS) {
    round.phase = 'escaped';
    return true;
  }
  if (round.cooldown > 0) {
    round.cooldown = Math.max(0, round.cooldown - delta);
    return round.cooldown === 0;
  }
  return false;
}

export function hookFish(round) {
  if (round.phase !== 'bite') return false;
  round.phase = 'reeling';
  round.elapsed = 0;
  return true;
}

export function reelFish(round) {
  if (round.phase !== 'reeling' || round.cooldown > 0) return false;
  const timing = reelGauge(round);
  round.pullsBeforeTap = round.pulls;
  if (!timing.inBand) {
    round.goldStreak = 0;
    round.result = 'miss';
    round.cooldown = .55;
    return true;
  }

  round.goldStreak = timing.inGold ? round.goldStreak + 1 : 0;
  const combo = round.goldStreak === 2;
  if (combo) {
    round.goldStreak = 0;
    round.combos++;
  }
  const finish = FISH[round.kind].pulls;
  round.pulls = Math.min(finish, round.pulls + (combo ? 2 : 1));
  round.result = combo ? 'combo' : timing.inGold ? 'gold' : 'good';
  if (round.pulls === finish) round.phase = 'caught';
  else round.cooldown = REEL_PAUSE;
  return true;
}

export function recordFish(state, kind, length) {
  if (!Object.hasOwn(FISH, kind) || !Number.isInteger(length) || length < FISH[kind].min || length > FISH[kind].max) return false;
  const log = state.fishLog ??= {};
  const previous = log[kind];
  log[kind] = { count: Math.min((previous?.count ?? 0) + 1, Number.MAX_SAFE_INTEGER), longest: Math.max(previous?.longest ?? 0, length) };
  return true;
}

export function fishingGoals(log) {
  const catches = Object.values(log).reduce((total, entry) => total + entry.count, 0);
  const species = Object.keys(log).length;
  const goals = [
    { name: '첫 낚시 성공', value: catches, target: 1, unit: '마리' },
    { name: '연못 탐험가', value: species, target: 3, unit: '종' },
    { name: '부지런한 낚시꾼', value: catches, target: 10, unit: '마리' },
    { name: '물고기 박사', value: species, target: Object.keys(FISH).length, unit: '종' },
  ];
  return goals.map(goal => ({ ...goal, done: goal.value >= goal.target }));
}
