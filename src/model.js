import { BUILDINGS, DEFENSE_DRILL, GRID_SIZE, MISSIONS, raidSite, TREASURE_RAID, UNITS, VILLAGE_EXPANSIONS, villageBounds } from './data.js';
import { isOnlineBattle, ONLINE_SECONDS } from './online-rules.js';
import { MATH_MODES } from './arcade-rules.js';
import { dailyMissionList, recordDailyProgress } from './daily-missions.js';
import { attemptMedals, hasTreasureMap, QUAKE_QUEST, raidMedals, recordAdventure, RECRUIT_LETTERS_REQUIRED, recruitLetterCount } from './adventure.js';
import { garrisonDamage, garrisonHp, garrisonLimit, raidGarrison, villageGarrison } from './garrison.js';
import { MAX_PET_BOND, PET_CARE, PET_NAME_PATTERN, petDay, petTrick, PRACTICE_FIELDS, PRACTICE_UNITS_PER_KIND, SHELTER_ANIMALS } from './facilities.js';
import { activeHeroId, awardHeroXp, battleHeroSlots, battleSpellBook, battleSpellUsed, DEFAULT_HERO, HEROES, HERO_GROWTH,
  HERO_PARTY_LIMIT, heroDeploymentSlot, heroParty, heroProgress, heroRecord, heroStats, learnedSpells, SPELLS, spellCost } from './hero.js';
import { HERO_SKILLS, SIGNATURE_LEVEL, signatureStats } from './hero-skills.js';
import { WINTER_HELPERS, WINTER_ITEMS, winterCost, winterForecast } from './winter-rules.js';

const minute = 60_000;
const workSlots = 2;
const maxLevel = 5;

export class GameRule extends Error {}

function requireRule(condition, message) {
  if (!condition) throw new GameRule(message);
}

export function newGame(now = Date.now()) {
  const seed = [
    ['keep', 4, 4], ['foundry', 2, 4], ['siphon', 6, 4], ['lodge', 4, 6],
    ['tower', 4, 2], ['tower', 7, 6], ['vault', 3, 6], ['cistern', 6, 2],
    ['foundry', 5, 7], ['arcade', 3, 7],
  ];
  return {
    version: 1, expansion: 0, resources: { ember: 875, aether: 520, renown: 0 }, nextId: seed.length + 1,
    buildings: seed.map(([kind, x, y], index) => ({
      id: index + 1, kind, x, y, level: 1, job: null,
      stored: kind === 'foundry' ? 84 : kind === 'siphon' ? 65 : 0,
    })),
    troops: { sentinel: 5, weaver: 3, beetle: 0, fox: 0, golem: 0 }, queue: [],
    progress: { harvested: 0, built: 0, trained: 0, wins: 0 },
    claimed: [], victories: [], drillCleared: false, economyAt: now, battle: null,
  };
}

export function ensureArcade(state) {
  if (state.buildings.some(building => building.kind === 'arcade')) return false;
  const { min, max } = villageBounds(state.expansion);
  let site = null;
  let distance = Infinity;
  for (let y = min; y <= max; y++) {
    for (let x = min; x <= max; x++) {
      const gap = Math.abs(x - 3) + Math.abs(y - 7);
      if (gap >= distance || tileAt(state, x, y) || defenseAt(state, x, y)) continue;
      site = { x, y };
      distance = gap;
    }
  }
  if (!site) return false;
  state.buildings.push({ id: state.nextId++, kind: 'arcade', ...site, level: 1, stored: 0, job: null });
  return true;
}

export function recordMultiplication(state, mode, elapsed) {
  if (!Object.hasOwn(MATH_MODES, mode) || !Number.isSafeInteger(elapsed) || elapsed < 100) return false;
  const records = state.arcadeRecords ??= {};
  if (records[mode] !== undefined && records[mode] <= elapsed) return false;
  records[mode] = elapsed;
  return true;
}

export function keepLevel(state) {
  return state.buildings.find(building => building.kind === 'keep').level;
}

export function capacity(state, resource) {
  if (resource === 'renown') return Infinity;
  const storage = state.buildings
    .filter(building => BUILDINGS[building.kind].capacity === resource)
    .reduce((total, building) => total + building.level * 450, 0);
  return 1050 + storage + (keepLevel(state) - 1) * 200;
}

export function crewUsed(state) {
  return state.buildings.filter(building => building.job).length;
}

export function crewLimit() {
  return workSlots;
}

export function troopCount(state) {
  return Object.values(state.troops).reduce((sum, count) => sum + count, 0);
}

export function troopLimit(state) {
  return 6 + (state.buildings.find(building => building.kind === 'lodge')?.level || 0) * 6;
}

export function productionRate(building) {
  return BUILDINGS[building.kind].rate * (1 + (building.level - 1) * 0.52);
}

export function productionCap(building) {
  return Math.ceil(productionRate(building) * 8);
}

export function reward(state, amounts) {
  return Object.fromEntries(Object.entries(amounts).map(([resource, amount]) => {
    const added = Math.max(0, Math.min(amount, capacity(state, resource) - state.resources[resource]));
    state.resources[resource] += added;
    return [resource, added];
  }));
}

export function completeQuakeQuest(state) {
  if (state.battle || state.adventure?.quakeQuest) return null;
  const firstQuiz = recordAdventure(state, 'quiz');
  state.adventure.quakeQuest = 'clue';
  reward(state, QUAKE_QUEST.reward);
  return { firstQuiz };
}

export function openQuakeChest(state, entrance) {
  if (state.battle || state.adventure?.quakeQuest !== 'clue' || entrance !== 'b') return false;
  state.adventure.quakeQuest = 'chest-open';
  return true;
}

export function quakeChestFits(state) {
  return Object.entries(QUAKE_QUEST.chest).every(([resource, amount]) => capacity(state, resource) - state.resources[resource] >= amount);
}

export function claimQuakeChest(state) {
  if (state.battle || state.adventure?.quakeQuest !== 'chest-open' || !quakeChestFits(state)) return false;
  reward(state, QUAKE_QUEST.chest);
  state.adventure.quakeQuest = 'claimed';
  return true;
}

export function canAfford(state, cost) {
  return Object.entries(cost).every(([resource, amount]) => state.resources[resource] >= amount);
}

function pay(state, cost) {
  requireRule(canAfford(state, cost), '자원이 부족합니다.');
  for (const [resource, amount] of Object.entries(cost)) state.resources[resource] -= amount;
}

export function openWinter(state) {
  requireRule(!state.battle && !state.winter, '이미 겨울 준비를 시작했어요.');
  state.winter = { stage: 0, hearth: 1, fuel: 0, blankets: 0, helpers: 1, end: null };
}

function winterPreparation(state) {
  const plan = state.winter;
  requireRule(!state.battle && winterForecast(plan).phase === 'prepare', '준비 시간에 바꿀 수 있어요.');
  return plan;
}

export function prepareWinter(state, item) {
  const plan = winterPreparation(state);
  requireRule(Object.hasOwn(WINTER_ITEMS, item) && plan[item] < WINTER_ITEMS[item].max, '이미 충분히 준비했어요.');
  pay(state, winterCost(item, plan[item]));
  plan[item]++;
}

export function placeWinterHelpers(state, helpers) {
  const plan = winterPreparation(state);
  requireRule(Number.isInteger(helpers) && helpers >= 0 && helpers <= WINTER_HELPERS, '주민 수를 다시 골라 주세요.');
  plan.helpers = helpers;
}

export function startWinterStorm(state, now = Date.now()) {
  const plan = winterPreparation(state);
  const forecast = winterForecast(plan, now);
  requireRule(forecast.ready, '목표 온기와 쉼터 자리를 채워 주세요.');
  plan.end = now + forecast.stage.seconds * 1000;
}

export function claimWinterStage(state, now = Date.now()) {
  const forecast = winterForecast(state.winter, now);
  requireRule(!state.battle && forecast.phase === 'reward' && forecast.ready, '눈바람이 지나간 뒤 선물을 받을 수 있어요.');
  const added = reward(state, forecast.stage.reward);
  state.winter.stage++;
  state.winter.fuel = 0;
  state.winter.end = null;
  return added;
}

export function tickVillage(state, now = Date.now()) {
  const from = state.economyAt;
  if (now <= from) return;
  for (const building of state.buildings) {
    const definition = BUILDINGS[building.kind];
    const end = building.job?.end;
    const finished = end && end <= now;
    if (definition.resource && building.level > 0) {
      const before = finished ? Math.max(from, end) : now;
      building.stored = Math.min(productionCap(building),
        building.stored + productionRate(building) * (before - from) / minute);
    }
    if (finished) {
      if (building.level === 0) state.progress.built++;
      building.level++;
      building.job = null;
      if (definition.resource) {
        building.stored = Math.min(productionCap(building),
          building.stored + productionRate(building) * (now - Math.max(from, end)) / minute);
      }
    }
  }
  while (state.queue[0]?.end <= now) {
    const { kind } = state.queue.shift();
    state.troops[kind] = (state.troops[kind] ?? 0) + 1;
    state.progress.trained++;
  }
  state.economyAt = now;
}

export function tileAt(state, x, y) {
  return state.buildings.find(building => building.x === x && building.y === y);
}

export function insideBoard(x, y, expansion = 0) {
  const { min, max } = villageBounds(expansion);
  return Number.isInteger(x) && Number.isInteger(y) && x >= min && y >= min && x <= max && y <= max;
}

export function defenseAt(state, x, y, except) {
  return state.defenseLineup?.some((unit, index) => index !== except && unit.x === x && unit.y === y);
}

export function availableDefenders(state, kind) {
  const assigned = state.defenseLineup?.filter(unit => unit.kind === kind).length ?? 0;
  return Math.max(0, (state.troops[kind] ?? 0) - assigned);
}

export function setDefensePosition(state, x, y, { kind, index }) {
  requireRule(!state.battle, '전투를 마친 뒤 수비대를 편성해 주세요.');
  requireRule(insideBoard(x, y, state.expansion) && !tileAt(state, x, y) && !defenseAt(state, x, y, index),
    '건물과 다른 수비병이 없는 칸을 선택해 주세요.');
  if (index !== undefined) {
    const unit = state.defenseLineup?.[index];
    requireRule(unit, '옮길 수비병을 다시 골라 주세요.');
    unit.x = x;
    unit.y = y;
    return;
  }
  const level = keepLevel(state);
  requireRule(Object.hasOwn(UNITS, kind) && level >= (UNITS[kind].unlock ?? 1) && availableDefenders(state, kind),
    '이 병사를 수비대에 추가하려면 더 훈련해 주세요.');
  requireRule((state.defenseLineup?.length ?? 0) < garrisonLimit(level), '수비대에 빈자리가 없어요.');
  (state.defenseLineup ??= []).push({ kind, x, y });
}

export function removeDefender(state, index) {
  requireRule(!state.battle && state.defenseLineup?.[index], '빼려는 수비병을 다시 골라 주세요.');
  state.defenseLineup.splice(index, 1);
}

export function resetDefenseLineup(state) {
  requireRule(!state.battle, '전투를 마친 뒤 수비대를 편성해 주세요.');
  delete state.defenseLineup;
}

export function buildingLimit(state, kind) {
  const limit = BUILDINGS[kind].max;
  return limit > 1 ? limit + (state.expansion ?? 0) : limit;
}

export function facilityReady(state, kind) {
  return state.buildings.some(building => building.kind === kind && building.level > 0);
}

export function adoptPet(state, kind, now = Date.now()) {
  requireRule(!state.battle && facilityReady(state, 'shelter') && state.adventure?.treasureCleared,
    '동물 쉼터를 짓고 무지개 보물섬을 공략해 주세요.');
  requireRule(Object.hasOwn(SHELTER_ANIMALS, kind), '함께할 동물을 골라 주세요.');
  const shelter = state.shelter ??= { pets: {} };
  shelter.pets[kind] ??= { name: SHELTER_ANIMALS[kind].name, bond: 0, day: petDay(state, { day: 0 }, now), cared: [] };
  shelter.active = kind;
}

export function renamePet(state, kind, name) {
  const pet = state.shelter?.pets[kind];
  requireRule(!state.battle && pet && Object.hasOwn(SHELTER_ANIMALS, kind), '먼저 쉼터에서 동물을 맞이해 주세요.');
  const clean = typeof name === 'string' ? name.trim().normalize() : '';
  requireRule(PET_NAME_PATTERN.test(clean), '이름은 글자나 숫자로 시작하고 1~12자로 지어 주세요.');
  pet.name = clean;
}

export function careForPet(state, kind, activity, now = Date.now()) {
  const pet = state.shelter?.pets[kind];
  requireRule(!state.battle && pet && Object.hasOwn(SHELTER_ANIMALS, kind) && Object.hasOwn(PET_CARE, activity), '돌볼 동물과 활동을 골라 주세요.');
  const day = petDay(state, pet, now);
  if (day !== pet.day) {
    pet.day = day;
    pet.cared = [];
  }
  requireRule(!pet.cared.includes(activity), '오늘은 이미 이 활동을 함께했어요.');
  pet.cared.push(activity);
  pet.bond = Math.min(MAX_PET_BOND, pet.bond + 1);
  return SHELTER_ANIMALS[kind].tricks.find(trick => trick.bond === pet.bond);
}

export function playWithPet(state, kind, selectedTrick, now = Date.now()) {
  const pet = state.shelter?.pets[kind];
  requireRule(!state.battle && pet && Object.hasOwn(SHELTER_ANIMALS, kind), '먼저 쉼터에서 동물을 맞이해 주세요.');
  const firstToday = pet.day !== petDay(state, pet, now) || !pet.cared.includes('play');
  const learned = firstToday ? careForPet(state, kind, 'play', now) : undefined;
  return { firstToday, trick: petTrick(kind, pet.bond, selectedTrick), learned };
}

export function canBuild(state, kind) {
  const definition = BUILDINGS[kind];
  return Boolean(definition && kind !== 'keep' && keepLevel(state) >= (definition.unlock || 1)
    && state.buildings.filter(building => building.kind === kind).length < buildingLimit(state, kind));
}

export function expansionDetails(state) {
  const current = state.expansion ?? 0;
  const plan = VILLAGE_EXPANSIONS[current];
  if (!plan) return { current };
  return { current, plan, ready: keepLevel(state) >= plan.keep && canAfford(state, plan.cost) };
}

export function expandVillage(state, now = Date.now()) {
  tickVillage(state, now);
  const { current, plan } = expansionDetails(state);
  requireRule(plan, '마을이 최대 크기에 도달했어요.');
  requireRule(keepLevel(state) >= plan.keep, '햇살 성을 먼저 강화해 주세요.');
  pay(state, plan.cost);
  state.expansion = current + 1;
  ensureArcade(state);
}

export function build(state, kind, x, y, now = Date.now()) {
  tickVillage(state, now);
  requireRule(canBuild(state, kind), '이 시설은 지금 건설할 수 없습니다.');
  requireRule(insideBoard(x, y, state.expansion) && !tileAt(state, x, y), '비어 있는 타일을 선택하세요.');
  requireRule(!defenseAt(state, x, y), '이 칸에 건설하려면 수비 위치를 먼저 옮겨 주세요.');
  requireRule(crewUsed(state) < workSlots, '모든 건설대가 작업 중입니다.');
  const definition = BUILDINGS[kind];
  pay(state, definition.cost);
  const building = { id: state.nextId++, kind, x, y, level: 0, stored: 0, job: { end: now + definition.time * 1000 } };
  state.buildings.push(building);
  return building;
}

export function upgradeDetails(building) {
  const definition = BUILDINGS[building.kind];
  const multiplier = 1.52 ** (building.level - 1) * (building.kind === 'keep' ? 1 : 1.3);
  return {
    cost: Object.fromEntries(Object.entries(definition.cost).map(([resource, cost]) => [resource, Math.ceil(cost * multiplier)])),
    seconds: definition.time + building.level * 5,
  };
}

export function upgradeStatus(state, building) {
  if (!building) return { requirements: [{ kind: 'missing' }] };
  if (building.job) {
    return { requirements: [{ kind: building.level === 0 ? 'building' : 'upgrading', end: building.job.end }] };
  }
  const ceiling = BUILDINGS[building.kind].maxLevel ?? maxLevel;
  if (building.level >= ceiling) return { requirements: [{ kind: 'maximum', level: ceiling }] };

  const details = upgradeDetails(building);
  const requirements = [];
  const headquarters = keepLevel(state);
  if (building.kind !== 'keep' && building.level >= headquarters) {
    requirements.push({ kind: 'keep', level: building.level + 1, current: headquarters });
  }
  if (crewUsed(state) >= workSlots) {
    const end = Math.min(...state.buildings.filter(item => item.job).map(item => item.job.end));
    requirements.push({ kind: 'crew', end });
  }
  const shortage = {};
  const limits = {};
  for (const [resource, cost] of Object.entries(details.cost)) {
    if (cost > state.resources[resource]) shortage[resource] = cost - state.resources[resource];
    if (cost > capacity(state, resource)) limits[resource] = cost;
  }
  if (Object.keys(limits).length) requirements.push({ kind: 'capacity', limits });
  if (Object.keys(shortage).length) requirements.push({ kind: 'resources', shortage });
  return { details, requirements };
}

export function upgrade(state, id, now = Date.now()) {
  tickVillage(state, now);
  const building = state.buildings.find(item => item.id === id);
  const { details, requirements } = upgradeStatus(state, building);
  if (requirements.length) throw new GameRule('강화 조건을 확인해 주세요.');
  pay(state, details.cost);
  building.job = { end: now + details.seconds * 1000 };
}

export function move(state, id, x, y) {
  const building = state.buildings.find(item => item.id === id);
  requireRule(building, '이 시설을 이동할 수 없습니다.');
  requireRule(insideBoard(x, y, state.expansion) && !tileAt(state, x, y), '비어 있는 타일을 선택하세요.');
  requireRule(!defenseAt(state, x, y), '이 칸에 건물을 옮기려면 수비 위치를 먼저 바꿔 주세요.');
  building.x = x;
  building.y = y;
}

export function harvest(state, id, now = Date.now()) {
  tickVillage(state, now);
  const collected = {};
  for (const building of state.buildings) {
    const { resource } = BUILDINGS[building.kind];
    if (!resource || (id !== null && building.id !== id)) continue;
    const available = Math.floor(building.stored);
    if (!available) continue;
    const amount = reward(state, { [resource]: available })[resource];
    building.stored -= amount;
    state.progress.harvested += amount;
    collected[resource] = (collected[resource] || 0) + amount;
  }
  const total = Object.values(collected).reduce((sum, amount) => sum + amount, 0);
  requireRule(total > 0, '수확할 자원이 없거나 저장고가 가득 찼습니다.');
  recordDailyProgress(state, { ...collected, harvested: total }, now);
  return collected;
}

export function train(state, kind, now = Date.now()) {
  tickVillage(state, now);
  const unit = UNITS[kind];
  requireRule(unit && keepLevel(state) >= (unit.unlock || 1), '성채를 강화하면 이 병력을 훈련할 수 있습니다.');
  requireRule(troopCount(state) + state.queue.length < troopLimit(state), '부대 수용량이 가득 찼습니다.');
  pay(state, unit.cost);
  state.queue.push({ kind, end: Math.max(now, state.queue.at(-1)?.end || now) + unit.time * 1000 });
}

export function claim(state, key) {
  const mission = MISSIONS.find(item => item.key === key);
  requireRule(mission && !state.claimed.includes(key) && state.progress[key] >= mission.target, '아직 보상을 받을 수 없습니다.');
  state.claimed.push(key);
  return reward(state, mission.reward);
}

export function claimDailyMission(state, key, now = Date.now()) {
  const mission = dailyMissionList(state, now).find(item => item.key === key);
  requireRule(mission, '오늘의 임무가 바뀌었어요. 새 임무를 확인해 주세요.');
  requireRule(!mission.claimed && mission.progress >= mission.target, '아직 보상을 받을 수 없습니다.');
  state.dailyMissions.claimed.push(mission.metric);
  return reward(state, mission.reward);
}

export function heroRecruitCost(id, useLetters = false) {
  const cost = HEROES[id].cost;
  return useLetters ? Object.fromEntries(Object.entries(cost).map(([resource, amount]) => [resource, Math.ceil(amount / 2)])) : cost;
}

export function recruitHero(state, id = DEFAULT_HERO, useLetters = false) {
  requireRule(!state.battle && Object.hasOwn(HEROES, id) && !heroRecord(state, id), '마을에서 아직 영입하지 않은 영웅을 골라 주세요.');
  if (useLetters) {
    requireRule(Object.keys(HEROES[id].cost).length > 0, '이 영웅은 무료로 영입할 수 있어요.');
    requireRule(recruitLetterCount(state) >= RECRUIT_LETTERS_REQUIRED, '영입 추천서가 ' + RECRUIT_LETTERS_REQUIRED + '장 필요해요.');
  }
  const previous = activeHeroId(state);
  pay(state, heroRecruitCost(id, useLetters));
  if (useLetters) state.adventure.recruitLetters.spent += RECRUIT_LETTERS_REQUIRED;
  (state.heroes ??= {})[id] = { xp: 0, spells: [] };
  state.activeHero = previous ?? id;
}

export function chooseHero(state, id) {
  requireRule(!state.battle && Object.hasOwn(HEROES, id) && heroRecord(state, id), '마을에서 영입한 영웅을 골라 주세요.');
  const supportIndex = state.heroSupport?.indexOf(id) ?? -1;
  if (supportIndex >= 0) state.heroSupport[supportIndex] = activeHeroId(state);
  state.activeHero = id;
}

export function toggleHeroSupport(state, id) {
  requireRule(!state.battle && Object.hasOwn(HEROES, id) && heroRecord(state, id), '마을에서 영입한 영웅을 골라 주세요.');
  requireRule(id !== activeHeroId(state), '대장은 팀에 함께 출전해요.');
  const support = state.heroSupport ?? [];
  if (support.includes(id)) {
    state.heroSupport = support.filter(hero => hero !== id);
    return;
  }
  requireRule(support.length < HERO_PARTY_LIMIT - 1, '출전팀이 가득 찼어요. 동료를 한 명 빼고 넣어 주세요.');
  state.heroSupport = [...support, id];
}

export function practiceHero(state, id = DEFAULT_HERO) {
  const hero = Object.hasOwn(HEROES, id) && heroRecord(state, id);
  requireRule(!state.battle && hero, '마을에서 영웅을 영입한 뒤 훈련해요.');
  requireRule(hero.xp < HERO_GROWTH.maxXp, '이미 최고 레벨에 도달했어요.');
  pay(state, HERO_GROWTH.practiceCost);
  return awardHeroXp(hero, HERO_GROWTH.practiceXp);
}

export function learnHeroSpell(state, id, spell) {
  const hero = Object.hasOwn(HEROES, id) && heroRecord(state, id);
  requireRule(!state.battle && hero && Object.hasOwn(HEROES[id].spells, spell), '마을에서 영입한 영웅의 마법을 골라 주세요.');
  const known = learnedSpells(hero, id);
  requireRule(!known.includes(spell), '이미 배운 마법이에요.');
  requireRule(heroProgress(hero, id).level >= HEROES[id].spells[spell], '영웅 레벨을 더 올려 주세요.');
  pay(state, spellCost(id, spell));
  hero.spells = [...known, spell];
}

export function learnHeroSignature(state, id) {
  const hero = Object.hasOwn(HEROES, id) && heroRecord(state, id);
  requireRule(!state.battle && hero, '영웅을 영입한 뒤 고유 기술을 배워요.');
  requireRule(!hero.signatureLearned, '이미 배운 고유 기술이에요.');
  requireRule(heroProgress(hero, id).level >= SIGNATURE_LEVEL, '영웅 레벨을 ' + SIGNATURE_LEVEL + '까지 올려 주세요.');
  hero.signatureLearned = true;
}

export function canStartRaid(state) {
  return Boolean(troopCount(state) || activeHeroId(state));
}

export function canDeployHero(battle, index) {
  if (!battle || battle.mode === 'defense' || battle.outcome) return false;
  const slots = battleHeroSlots(battle);
  return index === undefined ? slots.some(slot => !slot.hero) : Boolean(slots[index] && !slots[index].hero);
}

export function raidRequirements(state, raid) {
  if (state.victories.includes(raid.id)) return [];
  return (raid.requires ?? []).filter(id => !state.victories.includes(id));
}

function attendingHero(state, heroKind = activeHeroId(state)) {
  if (!heroKind) return {};
  const hero = heroRecord(state, heroKind);
  return { heroKind, heroLevel: heroProgress(hero, heroKind).level, spellBook: [...learnedSpells(hero, heroKind)],
    ...(hero.signatureLearned ? { signature: HEROES[heroKind].job, signatureGrowth: true } : {}) };
}

function heroBattleRoster(slots) {
  return slots.length > 1 ? { heroTeam: slots } : slots[0];
}

function attendingParty(state) {
  return heroBattleRoster(heroParty(state).map(id => attendingHero(state, id)));
}

function trainingTargets(site) {
  return site.buildings.map(([kind, x, y, hp], index) => ({ id: index + 1, kind, x, y, hp, maxHp: hp, cooldown: .55 }));
}

export function beginPractice(state, field, heroSelection, heroLevel = HERO_GROWTH.maxLevel) {
  requireRule(facilityReady(state, 'practice-yard') && (!state.battle || state.battle.mode === 'practice'), '마법 연습장을 먼저 지어 주세요.');
  const heroes = Array.isArray(heroSelection) ? heroSelection : [heroSelection];
  requireRule(Object.hasOwn(PRACTICE_FIELDS, field) && heroes.length >= 1 && heroes.length <= HERO_PARTY_LIMIT
    && new Set(heroes).size === heroes.length && heroes.every(id => Object.hasOwn(HEROES, id)), '연습 장소와 서로 다른 영웅을 골라 주세요.');
  requireRule(Number.isInteger(heroLevel) && heroLevel >= SIGNATURE_LEVEL && heroLevel <= HERO_GROWTH.maxLevel, '연습할 영웅 레벨을 골라 주세요.');
  const site = PRACTICE_FIELDS[field];
  const slots = heroes.map(heroKind => {
    const hero = HEROES[heroKind];
    return { heroKind, heroLevel, spellBook: Object.keys(hero.spells).filter(spell => hero.spells[spell] <= heroLevel),
      signature: hero.job, signatureGrowth: true };
  });
  state.battle = {
    mode: 'practice', raidId: field, remaining: site.seconds, elapsed: 0, started: false, outcome: null, troops: [], loot: {},
    ...heroBattleRoster(slots), buildings: trainingTargets(site),
  };
}

export function battleTroops(state) {
  if (state.battle?.mode !== 'practice') return state.troops;
  const remaining = Object.fromEntries(Object.keys(UNITS).map(kind => [kind, PRACTICE_UNITS_PER_KIND]));
  for (const unit of state.battle.troops) remaining[unit.kind]--;
  return remaining;
}

export function beginRaid(state, raidId) {
  const raid = raidSite(raidId);
  requireRule(!state.battle && raid && !raidRequirements(state, raid).length, '이 원정 지역은 아직 열리지 않았습니다.');
  if (raid === TREASURE_RAID) {
    requireRule(hasTreasureMap(state), '보물지도 조각을 모두 모아 주세요.');
    requireRule(!state.adventure?.treasureCleared, '보물섬의 보상을 이미 찾았어요.');
  }
  requireRule(canStartRaid(state), '탐험 친구를 훈련하거나 영웅을 영입해 주세요.');
  state.battle = {
    raidId, remaining: raid.seconds, elapsed: 0, started: false, outcome: null, troops: [], loot: {},
    ...attendingParty(state),
    buildings: trainingTargets(raid),
    garrison: raidGarrison(raid.stage ?? 12),
  };
}

export function beginOnlineBattle(state, mode, onlineId, site, buildings, now, garrison) {
  requireRule(!state.battle, '먼저 진행 중인 전투를 마쳐 주세요.');
  tickVillage(state, now);
  requireRule(canStartRaid(state), '탐험 친구를 훈련하거나 영웅을 영입해 주세요.');
  state.battle = {
    mode, onlineId, site, raidId: mode, remaining: ONLINE_SECONDS, elapsed: 0, started: false, outcome: null, troops: [], loot: {},
    ...attendingParty(state), buildings: buildings.map(building => ({ ...building, cooldown: .55 })),
    ...(garrison ? { garrison } : {}),
  };
}

export function beginDefense(state, now = Date.now()) {
  requireRule(!state.battle, '원정이 이미 진행 중입니다.');
  tickVillage(state, now);
  const hero = attendingHero(state);
  const defense = hero.heroKind ? heroStats(hero.heroLevel, hero.heroKind).defense : 0;
  state.battle = {
    mode: 'defense', raidId: DEFENSE_DRILL.id, remaining: DEFENSE_DRILL.seconds, elapsed: 0,
    waveIndex: 0, started: true, outcome: null, troops: [], loot: {},
    garrison: villageGarrison(state.troops, keepLevel(state), state.defenseLineup),
    ...hero,
    buildings: state.buildings.filter(building => building.level > 0).map(({ id, kind, x, y, level }) => {
      const hp = Math.round(BUILDINGS[kind].hp * (1 + (level - 1) * .32)) + (kind === 'keep' ? defense : 0);
      return { id, kind, x, y, level, hp, maxHp: hp, cooldown: .55 };
    }),
  };
}

export function deployTile(x, y, expansion = 0) {
  const { min, max } = villageBounds(expansion);
  return insideBoard(x, y, expansion) && (x === min || y === min || x === max || y === max);
}

export function battleDeployTile(battle, kind, x, y) {
  const expansion = battle.site?.expansion ?? 0;
  if (!battle.heroTeam || heroDeploymentSlot(kind) === undefined) return deployTile(x, y, expansion);
  const { min, max } = villageBounds(expansion);
  return insideBoard(x, y, expansion) && Math.min(x - min, y - min, max - x, max - y) <= 1
    && !battle.buildings.some(building => building.hp > 0 && building.x === x && building.y === y)
    && !battle.heroTeam.some(slot => slot.hero?.hp > 0 && slot.hero.x === x && slot.hero.y === y);
}

export function deploy(state, kind, x, y) {
  const battle = state.battle;
  requireRule(battle && battle.mode !== 'defense' && !battle.outcome, '진행 중인 원정이 없습니다.');
  const index = heroDeploymentSlot(kind);
  const hero = index !== undefined;
  requireRule(hero ? canDeployHero(battle, index) : Object.hasOwn(UNITS, kind) && battleTroops(state)[kind] > 0, '배치할 영웅이나 탐험 친구가 없어요.');
  requireRule(battleDeployTile(battle, kind, x, y), '가장자리의 표시된 빈 칸을 선택해 주세요.');
  battle.started = true;
  if (hero) {
    const slot = battleHeroSlots(battle)[index];
    slot.hero = { id: index + 1, x, y, hp: heroStats(slot.heroLevel, slot.heroKind).hp, cooldown: .35, facing: 1 };
  } else {
    if (battle.mode !== 'practice') state.troops[kind]--;
    spawn(battle, kind, x, y);
  }
}

function spawn(battle, kind, x, y) {
  battle.troops.push(makeTroop(battle.troops.length + 1, kind, x, y, UNITS[kind].hp));
}

function makeTroop(id, kind, x, y, hp) {
  const sideways = ((id % 5) - 2) * 0.22;
  const forward = (Math.floor(id / 5) % 3) * 0.13;
  return { id, kind, x: x + sideways + forward, y: y - sideways + forward, hp, cooldown: .35, facing: 1 };
}

function deployGarrison(battle) {
  const garrison = battle.garrison;
  if (!garrison) return;
  while (garrison.waves[garrison.next]?.at <= battle.elapsed) {
    const wave = garrison.waves[garrison.next++];
    const anchor = battle.buildings.find(item => item.kind === 'lodge' && item.hp > 0)
      ?? battle.buildings.find(item => item.kind === 'keep');
    for (const kind of wave.kinds) {
      garrison.units.push(makeTroop(garrison.units.length + 1, kind, anchor.x, anchor.y, garrisonHp(kind)));
    }
  }
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function heroMaxHp(battle, target) {
  if (battle.garrison?.units.includes(target)) return garrisonHp(target.kind);
  if (target.maxHp !== undefined) return target.maxHp;
  const slot = battleHeroSlots(battle).find(entry => entry.hero === target);
  return slot ? heroStats(slot.heroLevel, slot.heroKind).hp : UNITS[target.kind].hp;
}

function heroBattleSides(battle, caster) {
  const defenders = [...battle.buildings, ...(battle.garrison?.units ?? [])];
  const fighters = [...battleHeroSlots(battle).flatMap(slot => slot.hero ? [slot.hero] : []), ...battle.troops];
  if (battle.mode === 'defense') return { origin: battle.buildings.find(item => item.kind === 'keep'), allies: defenders, enemies: fighters };
  return { origin: caster.hero, allies: fighters, enemies: defenders };
}

export function heroSpellStatus(battle, id, index = 0) {
  const caster = battleHeroSlots(battle)[index];
  if (!caster || !battleSpellBook(caster).includes(id)) return { hint: '이 마법을 먼저 배워 주세요.' };
  if (battleSpellUsed(caster, id)) return { hint: '이번 전투에서 사용했어요.' };
  if (battle.outcome) return { hint: '전투가 끝났어요.' };
  const defending = battle.mode === 'defense';
  const { origin, allies, enemies } = heroBattleSides(battle, caster);
  if (!origin?.hp) return { hint: origin ? '영웅이 쓰러졌어요.' : '영웅을 먼저 배치해 주세요.' };
  const spell = SPELLS[id];
  const candidates = id === 'shield' || id === 'heal' ? allies : enemies;
  const targets = candidates.filter(target => target.hp > 0 && distance(target, origin) <= spell.radius
    && (id !== 'heal' || target.hp < heroMaxHp(battle, target))
    && (id !== 'lull' || defending || Object.hasOwn(UNITS, target.kind) || BUILDINGS[target.kind]?.damage));
  const hint = targets.length ? '' : id === 'heal' ? '범위 안에 체력이 줄어든 대상이 없어요.' : '마법 범위 안에 대상이 없어요.';
  return { hint, origin, targets };
}

export function useHeroSpell(state, id, index = 0) {
  const battle = state.battle;
  const { hint, origin, targets } = heroSpellStatus(battle, id, index);
  requireRule(!hint, hint);
  const caster = battleHeroSlots(battle)[index];
  const spell = SPELLS[id];
  const healing = 30 + Math.max(0, caster.heroLevel - 3) * 10;
  const hits = targets.map(target => {
    const previousHp = target.hp;
    if (id === 'heal') target.hp = Math.min(target.hp + healing, heroMaxHp(battle, target));
    else if (id === 'bloom') hurt(target, 32 + caster.heroLevel * 8, battle);
    else if (id === 'shield') target.shieldUntil = battle.elapsed + spell.duration;
    else if (id === 'lull') target.quietUntil = battle.elapsed + spell.duration;
    return { target, hpChange: target.hp - previousHp };
  });
  (caster.spellsUsed ??= []).push(id);
  if (battle.mode !== 'defense' && battle.buildings.find(item => item.kind === 'keep').hp === 0) finishRaid(state, 'win');
  return { origin, hits, casterIndex: index };
}

function planSignature(job, skill, origin, enemies, nearby) {
  if (job === 'mage') {
    const targets = nearby.slice(0, 1);
    while (targets.length && targets.length < skill.targets) {
      const last = targets.at(-1);
      const next = nearest(last, enemies.filter(enemy => !targets.includes(enemy) && distance(last, enemy) <= skill.radius));
      if (!next) break;
      targets.push(next);
    }
    return { targets };
  }
  if (job === 'archer') {
    let targets = [];
    let center;
    for (const candidate of nearby) {
      const cluster = enemies.filter(enemy => distance(candidate, enemy) <= skill.radius);
      if (cluster.length <= targets.length) continue;
      center = candidate;
      targets = cluster;
    }
    return { targets, center };
  }
  if (job === 'elementalist' && nearby.length) {
    const center = nearby.find(enemy => distance(enemy, origin) > .01) ?? nearby[0];
    const length = distance(center, origin);
    const targets = nearby.filter(enemy => {
      const dot = (enemy.x - origin.x) * (center.x - origin.x) + (enemy.y - origin.y) * (center.y - origin.y);
      return dot >= distance(enemy, origin) * length * .65;
    });
    return { targets, center };
  }
  if (job === 'engineer') return { targets: [nearby.find(enemy => BUILDINGS[enemy.kind]?.damage) ?? nearby[0]].filter(Boolean) };
  if (job === 'knight') return { targets: nearby.slice(0, 1) };
  if (job === 'scout') return { targets: nearby.slice(0, skill.targets) };
  return { targets: nearby };
}

export function heroSignatureStatus(battle, index = 0) {
  const caster = battleHeroSlots(battle)[index];
  const job = caster?.signature;
  if (!job || !Object.hasOwn(HERO_SKILLS, job)) return { hint: '고유 기술을 먼저 배워 주세요.' };
  if (caster.signatureUsed) return { hint: '이번 전투에서 사용했어요.' };
  if (battle.outcome) return { hint: '전투가 끝났어요.' };
  const { origin, allies, enemies } = heroBattleSides(battle, caster);
  if (!(origin?.hp > 0)) return { hint: origin ? '영웅이 쓰러졌어요.' : '영웅을 먼저 배치해 주세요.' };
  const stats = signatureStats(job, caster.heroLevel, caster.signatureGrowth === true);
  if (job === 'healer' || job === 'guardian' || job === 'bard') {
    const targets = allies.filter(ally => ally.hp > 0 && distance(origin, ally) <= stats.range
      && (job !== 'healer' || ally.hp < heroMaxHp(battle, ally)));
    return { origin, targets, stats, hint: targets.length ? '' : '근처에 체력이 줄어든 아군이 없어요.' };
  }
  const living = enemies.filter(enemy => enemy.hp > 0);
  const nearby = living.filter(enemy => distance(origin, enemy) <= stats.range)
    .sort((a, b) => distance(origin, a) - distance(origin, b));
  if (!nearby.length) return { hint: '고유 기술 범위 안에 상대가 없어요.' };
  return { origin, ...planSignature(job, stats, origin, living, nearby), stats, hint: '' };
}

function extendEffect(target, key, end) {
  target[key] = Math.max(target[key] ?? 0, end);
}

function applySignature(job, stats, target, order, battle, end, growth) {
  if (stats.power !== undefined && job !== 'healer') {
    hurt(target, stats.power - (job === 'mage' ? order * 13 : 0), battle);
  }
  switch (job) {
    case 'healer': target.hp = Math.min(heroMaxHp(battle, target), target.hp + stats.power); break;
    case 'guardian': extendEffect(target, 'bulwarkUntil', end); break;
    case 'druid':
      if (target.maxHp === undefined) extendEffect(target, 'rootUntil', end);
      else if (BUILDINGS[target.kind].damage) extendEffect(target, 'quietUntil', end);
      break;
    case 'engineer': extendEffect(target, 'quietUntil', end); break;
    case 'bard':
      if (growth) target.inspiredPercent = Math.max(stats.attackBonus,
        target.inspiredUntil > battle.elapsed ? target.inspiredPercent ?? 30 : 0);
      extendEffect(target, 'inspiredUntil', end);
      break;
  }
}

export function useHeroSignature(state, job, index = 0) {
  const battle = state.battle;
  const caster = battleHeroSlots(battle)[index];
  requireRule(caster?.signature && job === caster.signature, '출전 영웅의 고유 기술을 골라 주세요.');
  const { hint, origin, targets, center, stats } = heroSignatureStatus(battle, index);
  requireRule(!hint, hint);
  const start = { x: origin.x, y: origin.y };
  const end = battle.elapsed + (stats.duration ?? 0);
  let landing;
  if (job === 'knight') {
    const target = targets[0];
    const gap = distance(origin, target);
    extendEffect(origin, 'shieldUntil', end);
    if (origin === caster.hero && gap > .01) {
      origin.facing = (target.x - origin.x) - (target.y - origin.y) < 0 ? -1 : 1;
      advance(origin, target, 1 - Math.min(gap * .5, .55) / gap);
      origin.walking = false;
      landing = { x: origin.x, y: origin.y };
    }
  }
  const hits = targets.map((target, index) => {
    const oldHp = target.hp;
    applySignature(job, stats, target, index, battle, end, caster.signatureGrowth);
    return { target, hpChange: target.hp - oldHp };
  });
  caster.signatureUsed = true;
  if (battle.mode !== 'defense' && battle.buildings.find(item => item.kind === 'keep').hp === 0) finishRaid(state, 'win');
  return { origin: start, landing, center, hits, stats, casterIndex: index };
}

function hurt(target, damage, battle) {
  const shielded = target.shieldUntil > battle.elapsed || target.bulwarkUntil > battle.elapsed;
  const amount = shielded ? Math.ceil(damage / 2) : damage;
  target.hp = Math.max(0, target.hp - amount);
}

function inspiredDamage(attacker, damage, battle) {
  return attacker.inspiredUntil > battle.elapsed ? Math.round(damage * (1 + (attacker.inspiredPercent ?? 30) / 100)) : damage;
}

function nearest(from, targets) {
  return targets.reduce((best, target) => !best || distance(from, target) < distance(from, best) ? target : best, null);
}

function advance(troop, target, fraction) {
  troop.x += (target.x - troop.x) * fraction;
  troop.y += (target.y - troop.y) * fraction;
}

function fight(troop, target, unit, damage, battle, dt, impact, color) {
  troop.cooldown -= dt;
  if (!target) return;
  const gap = distance(troop, target);
  troop.facing = (target.x - troop.x) - (target.y - troop.y) < 0 ? -1 : 1;
  const needsToMove = gap > unit.range;
  troop.walking = needsToMove && !(troop.rootUntil > battle.elapsed);
  if (needsToMove && !troop.walking) return;
  if (troop.walking) {
    advance(troop, target, Math.min(gap - unit.range, unit.speed * dt) / gap);
  } else if (troop.cooldown <= 0 && !(troop.quietUntil > battle.elapsed)) {
    troop.cooldown = troop.kind === 'beetle' ? 1.3 : 1.05;
    hurt(target, inspiredDamage(troop, damage, battle), battle);
    impact(troop, target, color);
  }
}

export function finishRaid(state, outcome) {
  const battle = state.battle;
  if (!battle || battle.outcome) return;
  battle.outcome = outcome;
  if (outcome !== 'win' || isOnlineBattle(battle) || battle.mode === 'practice') return;
  if (battle.mode === 'defense') {
    if (!state.drillCleared) battle.loot = reward(state, DEFENSE_DRILL.reward);
    state.drillCleared = true;
    if (battle.heroLevel) battle.heroXp = awardHeroXp(heroRecord(state, battle.heroKind ?? DEFAULT_HERO), 25);
    return;
  }
  const raid = raidSite(battle.raidId);
  for (const slot of battleHeroSlots(battle)) {
    if (slot.hero) slot.heroXp = awardHeroXp(heroRecord(state, slot.heroKind ?? DEFAULT_HERO), raid.heroXp);
  }
  state.progress.wins++;
  if (raid === TREASURE_RAID) {
    state.adventure.treasureCleared = true;
    battle.loot = reward(state, raid.reward);
    return;
  }
  recordAdventure(state, 'raid');
  const previous = raidMedals(state, raid.id);
  const earned = previous | attemptMedals(raid, battle);
  const medals = state.adventure.medals ??= {};
  medals[raid.id] = earned;
  const prize = previous !== 7 && earned === 7 ? { ...raid.reward, ember: raid.reward.ember + 120, aether: raid.reward.aether + 80 } : raid.reward;
  battle.loot = reward(state, prize);
  if (!state.victories.includes(raid.id)) state.victories.push(raid.id);
}

export function tickBattle(state, delta, impact) {
  const battle = state.battle;
  if (!battle?.started || battle.outcome) return;
  const dt = Math.min(delta, battle.remaining);
  battle.remaining -= dt;
  battle.elapsed += dt;
  const defending = battle.mode === 'defense';
  if (defending) {
    while (DEFENSE_DRILL.waves[battle.waveIndex]?.at <= battle.elapsed) {
      const wave = DEFENSE_DRILL.waves[battle.waveIndex++];
      for (const [kind, count, x, y] of wave.troops) {
        const expansion = state.expansion ?? 0;
        const edge = value => value === 0 ? -expansion : value === GRID_SIZE - 1 ? value + expansion : value;
        for (let index = 0; index < count; index++) spawn(battle, kind, edge(x), edge(y));
      }
    }
  }
  deployGarrison(battle);
  const heroUnits = new Map(battleHeroSlots(battle).filter(slot => slot.hero).map(slot => [slot.hero, heroStats(slot.heroLevel, slot.heroKind)]));
  const fighters = [...battle.troops, ...heroUnits.keys()];
  const guards = battle.garrison?.units ?? [];
  for (const troop of fighters) {
    if (troop.hp <= 0) continue;
    const unit = heroUnits.get(troop) ?? UNITS[troop.kind];
    const targets = battle.buildings.filter(building => building.hp > 0);
    const defenses = troop.kind === 'beetle' ? targets.filter(building => BUILDINGS[building.kind].damage) : [];
    const nearby = guards.filter(guard => guard.hp > 0 && distance(troop, guard) <= Math.max(unit.range + .4, UNITS[guard.kind].range + .15));
    const target = nearest(troop, nearby.length ? nearby : defenses.length ? defenses : targets);
    fight(troop, target, unit, unit.damage, battle, dt, impact, defending ? 'red' : troop.kind === 'weaver' ? 'aqua' : 'amber');
  }
  if (battle.buildings.find(building => building.kind === 'keep').hp === 0) {
    finishRaid(state, defending ? 'loss' : 'win');
    return;
  }
  for (const guard of guards) {
    if (guard.hp <= 0) continue;
    const unit = UNITS[guard.kind];
    const station = battle.garrison.positions?.[guard.id - 1];
    const radius = Math.max(2.5, unit.range + 1);
    const target = nearest(guard, fighters.filter(troop => troop.hp > 0 && (!station || distance(station, troop) <= radius)));
    fight(guard, target, unit, garrisonDamage(guard.kind), battle, dt, impact, defending ? 'aqua' : 'red');
    if (target) continue;
    const gap = station ? distance(guard, station) : 0;
    guard.walking = gap > 0 && !(guard.rootUntil > battle.elapsed);
    if (guard.walking) {
      guard.facing = (station.x - guard.x) - (station.y - guard.y) < 0 ? -1 : 1;
      const step = unit.speed * dt;
      if (gap <= step) Object.assign(guard, { x: station.x, y: station.y });
      else advance(guard, station, step / gap);
    }
  }
  for (const building of battle.buildings) {
    const defense = BUILDINGS[building.kind];
    if (building.hp <= 0 || !defense.damage || building.quietUntil > battle.elapsed) continue;
    building.cooldown -= dt;
    if (building.cooldown > 0) continue;
    const living = fighters.filter(troop => troop.hp > 0);
    const target = nearest(building, living);
    if (!target || distance(building, target) > defense.range) continue;
    building.cooldown = building.kind === 'mortar' ? 1.25 : 0.77;
    const victims = building.kind === 'mortar' ? living.filter(troop => distance(troop, target) < 0.72) : [target];
    const damage = inspiredDamage(building, Math.round(defense.damage * (1 + ((building.level || 1) - 1) * .4)), battle);
    for (const troop of victims) hurt(troop, damage, battle);
    impact(building, target, defending ? 'aqua' : 'red');
  }
  const annihilated = fighters.every(troop => troop.hp <= 0);
  if (defending) {
    const lastWave = battle.waveIndex === DEFENSE_DRILL.waves.length;
    if (!battle.remaining || (lastWave && annihilated)) finishRaid(state, 'win');
  } else if (!battle.remaining || (annihilated && !canDeployHero(battle) && !Object.values(battleTroops(state)).some(count => count > 0))) {
    finishRaid(state, 'loss');
  }
}
