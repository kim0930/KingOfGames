import { ADVENTURE_ACTIVITIES, adventureCount, FESTIVAL_PROJECTS, festivalProject, hasTreasureMap, medalGoals } from './adventure.js';
import { TREASURE_RAID } from './data.js';

export function medalCount(mask) {
  return [1, 2, 4].filter(bit => mask & bit).length;
}

export function medalStars(mask) {
  return '<span class="adventure-stars" role="img" aria-label="도전 별 ' + medalCount(mask) + '개">'
    + [1, 2, 4].map(bit => '<span class="' + ((mask & bit) ? 'earned' : '') + '" aria-hidden="true">★</span>').join('') + '</span>';
}

export function medalChecklist(raid, mask) {
  return '<ul class="medal-goals">' + medalGoals(raid).map(({ bit, text }) => '<li' + ((bit & mask) ? ' class="earned"' : '')
    + '><span aria-label="' + ((bit & mask) ? '달성' : '미달성') + '">' + ((bit & mask) ? '✓' : '○') + '</span> ' + text + '</li>').join('') + '</ul>';
}

export function renderTreasure(state, { art, action, card, amounts, ready }) {
  const mapped = hasTreasureMap(state);
  const cleared = state.adventure?.treasureCleared === true;
  const fragments = Object.entries(ADVENTURE_ACTIVITIES).map(([activity, item]) => {
    const found = adventureCount(state, activity) > 0;
    return '<li class="fragment' + (found ? ' found' : '') + '"><img src="' + art(item.art) + '" alt=""><div><strong>'
      + item.fragment + ' · ' + (found ? '획득' : '미획득') + '</strong><p>' + item.text + '</p></div></li>';
  }).join('');
  return '<div class="online-intro treasure-intro"><strong>지도 조각 3개를 모으면 숨겨진 물길이 열려요.</strong>'
    + '<ul class="treasure-fragments">' + fragments + '</ul></div>'
    + card(TREASURE_RAID.name, cleared ? '탐험 완료' : mapped ? '지도 완성' : '잠긴 원정',
      cleared ? '무지개 바람개비를 마을 바깥 길가에 놓았어요.' : '보물섬을 공략하면 마을에 놓을 무지개 바람개비를 얻어요.',
      TREASURE_RAID.cover, cleared ? '' : amounts(TREASURE_RAID.reward), action(
        cleared ? '보상 획득 완료' : !mapped ? '지도 조각 필요' : !ready ? '훈련 필요' : '보물섬 출발',
        'raid', TREASURE_RAID.id, 'primary', cleared || !mapped || !ready));
}

export function renderFestival(clan, festival, { art, action, busy, n }) {
  const project = festivalProject(festival.totals);
  const completed = FESTIVAL_PROJECTS.filter(item => Object.keys(ADVENTURE_ACTIVITIES)
    .every(activity => (festival.totals[activity] ?? 0) >= item.target)).length;
  const garden = FESTIVAL_PROJECTS.map(({ name, art: sprite }, index) => '<li class="festival-landmark' + (completed > index ? ' built' : '')
    + '"><img src="' + art(sprite) + '" alt=""><strong>' + name + '</strong><small>'
    + (completed > index ? '완성' : completed === index ? '만드는 중' : '준비 중') + '</small></li>').join('');
  const materials = Object.entries(ADVENTURE_ACTIVITIES).map(([activity, item]) => {
    const total = festival.totals[activity] ?? 0;
    const inBag = festival.available[activity] ?? 0;
    const done = !project || total >= project.target;
    const goal = project?.target ?? FESTIVAL_PROJECTS.at(-1).target;
    const value = [activity, clan.code, festival.spent[activity] ?? 0].join(':');
    return '<li class="festival-material"><img src="' + art(item.art) + '" alt=""><div><strong>' + item.material
      + ' · ' + n(total) + ' / ' + goal + '</strong><p>' + item.text + ' · 내 재료 ' + n(inBag) + '개</p></div>'
      + (project ? action(done ? '목표 달성' : item.material + ' 보내기', 'festival-contribute', value, 'quiet', busy || done || !inBag) : '') + '</li>';
  }).join('');
  return '<section class="festival-garden"><h3>공동 정원 · ' + completed + ' / ' + FESTIVAL_PROJECTS.length + '</h3><ul>' + garden + '</ul></section>'
    + '<div class="online-intro festival-stock"><strong>' + (project ? project.name + '에 재료 보내기' : '클랜의 공동 정원이 완성됐어요!')
    + '</strong><ul class="festival-materials">' + materials + '</ul></div>';
}
