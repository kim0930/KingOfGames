import { shuffle } from './arcade-rules.js';
import { ACTIVITY_SERIES, activityLesson, activityQuestions } from './metal-activity.js';
import { highlightInitial, mnemonicToggle } from './mnemonics.js';
import { createReactionLab } from './metal-reactions.js';
import { elementPhoto } from './element-photos.js';
import { flameComparison, flameLink, hasFlameSample } from './flame-colors.js';

export const ELEMENTS = [
  [1, 'H', '수소', 1, 1, 'nonmetal', '물(H₂O)은 수소 원자와 산소 원자로 이루어져 있어요.'],
  [2, 'He', '헬륨', 1, 18, 'nonmetal', '공기보다 가벼워서 공중에 뜨는 풍선에 쓰여요.'],
  [3, 'Li', '리튬', 2, 1, 'metal', '휴대폰이나 태블릿에 쓰이는 충전 배터리에는 리튬 이온이 들어 있어요.'],
  [4, 'Be', '베릴륨', 2, 2, 'metal', '가벼우면서도 튼튼해서 제임스 웹 우주 망원경의 거울 재료로 쓰였어요.'],
  [5, 'B', '붕소', 2, 13, 'metalloid', '붕소가 들어 있는 물질은 온도 변화에 잘 견디는 유리를 만드는 데 쓰여요.'],
  [6, 'C', '탄소', 2, 14, 'nonmetal', '연필심 속 흑연과 반짝이는 다이아몬드는 둘 다 탄소로 이루어져 있어요.'],
  [7, 'N', '질소', 2, 15, 'nonmetal', '수증기를 빼고 보면 공기의 약 78%가 질소 기체예요.'],
  [8, 'O', '산소', 2, 16, 'nonmetal', '우리 몸은 숨을 쉴 때 공기 속 산소를 받아들여요.'],
  [9, 'F', '플루오린', 2, 17, 'nonmetal', '충치 예방용 치약에는 플루오린이 들어 있는 물질인 불화물이 쓰여요.'],
  [10, 'Ne', '네온', 2, 18, 'nonmetal', '네온으로 채운 간판의 관에 전기를 흘리면 붉은 주황빛이 나요.'],
  [11, 'Na', '소듐', 3, 1, 'metal', '식탁용 소금의 주성분인 염화 소듐(NaCl)에는 소듐과 염소가 들어 있어요.', '나트륨'],
  [12, 'Mg', '마그네슘', 3, 2, 'metal', '식물 잎의 초록빛을 내는 엽록소에는 마그네슘이 들어 있어요.'],
  [13, 'Al', '알루미늄', 3, 13, 'metal', '가벼운 금속이라 음료 캔이나 얇은 알루미늄 포일을 만드는 데 쓰여요.'],
  [14, 'Si', '규소', 3, 14, 'metalloid', '휴대폰과 컴퓨터 안의 반도체를 만드는 데 널리 쓰여요.'],
  [15, 'P', '인', 3, 15, 'nonmetal', '식물이 자라는 데 필요한 원소라 인이 들어 있는 물질을 비료에 써요.'],
  [16, 'S', '황', 3, 16, 'nonmetal', '황은 노란색 고체로 볼 수 있어요. 우리 몸의 일부 단백질에도 황이 들어 있어요.'],
  [17, 'Cl', '염소', 3, 17, 'nonmetal', '수영장 물을 깨끗하게 관리할 때 염소가 들어 있는 소독제를 쓰기도 해요.'],
  [18, 'Ar', '아르곤', 3, 18, 'nonmetal', '다른 물질과 잘 반응하지 않아 일부 전구 안을 채우는 데 쓰여요.'],
  [19, 'K', '포타슘', 4, 1, 'metal', '바나나나 감자에 포타슘이 들어 있어요.', '칼륨'],
  [20, 'Ca', '칼슘', 4, 2, 'metal', '우리 몸의 뼈와 이에는 칼슘이 들어 있는 물질이 많아요.'],
].map(([number, symbol, name, period, group, kind, example, alias]) => ({ number, symbol, name, period, group, kind, example, alias }));

const periodicMnemonic = [...'수헬리베붕탄질산플네나만알지팹시콜라칼카'];
const groups = [1, 2, 13, 14, 15, 16, 17, 18];
const groupColumn = group => groups.indexOf(group) + (group <= 2 ? 2 : 3);
const types = { metal: '금속', metalloid: '준금속', nonmetal: '비금속' };
const questionTypes = {
  name: { prompt: '이 기호는 어떤 원소를 나타낼까요?', clue: element => element.symbol, option: displayName },
  symbol: { prompt: '이 원소의 기호를 골라 보세요.', clue: displayName, option: element => element.symbol },
  number: { prompt: '이 원소의 원자 번호는 몇 번일까요?', clue: element => displayName(element) + ' · ' + element.symbol, option: element => element.number },
};

function displayName(element) {
  return element.name + (element.alias ? ' (' + element.alias + ')' : '');
}

export function elementQuestions(random = Math.random) {
  const kinds = shuffle(['name', 'symbol', 'number', 'name', 'symbol', 'number'], random);
  return shuffle(ELEMENTS, random).slice(0, kinds.length).map((answer, index) => {
    const kind = kinds[index];
    const other = ELEMENTS.filter(item => item !== answer);
    const candidates = kind === 'number'
      ? other.sort((a, b) => Math.abs(a.number - answer.number) - Math.abs(b.number - answer.number)).slice(0, 6) : other;
    return { kind, answer, options: shuffle([answer, ...shuffle(candidates, random).slice(0, 3)], random) };
  });
}

export function elementBadge(element) {
  return '<span class="element-badge ' + element.kind + '" aria-hidden="true"><small>' + element.number
    + '</small><b>' + element.symbol + '</b></span>';
}

const topics = {
  table: { name: '주기율표', quiz: '원소 퀴즈', completed: '여섯 문제를 모두 풀었어요!' },
  activity: { name: '금속의 이온화 경향', quiz: '이온화 경향 퀴즈', completed: '다섯 문제를 모두 풀었어요!' },
  flame: { name: '불꽃 색 비교' },
};

function tableQuestions() {
  return elementQuestions().map(({ kind, answer, options }) => {
    const type = questionTypes[kind];
    return {
      prompt: type.prompt, clue: type.clue(answer), answer: String(answer.number),
      options: options.map(item => ({ value: String(item.number), label: type.option(item) })),
      explanation: displayName(answer) + ' · 기호 ' + answer.symbol + ' · 원자 번호 ' + answer.number,
      note: answer.example,
    };
  });
}

export function createElementGame(control, finishQuiz = () => {}) {
  const reactionLab = createReactionLab();
  let selected;
  let metal;
  let topic;
  let page;
  let quizzes;
  let highlighted;
  let flame;
  reset();

  function reset() {
    selected = ELEMENTS[7];
    metal = ACTIVITY_SERIES[0];
    topic = 'table';
    page = 'study';
    quizzes = {};
    highlighted = new Set();
    flame = 'Na';
    reactionLab.reset();
  }

  function handle(action, value) {
    const quiz = quizzes[topic];
    if (action === 'elem-topic' && page === 'study' && Object.hasOwn(topics, value)) {
      if (value === 'flame' && topic !== 'flame') {
        const current = (topic === 'table' ? selected : metal).symbol;
        if (hasFlameSample(current)) flame = current;
      }
      topic = value;
    } else if (action === 'elem-flame' && page === 'study' && hasFlameSample(value)) {
      flame = value;
      topic = 'flame';
    } else if (action === 'elem-mnemonic' && page === 'study' && topic !== 'flame') {
      if (highlighted.has(topic)) highlighted.delete(topic);
      else highlighted.add(topic);
    } else if (action === 'elem-select' && page === 'study' && topic === 'table') {
      selected = ELEMENTS.find(element => String(element.number) === value) ?? selected;
    } else if (action === 'elem-metal' && page === 'study' && topic === 'activity') {
      metal = ACTIVITY_SERIES.find(item => item.symbol === value) ?? metal;
      reactionLab.chooseFromChart(value);
    } else if (action.startsWith('elem-lab-') && page === 'study' && topic === 'activity') {
      reactionLab.handle(action, value);
    } else if (action === 'elem-start' && topic !== 'flame') {
      const items = topic === 'activity' ? activityQuestions() : tableQuestions();
      quizzes[topic] = { items, index: 0, picked: null, score: 0 };
      page = 'quiz';
    } else if (action === 'elem-table') {
      page = 'study';
    } else if (action === 'elem-resume' && quiz && quiz.index < quiz.items.length) {
      page = 'quiz';
    } else if (page === 'quiz' && action === 'elem-pick' && quiz.picked === null) {
      const question = quiz.items[quiz.index];
      if (!question.options.some(option => option.value === value)) return;
      quiz.picked = value;
      if (quiz.picked === question.answer) quiz.score++;
    } else if (page === 'quiz' && action === 'elem-next' && quiz.picked !== null) {
      quiz.index++;
      quiz.picked = null;
      if (quiz.index === quiz.items.length) {
        page = 'result';
        finishQuiz();
      }
    }
  }

  function detail(element, active) {
    const letter = periodicMnemonic[element.number - 1];
    const name = highlightInitial(element.name, letter, active)
      + (element.alias ? ' (' + highlightInitial(element.alias, letter, active) + ')' : '');
    return '<article class="element-detail" aria-live="polite">' + elementBadge(element) + '<div><h3>'
      + name + '</h3><p class="element-properties">기호 <strong>' + element.symbol + '</strong> · 원자 번호 <strong>'
      + element.number + '</strong> · ' + element.period + '주기 ' + element.group + '족 · ' + types[element.kind]
      + (active ? ' · 암기 글자 <mark class="mnemonic-initial">' + letter + '</mark>' : '')
      + '</p><p>' + element.example + '</p>' + flameLink(element.symbol) + '</div>' + elementPhoto(element.symbol) + '</article>';
  }

  function tile(element, active) {
    const letter = periodicMnemonic[element.number - 1];
    const name = active && element.alias?.startsWith(letter) ? element.alias : element.name;
    return '<button class="element-cell ' + element.kind + (active ? ' mnemonic-cell' : '')
      + '" type="button" data-action="learn-elem-select" data-value="' + element.number
      + '" aria-pressed="' + (element === selected) + '" aria-label="' + element.number + '번 ' + displayName(element) + ', '
      + element.symbol + (active ? ', 암기 글자 ' + letter : '') + '" style="grid-column:' + groupColumn(element.group)
      + ';grid-row:' + (element.period + 1) + '"><small>' + element.number + '</small><strong>' + element.symbol
      + '</strong><span class="element-name">' + highlightInitial(name, letter, active) + '</span>'
      + (active ? '<mark class="element-cue" aria-hidden="true">' + letter + '</mark>' : '') + '</button>';
  }

  function table(active) {
    const columns = groups.map(group => '<span class="element-axis" style="grid-column:' + groupColumn(group)
      + ';grid-row:1">' + group + '족</span>').join('');
    const rows = [1, 2, 3, 4].map(period => '<span class="element-axis" style="grid-column:1;grid-row:' + (period + 1)
      + '">' + period + '주기</span>' + ELEMENTS.filter(element => element.period === period).map(element => tile(element, active)).join('')).join('');
    const legend = Object.entries(types).map(([kind, name]) => '<li class="' + kind + '">' + name + '</li>').join('');
    return '<p class="learn-directions">1번부터 20번까지. 원소 칸을 눌러 기호와 생활 속 예를 살펴봐요.</p>'
      + mnemonicToggle(periodicMnemonic, selected.number - 1, active)
      + '<p class="element-scroll-note">표를 옆으로 밀어 오른쪽 칸도 볼 수 있어요.</p>'
      + '<div class="element-table-scroll" tabindex="0" role="region" aria-label="원자 번호 1~20 주기율표">'
      + '<div class="element-table">' + columns + '<span class="element-gap" aria-label="3족에서 12족 자리">⋯</span>' + rows + '</div></div>'
      + '<div class="element-key"><p>가로줄은 주기, 세로줄은 족이에요. ⋯은 3~12족이 들어갈 자리예요.</p><ul>'
      + legend + '</ul></div>' + detail(selected, active)
      + '<p class="element-note">원자 번호는 원자핵 속 양성자의 수예요. 예를 들어 산소 원자핵에는 양성자가 8개 있어요.</p>';
  }

  function study(quiz) {
    const activity = topic === 'activity';
    const tabs = '<div class="element-topics" role="group" aria-label="원소 학습 주제">' + Object.entries(topics).map(([id, entry]) =>
      '<button type="button" class="action quiet" data-action="learn-elem-topic" data-value="' + id + '" aria-pressed="'
      + (topic === id) + '">' + entry.name + '</button>').join('') + '</div>';
    if (topic === 'flame') return { title: topics.flame.name, body: tabs + flameComparison(flame), footer: '' };
    const resume = quiz && quiz.index < quiz.items.length;
    const reactionButton = activity ? control(metal.symbol === 'Fe' ? '철의 녹 보기' : '모형 보기 ↓', 'elem-lab-show',
      metal.symbol === 'Fe' ? 'rust' : '') : '';
    return {
      title: activity ? topics.activity.name : '원소주기율표',
      body: tabs + (activity ? activityLesson(metal, highlighted.has(topic)) + reactionLab.render() : table(highlighted.has(topic))),
      footer: reactionButton
        + control(resume ? '퀴즈 이어서 풀기' : topics[topic].quiz + ' 시작', resume ? 'elem-resume' : 'elem-start', '', 'action primary'),
    };
  }

  function question(quiz, tableButton) {
    const item = quiz.items[quiz.index];
    const picked = quiz.picked;
    const options = item.options.map(({ value, label }) => {
      const mark = picked === null ? '' : value === item.answer ? '✓ ' : value === picked ? '× ' : '';
      const style = picked === null ? '' : value === item.answer ? ' correct' : value === picked ? ' chosen-wrong' : '';
      return control(mark + label, 'elem-pick', value, 'action element-option' + style, picked !== null);
    }).join('');
    return {
      title: topics[topic].quiz,
      body: '<div class="learn-progress"><strong>' + (quiz.index + 1) + ' / ' + quiz.items.length + '문제</strong></div>'
        + '<div class="element-question' + (topic === 'activity' ? ' activity-question' : '') + '"><h3 class="element-page-heading" tabindex="-1">'
        + item.prompt + '</h3><strong>' + item.clue + '</strong></div><div class="element-options">' + options + '</div>'
        + (picked !== null ? '<div class="element-feedback" role="status"><p><strong>' + (picked === item.answer ? '정확해요!' : '정답을 함께 살펴봐요.')
          + '</strong></p><p>' + item.explanation + '</p><p>' + item.note + '</p></div>' : ''),
      footer: tableButton + (picked !== null ? control(quiz.index + 1 === quiz.items.length ? '결과 보기' : '다음 문제',
        'elem-next', '', 'action primary') : ''),
    };
  }

  function render() {
    const quiz = quizzes[topic];
    const entry = topics[topic];
    if (page === 'study') return study(quiz);
    const tableButton = control(topic === 'activity' ? '이온화 경향표 보기' : '주기율표 보기', 'elem-table');
    if (page === 'quiz') return question(quiz, tableButton);
    return {
      title: entry.quiz + ' 결과',
      body: '<div class="element-result"><h3 class="element-page-heading" tabindex="-1">' + entry.completed + '</h3><strong>'
        + quiz.score + ' / ' + quiz.items.length + '</strong><p>맞힌 문제 수</p></div>',
      footer: tableButton + control('새 문제 풀기', 'elem-start', '', 'action primary'),
    };
  }

  return { reset, handle, render };
}
