import {
  BITE_SECONDS, DEFAULT_FISHING_SPOT, FISH, FISHING_SPOTS, REEL_PAUSE,
  fishingGoals, hookFish, makeCast, reelFish, reelGauge, tickFishing,
} from './fishing-rules.js';

const button = (label, action, style = 'quiet', disabled = false) =>
  '<button type="button" class="action ' + style + '" data-action="fish-' + action + '"' + (disabled ? ' aria-disabled="true"' : '') + '>' + label + '</button>';
const choosePhase = phase => phase === 'ready' || phase === 'escaped';
const spotMark = { lily: '✿', falls: '≋', deep: '✦' };
const reelFeedback = {
  good: '좋아요!',
  miss: '초록 구간을 기다려요.',
  gold: '정확해요! 연속 1 / 2',
  combo: '연속 명중! 한 번 더 감았어요.',
};

export function createFishing(art, records, caught) {
  let round = { phase: 'ready' };
  let spot = DEFAULT_FISHING_SPOT;
  let reading = false;
  let earned = [];
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

  function reset() {
    round = { phase: 'ready' };
    spot = DEFAULT_FISHING_SPOT;
    reading = false;
    earned = [];
  }

  function handle(action, value) {
    if (action === 'book') { reading = true; return; }
    if (action === 'back') { reading = false; return; }
    if (reading) return;
    if (action === 'spot' && choosePhase(round.phase) && Object.hasOwn(FISHING_SPOTS, value)) {
      spot = value;
      round = { phase: 'ready' };
    } else if (action === 'spots' && round.phase === 'caught') {
      round = { phase: 'ready' };
    } else if (action === 'cast' && (choosePhase(round.phase) || round.phase === 'caught')) {
      round = makeCast(Math.random, spot);
    } else if (action === 'hook') {
      hookFish(round);
    } else if (action === 'reel' && reelFish(round) && round.phase === 'caught') {
      const previous = fishingGoals(records());
      caught(round.kind, round.length);
      earned = fishingGoals(records()).filter((goal, index) => goal.done && !previous[index].done);
    }
  }

  function picture(kind) {
    return '<img src="' + art('fishing/' + kind) + '" alt="" draggable="false">';
  }

  function badges(saved) {
    return '<section class="fish-badges" aria-labelledby="fish-badges-title"><h3 id="fish-badges-title">낚시 배지</h3><ul>'
      + fishingGoals(saved).map(goal => '<li class="' + (goal.done ? 'earned' : '') + '"><span aria-hidden="true">★</span>'
        + '<div><strong>' + goal.name + '</strong><small>' + (goal.done ? '획득 완료' : goal.value + ' / ' + goal.target + goal.unit)
        + '</small></div></li>').join('') + '</ul></section>';
  }

  function book() {
    const saved = records();
    return badges(saved) + '<p class="fish-book-count">발견한 물고기 <strong>' + Object.keys(saved).length + ' / ' + Object.keys(FISH).length
      + '종</strong></p><div class="fish-book">' + Object.entries(FISH).map(([kind, fish]) => {
      const entry = saved[kind];
      return '<article class="fish-entry' + (entry ? '' : ' fish-unknown') + '">' + picture(kind)
        + '<div><h3>' + (entry ? fish.name : '아직 만나지 못했어요') + '</h3><p>'
        + (entry ? fish.group + ' · ' + entry.count + '마리 · 최고 ' + entry.longest + 'cm' : fish.group) + '</p></div></article>';
    }).join('') + '</div>';
  }

  function spots() {
    return '<div class="fish-spots" role="group" aria-label="낚시 자리">' + Object.entries(FISHING_SPOTS).map(([key, place]) =>
      '<button type="button" class="fish-spot-marker" data-action="fish-spot" data-value="' + key
      + '" aria-pressed="' + (spot === key) + '" style="--spot-x:' + place.x + '%;--spot-y:' + place.y + '%">'
      + '<span aria-hidden="true">' + spotMark[key] + '</span>' + place.name + '</button>').join('') + '</div>';
  }

  function pond() {
    const place = FISHING_SPOTS[spot];
    let details = spots();
    if (!choosePhase(round.phase)) {
      details = '<span class="fishing-line" aria-hidden="true"></span>';
      if (round.phase === 'reeling') details += '<span class="fishing-fish-shadow" aria-hidden="true">' + picture(round.kind) + '</span>';
      details += '<span class="fishing-float" aria-hidden="true"><i></i></span>';
      if (round.phase === 'bite') details += '<strong class="fish-bite-label">입질!</strong>';
    }
    return '<div class="fishing-pond" data-phase="' + round.phase + '" style="--float-x:' + place.x + '%;--float-y:' + place.y
      + '%">' + picture('pond') + details + '</div>';
  }

  function render() {
    const label = '물가 낚시터';
    if (reading) return { title: '물고기 도감', label, body: book(), footer: button('낚시로 돌아가기', 'back', 'primary') };
    const place = FISHING_SPOTS[spot];
    if (round.phase === 'caught') {
      const fish = FISH[round.kind];
      const awards = earned.map(goal => '★ 새 배지 · ' + goal.name);
      if (round.combos) awards.push('연속 명중 ' + round.combos + '회');
      return {
        title: '물고기를 잡았어요!', label: label + ' · ' + place.name,
        body: '<div class="fish-result">' + picture(round.kind) + '<h3>' + fish.name + '</h3><p>'
          + fish.group + ' · ' + round.length + 'cm</p>'
          + (awards.length ? '<ul class="fish-awards">' + awards.map(award => '<li>' + award + '</li>').join('') + '</ul>' : '') + '</div>',
        footer: button('도감 보기', 'book') + button('자리 바꾸기', 'spots') + button('다시 던지기', 'cast', 'primary'),
      };
    }
    let task = '', action = '', progress = '';
    if (round.phase === 'reeling') {
      task = '표시가 초록 구간에 들어올 때 릴을 감아요.';
      action = button('릴 감기', 'reel', 'primary fish-reel', round.cooldown > 0);
      const gauge = reelGauge(round);
      progress = '<div class="fish-meter" aria-hidden="true" style="--band-left:' + gauge.left * 100 + '%;--band-width:'
        + (gauge.right - gauge.left) * 100 + '%;--gold-left:' + gauge.goldLeft * 100 + '%;--gold-width:'
        + (gauge.goldRight - gauge.goldLeft) * 100 + '%"><span></span><b></b><i></i></div>'
        + '<div class="fish-progress"><strong>릴 감기 ' + round.pulls + ' / ' + FISH[round.kind].pulls + '</strong>'
        + '<span role="status" data-result="' + round.result + '">' + (reelFeedback[round.result] ?? '') + '</span></div>'
        + '<p class="fish-helper">금빛 구간을 두 번 연속 맞히면 릴을 한 번 더 감아요.</p>';
    } else if (round.phase === 'bite') {
      task = '찌가 흔들려요. 지금 낚아채세요!';
      action = button('낚아채기', 'hook', 'primary fish-hook');
      progress = '<div class="fish-bite-meter" aria-hidden="true"><i></i></div>';
    } else if (round.phase === 'waiting') {
      task = '찌를 보면서 물고기가 올 때까지 기다려요.';
      action = button('기다리는 중', 'cast', 'primary', true);
    } else {
      task = round.phase === 'escaped' ? '물고기가 헤엄쳐 갔어요. 다시 던져 보세요.' : '자리를 고르고 낚싯줄을 던져 보세요.';
      action = button('낚싯줄 던지기', 'cast', 'primary');
      progress = '<p class="fish-location-hint" role="status"><strong>' + place.name + '</strong> ' + place.hint + '</p>';
    }
    return {
      title: '꽃바람 섬 낚시', label,
      body: '<div class="fish-play">' + pond() + '<div class="fish-controls"><p class="fish-instruction" role="status">'
        + task + '</p>' + progress + '</div></div>',
      footer: button('도감 보기', 'book') + action,
    };
  }

  function step(delta) {
    return !reading && tickFishing(round, delta);
  }

  function refresh(container) {
    if (reading) return;
    if (round.phase === 'reeling') {
      const meter = container.querySelector('.fish-meter');
      const reel = container.querySelector('.fish-reel');
      const water = container.querySelector('.fishing-pond');
      if (!meter || !reel || !water) return;
      const gauge = reelGauge(round);
      meter.style.setProperty('--fish-marker', gauge.marker * 100 + '%');
      reel.classList.toggle('in-band', gauge.inBand && round.cooldown === 0);
      reel.classList.toggle('in-gold', gauge.inGold && round.cooldown === 0);
      const fraction = motionPreference.matches ? 0 : round.cooldown / REEL_PAUSE;
      const progress = (round.pulls - (round.pulls - round.pullsBeforeTap) * fraction) / FISH[round.kind].pulls;
      const place = FISHING_SPOTS[spot];
      water.style.setProperty('--float-x', place.x + (69 - place.x) * progress + '%');
      water.style.setProperty('--float-y', place.y + (57 - place.y) * progress + '%');
    } else if (round.phase === 'bite') {
      const meter = container.querySelector('.fish-bite-meter');
      meter?.style.setProperty('--bite-left', 100 * Math.max(0, 1 - round.elapsed / BITE_SECONDS) + '%');
    }
  }

  return { reset, handle, render, step, refresh };
}
