import { NEW_HEROES } from './hero-catalog.js';

const levels = [0, 40, 110, 200, 320];

export const HERO_GROWTH = {
  maxLevel: levels.length, maxXp: levels.at(-1),
  practiceCost: { aether: 60 }, practiceXp: 20,
};

export const DEFAULT_HERO = 'lumi';
export const HERO_PARTY_LIMIT = 3;
export const HEROES = {
  lumi: {
    name: '루미', title: '햇살 수호자', art: 'hero-lumi', job: 'knight', specialty: '보호', role: '앞줄 보호',
    description: '해바라기 방패로 친구를 지키는 든든한 수호자예요.',
    cost: {}, hp: 180, damage: 30, range: 1.1, speed: 1.02, defense: 45,
    spells: { shield: 1, bloom: 2, heal: 3 },
  },
  miru: {
    name: '미루', title: '바람길 안내자', art: 'hero-miru', job: 'mage', specialty: '기동', role: '멀리서 공격',
    description: '바람개비를 돌려 멀리 있는 목표에 별바람을 보내요.',
    cost: { ember: 160 }, hp: 135, damage: 34, range: 2.55, speed: 1.33, defense: 30,
    spells: { bloom: 1, lull: 2, shield: 4 },
  },
  naru: {
    name: '나루', title: '물결 길잡이', art: 'hero-naru', job: 'healer', specialty: '회복', role: '회복과 지원',
    description: '물방울 지팡이로 친구와 마을을 돌보는 길잡이예요.',
    cost: { aether: 140 }, hp: 158, damage: 24, range: 1.9, speed: 1.11, defense: 52,
    spells: { heal: 1, lull: 2, shield: 3 },
  },
  ...NEW_HEROES,
};

export const SPELLS = {
  shield: { name: '햇살 방패', icon: '☀', cost: { ember: 65 }, radius: 2.7, duration: 6,
    raid: '근처 친구가 받는 피해를 6초 동안 절반으로 줄여요.',
    defense: '햇살 성과 근처 건물이 받는 피해를 6초 동안 절반으로 줄여요.' },
  bloom: { name: '별꽃 소나기', icon: '✦', cost: { ember: 75 }, radius: 3.1,
    raid: '영웅 가까이에 있는 상대 건물과 수비병에게 별꽃을 보내요.',
    defense: '햇살 성 가까이에 온 연습 상대에게 별꽃을 보내요.' },
  heal: { name: '수호의 빛', icon: '✚', cost: { aether: 85 }, radius: 2.7,
    raid: '영웅과 근처 친구의 체력을 회복해요.',
    defense: '햇살 성과 근처 건물의 체력을 회복해요.' },
  lull: { name: '고요한 물결', icon: '≈', cost: { aether: 80 }, radius: 3.6, duration: 5,
    raid: '영웅 근처의 상대 방어 건물과 수비병의 공격을 5초 동안 멈춰요.',
    defense: '햇살 성 근처에 온 연습 상대의 공격을 5초 동안 늦춰요.' },
};

export function heroRecord(state, id) {
  return state.heroes?.[id] ?? (id === DEFAULT_HERO ? state.hero : undefined);
}

export function activeHeroId(state) {
  return state.activeHero ?? Object.keys(HEROES).find(id => heroRecord(state, id));
}

export function heroParty(state) {
  const leader = activeHeroId(state);
  return leader ? [leader, ...(state.heroSupport ?? [])] : [];
}

export function battleHeroSlots(battle) {
  return battle?.heroTeam ?? (battle?.heroLevel ? [battle] : []);
}

export function heroDeploymentSlot(kind) {
  if (kind === 'hero') return 0;
  if (typeof kind !== 'string') return;
  const match = /^hero:([0-9])$/.exec(kind);
  if (match && Number(match[1]) < HERO_PARTY_LIMIT) return Number(match[1]);
}

export function heroStats(level, id = DEFAULT_HERO) {
  const hero = HEROES[id];
  const steps = level - 1;
  return {
    hp: hero.hp + steps * 32, damage: hero.damage + steps * 7,
    range: hero.range, speed: hero.speed,
    defense: hero.defense + steps * 12,
  };
}

export function heroProgress(hero, id = DEFAULT_HERO) {
  const xp = hero?.xp ?? 0;
  const index = levels.findLastIndex(threshold => xp >= threshold);
  const level = index + 1;
  const current = levels[index];
  return { level, xp: xp - current, goal: (levels[index + 1] ?? current) - current, ...heroStats(level, id) };
}

export function learnedSpells(hero, id) {
  if (!hero) return [];
  return hero.spells ?? (id === DEFAULT_HERO && hero.xp >= levels[2] ? ['heal'] : []);
}

export function spellCost(id, spell) {
  return HEROES[id].spells[spell] === 1 ? {} : SPELLS[spell].cost;
}

export function battleSpellBook(battle) {
  return battle.spellBook ?? (battle.heroLevel >= 3 ? ['heal'] : []);
}

export function battleSpellUsed(battle, spell) {
  return battle.spellsUsed?.includes(spell) || (spell === 'heal' && battle.heroSkillUsed === true);
}

export function awardHeroXp(hero, xp) {
  const gained = Math.min(xp, HERO_GROWTH.maxXp - hero.xp);
  hero.xp += gained;
  return gained;
}
