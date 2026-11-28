const chapters = [
  ['coast', '꽃바람 근해', 'lemon', 'lodge', '햇살 관문'],
  ['orchard', '과일 제도', 'mint', 'foundry', '귤빛 나루|사과 구릉|자두 울타리|청포도 둑|복숭아 다리|레몬 절벽|배꽃 능선|살구 전망대|감귤 돌담|무화과 성문'],
  ['streams', '유리 물길', 'lagoon', 'siphon', '이슬 포구|수정 물돌|은빛 징검다리|물수제비 섬|파랑 조약돌|수초 정거장|조용한 나선 물길|거울 물웅덩이|유리 여울|달빛 수문'],
  ['woods', '도토리 숲', 'blossom', 'lodge', '새싹 초소|고사리 언덕|밤송이 길|나무껍질 다리|솔방울 정원|단풍 오솔길|버섯 갓 쉼터|참나무 샛길|우듬지 전망대|숲지기 성문'],
  ['clouds', '바람 구름길', 'mist', 'tower', '첫 바람발|종이연 초원|구름 솜터|바람종 다리|깃털 비탈|하늬바람 쉼터|항아리 협곡|바람개비 전망대|뭉게 탑길|구름 관문'],
  ['corals', '산호 군도', 'coral', 'cistern', '분홍 모래턱|고둥 정원|민트 파도길|산호 계단|해마 물목|뿔소라 언덕|햇빛 소금밭|노을 만|진주 전망대|파도 성문'],
  ['ice', '서리 산맥', 'frost', 'winter-hearth', '서리 쉼터|눈송이 고개|얼음 갈대길|고드름 다리|은빛 눈밭|솔잎 설원|북풍 능선|빙결 오솔길|눈사슴 전망대|서리 왕관'],
  ['rainbows', '무지개 분지', 'rainbow', 'mortar', '오색 물돌|빗방울 사다리|노랑 빛길|꽃비 연못|남빛 골짜기|유리빛 탑길|보랏빛 아치|여우비 언덕|빛무리 전망대|무지개 관문'],
  ['stars', '별빛 외곽', 'dusk', 'keep', '해넘이 포구|반달 바위|별씨 평원|푸른 달문|은하 샛길|샛별 연못|혜성 능선|밤하늘 다리|별자리 돌담|햇무리 성채'],
];

const approaches = [
  { tip: '망루가 성 가까이에 모여 있어요. 체력이 높은 친구로 길을 열어 보세요.', points: [[-1, 0], [1, 0], [0, -1], [0, 1], [-2, -2], [2, 2]] },
  { tip: '한쪽 길에 방어 시설이 모여 있어요. 비어 있는 쪽에서 접근해 보세요.', points: [[-2, -1], [-2, 1], [-1, -2], [-3, 0], [-1, 2], [-3, 2]] },
  { tip: '망루가 떨어져 있어요. 한쪽부터 정리하면 공격을 덜 받아요.', points: [[-3, 0], [3, 0], [-2, -2], [2, 2], [0, 3], [0, -3]] },
  { tip: '꽃씨 발사대 앞에서 한곳에 뭉치면 위험해요. 다른 가장자리에도 친구를 배치해 보세요.', points: [[-2, 0], [2, 0], [0, 2], [0, -2], [2, 2], [-2, -2]] },
  { tip: '곳곳의 창고가 성으로 가는 길을 둘러싸요. 먼 거리에서 공격하는 친구가 도움이 돼요.', points: [[-2, -2], [-2, 2], [2, -2], [2, 2], [0, 3], [0, -3]] },
];
const supplies = ['vault', 'siphon', 'cistern', 'foundry', 'lodge'];

export const CAMPAIGN_ZONES = Object.fromEntries(chapters.map(([id, name]) => [id, name]));
function shuffledCells(stage) {
  let seed = stage * 39217;
  const cells = Array.from({ length: 64 }, (_, i) => [i % 8 + 1, Math.floor(i / 8) + 1]);
  for (let i = cells.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  return cells;
}

function layout(stage, chapter, index) {
  const pattern = approaches[(stage + chapter) % approaches.length];
  const keep = [3 + (stage * 7 + chapter) % 4, 3 + (stage * 3 + index) % 4];
  const occupied = new Set([keep.join(',')]);
  const fallback = shuffledCells(stage);
  const defenseCount = 3 + Math.floor(chapter / 3) + (index % 4 === 3 ? 1 : 0);
  const buildings = [['keep', ...keep, 1130 + stage * 8 + chapter * 26 + index * 13]];
  for (let i = 0; i < defenseCount; i++) {
    const [dx, dy] = pattern.points[i];
    const rotated = index % 2 ? [dy, -dx] : [dx, dy];
    const direction = index % 3 === 0 ? -1 : 1;
    let cell = keep.map((value, axis) => value + direction * rotated[axis]);
    if (cell.some(value => value < 1 || value > 8) || occupied.has(cell.join(','))) {
      cell = fallback.find(candidate => !occupied.has(candidate.join(',')));
    }
    occupied.add(cell.join(','));
    const type = (i + index + chapter) % 3 === 0 ? 'mortar' : 'tower';
    buildings.push([type, ...cell, 186 + stage * 2 + chapter * 9 + i * 7]);
  }
  for (const [i, type] of supplies.entries()) {
    const cell = fallback.find(candidate => !occupied.has(candidate.join(',')));
    occupied.add(cell.join(','));
    buildings.push([type, ...cell, 133 + stage * 2 + i * 8]);
  }
  return { buildings, tip: pattern.tip };
}

export function buildCampaign(earlyRaids) {
  const stages = earlyRaids.map(raid => ({ ...raid, zone: 'coast' }));
  for (const [chapter, [zone, region, theme, cover, names]] of chapters.entries()) {
    for (const [index, name] of names.split('|').entries()) {
      const stage = stages.length + 1;
      stages.push({
        id: 'island-' + stage, name, region, zone, theme, cover,
        difficulty: chapter < 2 ? '보통' : chapter < 5 ? '도전' : chapter < 8 ? '어려움' : '최고 난이도',
        seconds: Math.min(100, 70 + chapter * 4 + index % 4), heroXp: 75,
        reward: { ember: 640 + stage * 10, aether: 300 + stage * 6, renown: 44 + stage },
        ...layout(stage, chapter, index),
      });
    }
  }
  return stages.map((raid, index) => ({
    ...raid,
    stage: index + 1,
    requires: index ? [stages[index - 1].id] : [],
  }));
}
