export const MATH_MODES = {
  starter: { label: '2~5단', min: 2, max: 5 },
  upper: { label: '6~9단', min: 6, max: 9 },
  mixed: { label: '2~9단 섞기', min: 2, max: 9 },
};

export const PICTURE_ITEMS = {
  apple: '사과', shell: '조개껍데기', boot: '장화', pinwheel: '바람개비', can: '물뿌리개',
  ball: '공', star: '별', kite: '연', pot: '화분',
};

const positions = [
  { x: 14, y: 34, size: 7 }, { x: 43, y: 25, size: 7.8 }, { x: 78, y: 26, size: 8 },
  { x: 30, y: 53, size: 9 }, { x: 66, y: 47, size: 8.5 }, { x: 17, y: 77, size: 9 },
  { x: 43, y: 79, size: 8.4 }, { x: 73, y: 76, size: 9 }, { x: 87, y: 55, size: 7.5 },
];

export function shuffle(items, random) {
  const reordered = [...items];
  for (let index = reordered.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    [reordered[index], reordered[swap]] = [reordered[swap], reordered[index]];
  }
  return reordered;
}

export function pictureRound(type, random = Math.random) {
  const keys = Object.keys(PICTURE_ITEMS);
  const selected = shuffle(keys, random);
  const spots = shuffle(positions, random);
  const first = selected.map((item, index) => ({ ...spots[index], item }));
  const targets = shuffle(first.map((_, index) => index), random).slice(0, 5);
  if (type === 'hidden') return { first, targets };
  const second = first.map((slot, index) => {
    const change = targets.indexOf(index);
    if (change < 0) return slot;
    if (change <= 1) return { ...slot, item: null };
    if (change <= 3) return { ...slot, item: selected[(index + change) % selected.length] };
    return { ...slot, x: slot.x + (slot.x > 75 ? -7 : 7), y: slot.y + (slot.y > 65 ? -8 : 8) };
  });
  return { first, second, targets };
}

export function multiplicationRound(mode, random = Math.random) {
  const { min, max } = MATH_MODES[mode];
  const questions = [];
  for (let left = min; left <= max; left++) {
    for (let right = 1; right <= 9; right++) questions.push({ left, right, answer: left * right });
  }
  return shuffle(questions, random).slice(0, 10).map(question => {
    const { left, right, answer } = question;
    const offsets = [-left, left, -right, right, -2, -1, 1, 2, 3];
    const candidates = [...new Set(offsets.map(offset => answer + offset).filter(value => value > 0))];
    return { ...question, options: shuffle([answer, ...shuffle(candidates, random).slice(0, 3)], random) };
  });
}

export function memoryRound(random = Math.random) {
  return shuffle(shuffle(Object.keys(PICTURE_ITEMS), random).slice(0, 4).flatMap(item => [
    { item, type: 'picture' }, { item, type: 'word' },
  ]), random);
}

const shapes = ['●', '▲', '■', '★', '◆'];

export function patternRound(random = Math.random) {
  const questions = Array.from({ length: 5 }, (_, index) => {
    if (index % 2 === 1) {
      const choices = shuffle(shapes, random);
      const sequence = [choices[0], choices[1], choices[0], choices[1], choices[0]];
      return { sequence, answer: choices[1], options: shuffle(choices.slice(0, 4), random), hint: '두 모양이 번갈아 나오는지 살펴보세요.' };
    }
    const step = 2 + Math.floor(random() * 6);
    const start = 1 + Math.floor(random() * 19);
    const direction = index === 4 ? -1 : 1;
    const sequence = Array.from({ length: 4 }, (_, i) => start + (direction === 1 ? i : 4 - i) * step);
    const answer = sequence.at(-1) + step * direction;
    const options = shuffle([answer, answer + 1, answer + 2, answer + step + 2], random);
    return { sequence, answer, options, hint: '옆 숫자끼리 얼마나 차이가 나는지 살펴보세요.' };
  });
  return shuffle(questions, random);
}

