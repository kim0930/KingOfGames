import { ADVENTURE_ACTIVITIES, adventureCount, FESTIVAL_PROJECTS, festivalProject, hasTreasureMap, medalGoals, QUAKE_QUEST } from './adventure.js';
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

export function renderQuakeCaveCard(phase, { action, hasArcade }) {
  const clue = phase === 'clue';
  const description = phase === 'claimed' ? '동굴의 보물을 가져왔어요.'
    : phase === 'chest-open' ? '보물 상자가 열려 있어요. 동굴로 돌아가 보상을 받아요.'
      : clue ? '동굴 단서를 찾았어요. 단층을 가로지르는 길의 흔적을 따라가요.'
        : '배움 게임장에서 ‘' + QUAKE_QUEST.title + '’ 의뢰를 마치면 동굴이 열려요.';
  const button = phase
    ? action(phase === 'chest-open' ? '보물 상자 보러 가기' : '동굴 지도 보기', 'quake-cave-open', '', phase === 'claimed' ? 'quiet' : 'primary')
    : hasArcade ? action('지진 의뢰 보기', 'quake-cave-quest', '', 'quiet') : '';
  return '<section class="quake-quest-card quake-cave-card' + (clue ? ' has-clue' : '') + '" aria-labelledby="quake-cave-card-title">'
    + '<div><h3 id="quake-cave-card-title" tabindex="-1">숨은 동굴' + (phase ? '' : ' · 잠김') + '</h3><p>' + description
    + '</p></div>' + button + '</section>';
}

export function renderQuakeCave(phase, { action, amounts, missed, fits }) {
  const looking = phase === 'clue';
  const entrance = (letter, location) => {
    const name = '입구 ' + letter;
    return looking
      ? action(name, 'quake-cave-entrance', letter.toLowerCase(), 'quake-cave-entrance', false, 'quake-cave-' + letter)
        + '<span id="quake-cave-' + letter + '" class="quake-cave-location">' + location + '</span>'
      : '<span class="quake-cave-entrance' + (letter === 'B' ? ' found' : '') + '">' + name + '</span>';
  };
  const chart = '<figure class="quake-cave-figure">'
    + '<div class="quake-cave-map"><div class="quake-cave-bank quake-cave-far">'
    + '<span class="quake-cave-bank-label">단층 건너편</span>'
    + '<div class="quake-cave-site quake-cave-site-a">' + entrance('A', '출발점 맞은편') + '</div>'
    + '<div class="quake-cave-site quake-cave-site-b">' + entrance('B', '오른쪽 한 칸') + '</div></div>'
    + '<div class="quake-cave-fault"><span>단층</span></div>'
    + '<div class="quake-cave-bank quake-cave-near"><span class="quake-cave-start">출발점</span></div></div>'
    + '<figcaption>단층 건너편의 길 자국은 출발점에서 뻗은 길보다 오른쪽으로 한 칸 어긋나 있어요.</figcaption></figure>';
  const hint = looking && missed ? '<p id="quake-cave-result" class="quake-quest-hint" role="status" tabindex="-1">'
    + '단층 바로 건너편에서 길 자국이 어디에 이어지는지 다시 찾아보세요.</p>' : '';
  const details = looking ? '' : '<section class="quake-quest-card quake-cave-reward" aria-labelledby="quake-cave-result">'
      + '<h3 id="quake-cave-result" tabindex="-1">' + (phase === 'claimed' ? '보물을 챙겼어요!' : '보물 상자가 열렸어요!') + '</h3>'
      + '<div class="quake-cave-amounts">' + amounts(QUAKE_QUEST.chest) + '</div>'
      + (phase === 'claimed' ? '' : (fits ? '' : '<p id="quake-cave-space">햇살석 80개와 반짝이 50개를 모두 담을 창고 공간을 비운 뒤 돌아오세요.</p>')
        + action('보상 받기', 'quake-cave-claim', '', 'primary', !fits, !fits ? 'quake-cave-space' : '')) + '</section>';
  return '<div class="quake-cave"><p id="quake-cave-start" class="dialog-context" tabindex="-1">'
    + (looking ? '출발점에서 길 자국을 따라가 어느 입구에 이어지는지 찾아보세요.' : '단층 건너편에서 길이 이어진 곳에 보물 상자가 있었어요.')
    + '</p>' + hint + chart + details + '</div>';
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
