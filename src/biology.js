import { shuffle } from './arcade-rules.js';
import { imagePreviewButton, zoomableImage } from './arcade-image-viewer.js';
import { biologyPhotos, biologyQuestions, biologyTopics } from './biology-data.js';

function link([label, url]) {
  return '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
}

export function createBiology(art, control, finishQuiz = () => {}) {
  let topic = 'cells';
  let step = 0;
  let quiz = null;

  function reset() {
    topic = 'cells';
    step = 0;
    quiz = null;
  }

  function handle(command, value) {
    if (command === 'bio-study') {
      quiz = null;
    } else if ((command === 'bio-quiz' && !quiz) || command === 'bio-retry') {
      quiz = {
        deck: shuffle(biologyQuestions, Math.random).map(item => ({ ...item, choices: shuffle(item.choices, Math.random) })),
        index: 0, picked: null, score: 0,
      };
    } else if (!quiz && command === 'bio-topic' && Object.hasOwn(biologyTopics, value) && topic !== value) {
      topic = value;
      step = 0;
    } else if (!quiz && command === 'bio-step' && Number.isInteger(Number(value)) && biologyTopics[topic].steps[Number(value)]) {
      step = Number(value);
    } else if (quiz && command === 'bio-answer' && quiz.picked === null) {
      const question = quiz.deck[quiz.index];
      const answer = question?.choices[Number(value)];
      if (!answer || value === '') return;
      quiz.picked = answer;
      if (answer === question.answer) quiz.score++;
    } else if (quiz && command === 'bio-next' && quiz.picked !== null) {
      quiz.index++;
      quiz.picked = null;
      if (quiz.index === quiz.deck.length) finishQuiz();
    }
  }

  function selectedButton(label, action, value, css, selected) {
    return control(label, action, value, css).replace('<button ', '<button aria-pressed="' + selected + '" ');
  }

  function photo(name, showCaption) {
    const media = biologyPhotos[name];
    const src = art('biology/' + name);
    return '<figure class="bio-photo">' + zoomableImage(src, media.alt) + '<figcaption>'
      + (showCaption ? '<div class="bio-photo-heading"><strong>' + media.caption + '</strong>' : '<div class="bio-photo-heading">')
      + imagePreviewButton(src, showCaption ? media.caption : '문제 사진') + '</div><small>'
      + link([media.credit, media.url]) + ' · ' + link(media.license) + ' · 크기·형식 조정</small></figcaption></figure>';
  }

  function study() {
    const active = biologyTopics[topic];
    const item = active.steps[step];
    const topics = Object.entries(biologyTopics).map(([key, content]) =>
      selectedButton(content.name, 'bio-topic', key, 'bio-topic', key === topic)).join('');
    const steps = active.steps.map(({ label }, index) =>
      selectedButton(label, 'bio-step', index, 'bio-step', index === step)
    ).join(active.flow ? '<span class="bio-flow-arrow" aria-hidden="true">→</span>' : '');
    return '<nav class="bio-topics" aria-label="생물 주제">' + topics + '</nav>'
      + '<div class="bio-steps' + (active.flow ? ' bio-flow' : '') + '" role="group" aria-label="' + (active.flow ?? active.name + ' 살펴보기') + '">'
      + steps + '</div><div class="bio-exhibit">' + photo(item.image, true)
      + '<section class="bio-notes" aria-labelledby="bio-heading"><h3 id="bio-heading" tabindex="-1">' + item.title + '</h3><p>' + item.text
      + '</p><div class="bio-observe"><strong>관찰 포인트</strong><p>' + item.look + '</p></div>'
      + '<small>' + link(item.source ?? active.source) + '</small></section></div>';
  }

  function quizPage() {
    const question = quiz.deck[quiz.index];
    if (!question) {
      return '<section class="bio-result"><h3 id="bio-heading" tabindex="-1">퀴즈를 마쳤어요!</h3><p>총 '
        + quiz.deck.length + '문제 중 <strong>' + quiz.score + '문제</strong>를 맞혔어요.</p>'
        + control('다시 풀기', 'bio-retry', '', 'action primary') + '</section>';
    }
    const answered = quiz.picked !== null;
    const answers = question.choices.map((choice, index) => {
      const correct = answered && choice === question.answer;
      const wrong = answered && !correct && choice === quiz.picked;
      const status = correct ? ' 정답' : wrong ? ' 내가 고른 오답' : '';
      return control(choice + (status ? '<small>' + status + '</small>' : ''), 'bio-answer', index,
        'action bio-answer' + (correct ? ' correct' : wrong ? ' wrong' : ''), answered);
    }).join('');
    const feedback = answered ? '<div class="bio-feedback"><p id="bio-feedback" tabindex="-1"><strong>'
      + (quiz.picked === question.answer ? '맞았어요!' : '정답은 ‘' + question.answer + '’이에요.')
      + '</strong> ' + question.detail + '</p>' + control(quiz.index + 1 < quiz.deck.length ? '다음 문제' : '결과 보기',
        'bio-next', '', 'action primary') + '</div>' : '';
    return '<section class="bio-quiz" aria-labelledby="bio-heading"><header><span>문제 ' + (quiz.index + 1) + ' / ' + quiz.deck.length
      + '</span><h3 id="bio-heading" tabindex="-1">' + question.prompt + '</h3></header>'
      + (question.image ? photo(question.image, false) : '') + '<div class="bio-answers">' + answers + '</div>' + feedback + '</section>';
  }

  function render() {
    return {
      title: '생물',
      body: '<div class="bio-study"><nav class="bio-modes" aria-label="생물 학습 모드">'
        + selectedButton('관찰하기', 'bio-study', '', 'bio-mode', !quiz)
        + selectedButton('복습 퀴즈', 'bio-quiz', '', 'bio-mode', Boolean(quiz))
        + '</nav>' + (quiz ? quizPage() : study()) + '</div>',
      footer: '',
    };
  }

  return { handle, render, reset };
}
