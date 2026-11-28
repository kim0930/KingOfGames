import { buildCampaign } from './campaign.js';

export const GRID_SIZE = 10;

export const VILLAGE_EXPANSIONS = [
  { keep: 2, cost: { ember: 240, aether: 90 } },
  { keep: 3, cost: { ember: 630, aether: 220 } },
];

export function villageBounds(expansion = 0) {
  return { min: expansion ? -expansion : 0, max: GRID_SIZE - 1 + expansion, size: GRID_SIZE + 2 * expansion };
}

export const SAMPLE_VILLAGES = [
  {
    id: 'tulip', name: '튤립 정원', region: '꽃섬', expansion: 0,
    layout: [['keep', 2, 4, 4], ['lodge', 2, 3, 4], ['siphon', 2, 4, 2], ['siphon', 1, 2, 4],
      ['cistern', 2, 5, 2], ['tower', 2, 6, 3], ['tower', 2, 3, 6], ['foundry', 1, 5, 6], ['vault', 2, 6, 5]],
  },
  {
    id: 'pinwheel', name: '바람개비 마을', region: '언덕섬', expansion: 1,
    layout: [['keep', 3, 4, 4], ['tower', 3, 1, 4], ['tower', 3, 4, 1], ['tower', 3, 8, 5], ['tower', 2, 5, 8],
      ['foundry', 3, 5, 2], ['foundry', 2, 2, 5], ['siphon', 3, 6, 4], ['lodge', 3, 4, 6], ['vault', 2, 6, 6],
      ['cistern', 2, 2, 2], ['mortar', 2, -1, 7], ['siphon', 1, 8, 10]],
  },
  {
    id: 'sunridge', name: '별빛 언덕', region: '무지개섬', expansion: 2,
    layout: [['keep', 5, 4, 4], ['lodge', 5, 3, 5], ['cistern', 4, 5, 3], ['vault', 5, 5, 5], ['foundry', 5, 1, 5],
      ['foundry', 4, 2, 7], ['siphon', 5, 5, 1], ['siphon', 4, 7, 2], ['tower', 5, 1, 1], ['tower', 5, 8, 8],
      ['mortar', 5, 7, 5], ['mortar', 4, 5, 7], ['vault', 3, 9, -1], ['tower', 4, -2, 9], ['cistern', 3, 11, 8]],
  },
].map(({ layout, ...village }) => ({
  ...village,
  buildings: layout.map(([kind, level, x, y], index) => ({ id: index + 1, kind, level, x, y })),
}));

export const RESOURCES = {
  ember: { label: '햇살석', mark: '◆', color: 'amber' },
  aether: { label: '반짝이', mark: '✦', color: 'aqua' },
  renown: { label: '별', mark: '◈', color: 'silver' },
};

export const BUILDINGS = {
  arcade: {
    name: '배움 게임장', role: '학습 놀이', description: '그림 찾기, 구구단, 원소 퀴즈를 비롯한 배움 놀이를 하는 곳이에요.',
    art: 'arcade', size: 114, hp: 180, max: 1, maxLevel: 1, cost: {}, time: 12,
  },
  keep: {
    name: '햇살 성', role: '마을의 성', description: '마을 한가운데 있는 성이에요. 성을 키우면 새로운 건물과 탐험 친구를 만날 수 있어요.',
    art: 'keep', size: 128, hp: 520, max: 1, cost: { ember: 580, aether: 160 }, time: 24,
  },
  foundry: {
    name: '햇살석 공방', role: '자원 건물', description: '따뜻한 햇살을 모아 햇살석을 만들어요. 모인 햇살석을 수확해 보세요.',
    art: 'foundry', size: 101, hp: 160, max: 3, cost: { ember: 160 }, time: 12, resource: 'ember', rate: 46,
  },
  siphon: {
    name: '반짝이 정원', role: '자원 건물', description: '꽃밭에서 반짝이 결정이 자라요. 모아서 친구를 훈련하거나 건물을 키울 수 있어요.',
    art: 'siphon', size: 94, hp: 145, max: 3, cost: { ember: 200 }, time: 14, resource: 'aether', rate: 34,
  },
  lodge: {
    name: '탐험 친구 모임터', role: '훈련 건물', description: '탐험 친구들이 모여 연습하는 곳이에요. 넓히면 친구를 더 많이 만날 수 있어요.',
    art: 'lodge', size: 105, hp: 220, max: 1, cost: { ember: 330 }, time: 17,
  },
  tower: {
    name: '바람 망루', role: '방어 건물', description: '멀리서 다가오는 연습 상대에게 통통 튀는 씨앗을 보내요.',
    art: 'tower', size: 88, hp: 240, max: 4, cost: { ember: 285, aether: 60 }, time: 16, damage: 11, range: 2.85,
  },
  mortar: {
    name: '꽃씨 발사대', role: '방어 건물', description: '꽃씨를 퐁 쏘아 가까이 모인 연습 상대를 막아요.',
    art: 'mortar', size: 86, hp: 210, max: 2, cost: { ember: 390, aether: 100 }, time: 20, unlock: 2, damage: 13, range: 2.35,
  },
  cistern: {
    name: '이슬 방울 탱크', role: '저장 건물', description: '반짝이를 더 많이 담아 둘 수 있어요.',
    art: 'cistern', size: 83, hp: 180, max: 2, cost: { ember: 250 }, time: 13, capacity: 'aether',
  },
  vault: {
    name: '꿀단지 창고', role: '저장 건물', description: '햇살석을 더 많이 모아 둘 수 있어요.',
    art: 'vault', size: 83, hp: 200, max: 2, cost: { ember: 230 }, time: 13, capacity: 'ember',
  },
  shelter: {
    name: '동물 쉼터', role: '동물 돌보기', description: '보물섬을 공략하고 만난 동물에게 이름을 지어 주고 함께 놀 수 있어요.',
    art: 'shelter.png', size: 106, hp: 185, max: 1, maxLevel: 1, cost: { ember: 230, aether: 60 }, time: 14,
  },
  'practice-yard': {
    name: '마법 연습장', role: '전투 연습', description: '연습 영웅과 탐험 친구로 병력 소모 없이 배치와 마법을 시험해요.',
    art: 'practice-yard.png', size: 104, hp: 195, max: 1, maxLevel: 1, cost: { ember: 260, aether: 90 }, time: 16,
  },
  stadium: {
    name: '축구장', role: '스포츠 게임', description: '파도 팀 선수가 되어 햇살 스타디움에서 5대5 축구 경기를 해요.',
    art: 'football/building.png', size: 116, hp: 195, max: 1, maxLevel: 1, cost: { ember: 280, aether: 80 }, time: 16,
  },
};

export const UNITS = {
  sentinel: {
    name: '잎사귀 정원지기', role: '앞줄', description: '큰 잎사귀 방패를 든 든든한 친구예요. 앞에서 다른 친구를 도와줘요.',
    art: 'sentinel', cost: { aether: 34 }, time: 5, hp: 105, damage: 25, range: 0.62, speed: 0.94,
  },
  weaver: {
    name: '꽃별 마법사', role: '멀리', description: '꽃 지팡이로 멀리 있는 목표에 반짝별을 보내요.',
    art: 'weaver', cost: { aether: 54 }, time: 8, hp: 64, damage: 27, range: 2.65, speed: 1.07,
  },
  beetle: {
    name: '무당벌레 로봇', role: '튼튼', description: '노란 등껍질을 달고 통통 걷는 친구예요. 망루부터 찾아가요.',
    art: 'beetle', cost: { ember: 75, aether: 58 }, time: 11, hp: 145, damage: 43, range: 1.05, speed: 0.75, unlock: 2,
  },
  fox: {
    name: '구름 여우', role: '빠른 정찰', description: '바람처럼 달려가 멀리서 가벼운 구름별을 날려요.',
    art: 'cloud-fox', cost: { aether: 42 }, time: 6, hp: 78, damage: 19, range: 1.9, speed: 1.72,
  },
  golem: {
    name: '도토리 골렘', role: '앞줄 방어', description: '큰 도토리 모자를 쓴 든든한 친구예요. 높은 체력으로 앞줄을 지켜요.',
    art: 'acorn-golem', cost: { ember: 80, aether: 41 }, time: 10, hp: 205, damage: 24, range: .8, speed: .68, unlock: 2,
  },
};

export const MISSIONS = [
  { key: 'harvested', name: '첫 수확', text: '햇살석이나 반짝이를 50개 모아 보세요.', target: 50, reward: { ember: 120 } },
  { key: 'built', name: '새 건물 하나', text: '새로운 시설을 하나 완공하세요.', target: 1, reward: { ember: 140, aether: 85 } },
  { key: 'trained', name: '친구들과 함께', text: '탐험 친구 3명의 훈련을 마쳐 보세요.', target: 3, reward: { aether: 180 } },
  { key: 'wins', name: '첫 탐험 성공', text: '섬 탐험에서 상대의 깃발을 얻어 보세요.', target: 1, reward: { ember: 250, renown: 15 } },
];

export { CAMPAIGN_ZONES as RAID_ZONES } from './campaign.js';

export const RAIDS = buildCampaign([
  {
    id: 'outpost', name: '레몬 언덕', region: '레몬 숲', zone: 'meadow', theme: 'lemon', cover: 'tower',
    difficulty: '쉬움', seconds: 65, heroXp: 45, reward: { ember: 340, aether: 140, renown: 18 },
    tip: '망루 하나가 성 가까이에 있어요. 망루부터 정리하면 나머지 길이 쉬워져요.',
    buildings: [['keep', 5, 5, 460], ['tower', 4, 6, 160], ['foundry', 5, 3, 110], ['vault', 6, 4, 110], ['lodge', 3, 4, 130]],
  },
  {
    id: 'windmill', name: '바람개비 들판', region: '민트 풀밭', zone: 'meadow', theme: 'mint', cover: 'lodge',
    difficulty: '쉬움', seconds: 60, heroXp: 45, reward: { ember: 300, aether: 170, renown: 17 },
    tip: '성은 들판 모서리 가까이에 있어요. 먼 쪽에서 출발하면 돌아가야 해요.',
    buildings: [['keep', 3, 3, 440], ['tower', 4, 4, 145], ['foundry', 6, 3, 105], ['siphon', 5, 6, 100], ['lodge', 3, 6, 115]],
  },
  {
    id: 'kiln', name: '꽃다리 섬', region: '분홍 꽃길', zone: 'meadow', theme: 'blossom', cover: 'mortar',
    difficulty: '보통', seconds: 65, heroXp: 60, reward: { ember: 530, aether: 230, renown: 29 }, requires: ['outpost'],
    tip: '꽃씨 발사대가 가까이 모인 친구들을 막아요. 두 방향에서 접근해 보세요.',
    buildings: [['keep', 5, 5, 720], ['tower', 3, 5, 230], ['tower', 5, 7, 235], ['mortar', 6, 4, 245], ['foundry', 4, 3, 145], ['vault', 6, 6, 155]],
  },
  {
    id: 'lily', name: '수련 물가', region: '은빛 연못', zone: 'water', theme: 'lagoon', cover: 'siphon',
    difficulty: '보통', seconds: 67, heroXp: 55, reward: { ember: 440, aether: 270, renown: 26 }, requires: ['outpost'],
    tip: '망루가 지도의 한쪽에 몰려 있어요. 오른쪽 가장자리에서 성으로 가는 길을 찾아보세요.',
    buildings: [['keep', 7, 4, 615], ['tower', 3, 3, 190], ['tower', 4, 6, 200], ['cistern', 7, 6, 155], ['siphon', 6, 2, 145], ['vault', 5, 5, 152]],
  },
  {
    id: 'tide', name: '조개 해안', region: '산호빛 만', zone: 'water', theme: 'coral', cover: 'cistern',
    difficulty: '도전', seconds: 72, heroXp: 65, reward: { ember: 610, aether: 365, renown: 35 }, requires: ['lily'],
    tip: '성 앞에서는 망루 두 곳의 범위가 겹쳐요. 먼 거리에서 한쪽 망루부터 상대해 보세요.',
    buildings: [['keep', 6, 3, 750], ['tower', 5, 3, 225], ['tower', 6, 5, 215], ['mortar', 3, 4, 220], ['cistern', 4, 6, 185], ['lodge', 7, 5, 180], ['siphon', 5, 2, 160]],
  },
  {
    id: 'cascade', name: '폭포 골짜기', region: '푸른 물안개', zone: 'water', theme: 'mist', cover: 'mortar',
    difficulty: '도전', seconds: 75, heroXp: 70, reward: { ember: 690, aether: 325, renown: 40 }, requires: ['lily'],
    tip: '망루와 꽃씨 발사대가 양옆에 나뉘어 있어요. 한쪽 길을 먼저 열면 성까지 접근하기 쉬워요.',
    buildings: [['keep', 4, 5, 855], ['tower', 3, 3, 230], ['tower', 6, 7, 235], ['mortar', 2, 6, 215], ['mortar', 6, 4, 225], ['siphon', 5, 7, 158], ['foundry', 4, 3, 170], ['vault', 3, 7, 165]],
  },
  {
    id: 'forge', name: '무지개 언덕', region: '별빛 여울', zone: 'heights', theme: 'rainbow', cover: 'keep',
    difficulty: '튼튼', seconds: 65, heroXp: 75, reward: { ember: 750, aether: 360, renown: 45 }, requires: ['kiln'],
    tip: '꽃씨 발사대가 두 곳에 있어요. 앞줄 친구를 먼저 보내 먼 거리에서 공격하는 친구를 지켜 주세요.',
    buildings: [['keep', 5, 5, 1010], ['tower', 3, 5, 310], ['tower', 5, 7, 310], ['mortar', 6, 4, 320], ['mortar', 3, 3, 285], ['cistern', 4, 3, 185], ['vault', 6, 6, 225], ['lodge', 6, 2, 230]],
  },
  {
    id: 'frost', name: '눈꽃 봉우리', region: '서리 정원', zone: 'heights', theme: 'frost', cover: 'winter-hearth',
    difficulty: '어려움', seconds: 78, heroXp: 75, reward: { ember: 860, aether: 445, renown: 53 }, requires: ['forge'],
    tip: '성 가까이의 두 망루가 한꺼번에 공격해요. 체력이 높은 친구나 보호막 마법이 도움이 돼요.',
    buildings: [['keep', 6, 6, 1020], ['tower', 5, 5, 250], ['tower', 6, 7, 245], ['tower', 3, 6, 215], ['mortar', 7, 4, 245], ['vault', 4, 4, 190], ['lodge', 5, 8, 185], ['cistern', 7, 7, 190]],
  },
  {
    id: 'starlight', name: '별바람 정상', region: '보랏빛 하늘길', zone: 'heights', theme: 'dusk', cover: 'keep',
    difficulty: '어려움', seconds: 85, heroXp: 75, reward: { ember: 1020, aether: 530, renown: 65 }, requires: ['frost', 'tide'],
    tip: '성으로 가는 두 길에 강한 방어 시설이 배치돼 있어요. 망루를 잠재우는 마법으로 접근할 틈을 만들어 보세요.',
    buildings: [['keep', 5, 4, 1170], ['tower', 3, 4, 260], ['tower', 6, 3, 255], ['tower', 7, 5, 235], ['mortar', 4, 6, 260], ['mortar', 6, 6, 245], ['vault', 4, 3, 195], ['cistern', 6, 2, 196], ['lodge', 7, 3, 185], ['siphon', 4, 7, 174]],
  },
]);

export const TREASURE_RAID = {
  id: 'treasure-isle', name: '무지개 보물섬', region: '숨겨진 물길', theme: 'rainbow', cover: 'arcade/pinwheel',
  difficulty: '도전', seconds: 80, heroXp: 55, reward: { ember: 600, aether: 320, renown: 18 },
  tip: '꽃씨 발사대와 망루가 성 양옆을 지켜요. 아래쪽 물길에서 성으로 접근해 보세요.',
  buildings: [['keep', 4, 5, 620], ['tower', 3, 4, 155], ['mortar', 5, 3, 190], ['tower', 7, 6, 150],
    ['siphon', 6, 2, 125], ['vault', 6, 5, 130], ['lodge', 2, 7, 115]],
};

export function raidSite(id) {
  return id === TREASURE_RAID.id ? TREASURE_RAID : RAIDS.find(raid => raid.id === id);
}

export const DEFENSE_DRILL = {
  id: 'drill',
  name: '햇살 마을 지키기',
  region: '꽃바람 섬',
  difficulty: '훈련',
  seconds: 30,
  reward: { ember: 170, aether: 100 },
  waves: [
    { at: 0, troops: [['sentinel', 2, 1, 5], ['weaver', 1, 0, 5]] },
    { at: 7, troops: [['sentinel', 2, 7, 8], ['weaver', 1, 8, 9]] },
    { at: 15, troops: [['beetle', 1, 5, 0], ['sentinel', 2, 6, 0]] },
  ],
};

export const SCENERY = [
  { x: -0.55, y: 7.8, size: 73 },
  { x: 1.4, y: -0.52, size: 66 },
  { x: 8.05, y: -0.69, size: 77 },
  { x: 9.5, y: 5.6, size: 78 },
  { x: 7.8, y: 9.36, size: 78 },
  { x: 2.2, y: 9.49, size: 59 },
];
