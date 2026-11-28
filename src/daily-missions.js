const hour = 3_600_000;
const dayLength = 24 * hour;

const harvests = [
  { metric: 'ember', name: '햇살석 바구니', text: '햇살석 공방에서 햇살석 60개를 수확해요.', target: 60, reward: { aether: 60, renown: 2 } },
  { metric: 'aether', name: '반짝이는 정원', text: '반짝이 정원에서 반짝이 50개를 수확해요.', target: 50, reward: { ember: 70, renown: 2 } },
  { metric: 'harvested', name: '풍성한 수확', text: '햇살석과 반짝이를 합쳐 150개를 수확해요.', target: 150, reward: { ember: 85, aether: 55, renown: 3 } },
];

const fishing = [
  { metric: 'fish', name: '물가 산책', text: '낚시터에서 물고기 한 마리를 잡아요.', target: 1, reward: { aether: 75, renown: 2 } },
  { metric: 'fish', name: '연못의 낚시꾼', text: '낚시터에서 물고기 두 마리를 잡아요.', target: 2, reward: { aether: 110, renown: 3 } },
];

const learning = [
  ['hidden', '숨은 그림 찾기'],
  ['differences', '틀린 그림 찾기'],
  ['multiplication', '구구단 기록 도전'],
  ['memory', '그림과 낱말 짝 맞추기'],
  ['patterns', '규칙 찾기'],
].map(([metric, name]) => ({
  metric, name, text: '배움 게임장에서 ' + name + ' 한 판을 끝까지 마쳐요.', target: 1,
  reward: { ember: 95, renown: 3 },
}));

export function missionDay(state, now = Date.now()) {
  const todayInKorea = Math.floor((now + 9 * hour) / dayLength);
  return Math.max(todayInKorea, state.dailyMissions?.day ?? 0);
}

export function dailyMissionsFor(day) {
  return [harvests[day % harvests.length], fishing[day % fishing.length], learning[day % learning.length]];
}

export function refreshDailyMissions(state, now) {
  const day = missionDay(state, now);
  if (state.dailyMissions?.day === day) return false;
  state.dailyMissions = { day, progress: {}, claimed: [] };
  return true;
}

export function dailyMissionList(state, now) {
  const day = missionDay(state, now);
  const saved = state.dailyMissions?.day === day ? state.dailyMissions : null;
  return dailyMissionsFor(day).map(mission => ({
    ...mission,
    key: day + ':' + mission.metric,
    progress: saved?.progress[mission.metric] ?? 0,
    claimed: saved?.claimed.includes(mission.metric) ?? false,
  }));
}

export function recordDailyProgress(state, activities, now) {
  refreshDailyMissions(state, now);
  const { day, progress } = state.dailyMissions;
  let changed = false;
  for (const { metric, target } of dailyMissionsFor(day)) {
    const amount = activities[metric];
    const current = progress[metric] ?? 0;
    if (!amount || current >= target) continue;
    progress[metric] = Math.min(current + amount, target);
    changed = true;
  }
  return changed;
}
