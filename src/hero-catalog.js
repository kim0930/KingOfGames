export const HERO_JOBS = {
  knight: { name: '기사', role: '전열 공격', note: '앞줄에서 검으로 길을 열어요.', stats: [184, 33, 1.1, 1.06, 47], spells: ['shield', 'bloom', 'heal'], attack: 'knight', cost: [180, 40] },
  mage: { name: '마법사', role: '원거리 마법', note: '먼 곳에서 마법탄으로 상대를 공격해요.', stats: [126, 37, 2.7, 1.14, 27], spells: ['bloom', 'lull', 'shield'], attack: 'mage', cost: [115, 125] },
  healer: { name: '힐러', role: '체력 회복', note: '수호의 빛을 일찍 배워요. 체력을 잃은 친구를 회복할 수 있어요.', stats: [151, 24, 2.02, 1.15, 53], spells: ['heal', 'shield', 'lull'], attack: 'healer', cost: [75, 155] },
  archer: { name: '궁사', role: '장거리 사격', note: '긴 사거리로 앞줄 친구 뒤에서 별화살을 쏘아요.', stats: [138, 31, 3.02, 1.17, 30], spells: ['bloom', 'shield', 'lull'], attack: 'archer', cost: [150, 70] },
  guardian: { name: '수호자', role: '전열 방어', note: '튼튼한 방패로 앞줄을 맡아요. 방어 훈련에서는 성의 체력도 높여 줘요.', stats: [214, 25, .95, .93, 67], spells: ['shield', 'heal', 'lull'], attack: 'guardian', cost: [185, 65] },
  scout: { name: '정찰자', role: '빠른 기동', note: '빠르게 달려가 가까운 상대를 공략해요.', stats: [137, 26, 1.25, 1.66, 32], spells: ['lull', 'bloom', 'shield'], attack: 'scout', cost: [125, 65] },
  druid: { name: '드루이드', role: '자연 지원', note: '씨앗 마법을 날리고 주변 친구를 회복해요.', stats: [165, 29, 2.12, 1.04, 50], spells: ['heal', 'bloom', 'shield'], attack: 'druid', cost: [125, 100] },
  engineer: { name: '발명가', role: '장치 공격', note: '직접 만든 장치로 포물선을 그리는 씨앗탄을 쏘아요.', stats: [158, 39, 2.28, .98, 39], spells: ['bloom', 'shield', 'lull'], attack: 'engineer', cost: [195, 65] },
  bard: { name: '음유시인', role: '방해와 회복', note: '음표를 날리고 고요한 물결로 상대 공격을 잠시 멈춰요.', stats: [146, 23, 2.34, 1.22, 46], spells: ['lull', 'heal', 'shield'], attack: 'bard', cost: [90, 115] },
  elementalist: { name: '정령술사', role: '정령 마법', note: '정령의 힘을 모아 원거리 공격과 지원 마법을 써요.', stats: [147, 35, 2.52, 1.09, 43], spells: ['bloom', 'heal', 'lull'], attack: 'elementalist', cost: [140, 135] },
};

const names = {
  knight: [
    ['haeon', '해온', '해바라기 검기사'], ['daro', '다로', '붉은 망토 기사'], ['yeoul', '여울', '수정검 기사'],
    ['taon', '타온', '눈빛 고개 기사'], ['gael', '가엘', '밀밭의 기사'], ['rosa', '로사', '장미 문장 기사'],
    ['vio', '비오', '보랏빛 돌격대장'], ['harun', '하룬', '청옥 검기사'], ['dami', '다미', '황혼의 호위'],
  ],
  mage: [
    ['sella', '셀라', '별가루 마법사'], ['oren', '오렌', '구름 마법사'], ['arion', '아리온', '달구슬 마법사'],
    ['marin', '마린', '산호 보석 마법사'], ['sera', '세라', '은하 지팡이'], ['belen', '벨렌', '노을 모자 마법사'],
    ['juni', '주니', '달빛 점술가'], ['estro', '에스트로', '수정 별자리 마법사'], ['luno', '루노', '새벽의 마법사'],
  ],
  healer: [
    ['cloa', '클로아', '네잎클로버 힐러'], ['lilia', '릴리아', '은방울 힐러'], ['moran', '모란', '치유의 종지기'],
    ['hanae', '하나에', '해바라기 치유사'], ['bom', '봄', '들꽃 약초사'], ['hwayu', '화유', '백합 정원 힐러'],
    ['sola', '솔라', '금빛 약손'], ['yeona', '연아', '온실의 힐러'], ['yuna', '유나', '이슬 약속의 힐러'],
  ],
  archer: [
    ['bori', '보리', '숲길 궁사'], ['reina', '레이나', '구리깃 궁사'], ['arin', '아린', '흰활의 궁사'],
    ['cheri', '체리', '벚나무 궁사'], ['mayu', '마유', '솔바람 궁사'], ['banya', '바냐', '단풍 화살'],
    ['ina', '이나', '별솔 궁사'], ['reno', '레노', '보랏빛 깃궁사'], ['doran', '도란', '새벽 숲 궁사'], ['roel', '로엘', '바람깃 궁사'],
  ],
  guardian: [
    ['tolun', '톨룬', '푸른 등딱지 수호자'], ['maldo', '말도', '참나무 방패지기'], ['roa', '로아', '장미목 수호자'],
    ['hani', '하니', '꿀벌 방패지기'], ['goru', '고루', '조약돌 수호자'], ['tamon', '타몬', '비취 철벽'],
    ['maeul', '마을', '서리꽃 파수꾼'], ['bina', '비나', '벌집의 수호자'], ['koa', '코아', '푸른 방패 파수꾼'], ['yodan', '요단', '오래된 떡갈나무 문지기'],
  ],
  scout: [
    ['yori', '요리', '여우귀 길잡이'], ['nopi', '노피', '초롱불 정찰자'], ['momo', '모모', '토끼귀 망원경 정찰자'],
    ['jina', '지나', '지도에 없는 길의 탐험가'], ['nodi', '노디', '나침반의 달음꾼'], ['dalli', '달리', '보랏빛 골목 정찰자'],
    ['rook', '루크', '바람 들판의 전령'], ['zara', '자라', '녹색 곶 정찰자'], ['fenn', '펜', '여우불 정찰자'], ['sori', '소리', '해 질 녘의 길잡이'],
  ],
  druid: [
    ['elun', '엘룬', '사슴뿔 드루이드'], ['mush', '무쉬', '버섯 우산 드루이드'], ['faria', '파리아', '고사리 지팡이'],
    ['nadam', '나담', '솔방울 숲의 장로'], ['rina', '리나', '초록 수정 숲지기'], ['plumi', '플루미', '버섯 마을 드루이드'],
    ['dalliha', '달리하', '민들레 드루이드'], ['sumir', '수미르', '오래된 씨앗의 드루이드'], ['yulma', '율마', '풀꽃뿔 드루이드'], ['mirae', '미래', '달버섯 숲지기'],
  ],
  engineer: [
    ['gearun', '기어런', '태엽 씨앗탄 발명가'], ['cobi', '코비', '꽃화분 로봇'], ['tessa', '테사', '새싹 발사기 발명가'],
    ['pipi', '피피', '바람개비 기술자'], ['bruna', '브루나', '황동 장치 발명가'], ['cot', '콧', '반짝 톱니 로봇'],
    ['onju', '온주', '작은 포대 발명가'], ['geni', '제니', '라일락 공방 기술자'], ['bora', '보라', '별나사 발명가'], ['tek', '테크', '꽃기계 정비사'],
  ],
  bard: [
    ['ruto', '루토', '청록 류트 음유시인'], ['dombi', '돔비', '무지개 북 연주자'], ['ari', '아리', '꽃모자 하프 연주자'],
    ['piri', '피리', '대나무 피리 음유시인'], ['songi', '송이', '물가의 작은 악사'], ['toto', '토토', '꽃나팔 축제지기'],
    ['harin', '하린', '민트 하프의 음유시인'], ['samu', '사무', '노란 모자의 나그네'], ['raon', '라온', '낙엽길 음유시인'], ['deori', '더리', '장밋빛 북 연주자'],
  ],
  elementalist: [
    ['bada', '바다', '물구슬 정령술사'], ['embera', '엠베라', '별불 정령술사'], ['chari', '차리', '구름번개 정령술사'],
    ['garam', '가람', '바람띠 정령술사'], ['isu', '이수', '샘물 정령술사'], ['nella', '넬라', '새벽 불씨 정령술사'],
    ['zini', '지니', '뇌운의 정령술사'], ['ria', '리아', '초록 바람 정령술사'], ['neul', '늘', '얼음방울 정령술사'], ['mulbi', '물비', '별과 물결의 정령술사'],
  ],
};

const specialties = [
  { name: '균형', bonuses: [0, 0, 0, 0, 0] },
  { name: '공격', bonuses: [-9, 5, 0, .02, -4] },
  { name: '체력', bonuses: [18, -2, 0, -.055, 6] },
  { name: '사거리', bonuses: [-7, -1, .19, -.01, 0] },
  { name: '기동', bonuses: [-4, -2, -.04, .15, -2] },
  { name: '방어', bonuses: [8, -4, -.04, -.07, 12] },
  { name: '빠른 지원', bonuses: [3, -3, .09, .08, 4] },
  { name: '정밀 공격', bonuses: [-13, 4, .08, -.03, -2] },
  { name: '전열 유지', bonuses: [13, 2, -.05, -.09, 7] },
  { name: '후방 지원', bonuses: [-5, 1, .13, .04, 3] },
];

export const NEW_HEROES = Object.fromEntries(Object.entries(names).flatMap(([job, group]) => {
  const definition = HERO_JOBS[job];
  return group.map(([id, name, title], index) => {
    const specialty = specialties[index];
    const [hp, damage, range, speed, defense] = definition.stats.map((base, stat) =>
      Number((base + specialty.bonuses[stat]).toFixed(2)));
    const [ember, aether] = definition.cost;
    const spells = Object.fromEntries(definition.spells.map((spell, slot) => [spell, slot === 0 ? 1 : slot + 1 + (index % 2)]));
    return [id, {
      name, title, job, specialty: specialty.name, role: definition.role, description: definition.note,
      art: 'heroes/' + job + '-' + (index % 4 + 1) + '.png',
      palette: ['', 'breeze', 'dusk'][Math.floor(index / 4)],
      hp, damage, range, speed, defense, spells,
      cost: { ember: ember + (index % 4) * 16, aether: aether + (index % 3) * 12 },
    }];
  });
}));
