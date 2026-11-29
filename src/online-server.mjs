import { randomBytes } from 'node:crypto';
import { BUILDINGS, RAIDS } from './data.js';
import { beginOnlineBattle, reward, tickVillage } from './model.js';
import { replayOnlineBattle } from './online-battle.js';
import { ONLINE_ATTEMPT_LIMIT, ONLINE_RULES_VERSION, weekendPeriod } from './online-rules.js';
import { ADVENTURE_ACTIVITIES, adventureCount, festivalProject } from './adventure.js';
import { raidGarrison, villageGarrison } from './garrison.js';

const attemptLifetime = 15 * 60_000;
export const DEFENSE_HISTORY_LIMIT = 20;
const clanLimit = 20;
const weekendMaps = ['windmill', 'tide', 'frost'];
export const onlineCommands = new Set(['participation', 'clan-create', 'clan-join', 'clan-leave', 'festival-contribute', 'start', 'finish']);

export class OnlineError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const villageName = id => '이웃 마을 ' + id.slice(0, 5).toUpperCase();

function requireOnline(condition, status, message) {
  if (!condition) throw new OnlineError(status, message);
}

function currentClan(db, user) {
  return db.clans?.[user.clanId];
}

function currentRun(clan, period) {
  return clan?.weekend?.start === period.start ? clan.weekend : null;
}

function district(run) {
  return RAIDS.find(raid => raid.id === weekendMaps[run?.index ?? 0]);
}

function keepIndex(raid) {
  return raid.buildings.findIndex(([type]) => type === 'keep');
}

function usedAttempts(run, username) {
  return run && Object.hasOwn(run.attempts, username) ? run.attempts[username] : 0;
}

export function onlineOverview(db, user, now, publicVillage) {
  const period = weekendPeriod(now);
  const clan = currentClan(db, user);
  const run = currentRun(clan, period);
  const raid = district(run);
  const index = raid ? keepIndex(raid) : -1;
  const keep = raid?.buildings[index];
  const opponents = Object.values(db.users).filter(candidate => candidate !== user && candidate.battleOptIn && candidate.villageId)
    .map(candidate => {
      const { buildings, ...summary } = publicVillage(candidate);
      return summary;
    });
  const spent = user.festivalSpent ?? {};
  return {
    participating: user.battleOptIn === true,
    opponents,
    clan: clan ? { name: clan.name, code: clan.code, memberCount: clan.members.length } : null,
    festival: clan ? {
      totals: clan.festival ?? {}, spent,
      available: Object.fromEntries(Object.keys(ADVENTURE_ACTIVITIES).map(activity =>
        [activity, Math.max(0, adventureCount(user.progress, activity) - (spent[activity] ?? 0))])),
    } : null,
    weekend: {
      ...period,
      cleared: run?.index ?? 0,
      total: weekendMaps.length,
      remaining: ONLINE_ATTEMPT_LIMIT - usedAttempts(run, user.username),
      occupied: Boolean(run?.active?.expires > now),
      district: raid ? { name: raid.name, hp: run?.hp?.[index] ?? keep[3], maximum: keep[3] } : null,
    },
  };
}

function contributeFestival(db, user, { activity, clanCode, spent }) {
  const clan = currentClan(db, user);
  requireOnline(clan && clan.code === clanCode, 409, '가입한 클랜 정보를 새로고침해 주세요.');
  requireOnline(Object.hasOwn(ADVENTURE_ACTIVITIES, activity) && Number.isSafeInteger(spent) && spent >= 0,
    400, '보낼 축제 재료를 골라 주세요.');
  const used = user.festivalSpent?.[activity] ?? 0;
  if (spent < used) return;
  requireOnline(spent === used, 409, '내 축제 재료를 다시 불러와 주세요.');
  const totals = clan.festival ??= {};
  const contributed = totals[activity] ?? 0;
  const project = festivalProject(totals);
  if (!project || contributed >= project.target) return;
  requireOnline(adventureCount(user.progress, activity) > used, 409, '이 재료를 얻으려면 해당 활동을 한 번 마쳐 주세요.');
  totals[activity] = contributed + 1;
  (user.festivalSpent ??= {})[activity] = used + 1;
}

function clanCommand(db, user, command, body) {
  if (command === 'clan-leave') {
    const clan = currentClan(db, user);
    requireOnline(clan, 404, '가입한 클랜이 없어요.');
    clan.members = clan.members.filter(name => name !== user.username);
    delete user.clanId;
    return;
  }
  requireOnline(!currentClan(db, user), 409, '현재 클랜에서 나간 뒤 다른 클랜에 가입해 주세요.');
  if (command === 'clan-join') {
    const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
    const clan = /^[A-F0-9]{10}$/.test(code) && db.clans?.[code];
    requireOnline(clan, 404, '이 초대 코드의 클랜을 찾을 수 없어요.');
    requireOnline(clan.members.length < clanLimit, 409, '이 클랜의 자리가 다 찼어요.');
    clan.members.push(user.username);
    user.clanId = code;
    return;
  }
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  requireOnline(/^[가-힣A-Za-z0-9 _-]{2,20}$/.test(name), 400, '클랜 이름은 한글, 영문, 숫자, 공백, 밑줄, 하이픈으로 2~20자 입력해 주세요.');
  const clans = db.clans ??= {};
  let code;
  do { code = randomBytes(5).toString('hex').toUpperCase(); } while (Object.hasOwn(clans, code));
  clans[code] = { code, name, members: [user.username] };
  user.clanId = code;
}

function revengeRival(db, user, entry) {
  const others = Object.values(db.users).filter(candidate => candidate !== user && candidate.villageId);
  if (entry.attackerId) return others.find(candidate => candidate.villageId === entry.attackerId);
  // Older records stored only the public village name. A battle receipt can still identify the attacker.
  const receipt = others.find(candidate => candidate.lastOnline?.id === entry.summary.id);
  if (receipt) return receipt;
  const matches = others.filter(candidate => villageName(candidate.villageId) === entry.summary.attacker);
  return matches.length === 1 ? matches[0] : null;
}

function revengeBlock(rival) {
  if (!rival) return '공격한 마을을 확인할 수 없어요.';
  if (!rival.battleOptIn) return '상대가 마을 대전에 참여하면 복수할 수 있어요.';
  return '';
}

export function defenseHistoryList(db, user) {
  return (user.defenseHistory ?? []).map(entry => ({
    ...entry.summary, revengeBlock: revengeBlock(revengeRival(db, user, entry)),
  }));
}

function revengeTarget(db, user, recordId) {
  const entry = typeof recordId === 'string' && (user.defenseHistory ?? []).find(item => item.summary.id === recordId);
  requireOnline(entry, 404, '내 방어 기록에서 이 대전을 찾을 수 없어요.');
  const rival = revengeRival(db, user, entry);
  const blocked = revengeBlock(rival);
  requireOnline(!blocked, 403, blocked);
  return rival;
}

function villageBattleSetup(target, now, publicVillage) {
  const village = publicVillage(target, now);
  const defending = structuredClone(target.progress);
  tickVillage(defending, now);
  return { village, garrison: villageGarrison(defending.troops, village.keepLevel, defending.defenseLineup) };
}

export function scoutRevenge(db, user, recordId, now, publicVillage) {
  return villageBattleSetup(revengeTarget(db, user, recordId), now, publicVillage);
}

function startVillageBattle(db, user, body, id, now, expires, publicVillage) {
  const isRevenge = body.revenge !== undefined;
  const target = isRevenge ? revengeTarget(db, user, body.revenge)
    : typeof body.target === 'string' && /^[a-f0-9]{32}$/.test(body.target) && Object.values(db.users)
      .find(candidate => candidate !== user && candidate.battleOptIn && candidate.villageId === body.target);
  requireOnline(target, 404, '대전할 수 있는 마을이 아니에요.');
  const { village, garrison } = villageBattleSetup(target, now, publicVillage);
  const buildings = village.buildings.map(building => {
    const hp = Math.round(BUILDINGS[building.kind].hp * (1 + (building.level - 1) * .32));
    return { ...building, hp, maxHp: hp };
  });
  beginOnlineBattle(user.progress, 'multiplayer', id, {
    name: village.name, region: isRevenge ? '복수 대전' : '마을 대전',
    difficulty: '성 Lv. ' + village.keepLevel, expansion: village.expansion, theme: 'mint',
  }, buildings, now, garrison);
  user.villageId ??= randomBytes(16).toString('hex');
  return { id, mode: 'multiplayer', expires, targetLevel: village.keepLevel, targetId: target.villageId, attacker: villageName(user.villageId) };
}

function startWeekendBattle(db, user, id, now, expires) {
  const clan = currentClan(db, user);
  requireOnline(clan, 403, '주말 습격전에는 클랜에 가입한 뒤 참여할 수 있어요.');
  const period = weekendPeriod(now);
  requireOnline(period.open, 409, '주말 습격전은 한국 시간 금요일 18시에 열려요.');
  let run = currentRun(clan, period);
  if (!run) run = clan.weekend = { start: period.start, index: 0, hp: null, attempts: {} };
  const raid = district(run);
  requireOnline(raid, 409, '이번 주 습격지를 모두 공략했어요.');
  requireOnline(!(run.active?.expires > now), 409, '다른 클랜원이 같은 습격지에 출전 중이에요.');
  const used = usedAttempts(run, user.username);
  requireOnline(used < ONLINE_ATTEMPT_LIMIT, 409, '이번 주 공격 횟수를 모두 썼어요.');
  const buildings = raid.buildings.map(([kind, x, y, hp], i) => ({ id: i + 1, kind, x, y, hp: run.hp?.[i] ?? hp, maxHp: hp }));
  beginOnlineBattle(user.progress, 'weekend', id, {
    name: raid.name, region: '주말 습격전', expansion: 0, difficulty: (run.index + 1) + ' / ' + weekendMaps.length, theme: raid.theme,
  }, buildings, now, raidGarrison(7 + run.index * 12));
  const deadline = Math.min(period.end, expires);
  Object.defineProperty(run.attempts, user.username, { value: used + 1, enumerable: true, configurable: true, writable: true });
  run.active = { id, expires: deadline };
  return { id, mode: 'weekend', expires: deadline, clanCode: clan.code, start: period.start };
}

function recordVillageDefense(db, user, ticket, final, body, result, now) {
  if (!ticket.targetId) return;
  const target = Object.values(db.users).find(candidate => candidate.villageId === ticket.targetId);
  if (!target) return;
  const battle = final.battle;
  const keep = battle.buildings.find(building => building.kind === 'keep');
  const summary = {
    id: ticket.id, attacker: ticket.attacker, at: now,
    outcome: result.outcome === 'win' ? 'breached' : result.outcome === 'retreat' ? 'retreated' : 'held',
    damage: result.damage,
    destroyed: battle.buildings.filter(building => building.hp === 0).length, buildings: battle.buildings.length,
    keepHp: keep.hp, keepMaxHp: keep.maxHp,
  };
  const { battle: initialBattle, troops } = user.progress;
  const recording = { initial: { battle: initialBattle, troops }, ticks: body.ticks, actions: body.actions };
  target.defenseHistory = [{ summary, recording, attackerId: user.villageId }, ...(target.defenseHistory ?? [])].slice(0, DEFENSE_HISTORY_LIMIT);
}

function finishOnline(db, user, body, now) {
  const ticket = user.online;
  if (user.lastOnline && user.lastOnline.id === body.id) return user.lastOnline;
  requireOnline(ticket && ticket.id === body.id, 404, '저장할 전투를 찾을 수 없어요.');
  const { garrison, heroKind, signature, signatureGrowth, heroTeam } = user.progress.battle ?? {};
  const legacyHero = !heroKind || ['lumi', 'miru', 'naru'].includes(heroKind);
  const compatible = body.rules === ONLINE_RULES_VERSION || (!heroTeam && (body.rules === 6 || (!signatureGrowth && body.rules === 5)
    || (!signature && (body.rules === 4 || (legacyHero && (body.rules === 3 || (!garrison?.positions && body.rules === 2) || !garrison))))));
  requireOnline(compatible, 426, '게임을 새로고침한 뒤 전투 결과를 저장해 주세요.');
  const run = ticket.mode === 'weekend' ? db.clans?.[ticket.clanCode]?.weekend : null;
  const expired = now >= ticket.expires || (ticket.mode === 'weekend' && (run?.start !== ticket.start || run.active?.id !== ticket.id));
  const result = { id: ticket.id, mode: ticket.mode, expired, loot: {}, damage: 0, cleared: false };
  if (!expired) {
    const final = replayOnlineBattle(user.progress, body.ticks, body.actions);
    requireOnline(final.battle.outcome, 409, '전투를 마친 뒤 결과를 저장해 주세요.');
    result.outcome = final.battle.outcome;
    result.damage = final.battle.buildings.reduce((sum, item, index) => sum + user.progress.battle.buildings[index].hp - item.hp, 0);
    const won = final.battle.outcome === 'win';
    if (ticket.mode === 'weekend') {
      if (won) { run.index++; run.hp = null; }
      else run.hp = final.battle.buildings.map(item => item.hp);
      result.cleared = won;
      if (result.damage > 0) result.loot = reward(final, { ember: Math.min(result.damage, 300) + (won ? 180 : 0), aether: won ? 145 : 60, renown: won ? 12 : 3 });
    } else {
      if (won) result.loot = reward(final, { ember: 160 + ticket.targetLevel * 65, aether: 100 + ticket.targetLevel * 35, renown: 5 + ticket.targetLevel });
      recordVillageDefense(db, user, ticket, final, body, result, now);
    }
    user.progress = final;
  }
  if (run?.active?.id === ticket.id) delete run.active;
  user.progress.battle = null;
  tickVillage(user.progress, now);
  delete user.online;
  user.lastOnline = result;
  user.revision++;
  return result;
}

export function applyOnlineCommand(db, user, command, body, now, publicVillage) {
  if (command === 'finish') return finishOnline(db, user, body, now);
  requireOnline(!user.online, 409, '먼저 진행 중인 온라인 전투를 마쳐 주세요.');
  if (command === 'start') {
    requireOnline(body.rules === ONLINE_RULES_VERSION, 426, '게임을 새로고침한 뒤 대전을 시작해 주세요.');
    requireOnline(user.revision === body.revision && !user.progress.battle, 409, '마을 진행이 바뀌었어요. 새로고침 후 다시 시도해 주세요.');
    const id = randomBytes(16).toString('hex');
    const expires = now + attemptLifetime;
    requireOnline(body.mode === 'multiplayer' || body.mode === 'weekend', 400, '전투 모드를 골라 주세요.');
    requireOnline(body.revenge === undefined || (body.mode === 'multiplayer' && body.target === undefined),
      400, '복수 공격은 방어 기록에서 골라 주세요.');
    user.online = body.mode === 'multiplayer'
      ? startVillageBattle(db, user, body, id, now, expires, publicVillage) : startWeekendBattle(db, user, id, now, expires);
    user.revision++;
  } else if (command === 'participation') {
    requireOnline(typeof body.active === 'boolean', 400, '마을 대전 참여 여부를 골라 주세요.');
    user.battleOptIn = body.active;
    if (body.active && !user.villageId) user.villageId = randomBytes(16).toString('hex');
  } else if (command === 'festival-contribute') {
    contributeFestival(db, user, body);
  } else {
    clanCommand(db, user, command, body);
  }
  return null;
}
