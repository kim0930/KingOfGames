import { shuffle } from './arcade-rules.js';
import { mathTopics } from './math-data.js';

function diagramLabel(description) {
  return description ? ' role="img" aria-label="' + description + '"' : ' aria-hidden="true"';
}

function shapePicture(kind, description) {
  return '<span class="math-figure" data-shape="' + kind + '"' + diagramLabel(description) + '><span></span></span>';
}

function angleDiagram({ degrees, short, label, description }) {
  return '<figure class="math-angle-diagram"' + diagramLabel(description) + '><span class="math-angle" style="--angle:' + degrees + 'deg"'
    + (short ? ' data-short' : '') + (degrees === 90 ? ' data-right' : '') + '>'
    + '<span class="math-angle-ray"></span><span class="math-angle-ray"></span></span>'
    + (label ? '<figcaption>' + label + '</figcaption>' : '') + '</figure>';
}

function symmetryDiagram({ rows, mark = '', description }) {
  const cells = Array.from(rows.join(''), cell => cell === '#' ? '<span class="filled"></span>' : '<span></span>').join('');
  return '<div class="math-symmetry" data-mark="' + mark + '" style="--columns:' + rows[0].length + '"'
    + diagramLabel(description) + '>' + cells + '</div>';
}

function mathModel({ fraction, rectangle, graph, shape, angles, symmetry }) {
  if (shape) return shapePicture(shape.kind, shape.description);
  if (angles) return '<div class="math-angle-group">' + angles.map(angleDiagram).join('') + '</div>';
  if (symmetry) return symmetryDiagram(symmetry);
  if (fraction) {
    const { total, filled } = fraction;
    return '<div class="math-fraction" role="img" aria-label="같은 크기의 ' + total + '칸 중 ' + filled + '칸이 색칠된 그림">'
      + Array.from({ length: total }, (_, index) => '<span class="' + (index < filled ? 'filled' : '') + '"></span>').join('') + '</div>';
  }
  if (rectangle) {
    const { width, height } = rectangle;
    return '<div class="math-rectangle" role="img" style="--columns:' + width + ';--rows:' + height
      + '" aria-label="가로 ' + width + '칸, 세로 ' + height + '칸으로 나뉜 직사각형. 각 칸의 한 변은 1 센티미터">'
      + '<span>' + width + ' cm</span><span>' + height + ' cm</span></div>';
  }
  if (graph) {
    return '<ul class="math-graph" aria-label="막대그래프, 한 칸에 한 개">' + graph.map(([name, count]) =>
      '<li><span>' + name + '</span><span class="math-bar" aria-hidden="true">' + '<i></i>'.repeat(count)
      + '</span><strong>' + count + '</strong></li>'
    ).join('') + '</ul>';
  }
  return '';
}

export function createMathChapter(control, finishQuiz) {
  let topic;
  let section;
  let quiz;

  function reset() {
    topic = 'numbers';
    section = 0;
    quiz = null;
  }

  function handle(command, value) {
    if (command === 'math-topic' && Object.hasOwn(mathTopics, value)) {
      if (topic !== value) section = 0;
      topic = value;
      quiz = null;
    } else if (command === 'math-section' && !quiz && /^\d+$/.test(value) && mathTopics[topic].sections?.[value]) {
      section = Number(value);
    } else if (command === 'math-study') {
      quiz = null;
    } else if (command === 'math-quiz') {
      const active = mathTopics[topic];
      const questions = active.sections?.[section]?.questions ?? active.questions;
      quiz = { questions: questions.map(question => ({ ...question, choices: shuffle(question.choices, Math.random) })),
        index: 0, picked: null, score: 0 };
    } else if (quiz && command === 'math-answer' && quiz.picked === null) {
      const question = quiz.questions[quiz.index];
      const picked = question?.choices[value];
      if (!question?.choices.includes(picked)) return;
      quiz.picked = picked;
      if (picked === question.answer) quiz.score++;
    } else if (quiz && command === 'math-next' && quiz.picked !== null) {
      quiz.index++;
      quiz.picked = null;
      if (quiz.index === quiz.questions.length) finishQuiz();
    }
  }

  function selectedButton(label, command, value, selected) {
    return control(label, command, value, 'action math-topic').replace('<button ', '<button aria-pressed="' + selected + '" ');
  }

  function study(topicData) {
    const { sections } = topicData;
    const lesson = sections ? sections[section] : topicData;
    const sectionPicker = sections ? '<div class="math-sections" role="group" aria-label="도형 단원">'
      + sections.map(({ name }, index) => selectedButton(name, 'math-section', index, index === section)).join('') + '</div>' : '';
    const examples = lesson.examples ? '<div class="math-examples">'
      + lesson.examples.map(example => '<p>' + example + '</p>').join('') + '</div>' : '';
    const cards = lesson.cards ?? lesson.shapes;
    const gallery = cards ? '<ul class="math-shapes">' + cards.map(card =>
      '<li>' + (card.kind ? shapePicture(card.kind) : mathModel(card)) + '<h4>' + card.name + '</h4><p>' + card.description + '</p></li>'
    ).join('') + '</ul>' : '';
    return sectionPicker + '<article class="math-lesson"><h3 id="math-heading" tabindex="-1">' + lesson.title + '</h3>' + mathModel(lesson)
      + examples + '<p>' + lesson.explanation + '</p>'
      + gallery
      + control((lesson.questions && sections ? lesson.name + ' ' : '') + '연습 문제 풀기', 'math-quiz', '', 'action primary') + '</article>';
  }

  function practice() {
    const { questions, index, picked, score } = quiz;
    const question = questions[index];
    if (!question) {
      return '<section class="math-lesson math-result"><h3 id="math-heading" tabindex="-1">연습을 마쳤어요!</h3>'
        + '<p><strong>' + questions.length + '문제 중 ' + score + '문제</strong>를 맞혔어요.</p><div class="math-actions">'
        + control('예제 다시 보기', 'math-study') + control('다시 풀기', 'math-quiz', '', 'action primary') + '</div></section>';
    }
    const answered = picked !== null;
    const options = question.choices.map((choice, position) => {
      let style = 'action math-answer';
      if (answered && choice === question.answer) style += ' correct';
      else if (choice === picked) style += ' wrong';
      return control(choice, 'math-answer', position, style, answered);
    }).join('');
    const feedback = answered ? '<div class="math-feedback"><p id="math-feedback" tabindex="-1"><strong>'
      + (picked === question.answer ? '맞았어요!' : '정답은 ‘' + question.answer + '’이에요.') + '</strong> '
      + question.explanation + '</p>' + control(index + 1 === questions.length ? '결과 보기' : '다음 문제', 'math-next', '', 'action primary') + '</div>' : '';
    return '<section class="math-lesson"><div class="learn-progress"><strong id="math-progress">문제 ' + (index + 1) + ' / ' + questions.length
      + '</strong>' + control('예제로 돌아가기', 'math-study') + '</div><h3 id="math-heading" tabindex="-1" aria-describedby="math-progress">'
      + question.prompt + '</h3>'
      + mathModel(question) + '<div class="math-answers">' + options + '</div>' + feedback + '</section>';
  }

  function render() {
    const topics = Object.entries(mathTopics).map(([id, lesson]) => selectedButton(lesson.name, 'math-topic', id, topic === id)).join('');
    return { title: '수학', body: '<div class="math-chapter"><div class="math-topics" role="group" aria-label="수학 주제">' + topics
      + '</div>' + (quiz ? practice() : study(mathTopics[topic])) + '</div>' };
  }

  return { reset, handle, render };
}
