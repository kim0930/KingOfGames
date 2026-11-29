import { UNITS } from './data.js';
import { HERO_PARTY_LIMIT, heroDeploymentSlot, SPELLS } from './hero.js';
import { HERO_SKILLS } from './hero-skills.js';
import { deploy, finishRaid, GameRule, tickBattle, useHeroSignature, useHeroSpell } from './model.js';
import { isOnlineBattle, ONLINE_SECONDS, ONLINE_STEP } from './online-rules.js';

const maxTicks = Math.ceil(ONLINE_SECONDS / ONLINE_STEP) + 1;
const maxActions = 48;

function validAction(action, ticks) {
  if (!Array.isArray(action) || !Number.isInteger(action[0]) || action[0] < 0 || action[0] > ticks) return false;
  const [, kind, value, x, y] = action;
  if (kind === 'deploy') return action.length === 5 && typeof value === 'string'
    && (heroDeploymentSlot(value) !== undefined || Object.hasOwn(UNITS, value)) && Number.isInteger(x) && Number.isInteger(y);
  if (kind === 'spell' || kind === 'signature') {
    const validSlot = action.length === 3 || (action.length === 4 && Number.isInteger(x) && x >= 0 && x < HERO_PARTY_LIMIT);
    return validSlot && typeof value === 'string' && Object.hasOwn(kind === 'spell' ? SPELLS : HERO_SKILLS, value);
  }
  return kind === 'retreat' && action.length === 2;
}

const silent = () => {};

export function createOnlineReplay(initial, ticks, actions) {
  const actionLimit = maxActions + (initial.battle?.heroTeam ? (HERO_PARTY_LIMIT - 1) * 5 : 0);
  if (!isOnlineBattle(initial.battle) || !Number.isInteger(ticks) || ticks < 0 || ticks > maxTicks
    || !Array.isArray(actions) || actions.length > actionLimit || !actions.every(action => validAction(action, ticks))) {
    throw new GameRule('전투 기록 형식이 올바르지 않아요.');
  }
  const state = structuredClone(initial);
  let tick = -1;
  let event = 0;
  return {
    state,
    get done() { return tick === ticks; },
    get elapsed() { return Math.max(0, tick) * ONLINE_STEP; },
    advance(impact = silent, spellEffect = silent, signatureEffect = silent) {
      if (tick === ticks) return;
      if (tick >= 0) {
        if (!state.battle.started || state.battle.outcome) throw new GameRule('전투 시간 기록이 올바르지 않아요.');
        tickBattle(state, ONLINE_STEP, impact);
      }
      tick++;
      while (actions[event]?.[0] === tick) {
        if (state.battle.outcome) throw new GameRule('전투가 끝난 뒤에는 행동할 수 없어요.');
        const [, command, value, x, y] = actions[event++];
        if (command === 'deploy') deploy(state, value, x, y);
        else if (command === 'spell') spellEffect(value, useHeroSpell(state, value, x));
        else if (command === 'signature') signatureEffect(value, useHeroSignature(state, value, x));
        else finishRaid(state, 'retreat');
      }
      if (tick === ticks && event !== actions.length) throw new GameRule('전투 행동의 순서가 올바르지 않아요.');
    },
  };
}

export function replayOnlineBattle(initial, ticks, actions) {
  const replay = createOnlineReplay(initial, ticks, actions);
  while (!replay.done) replay.advance();
  return replay.state;
}
