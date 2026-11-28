import { UNITS } from './data.js';

export const GARRISON_TIMES = [3, 14, 27];
export const MAX_GARRISON_UNITS = 8;
export const garrisonLimit = level => Math.min(MAX_GARRISON_UNITS, 2 + level);

function garrison(groups) {
  return { waves: groups.map((kinds, index) => ({ at: GARRISON_TIMES[index], kinds })), next: 0, units: [] };
}

export function raidGarrison(stage) {
  if (stage <= 3) return garrison([['sentinel']]);
  if (stage <= 12) return garrison([['sentinel', 'weaver'], ['sentinel']]);
  if (stage <= 35) return garrison([['sentinel', 'weaver'], ['fox', 'beetle']]);
  if (stage <= 65) return garrison([['sentinel', 'weaver'], ['fox', 'beetle'], ['golem', 'weaver']]);
  return garrison([['sentinel', 'fox', 'weaver'], ['beetle', 'golem'], ['weaver', 'golem', 'fox']]);
}

export function villageGarrison(troops, level, positions) {
  if (positions) {
    const remaining = { ...troops };
    const deployed = positions.filter(({ kind }) => {
      if (!(remaining[kind] > 0)) return false;
      remaining[kind]--;
      return true;
    });
    const units = deployed.map(({ kind, x, y }, index) => ({
      id: index + 1, kind, x, y, hp: garrisonHp(kind), cooldown: .35, facing: 1,
    }));
    return { positions: deployed.map(point => ({ ...point })), waves: [], next: 0, units };
  }
  const limits = Object.entries(UNITS).map(([kind, unit]) => [kind, level >= (unit.unlock ?? 1) ? troops[kind] ?? 0 : 0]);
  const lineup = [];
  const limit = garrisonLimit(level);
  while (lineup.length < limit && limits.some(([, count]) => count > 0)) {
    for (const entry of limits) {
      if (lineup.length === limit) break;
      if (entry[1] > 0) {
        lineup.push(entry[0]);
        entry[1]--;
      }
    }
  }
  if (!lineup.length) lineup.push('sentinel');
  const groups = [];
  for (let index = 0; index < lineup.length; index += 3) groups.push(lineup.slice(index, index + 3));
  return garrison(groups);
}

export const garrisonHp = kind => Math.round(UNITS[kind].hp * .64);
export const garrisonDamage = kind => Math.round(UNITS[kind].damage * .45);
