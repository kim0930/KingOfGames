import { BUILDINGS, DEFENSE_DRILL, MISSIONS, RAIDS, raidSite, RESOURCES, TREASURE_RAID, UNITS, VILLAGE_EXPANSIONS, villageBounds } from './data.js';
import { isOnlineBattle, ONLINE_SECONDS } from './online-rules.js';
import { ADVENTURE_ACTIVITIES, adventureCount, hasTreasureMap, MAX_ACTIVITY_COUNT, RECRUIT_LETTERS_REQUIRED,
  recruitLetterCount } from './adventure.js';
import { RECRUIT_SUBJECTS } from './recruit-quests.js';
import { MAX_PET_BOND, PET_CARE, PET_NAME_PATTERN, PRACTICE_FIELDS, PRACTICE_UNITS_PER_KIND, SHELTER_ANIMALS } from './facilities.js';
import { MATH_MODES } from './arcade-rules.js';
import { dailyMissionsFor } from './daily-missions.js';
import { activeHeroId, battleSpellBook, DEFAULT_HERO, HEROES, HERO_GROWTH, HERO_PARTY_LIMIT, heroProgress, heroRecord, heroStats, SPELLS } from './hero.js';
import { HERO_SKILLS, SIGNATURE_LEVEL, signatureStats } from './hero-skills.js';
import { FISH } from './fishing-rules.js';
import { WINTER_HELPERS, WINTER_ITEMS, WINTER_STAGES, winterForecast } from './winter-rules.js';
import { GARRISON_TIMES, garrisonHp, garrisonLimit, MAX_GARRISON_UNITS } from './garrison.js';

const known = (catalog, value) => typeof value === 'string' && Object.hasOwn(catalog, value);
const whole = (value, min = 0, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(value) && value >= min && value <= max;
const finite = value => typeof value === 'number' && Number.isFinite(value);
const latestSpellEnd = Math.max(DEFENSE_DRILL.seconds, ONLINE_SECONDS, ...RAIDS.map(raid => raid.seconds), ...Object.values(PRACTICE_FIELDS).map(field => field.seconds))
  + Math.max(...Object.values(SPELLS).map(spell => spell.duration ?? 0),
    ...Object.keys(HERO_SKILLS).map(job => signatureStats(job, HERO_GROWTH.maxLevel).duration ?? 0)) + 1;
function point(item, expansion) {
  const { min, max } = villageBounds(expansion);
  return whole(item.x, min, max) && whole(item.y, min, max);
}
function counts(value, catalog) {
  const keys = Object.keys(catalog);
  return value && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === keys.length && keys.every(key => whole(value[key]));
}

function validBuilding(item, expansion) {
  return item && known(BUILDINGS, item.kind) && whole(item.id, 1) && point(item, expansion) && whole(item.level, 0, BUILDINGS[item.kind].maxLevel ?? 5)
    && finite(item.stored) && item.stored >= 0 && (item.job === null || whole(item.job?.end));
}

function validCombatant(item, maxHp) {
  return whole(item.id, 1) && whole(item.hp, 0, maxHp) && finite(item.x) && finite(item.y)
    && finite(item.cooldown) && (item.facing === 1 || item.facing === -1) && validSpellTimers(item);
}

function validSpellTimers(item) {
  return [item.shieldUntil, item.quietUntil, item.bulwarkUntil, item.rootUntil, item.inspiredUntil]
    .every(value => value === undefined || (finite(value) && value >= 0 && value <= latestSpellEnd))
    && (item.inspiredPercent === undefined || (item.inspiredUntil !== undefined && [30, 35, 40, 45].includes(item.inspiredPercent)));
}

function uniqueChoices(value, choices) {
  return Array.isArray(value) && value.length <= choices.length && new Set(value).size === value.length && value.every(id => choices.includes(id));
}

function eligibleSpells(id, level) {
  return Object.keys(HEROES[id].spells).filter(spell => HEROES[id].spells[spell] <= level);
}

function validHero(hero, id) {
  return hero && whole(hero.xp, 0, HERO_GROWTH.maxXp)
    && (hero.signatureLearned === undefined || (hero.signatureLearned === true && heroProgress(hero, id).level >= SIGNATURE_LEVEL))
    && (hero.spells === undefined ? id === DEFAULT_HERO : uniqueChoices(hero.spells, eligibleSpells(id, heroProgress(hero, id).level)));
}

function validHeroRoster(state) {
  if (state.hero !== undefined && !validHero(state.hero, DEFAULT_HERO)) return false;
  const { heroes, activeHero, heroSupport } = state;
  if (heroes !== undefined && (!heroes || typeof heroes !== 'object' || Array.isArray(heroes)
    || !Object.entries(heroes).every(([id, hero]) => known(HEROES, id) && validHero(hero, id))
    || (state.hero && heroes[DEFAULT_HERO]))) return false;
  if (activeHero !== undefined && (!known(HEROES, activeHero) || !heroRecord(state, activeHero))) return false;
  const leader = activeHeroId(state);
  return heroSupport === undefined || (Array.isArray(heroSupport) && heroSupport.length < HERO_PARTY_LIMIT
    && new Set(heroSupport).size === heroSupport.length
    && heroSupport.every(id => known(HEROES, id) && id !== leader && Boolean(heroRecord(state, id))));
}

function hasSingleHeroFields(slot) {
  return ['heroKind', 'heroLevel', 'hero', 'heroXp', 'heroSkillUsed', 'spellBook', 'spellsUsed', 'signature', 'signatureUsed', 'signatureGrowth']
    .some(key => slot[key] !== undefined);
}

function validBattleHeroSlot(battle, state, slot, index) {
  const { heroKind, heroLevel, hero: fighter, heroXp, heroSkillUsed, spellBook, spellsUsed, signature, signatureUsed, signatureGrowth } = slot;
  if (heroLevel === undefined) return battle.mode !== 'practice'
    && !hasSingleHeroFields(slot);
  const id = heroKind ?? DEFAULT_HERO;
  if ((heroKind !== undefined && !known(HEROES, heroKind)) || !whole(heroLevel, 1, HERO_GROWTH.maxLevel)) return false;
  const defending = battle.mode === 'defense';
  if (fighter !== undefined && (defending || !battle.started || !fighter || !validCombatant(fighter, heroStats(heroLevel, id).hp))) return false;
  if (battle.heroTeam && fighter && fighter.id !== index + 1) return false;
  if (signatureGrowth !== undefined && (signatureGrowth !== true || signature === undefined)) return false;
  if (signature === undefined ? signatureUsed !== undefined
    : !heroKind || signature !== HEROES[id].job || heroLevel < SIGNATURE_LEVEL
      || (signatureUsed !== undefined && (signatureUsed !== true || !battle.started || (!defending && !fighter)))) return false;
  if (battle.mode === 'practice') {
    const spells = eligibleSpells(id, heroLevel);
    return heroKind !== undefined && (signatureGrowth || heroLevel === HERO_GROWTH.maxLevel) && heroXp === undefined && heroSkillUsed === undefined
      && uniqueChoices(spellBook, spells) && spells.length === spellBook.length
      && (spellsUsed === undefined || (fighter && uniqueChoices(spellsUsed, spells)));
  }
  const hero = heroRecord(state, id);
  if (!hero || (signature && hero.signatureLearned !== true)) return false;
  if (heroXp !== undefined && (battle.outcome !== 'win' || (!defending && !fighter) || !whole(heroXp, 0, 75) || heroXp > hero.xp)) return false;
  const legacy = heroKind === undefined;
  return heroLevel === heroProgress({ xp: hero.xp - (heroXp ?? 0) }, id).level
    && (legacy ? spellBook === undefined : uniqueChoices(spellBook, eligibleSpells(id, heroLevel)))
    && (heroSkillUsed === undefined || (legacy && heroSkillUsed === true && fighter && heroLevel >= 3))
    && (spellsUsed === undefined || ((defending || fighter) && uniqueChoices(spellsUsed, battleSpellBook(slot))
      && !(heroSkillUsed && spellsUsed.includes('heal'))));
}

function validBattleHero(battle, state) {
  const team = battle.heroTeam;
  if (team === undefined) return validBattleHeroSlot(battle, state, battle, 0);
  return battle.mode !== 'defense' && !hasSingleHeroFields(battle) && Array.isArray(team)
    && whole(team.length, 2, HERO_PARTY_LIMIT) && new Set(team.map(slot => slot?.heroKind)).size === team.length
    && team.every((slot, index) => slot && known(HEROES, slot.heroKind) && slot.heroLevel !== undefined
      && validBattleHeroSlot(battle, state, slot, index));
}

function validDefensePositions(positions, buildings, expansion) {
  const level = buildings.find(item => item.kind === 'keep').level;
  const occupied = new Set(buildings.map(item => item.x + ',' + item.y));
  return Array.isArray(positions) && positions.length <= garrisonLimit(level) && positions.every(item => {
    if (!item || !known(UNITS, item.kind) || level < (UNITS[item.kind].unlock ?? 1) || !point(item, expansion)) return false;
    const key = item.x + ',' + item.y;
    if (occupied.has(key)) return false;
    occupied.add(key);
    return true;
  });
}

function validGarrison(battle, expansion) {
  const saved = battle.garrison;
  if (saved === undefined) return true;
  if (battle.mode === 'practice' || !saved || !Array.isArray(saved.waves) || !Array.isArray(saved.units)) return false;
  if (saved.positions !== undefined) {
    return (battle.mode === 'defense' || battle.mode === 'multiplayer')
      && validDefensePositions(saved.positions, battle.buildings, expansion)
      && !saved.waves.length && saved.next === 0 && saved.units.length === saved.positions.length
      && saved.units.every((guard, index) => guard?.id === index + 1 && guard.kind === saved.positions[index].kind
        && validCombatant(guard, garrisonHp(guard.kind))
        && (battle.started || (guard.x === saved.positions[index].x && guard.y === saved.positions[index].y)));
  }
  if (!saved.waves.length || saved.waves.length > GARRISON_TIMES.length || !whole(saved.next, 0, saved.waves.length)) return false;
  if (!saved.waves.every((wave, index) => wave?.at === GARRISON_TIMES[index] && Array.isArray(wave.kinds)
    && whole(wave.kinds.length, 1, 3) && wave.kinds.every(kind => known(UNITS, kind)))) return false;
  const planned = saved.waves.flatMap(wave => wave.kinds);
  const arrived = saved.waves.slice(0, saved.next).reduce((sum, wave) => sum + wave.kinds.length, 0);
  return planned.length <= MAX_GARRISON_UNITS && saved.units.length === arrived && (!arrived || battle.started)
    && saved.units.every((guard, index) => guard?.id === index + 1 && guard.kind === planned[index]
      && validCombatant(guard, garrisonHp(guard.kind)));
}

function validBattle(battle, villageExpansion, state) {
  if (battle === null) return true;
  const online = isOnlineBattle(battle);
  const practice = battle?.mode === 'practice';
  const site = battle?.site;
  if (online && (!/^[a-f0-9]{32}$/.test(battle.onlineId) || !site || !whole(site.expansion, 0, VILLAGE_EXPANSIONS.length)
    || typeof site.name !== 'string' || site.name.length > 60 || typeof site.region !== 'string' || site.region.length > 30)) return false;
  const expansion = online ? site.expansion : battle?.mode === 'defense' ? villageExpansion : 0;
  if (!battle || !finite(battle.remaining) || !finite(battle.elapsed) || typeof battle.started !== 'boolean'
    || ![null, 'win', 'loss', 'retreat'].includes(battle.outcome)
    || !Array.isArray(battle.buildings) || !Array.isArray(battle.troops)
    || battle.buildings.length > villageBounds(expansion).size ** 2 || battle.troops.length > 120
    || !battle.loot || !Object.entries(battle.loot).every(([key, value]) => known(RESOURCES, key) && whole(value))) return false;
  if (online ? battle.raidId !== battle.mode
    : battle.mode === 'defense' ? battle.raidId !== DEFENSE_DRILL.id || !whole(battle.waveIndex, 0, DEFENSE_DRILL.waves.length)
    : practice ? !known(PRACTICE_FIELDS, battle.raidId) : !raidSite(battle.raidId)) return false;
  if (practice && (!state.buildings.some(item => item.kind === 'practice-yard' && item.level > 0)
    || Object.keys(battle.loot).length || Object.keys(UNITS).some(kind =>
      battle.troops.filter(unit => unit?.kind === kind).length > PRACTICE_UNITS_PER_KIND))) return false;
  if (battle.raidId === TREASURE_RAID.id
    && (!hasTreasureMap(state) || (state.adventure?.treasureCleared === true) !== (battle.outcome === 'win'))) return false;
  return validBattleHero(battle, state) && battle.buildings.some(item => item?.kind === 'keep')
    && battle.buildings.every(item => item && known(BUILDINGS, item.kind) && whole(item.id, 1) && point(item, expansion)
      && (item.level === undefined || whole(item.level, 1, 5)) && whole(item.maxHp, 1) && whole(item.hp, 0, item.maxHp)
      && finite(item.cooldown) && validSpellTimers(item))
    && validGarrison(battle, expansion)
    && battle.troops.every(item => item && known(UNITS, item.kind) && validCombatant(item, UNITS[item.kind].hp));
}

function validArcadeRecords(records) {
  return records === undefined || (records && typeof records === 'object' && !Array.isArray(records)
    && Object.entries(records).every(([mode, time]) => known(MATH_MODES, mode) && whole(time, 100)));
}

function validFishLog(log) {
  return log === undefined || (log && typeof log === 'object' && !Array.isArray(log)
    && Object.entries(log).every(([kind, entry]) => known(FISH, kind) && entry && whole(entry.count, 1)
      && whole(entry.longest, FISH[kind].min, FISH[kind].max)));
}

function validWinter(plan) {
  return plan === undefined || (plan && typeof plan === 'object' && !Array.isArray(plan)
    && whole(plan.stage, 0, WINTER_STAGES.length) && whole(plan.hearth, 1, WINTER_ITEMS.hearth.max)
    && whole(plan.fuel, 0, WINTER_ITEMS.fuel.max) && whole(plan.blankets, 0, WINTER_ITEMS.blankets.max)
    && whole(plan.helpers, 0, WINTER_HELPERS)
    && (plan.end === null || (plan.stage < WINTER_STAGES.length && whole(plan.end, 1) && winterForecast(plan).ready)));
}

function validDailyMissions(saved) {
  if (saved === undefined) return true;
  if (!saved || !whole(saved.day) || !saved.progress || typeof saved.progress !== 'object' || Array.isArray(saved.progress)
    || !Array.isArray(saved.claimed) || new Set(saved.claimed).size !== saved.claimed.length) return false;
  const missions = dailyMissionsFor(saved.day);
  return Object.entries(saved.progress).every(([metric, value]) =>
    missions.some(mission => mission.metric === metric && whole(value, 0, mission.target)))
    && saved.claimed.every(metric => missions.some(mission => mission.metric === metric && saved.progress[metric] === mission.target));
}

function validAdventure(state) {
  const saved = state.adventure;
  const record = value => value && typeof value === 'object' && !Array.isArray(value);
  if (saved === undefined) return true;
  if (!record(saved) || (saved.treasureCleared !== undefined && (saved.treasureCleared !== true || !hasTreasureMap(state)))) return false;
  if (saved.quakeQuest !== undefined && (!['clue', 'chest-open', 'claimed'].includes(saved.quakeQuest) || adventureCount(state, 'quiz') < 1)) return false;
  const letters = saved.recruitLetters;
  if (letters !== undefined && (!record(letters) || !record(letters.days)
    || !whole(letters.earned, 1, Number.MAX_SAFE_INTEGER - 1) || !whole(letters.spent) || letters.spent % RECRUIT_LETTERS_REQUIRED !== 0
    || !Object.keys(letters.days).length || Object.keys(letters.days).length > letters.earned
    || !Object.entries(letters.days).every(([kind, day]) => (known(RECRUIT_SUBJECTS, kind) || kind === 'memory' || kind === 'patterns') && whole(day))
    || recruitLetterCount(state) < 0)) return false;
  return (saved.activities === undefined || (record(saved.activities) && Object.entries(saved.activities)
    .every(([key, count]) => known(ADVENTURE_ACTIVITIES, key) && whole(count, 1, MAX_ACTIVITY_COUNT))))
    && (saved.medals === undefined || (record(saved.medals) && Object.entries(saved.medals)
      .every(([id, mask]) => state.victories.includes(id) && [1, 3, 5, 7].includes(mask))));
}

function validShelter(state) {
  const shelter = state.shelter;
  if (shelter === undefined) return true;
  return shelter && state.adventure?.treasureCleared === true && state.buildings.some(item => item.kind === 'shelter' && item.level > 0)
    && shelter.pets && typeof shelter.pets === 'object' && !Array.isArray(shelter.pets) && Object.hasOwn(shelter.pets, shelter.active)
    && Object.entries(shelter.pets).every(([kind, pet]) => known(SHELTER_ANIMALS, kind) && pet && typeof pet.name === 'string'
      && PET_NAME_PATTERN.test(pet.name) && whole(pet.bond, 0, MAX_PET_BOND) && whole(pet.day)
      && uniqueChoices(pet.cared, Object.keys(PET_CARE)) && pet.cared.length <= pet.bond);
}

export function validSave(state) {
  const expansion = state?.expansion === undefined ? 0 : state.expansion;
  return Boolean(state?.version === 1 && whole(expansion, 0, VILLAGE_EXPANSIONS.length) && whole(state.nextId, 1) && whole(state.economyAt)
    && counts(state.resources, RESOURCES) && state.troops && typeof state.troops === 'object' && !Array.isArray(state.troops)
    && ['sentinel', 'weaver', 'beetle'].every(kind => whole(state.troops[kind]))
    && Object.entries(state.troops).every(([kind, count]) => known(UNITS, kind) && whole(count))
    && validArcadeRecords(state.arcadeRecords) && validFishLog(state.fishLog)
    && validWinter(state.winter) && validDailyMissions(state.dailyMissions)
    && validHeroRoster(state)
    && Array.isArray(state.buildings) && state.buildings.length <= villageBounds(expansion).size ** 2
    && state.buildings.every(item => validBuilding(item, expansion)) && state.buildings.some(item => item.kind === 'keep' && item.level > 0)
    && state.buildings.filter(item => item.kind === 'keep').length === 1
    && ['arcade', 'shelter', 'practice-yard', 'stadium'].every(kind => state.buildings.filter(item => item.kind === kind).length <= 1)
    && new Set(state.buildings.map(item => item.id)).size === state.buildings.length
    && new Set(state.buildings.map(item => item.x + ',' + item.y)).size === state.buildings.length
    && state.buildings.every(item => item.id < state.nextId)
    && (state.defenseLineup === undefined || validDefensePositions(state.defenseLineup, state.buildings, expansion))
    && Array.isArray(state.queue) && state.queue.length <= 40 && state.queue.every(item => item && known(UNITS, item.kind) && whole(item.end))
    && state.progress && MISSIONS.every(mission => whole(state.progress[mission.key]))
    && Array.isArray(state.claimed) && state.claimed.length <= MISSIONS.length
    && state.claimed.every(key => MISSIONS.some(mission => mission.key === key))
    && Array.isArray(state.victories) && state.victories.length <= RAIDS.length
    && state.victories.every(id => RAIDS.some(raid => raid.id === id))
    && validAdventure(state) && validShelter(state)
    && (state.drillCleared === undefined || typeof state.drillCleared === 'boolean') && validBattle(state.battle, expansion, state));
}
