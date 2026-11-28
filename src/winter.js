import { canAfford } from './model.js';
import { WINTER_HELPERS, WINTER_ITEMS, WINTER_STAGES, winterCost, winterForecast } from './winter-rules.js';

const supplies = {
  fuel: { name: '화로 연료', description: '이번 눈바람 동안 온기 +14', action: '연료 채우기' },
  hearth: { name: '온기 쉼터', description: '이후에도 온기 +16', action: '화로 강화' },
  blankets: { name: '담요 꾸러미', description: '이후에도 따뜻한 자리 +2', action: '자리 늘리기' },
};

function timeline(completed) {
  return '<ol class="winter-timeline" aria-label="겨울 진행 단계">' + WINTER_STAGES.map((stage, index) => {
    const status = index < completed ? '완료' : index === completed ? '진행 중' : '예정';
    return '<li data-state="' + (index < completed ? 'done' : index === completed ? 'current' : 'next') + '">'
      + '<span aria-hidden="true">' + (index < completed ? '✓' : index + 1) + '</span>' + stage.name
      + '<span class="winter-sr"> ' + status + '</span></li>';
  }).join('') + '</ol>';
}

function hero(art, heading, description) {
  return '<div class="winter-hero"><div><h3>' + heading + '</h3><p>' + description
    + '</p></div><img src="' + art('winter-hearth') + '" alt=""></div>';
}

function meters(forecast) {
  return '<div class="winter-meters">' + [
    { kind: 'heat', label: '마을 온기', current: forecast.heat, target: forecast.stage.heat },
    { kind: 'seats', label: '쉼터 자리', current: forecast.seats, target: forecast.stage.seats },
  ].map(({kind, label, current, target}) =>
    '<label class="winter-meter ' + kind + '"><span>' + label + '<strong>' + current + ' / ' + target
    + '</strong></span><progress max="' + target + '" value="' + Math.min(current, target) + '"></progress></label>').join('') + '</div>';
}

function helpers(plan) {
  const buttons = Array.from({length: WINTER_HELPERS + 1}, (_, count) =>
    '<button type="button" class="winter-worker" data-action="winter-helpers" data-value="' + count
    + '" aria-pressed="' + (count === plan.helpers) + '" aria-label="화로 담당 ' + count + '명">' + count + '명</button>');
  return '<section class="winter-helpers"><div><h3>주민 배치</h3><p>화로 ' + plan.helpers + '명 · 쉼터 '
    + (WINTER_HELPERS - plan.helpers) + '명</p></div><div class="winter-worker-options" role="group" aria-label="화로 담당 인원">'
    + buttons.join('') + '</div><p class="winter-helper-note">주민 한 명은 화로에 온기 7을 더하거나, 쉼터에 자리 2개를 마련해요.</p></section>';
}

function shop(state, { action, amounts, resourceLine }) {
  const plan = state.winter;
  return '<div class="winter-shop">' + Object.entries(supplies).map(([key, display]) => {
    const item = WINTER_ITEMS[key];
    const full = plan[key] >= item.max;
    const cost = winterCost(key, plan[key]);
    const enough = !full && canAfford(state, cost);
    const hintId = 'winter-cost-' + key;
    const missing = !full && !enough ? Object.fromEntries(Object.entries(cost)
      .filter(([resource, amount]) => amount > state.resources[resource])
      .map(([resource, amount]) => [resource, amount - state.resources[resource]])) : {};
    return '<article><h3>' + display.name + '</h3><p>' + display.description + '</p>'
      + '<strong class="winter-stock">' + (key === 'hearth' ? 'Lv. ' : '') + plan[key] + ' / ' + item.max + '</strong>'
      + '<div class="winter-cost" id="' + hintId + '">' + (full ? '모두 준비했어요' :
        amounts(cost) + (enough ? '' : '<small>' + resourceLine(missing) + ' 더 필요</small>')) + '</div>'
      + action(display.action, 'winter-supply', key, 'quiet', !enough, hintId) + '</article>';
  }).join('') + '</div>';
}

export function renderWinter(state, pieces) {
  const { art, action, amounts, clock } = pieces;
  const plan = state.winter;
  const forecast = winterForecast(plan);
  const title = '눈꽃 한파';
  const label = '꽃바람 섬 겨울 이벤트';

  if (forecast.phase === 'intro') return {
    title, label,
    body: hero(art, '따뜻한 쉼터를 준비해요',
      '꽃바람 섬에 세 차례 눈바람이 찾아와요. 화로에 불을 피우고 주민들을 배치해 따뜻하게 겨울을 보내요.') + timeline(-1),
    footer: action('겨울 준비 시작', 'winter-open', '', 'primary'),
  };
  if (forecast.phase === 'finished') return {
    title: '눈꽃 축제', label,
    body: hero(art, '마을에 햇살이 돌아왔어요!',
      '세 차례 눈바람을 지나 모든 주민이 따뜻하게 지냈어요. 함께 준비한 겨울을 축하해요.') + timeline(plan.stage),
    footer: action('마을로 돌아가기', 'close', '', 'primary'),
  };

  const stage = forecast.stage;
  const steps = timeline(plan.stage);
  if (forecast.phase === 'storm') return {
    title: '눈이 내리고 있어요', label,
    body: steps + hero(art, '쉼터에서 따뜻하게 쉬고 있어요',
      '화로를 돌보고 담요를 나눠 준 덕분에 모두 따뜻하게 지내고 있어요.') + meters(forecast)
      + '<div class="winter-countdown"><span>눈바람이 잦아들기까지</span><strong>' + clock(forecast.remaining)
      + '</strong></div><progress class="winter-time" aria-label="남은 눈바람 시간" max="' + stage.seconds + '" value="' + forecast.remaining + '"></progress>',
    footer: action('마을 보기', 'close', '', 'quiet'),
  };
  if (forecast.phase === 'reward') return {
    title: '눈바람이 지나갔어요!', label,
    body: steps + hero(art, stage.name + ' 준비 성공',
      '주민들이 함께 겨울을 보낸 기념으로 선물을 준비했어요.') + '<div class="winter-loot">' + amounts(stage.reward) + '</div>',
    footer: action('겨울 선물 받기', 'winter-claim', '', 'primary'),
  };

  const shortage = [];
  if (forecast.heat < stage.heat) shortage.push('온기 ' + (stage.heat - forecast.heat));
  if (forecast.seats < stage.seats) shortage.push('쉼터 자리 ' + (stage.seats - forecast.seats) + '개');
  return {
    title, label,
    body: steps + hero(art, '다가올 눈바람을 준비해요', '온기와 쉼터 자리를 목표만큼 채우면 눈바람을 맞이할 수 있어요.')
      + meters(forecast) + helpers(plan) + shop(state, pieces)
      + '<p class="winter-ready' + (forecast.ready ? ' ready' : '') + '" id="winter-requirements">'
      + (forecast.ready ? '준비 완료 · 눈바람을 맞이할 수 있어요.' : shortage.join(' · ') + ' 더 필요해요.') + '</p>',
    footer: action('눈바람 맞이하기', 'winter-storm', '', 'primary', !forecast.ready, 'winter-requirements'),
  };
}
