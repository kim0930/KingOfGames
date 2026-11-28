import { createFootballMatch, footballAction, stepFootball } from './football.js';
import { createFootballView } from './football-view.js';

const movementKeys = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right', Shift: 'sprint',
};
const actionKeys = { j: 'pass', k: 'shoot', l: 'switch' };

export function renderFootball(action) {
  const hold = (direction, label, mark) => '<button type="button" data-football-hold="' + direction + '" aria-label="' + label + '">' + mark + '</button>';
  return '<section class="football-match" aria-label="축구 경기">'
    + '<div class="football-scoreboard"><div class="football-team waves"><i></i><strong>파도</strong><small>내 팀</small></div>'
    + '<div class="football-score"><strong id="football-score">0 – 0</strong><time id="football-clock">01:30</time></div>'
    + '<div class="football-team sunset"><i></i><strong>노을</strong><small>컴퓨터</small></div>'
    + action('일시정지', 'football-pause', '', 'football-pause') + '</div>'
    + '<div class="football-arena"><canvas id="football-field" width="1000" height="562" role="img" aria-label="햇살 스타디움 축구 경기장"></canvas>'
    + '<div class="football-goal" id="football-goal" aria-hidden="true" hidden><strong>골!</strong><span></span></div>'
    + '<div class="football-slate" id="football-slate"><div><h3 id="football-slate-title">햇살 스타디움</h3>'
    + '<p id="football-slate-text">파도 팀과 노을 팀의 5대5 경기 · 90초</p>'
    + action('경기 시작', 'football-start', '', 'primary football-start') + '</div></div></div>'
    + '<div class="football-feedback"><p id="football-event" role="status"></p><p id="football-possession"></p></div>'
    + '<div class="football-controls"><div class="football-direction" role="group" aria-label="선수 이동">'
    + hold('left', '왼쪽 이동', '←') + hold('up', '위로 이동', '↑') + hold('down', '아래로 이동', '↓') + hold('right', '오른쪽 이동', '→')
    + '</div><div class="football-actions" role="group" aria-label="축구 동작">'
    + hold('sprint', '전력 달리기', '달리기 <kbd>Shift</kbd>')
    + action('패스 <kbd>J</kbd>', 'football-pass', '', 'football-pass') + action('슛 <kbd>K</kbd>', 'football-shoot', '', 'football-shoot')
    + action('태클·전환 <kbd>L</kbd>', 'football-switch', '', 'football-switch') + '</div></div>'
    + '<p class="football-help">방향키 또는 WASD로 이동해요. 터치로는 화면의 이동 버튼을 누르고 있어요. 파도 팀은 오른쪽 골대를 노려요.</p></section>';
}

export function createFootballGame(dialog) {
  let match = createFootballMatch();
  let ui;
  let draw;
  const keys = new Set();
  const pointers = new Map();
  const active = () => dialog.open && dialog.dataset.kind === 'football';

  function clearInput() {
    keys.clear();
    pointers.clear();
  }

  function reset() {
    match = createFootballMatch();
    clearInput();
    ui = undefined;
  }

  function controls() {
    const held = new Set([...keys].map(key => movementKeys[key]).concat([...pointers.values()]));
    return { x: Number(held.has('right')) - Number(held.has('left')), y: Number(held.has('down')) - Number(held.has('up')), sprint: held.has('sprint') };
  }

  function setText(element, value) {
    if (element.textContent !== value) element.textContent = value;
  }

  function sync() {
    if (!ui) return;
    const countdown = Math.ceil(match.seconds);
    setText(ui.clock, String(Math.floor(countdown / 60)).padStart(2, '0') + ':' + String(countdown % 60).padStart(2, '0'));
    setText(ui.score, match.score.join(' – '));
    setText(ui.event, match.phase === 'finished' ? '경기가 끝났어요.' : match.banner);
    setText(ui.possession, match.ball.owner ? (match.ball.owner.team === 0 ? '파도 팀 공' : '노을 팀 공') : '공 경합 중');
    ui.slate.hidden = match.phase === 'playing';
    ui.pause.disabled = match.phase !== 'playing';
    const goal = match.celebration;
    ui.goal.hidden = !goal || match.phase !== 'playing';
    if (goal) {
      ui.goal.dataset.team = goal.team;
      setText(ui.goal.lastElementChild, (goal.team === 0 ? '파도 팀' : '노을 팀') + ' · ' + goal.player.number + '번');
    }
    const activePlay = match.phase === 'playing' && match.restartIn <= 0 && !goal;
    const ownsBall = match.ball.owner === match.controlled;
    const canKick = activePlay && ownsBall && !match.controlled.kick;
    ui.pass.disabled = !canKick;
    ui.shot.disabled = !canKick;
    ui.change.disabled = !activePlay || ownsBall;
    if (match.phase === 'ready') {
      setText(ui.title, '햇살 스타디움');
      setText(ui.copy, '파도 팀과 노을 팀의 5대5 경기 · 90초');
      setText(ui.start, '경기 시작');
    } else if (match.phase === 'paused') {
      setText(ui.title, '일시정지');
      setText(ui.copy, '준비되면 경기를 이어가요.');
      setText(ui.start, '경기 계속');
    } else if (match.phase === 'finished') {
      const [home, away] = match.score;
      setText(ui.title, home === away ? '무승부' : home > away ? '파도 팀 승리!' : '노을 팀 승리');
      setText(ui.copy, home + ' – ' + away + ' · 내 팀 슛 ' + match.shots[0] + '회 · 패스 ' + match.passes[0] + '회');
      setText(ui.start, '다시 경기');
    }
  }

  function setup(root) {
    const canvas = root.querySelector('#football-field');
    if (!canvas || ui?.canvas === canvas) return;
    draw ??= createFootballView();
    ui = {
      canvas, clock: root.querySelector('#football-clock'), score: root.querySelector('#football-score'),
      event: root.querySelector('#football-event'), possession: root.querySelector('#football-possession'), slate: root.querySelector('#football-slate'),
      title: root.querySelector('#football-slate-title'), copy: root.querySelector('#football-slate-text'),
      goal: root.querySelector('#football-goal'),
      pause: root.querySelector('[data-action="football-pause"]'), start: root.querySelector('[data-action="football-start"]'),
      pass: root.querySelector('[data-action="football-pass"]'), shot: root.querySelector('[data-action="football-shoot"]'),
      change: root.querySelector('[data-action="football-switch"]'),
    };
    sync();
    draw(canvas, match);
  }

  function pause() {
    if (match.phase !== 'playing') return;
    match.phase = 'paused';
    clearInput();
    sync();
    ui?.start.focus({ preventScroll: true });
  }

  function handle(name) {
    if (name === 'pause') { pause(); return; }
    if (name === 'start') {
      if (match.phase === 'finished') match = createFootballMatch();
      if (match.phase === 'ready') match.banner = '킥오프! 오른쪽 골대를 노려요.';
      match.phase = 'playing';
      clearInput();
      sync();
      ui?.pause.focus({ preventScroll: true });
    } else if (Object.values(actionKeys).includes(name)) {
      footballAction(match, name, controls());
      sync();
    }
  }

  function step(delta) {
    if (!ui) return;
    if (match.phase === 'playing') {
      const input = controls();
      const steps = Math.max(1, Math.ceil(delta * 90));
      for (let i = 0; i < steps; i++) stepFootball(match, input, delta / steps);
      if (match.phase === 'finished') clearInput();
    }
    sync();
    draw(ui.canvas, match);
  }

  const getKey = event => event.code?.startsWith('Key') ? event.code.slice(3).toLowerCase() : event.key;
  window.addEventListener('keydown', event => {
    if (!active() || match.phase !== 'playing' || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = getKey(event);
    if (Object.hasOwn(movementKeys, key)) {
      event.preventDefault();
      keys.add(key);
    } else if (Object.hasOwn(actionKeys, key)) {
      event.preventDefault();
      if (!event.repeat) handle(actionKeys[key]);
    }
  });
  window.addEventListener('keyup', event => keys.delete(getKey(event)));
  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', () => { if (document.hidden && active()) pause(); });
  dialog.addEventListener('pointerdown', event => {
    const button = event.target.closest('[data-football-hold]');
    if (!button || match.phase !== 'playing' || event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, button.dataset.footballHold);
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    dialog.addEventListener(event, pointer => pointers.delete(pointer.pointerId));
  }

  return { handle, reset, setup, step };
}
