import { MATH_MODES, PICTURE_ITEMS, memoryRound, multiplicationRound, patternRound, pictureRound } from './arcade-rules.js';
import { ELEMENTS, createElementGame, elementBadge } from './elements.js';
import { createEarthScience } from './earth-science.js';
import { createBiology } from './biology.js';
import { createHistory } from './history.js';
import { historyChapters } from './history-data.js';
import { historyEventKey } from './history-comparison.js';
import { createMathChapter } from './math-chapter.js';
import { dailyRecruitQuest, QUAKE_QUEST, RECRUIT_LETTERS_REQUIRED, recruitLetterCount } from './adventure.js';
import { RECRUIT_SUBJECTS } from './recruit-quests.js';

const games = {
  math: ['수학', '덧셈·뺄셈부터 분수, 도형, 그래프까지 예제를 보고 연습해요.'],
  hidden: ['숨은 그림 찾기', '정원에서 목록에 있는 물건 다섯 가지를 찾아요.', 'apple'],
  differences: ['틀린 그림 찾기', '두 그림을 비교해 달라진 곳 다섯 군데를 찾아요.', 'pinwheel'],
  multiplication: ['구구단 기록 도전', '구구단 10문제를 풀고 나만의 최고 기록을 세워요.', 'star'],
  memory: ['그림과 낱말 짝 맞추기', '카드를 뒤집어 그림과 이름이 같은 짝을 찾아요.', 'shell'],
  patterns: ['규칙 찾기', '숫자나 모양의 규칙을 찾아 다음에 올 것을 골라요.', 'kite'],
  elements: ['원소주기율표', '원소 20가지와 금속의 이온화 경향을 살펴보고 퀴즈를 풀어요.'],
  earth: ['지구과학', '지진과 달, 공룡과 고래를 그림과 사진으로 탐험해요.'],
  biology: ['생물', '세포, 식물, 동물의 한살이와 먹이사슬을 사진으로 살펴봐요.'],
  'korean-history': ['한국 역사', '사건 연표와 고려·조선의 신분제, 역대 왕을 살펴봐요.'],
  'world-history': ['세계 역사', '고대 문명부터 현대까지, 세계 연표와 미국 역사를 살펴봐요.'],
};

function duration(milliseconds) {
  if (milliseconds == null) return '기록 없음';
  return (milliseconds / 1000).toFixed(1) + '초';
}

function control(label, name, value = '', style = 'action quiet', disabled = false, description = '') {
  return '<button type="button" class="' + style + '" data-action="learn-' + name + '" data-value="' + value + '"'
    + (description ? ' aria-label="' + description + '"' : '') + (disabled ? ' disabled' : '') + '>' + label + '</button>';
}

export function createArcade(art, readRecord, recordTime, finishRound = () => {}, completeQuakeQuest, finishRecruitQuest) {
  let round = null;
  const elements = createElementGame(control, () => finishRound('elements'));
  const earth = createEarthScience(art, control, completeQuakeQuest);
  const biology = createBiology(art, control, () => finishRound('biology'));
  const history = createHistory(art, control, () => finishRound('korean-history'));
  const math = createMathChapter(control, () => finishRound('math'));

  function picture(item) {
    return '<img src="' + art('arcade/' + item) + '" alt="" draggable="false">';
  }

  function open(type) {
    if (!Object.hasOwn(games, type)) return;
    round = { type, feedback: '', finished: false };
    if (type === 'elements') {
      elements.reset();
    } else if (type === 'earth') {
      earth.reset();
    } else if (type === 'biology') {
      biology.reset();
    } else if (type === 'math') {
      math.reset();
    } else if (Object.hasOwn(historyChapters, type)) {
      history.reset();
    } else if (type === 'hidden' || type === 'differences') {
      round.data = pictureRound(type);
      round.found = new Set();
    } else if (type === 'memory') {
      round.deck = memoryRound();
      round.visible = [];
      round.matched = new Set();
      round.turns = 0;
    } else if (type === 'patterns') {
      round.questions = patternRound();
      round.index = 0;
      round.misses = new Set();
    }
  }

  function gameTime() {
    return round.elapsed + (round.startedAt == null ? 0 : performance.now() - round.startedAt);
  }

  function changeVisibility(hidden) {
    if (round?.type !== 'multiplication' || !round.questions || round.finished) return;
    if (hidden && round.startedAt != null) {
      round.elapsed = gameTime();
      round.startedAt = null;
    } else if (!hidden && round.startedAt == null) round.startedAt = performance.now();
  }

  function startMultiplication(mode) {
    if (round?.type !== 'multiplication' || !Object.hasOwn(MATH_MODES, mode)) return;
    round = { type: 'multiplication', mode, questions: multiplicationRound(mode), index: 0,
      startedAt: document.hidden ? null : performance.now(), elapsed: 0, finished: false, misses: new Set(), feedback: '' };
  }

  function answer(value) {
    if ((round.type !== 'multiplication' && round.type !== 'patterns') || !round.questions || round.finished) return;
    const item = round.questions[round.index];
    if (!item.options.some(option => String(option) === value) || round.misses.has(value)) return;
    if (String(item.answer) !== value) {
      round.misses.add(value);
      round.feedback = round.type === 'patterns' ? item.hint : '조금만 더 생각해 봐요. ' + item.left + '씩 ' + item.right + '번 더해 보세요.';
      return;
    }
    round.index++;
    round.feedback = '';
    round.misses.clear();
    if (round.index < round.questions.length) return;
    round.finished = true;
    if (round.type === 'multiplication') {
      round.time = Math.max(100, Math.round(gameTime() / 100) * 100);
      round.best = recordTime(round.mode, round.time);
    }
  }

  function find(value) {
    if ((round.type !== 'hidden' && round.type !== 'differences') || round.finished) return;
    const index = Number(value);
    if (!Number.isInteger(index) || !round.data.first[index] || round.found.has(index)) return;
    if (!round.data.targets.includes(index)) {
      round.feedback = round.type === 'hidden' ? '목록에 있는 다른 물건을 찾아봐요.' : '두 그림에서 달라진 곳을 눌러 보세요.';
      return;
    }
    round.found.add(index);
    if (round.hint === index) round.hint = undefined;
    round.feedback = '';
    round.finished = round.found.size === round.data.targets.length;
  }

  function turnCard(value) {
    if (round.type !== 'memory' || round.finished || round.visible.length >= 2) return;
    const index = Number(value);
    if (!Number.isInteger(index) || !round.deck[index] || round.matched.has(index) || round.visible.includes(index)) return;
    round.visible.push(index);
    if (round.visible.length < 2) return;
    round.turns++;
    const [first, second] = round.visible;
    if (round.deck[first].item === round.deck[second].item) {
      round.matched.add(first);
      round.matched.add(second);
      round.feedback = '짝을 찾았어요!';
      round.visible = [];
      round.finished = round.matched.size === round.deck.length;
    } else round.feedback = '그림과 낱말이 같은 짝을 찾아봐요.';
  }

  function reset() {
    if (round?.type === 'earth') earth.reset();
    round = null;
  }

  function openQuestLesson([game, topic, detail]) {
    open(game);
    if (game === 'earth') {
      earth.handle('earth-chapter', topic);
      if (detail !== undefined) earth.handle(topic === 'quake' ? 'earth-quake-cause' : 'earth-step', detail);
    } else if (game === 'math') {
      math.handle('math-topic', topic);
      if (detail !== undefined) math.handle('math-section', detail);
    } else {
      history.handle(game, 'history-compare-event', historyEventKey(game, topic));
    }
  }

  function handle(command, value, state) {
    if (command === 'library') { reset(); return; }
    if (command === 'open') { open(value); return; }
    if (command === 'earth-quest') {
      open('earth');
      earth.handle('earth-quake-cause', 'transform');
      return;
    }
    if (command === 'recruit-quest-open') {
      const quest = dailyRecruitQuest(state, value);
      if (quest) round = { type: 'recruit-quest', quest, missed: false };
      return;
    }
    if (!round) return;
    if (round.type === 'recruit-quest') {
      const { quest } = round;
      if (command === 'recruit-quest-study') openQuestLesson(quest.lesson);
      if (command === 'recruit-quest-answer') {
        const current = dailyRecruitQuest(state, quest.subject);
        const choice = quest.choices[value];
        if (current.day !== quest.day || current.completed || typeof choice !== 'string') return;
        if (choice === quest.answer) finishRecruitQuest?.(quest, choice);
        else round.missed = true;
      }
      return;
    }
    if (round.type === 'elements') { elements.handle(command, value); return; }
    if (round.type === 'earth') { earth.handle(command, value); return; }
    if (round.type === 'biology') { biology.handle(command, value); return; }
    if (round.type === 'math') { math.handle(command, value); return; }
    if (Object.hasOwn(historyChapters, round.type)) {
      round.type = history.handle(round.type, command, value) ?? round.type;
      return;
    }
    const wasFinished = round.finished;
    if (command === 'start-math') startMultiplication(value);
    else if (command === 'answer') answer(value);
    else if (command === 'find') find(value);
    else if (command === 'picture-size' && round.type === 'differences') round.large = !round.large;
    else if (command === 'hint' && round.data && !round.finished) {
      round.hint = round.data.targets.find(index => !round.found.has(index));
      round.feedback = '동그라미 안을 살펴보세요.';
    } else if (command === 'card') turnCard(value);
    else if (command === 'reset-cards' && round.type === 'memory' && round.visible.length === 2) {
      round.visible = [];
      round.feedback = '';
    }
    if (round.finished && !wasFinished) finishRound(round.type);
  }

  function cover(id, item) {
    if (id === 'math') return '<span class="math-cover" aria-hidden="true"><span>+</span><span>×</span></span>';
    if (id === 'elements') return elementBadge(ELEMENTS[7]);
    if (id === 'earth') return '<img class="earth-cover" src="' + art('earth/triceratops') + '" alt="" draggable="false">';
    if (id === 'biology') return '<img class="bio-cover" src="' + art('biology/frog') + '" alt="" draggable="false">';
    if (Object.hasOwn(historyChapters, id)) return history.cover(id);
    return picture(item);
  }

  function library() {
    return '<div class="arcade-library">' + Object.entries(games).map(([id, [name, description, item]]) =>
      control('<span class="learn-card-art">' + cover(id, item)
        + '</span><span><strong>' + name + '</strong><small>'
        + description + '</small></span><span class="learn-card-arrow" aria-hidden="true">›</span>', 'open', id, 'learn-card')
    ).join('') + '</div>';
  }

  function scene(slots, caption) {
    return '<figure class="picture-figure">' + (caption ? '<figcaption>' + caption + '</figcaption>' : '')
      + '<div class="picture-board"><img class="picture-yard" src="' + art('arcade/yard') + '" alt="햇살 정원" draggable="false">'
      + slots.map(({ x, y, item, size }, index) => {
        const found = round.found.has(index);
        const hint = round.hint === index;
        return '<div class="picture-slot' + (found ? ' found' : '') + (hint ? ' hinted' : '')
          + '" style="left:' + x + '%;top:' + y + '%;--picture-size:' + size + '%">'
          + (item ? picture(item) : '') + control('', 'find', index, 'picture-hit', found,
            found ? '찾은 위치 ' + (index + 1) : '위치 ' + (index + 1)) + (found ? '<span aria-hidden="true">✓</span>' : '') + '</div>';
      }).join('') + '</div></figure>';
  }

  function pictures() {
    const hidden = round.type === 'hidden';
    const { first, second, targets } = round.data;
    const wanted = hidden ? '<ul class="picture-targets">' + targets.map(index => {
      const item = first[index].item;
      const found = round.found.has(index);
      return '<li class="' + (found ? 'found' : '') + '">' + picture(item) + '<span>' + PICTURE_ITEMS[item]
        + (found ? ' ✓' : '') + '</span></li>';
    }).join('') + '</ul>' : '';
    const zoom = hidden ? '' : control(round.large ? '나란히 보기' : '그림 확대', 'picture-size', '', 'action quiet picture-scale');
    return '<div class="learn-progress"><strong>찾았어요 ' + round.found.size + ' / ' + targets.length
      + '</strong><span class="picture-actions">' + zoom + control('힌트', 'hint') + '</span></div>' + wanted
      + '<div class="' + (hidden ? 'picture-single' : 'picture-pair' + (round.large ? ' picture-large' : '')) + '">' + scene(first, hidden ? '' : '그림 1')
      + (hidden ? '' : scene(second, '그림 2')) + '</div>';
  }

  function question() {
    const item = round.questions[round.index];
    const equation = round.type === 'multiplication';
    const board = equation
      ? '<div class="learn-equation">' + item.left + ' <span>×</span> ' + item.right + ' <span>=</span> ?</div>'
      : '<div class="learn-sequence">' + item.sequence.map(value => '<span>' + value + '</span>').join('')
        + '<span class="sequence-missing">?</span></div>';
    return '<div class="learn-progress"><strong>' + (round.index + 1) + ' / ' + round.questions.length + '문제</strong>'
      + (equation ? '<span id="arcade-clock" aria-label="걸린 시간">0.0초</span>' : '') + '</div>' + board
      + '<div class="learn-options">' + item.options.map(option =>
        control(option, 'answer', option, 'action learn-answer', round.misses.has(String(option)))
      ).join('') + '</div>';
  }

  function difficulty() {
    return '<div class="math-modes">' + Object.entries(MATH_MODES).map(([id, mode]) =>
      '<article class="math-mode"><div><h3>' + mode.label + '</h3><p>최고 기록 ' + duration(readRecord(id)) + '</p></div>'
      + control('시작', 'start-math', id, 'action primary') + '</article>'
    ).join('') + '</div>';
  }

  function memory() {
    return '<div class="learn-progress"><strong>찾은 짝 ' + round.matched.size / 2 + ' / 4</strong><span>시도 ' + round.turns + '번</span></div>'
      + '<div class="memory-grid">' + round.deck.map(({ item, type }, index) => {
        const found = round.matched.has(index);
        const shown = found || round.visible.includes(index);
        const label = shown ? (type === 'picture' ? picture(item) : PICTURE_ITEMS[item]) : '✿';
        return control(label, 'card', index, 'memory-card' + (shown ? ' turned' : '') + (found ? ' matched' : ''),
          found || shown || round.visible.length === 2, shown ? PICTURE_ITEMS[item] : '카드 ' + (index + 1));
      }).join('') + '</div>' + (round.visible.length === 2 ? control('카드 다시 덮기', 'reset-cards', '', 'action primary') : '');
  }

  function result() {
    const math = round.type === 'multiplication';
    const message = math ? '10문제를 모두 풀었어요!'
      : round.type === 'memory' ? '그림과 낱말 네 쌍을 모두 맞혔어요!'
        : round.type === 'patterns' ? '다섯 가지 규칙을 모두 찾았어요!' : '다섯 곳을 모두 찾았어요!';
    return '<div class="learn-result">' + picture(games[round.type][2]) + '<h3>' + (round.best ? '새 최고 기록!' : '잘했어요!')
      + '</h3><p>' + message + '</p>' + (math ? '<dl><div><dt>이번 기록</dt><dd>' + duration(round.time)
        + '</dd></div><div><dt>최고 기록 · ' + MATH_MODES[round.mode].label + '</dt><dd>' + duration(readRecord(round.mode)) + '</dd></div></dl>' : '')
      + '</div>';
  }

  function recruitQuests(state) {
    const quakeDone = state.adventure?.quakeQuest;
    const letters = recruitLetterCount(state);
    const quest = '<div class="recruit-quest-row"><div><span class="recruit-quest-subject">특별 의뢰</span><h4>'
      + QUAKE_QUEST.title + '</h4><p>'
      + (quakeDone ? '추천서 1장과 숨은 동굴 단서를 받았어요.'
        : '지진 모형을 관찰하면 추천서 1장, 별 ' + QUAKE_QUEST.reward.renown + '개와 숨은 동굴 단서를 받아요.')
      + '</p></div>' + control(quakeDone ? '지진 의뢰 다시 보기' : '지진 의뢰 시작', 'earth-quest', '', 'action quiet') + '</div>';
    const now = Date.now();
    const daily = Object.keys(RECRUIT_SUBJECTS).map(subject => {
      const { title, label, completed } = dailyRecruitQuest(state, subject, now);
      return '<div class="recruit-quest-row" data-subject="' + subject + '"><div><span class="recruit-quest-subject">' + label + '</span><h4>' + title + '</h4><p>'
        + (completed ? '추천서 받음' : '완료 보상 · 추천서 1장') + '</p></div>'
        + control(completed ? '해설 보기' : '의뢰 시작', 'recruit-quest-open', subject, 'action quiet', false,
          label + ' ' + (completed ? '해설 보기' : '의뢰 시작')) + '</div>';
    }).join('');
    return '<section class="recruit-letters recruit-letter-quests" aria-labelledby="recruit-quests-title">'
      + '<div class="recruit-letter-heading"><h3 id="recruit-quests-title" tabindex="-1">영입 추천서 의뢰</h3>'
      + '<strong class="recruit-letter-count">보유 ' + letters + '장</strong></div>'
      + '<p>매일 한국 시간 자정에 과목별 의뢰가 바뀌어요. 추천서 ' + RECRUIT_LETTERS_REQUIRED + '장으로 영웅 한 명의 영입 비용을 절반으로 줄여요.</p>'
      + '<div class="recruit-quest-list">' + daily + quest + '</div>'
      + (letters >= RECRUIT_LETTERS_REQUIRED
        ? '<button type="button" class="action primary" data-action="open-hero">영웅 영입 보러 가기</button>' : '') + '</section>';
  }

  function renderRecruitQuest(state) {
    const { quest, missed } = round;
    const { subject, day, label, title, prompt, hint, choices, explanation } = quest;
    const current = dailyRecruitQuest(state, subject);
    let task;
    if (day !== current.day) {
      task = '<p id="daily-quest-result" tabindex="-1">오늘의 의뢰가 바뀌었어요.</p>'
        + control('새 의뢰 열기', 'recruit-quest-open', subject, 'action primary');
    } else if (current.completed) {
      task = '<p id="daily-quest-result" class="recruit-quest-result" role="status" tabindex="-1"><strong>추천서 1장 획득</strong> ' + explanation + '</p>';
    } else {
      task = (missed ? '<p id="daily-quest-hint" class="quake-quest-hint" role="status" tabindex="-1">' + hint + '</p>' : '')
        + '<div class="recruit-quest-answers">' + choices.map((choice, index) => control(choice, 'recruit-quest-answer', index)).join('') + '</div>';
    }
    return '<section class="recruit-letters recruit-quest-detail" data-subject="' + subject + '" aria-labelledby="daily-quest-title">'
      + '<span class="recruit-quest-subject">' + label + '</span><h3 id="daily-quest-title" tabindex="-1">' + title + '</h3>'
      + '<p class="recruit-quest-prompt">' + prompt + '</p>' + task
      + (day === current.day ? control('관련 학습 보기', 'recruit-quest-study') : '') + '</section>';
  }

  function render(state) {
    const label = '배움 게임장';
    if (!round) return { title: label, label: '내 마을', body: recruitQuests(state) + library(), footer: '', library: true };
    if (round.type === 'recruit-quest') {
      return { title: '오늘의 추천서 의뢰', label, body: renderRecruitQuest(state), footer: control('다른 의뢰 보기', 'library') };
    }
    const subject = Object.hasOwn(historyChapters, round.type) ? 'history' : round.type;
    const listButton = control('게임 목록', 'library') + (Object.hasOwn(RECRUIT_SUBJECTS, subject)
      ? control('오늘의 ' + RECRUIT_SUBJECTS[subject].label + ' 의뢰', 'recruit-quest-open', subject) : '');
    if (round.type === 'biology') return { ...biology.render(), label, footer: listButton };
    if (round.type === 'math') return { ...math.render(), label, footer: listButton };
    if (Object.hasOwn(historyChapters, round.type)) {
      const panel = history.render(round.type);
      return { ...panel, label, footer: listButton };
    }
    if (round.type === 'elements' || round.type === 'earth') {
      const panel = round.type === 'earth' ? earth.render(state.adventure?.quakeQuest) : elements.render();
      return { ...panel, label, footer: listButton + panel.footer };
    }
    const [title, directions] = games[round.type];
    const page = '<p class="learn-directions">' + directions + '</p>';
    const feedback = '<p class="learn-feedback" role="status">' + (round.feedback || '') + '</p>';
    if (round.finished) return { title, label, body: result(), footer: listButton
      + (round.type === 'multiplication' ? control('같은 단계 다시 하기', 'start-math', round.mode, 'action primary')
        : control('한 번 더', 'open', round.type, 'action primary')) };
    let contents;
    if (round.type === 'hidden' || round.type === 'differences') contents = pictures();
    else if (round.type === 'memory') contents = memory();
    else if (round.type === 'multiplication' && !round.questions) contents = difficulty();
    else contents = question();
    return { title, label, body: page + contents + feedback, footer: listButton };
  }

  function refreshClock(element) {
    if (!element || !round?.questions || round.finished || round.type !== 'multiplication') return;
    const current = duration(gameTime());
    if (element.textContent !== current) element.textContent = current;
  }

  function refreshEarth(container) {
    if (round?.type === 'earth') earth.refresh(container);
  }

  function setMoonTick(value, container) {
    if (round?.type === 'earth') earth.setMoonTick(value, container);
  }

  return { handle, render, reset, refreshClock, changeVisibility, refreshEarth, setMoonTick };
}
