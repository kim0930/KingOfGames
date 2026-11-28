import { shuffle } from './arcade-rules.js';
import { highlightInitial, mnemonicToggle } from './mnemonics.js';
import { elementPhoto } from './element-photos.js';
import { flameLink } from './flame-colors.js';

export const ACTIVITY_SERIES = [
  ['K', '칼륨', '카', '포타슘'], ['Ca', '칼슘', '카'], ['Na', '나트륨', '나', '소듐'],
  ['Mg', '마그네슘', '마'], ['Al', '알루미늄', '알'], ['Zn', '아연', '아'],
  ['Fe', '철', '패'], ['Ni', '니켈', '니'], ['Sn', '주석', '주'], ['Pb', '납', '납'],
  ['H', '수소', '수'], ['Cu', '구리', '구'], ['Hg', '수은', '수'], ['Ag', '은', '은'],
  ['Pt', '백금', '백'], ['Au', '금', '금'],
].map(([symbol, name, syllable, alias], index) => ({ symbol, name, syllable, alias, rank: index + 1 }));

const activityMnemonic = ACTIVITY_SERIES.map(item => item.syllable);
const hydrogen = ACTIVITY_SERIES.find(item => item.symbol === 'H');
const above = ACTIVITY_SERIES.slice(0, hydrogen.rank - 1);
const below = ACTIVITY_SERIES.slice(hydrogen.rank);
const metals = [...above, ...below];
const pairs = metals.flatMap((first, index) => metals.slice(index + 1).map(second => [first, second]));
const nameWithSymbol = item => item.name + '(' + item.symbol + ')';
const isBeforeH = item => item.rank < hydrogen.rank;

export function activityQuestions(random = Math.random) {
  const comparisons = shuffle(pairs, random).slice(0, 4).map(([first, second], index) => {
    const greater = index % 2 === 0;
    const options = quizOptions([first, second], random);
    return {
      prompt: greater ? '이온화 경향이 더 큰 금속은?' : '이온화 경향이 더 작은 금속은?',
      clue: options.map(option => option.value).join(' · '),
      answer: (greater ? first : second).symbol,
      options,
      explanation: '표의 순서 · ' + nameWithSymbol(first) + ' → ' + nameWithSymbol(second),
      note: '앞에 있을수록 전자를 잃어 양이온이 되기 쉬워요.',
    };
  });
  const first = shuffle(above, random)[0];
  const second = shuffle(below, random)[0];
  return [
    ...comparisons,
    {
      prompt: '수소보다 이온화 경향이 큰 금속은?',
      clue: '수소(H)가 비교 기준이에요.',
      answer: first.symbol,
      options: quizOptions([first, second], random),
      explanation: '표의 순서 · ' + nameWithSymbol(first) + ' → H → ' + nameWithSymbol(second),
      note: '수소보다 앞에 있는 금속을 고르면 돼요.',
    },
  ];
}

function quizOptions(items, random) {
  return shuffle(items, random).map(item => ({ value: item.symbol, label: nameWithSymbol(item) }));
}

export function activityLesson(selected, active = false) {
  const side = item => item === hydrogen ? 'reference' : isBeforeH(item) ? 'higher' : 'lower';
  const chart = ACTIVITY_SERIES.map(item =>
    '<li><button type="button" class="activity-tile ' + side(item) + '" data-action="learn-elem-metal" data-value="' + item.symbol
    + '" aria-pressed="' + (item === selected) + '" aria-label="' + item.rank + '번째, ' + nameWithSymbol(item)
    + (active ? ', 암기 글자 ' + item.syllable : '') + '"><span class="activity-step" aria-hidden="true">' + item.rank
    + '</span><span class="activity-syllable' + (active ? ' mnemonic-initial' : '') + '" aria-hidden="true">' + item.syllable
    + '</span><strong>' + item.symbol + '</strong><span class="activity-name">'
    + highlightInitial(item.name, item.syllable, active) + '</span></button></li>').join('');
  const position = selected === hydrogen ? '수소는 금속의 이온화 경향을 비교할 때 기준으로 써요.'
    : '이 표에서 ' + nameWithSymbol(selected) + '의 이온화 경향은 수소보다 ' + (isBeforeH(selected) ? '커요.' : '작아요.');
  return '<p class="learn-directions">이온화 경향은 금속이 전자를 잃고 양이온이 되려는 경향이에요. 이 표를 앞에서부터 읽으면 경향이 큰 순서예요.</p>'
    + mnemonicToggle(activityMnemonic, selected.rank - 1, active)
    + '<div class="activity-order"><span>이온화 경향 큼</span><span aria-hidden="true"></span><span>작음</span></div>'
    + '<p class="activity-guide">각 줄을 왼쪽부터 읽고 아랫줄로 이어가요. 칸을 누르면 자세히 볼 수 있어요.</p>'
    + '<ol class="activity-series" aria-label="이온화 경향이 큰 순서">' + chart + '</ol>'
    + '<article class="activity-detail" aria-live="polite"><span class="activity-detail-symbol ' + side(selected) + '" aria-hidden="true">'
    + selected.symbol + '</span><div><h3>' + highlightInitial(selected.name, selected.syllable, active)
    + (selected.alias ? ' (' + highlightInitial(selected.alias, selected.syllable, active) + ')' : '') + '</h3><p>기호 '
    + selected.symbol + ' · 암기 글자 ' + (active ? '<mark class="mnemonic-initial">' + selected.syllable + '</mark>' : selected.syllable)
    + ' · 표에서 ' + selected.rank + '번째 · ' + (selected === hydrogen ? '비금속' : '금속') + '</p><p>' + position + '</p>'
    + flameLink(selected.symbol) + '</div>' + elementPhoto(selected.symbol) + '</article>'
    + '<p class="element-note">암기 구절의 두 <strong>수</strong>는 수소(H)와 수은(Hg), 끝의 <strong>백·금</strong>은 백금(Pt)과 금(Au)이에요. 실제 반응은 조건에 따라서도 달라져요.</p>';
}
