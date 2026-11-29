import { battleHeroSlots } from './hero.js';
import { missionDay } from './daily-missions.js';
import { RECRUIT_SUBJECTS } from './recruit-quests.js';

export const ADVENTURE_ACTIVITIES = {
  fish: { text: '낚시터에서 물고기 한 마리 잡기', fragment: '연못 조각', material: '물방울', art: 'fishing/goldfish' },
  quiz: { text: '배움 게임장에서 게임이나 퀴즈 한 판 마치기', fragment: '지혜 조각', material: '꽃씨', art: 'arcade/apple' },
  raid: { text: '섬 원정에서 한 번 승리하기', fragment: '깃발 조각', material: '빛나는 돌', art: 'arcade/star' },
};

export const FESTIVAL_PROJECTS = [
  { name: '새싹 화단', target: 2, art: 'pine' },
  { name: '물빛 정원', target: 5, art: 'fishing/dock' },
  { name: '무지개 축제', target: 9, art: 'arcade/pinwheel' },
];

export const MAX_ACTIVITY_COUNT = 1_000_000;

export const QUAKE_QUEST = {
  title: '흔들리는 섬의 비밀',
  reward: { renown: 3 },
  chest: { ember: 80, aether: 50 },
};

export const RECRUIT_LETTERS_REQUIRED = 3;

export function recruitLetterCount(state) {
  const letters = state.adventure?.recruitLetters;
  const quakeLetter = Number(Boolean(state.adventure?.quakeQuest));
  return quakeLetter + (letters?.earned ?? 0) - (letters?.spent ?? 0);
}

export function dailyRecruitQuest(state, subject, now) {
  if (!Object.hasOwn(RECRUIT_SUBJECTS, subject)) return null;
  const day = missionDay(state, now);
  const { label, quests } = RECRUIT_SUBJECTS[subject];
  const completed = (state.adventure?.recruitLetters?.days[subject] ?? -1) >= day;
  return { ...quests[day % quests.length], subject, label, day, completed };
}

export function recordRecruitLetter(state, subject, day, answer, now) {
  const quest = dailyRecruitQuest(state, subject, now);
  if (state.battle || !quest || quest.completed || quest.day !== day || quest.answer !== answer) return false;
  const adventure = state.adventure ??= {};
  const letters = adventure.recruitLetters ??= { earned: 0, spent: 0, days: {} };
  letters.days[subject] = day;
  letters.earned++;
  return true;
}

export function adventureCount(state, activity) {
  return state.adventure?.activities?.[activity] ?? 0;
}

export function recordAdventure(state, activity) {
  const adventure = state.adventure ??= {};
  const counts = adventure.activities ??= {};
  counts[activity] = Math.min(MAX_ACTIVITY_COUNT, (counts[activity] ?? 0) + 1);
  return counts[activity] === 1;
}

export function hasTreasureMap(state) {
  return Object.keys(ADVENTURE_ACTIVITIES).every(activity => adventureCount(state, activity) > 0);
}

export function medalGoals(raid) {
  const time = Math.ceil(raid.seconds / 4);
  const friends = Math.min(27, 5 + Math.floor((raid.stage - 1) / 3));
  const magic = raid.stage % 3 === 2;
  return [
    { bit: 1, text: '상대 성 공략', met: () => true },
    { bit: 2, text: time + '초 이상 남기고 승리', met: battle => battle.remaining >= time },
    { bit: 4, text: magic ? '마법을 최대 한 번만 쓰고 승리' : '탐험 친구 ' + friends + '명 이하로 승리',
      met: battle => magic ? battleHeroSlots(battle).reduce((used, slot) =>
        used + (slot.spellsUsed?.length ?? Number(Boolean(slot.heroSkillUsed))), 0) <= 1 : battle.troops.length <= friends },
  ];
}

export function raidMedals(state, raidId) {
  return state.adventure?.medals?.[raidId] ?? (state.victories.includes(raidId) ? 1 : 0);
}

export function attemptMedals(raid, battle) {
  if (battle.outcome !== 'win') return 0;
  return medalGoals(raid).reduce((mask, goal) => goal.met(battle) ? mask | goal.bit : mask, 0);
}

export function festivalProject(totals) {
  return FESTIVAL_PROJECTS.find(project => Object.keys(ADVENTURE_ACTIVITIES).some(activity => (totals[activity] ?? 0) < project.target));
}
