import { missionDay } from './daily-missions.js';

export const SHELTER_ANIMALS = {
  rabbit: { species: '토끼', name: '솜이', x: 2, y: 8, size: 32, speed: .94, tricks: [
    { id: 'hop', name: '깡충 두 번', bond: 3, description: '두 번 힘껏 깡충 뛰어요.' },
    { id: 'hide', name: '화분 숨바꼭질', bond: 9, description: '화분 뒤에 숨었다가 반대편에서 빼꼼 나와요.' },
    { id: 'star-jump', name: '별빛 점프', bond: 18, description: '높이 뛰어올라 별빛을 뿌려요.' },
  ] },
  puppy: { species: '강아지', name: '단추', x: 6, y: 8, size: 37, speed: 1.02, tricks: [
    { id: 'bow', name: '꾸벅 인사', bond: 3, description: '몸을 낮췄다가 일어나 인사해요.' },
    { id: 'roll', name: '옆으로 한 바퀴', bond: 9, description: '데굴데굴 옆으로 한 바퀴 굴러요.' },
    { id: 'catch', name: '공 받아오기', bond: 18, description: '통통 튀는 공을 쫓아가 받아 와요.' },
  ] },
  duckling: { species: '오리', name: '물콩이', x: 3, y: 8, size: 30, speed: .61, tricks: [
    { id: 'waddle', name: '뒤뚱뒤뚱 춤', bond: 3, description: '뒤뚱뒤뚱 발을 바꾸며 춤춰요.' },
    { id: 'splash', name: '물장구', bond: 9, description: '물방울을 양옆으로 첨벙 튀겨요.' },
    { id: 'glide', name: '물 위 미끄럼', bond: 18, description: '물결을 남기며 물 위를 쓱 미끄러져요.' },
  ] },
};

const firstPlay = { id: 'hello', name: '반갑게 놀기', description: '반가워서 몸을 살랑 흔들어요.' };

export function petTrick(kind, bond, selectedId) {
  const learned = SHELTER_ANIMALS[kind].tricks.filter(trick => trick.bond <= bond);
  return learned.find(trick => trick.id === selectedId) ?? learned.at(-1) ?? firstPlay;
}

export const PET_CARE = { feed: '간식 주기', pet: '쓰다듬기', play: '함께 놀기' };
export const MAX_PET_BOND = 30;
export const PET_NAME_PATTERN = /^[\p{L}\p{N}][\p{L}\p{N} _-]{0,11}$/u;

export function activePet(state) {
  const kind = state.shelter?.active;
  const pet = state.shelter?.pets[kind];
  return pet ? { kind, ...pet } : null;
}

export function petDay(state, pet, now = Date.now()) {
  return Math.max(missionDay(state, now), pet.day);
}

export const PRACTICE_UNITS_PER_KIND = 5;
export const PRACTICE_FIELDS = {
  targets: {
    name: '마법 표적 뜰', region: '마법 연습', theme: 'mint', difficulty: '표적과 망루', seconds: 90,
    description: '망루가 가까이 있어요. 영웅을 먼저 배치하고 별꽃 소나기와 고요한 물결을 시험해 보세요.',
    buildings: [['keep', 4, 4, 980], ['tower', 3, 2, 215], ['tower', 6, 4, 220], ['foundry', 2, 4, 145], ['siphon', 7, 5, 155]],
  },
  protection: {
    name: '보호와 회복 뜰', region: '마법 연습', theme: 'lagoon', difficulty: '꽃씨와 체력', seconds: 90,
    description: '뭉친 친구에게 꽃씨가 날아와요. 햇살 방패로 지키고, 체력이 줄면 수호의 빛을 써 보세요.',
    buildings: [['keep', 5, 5, 1070], ['mortar', 5, 2, 280], ['tower', 4, 3, 220], ['mortar', 7, 6, 270], ['vault', 3, 5, 165]],
  },
};
