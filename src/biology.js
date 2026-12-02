import { shuffle } from './arcade-rules.js';
import { imagePreviewButton, zoomableImage } from './arcade-image-viewer.js';
import { biologyPhotos } from './biology-data.js';
import { biologyGroups, biologyIllustrations, curriculumQuestions, curriculumSource, curriculumTopics } from './biology-curriculum.js';
import { biologyModel } from './biology-models.js';
import { attachDigestion, digestionModel } from './biology-digestion.js';
import { attachPlantModel, plantModel } from './biology-plants.js';

function link([label, url]) {
  return '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
}

export function createBiology(art, control, finishQuiz = () => {}) {
  let group = biologyGroups[0];
  let topic = group.topics[0];
  let step = 0;
  let quiz = null;
  let activePanel = null;
  let detachModel;

  function refresh(container) {
    const panel = container?.querySelector('[data-bio-digestion], [data-bio-plants]') ?? null;
    if (panel === activePanel) return;
    detachModel?.();
    activePanel = panel;
    const attach = panel?.hasAttribute('data-bio-plants') ? attachPlantModel : attachDigestion;
    detachModel = panel ? attach(panel) : undefined;
  }

  function reset() {
    refresh();
    group = biologyGroups[0];
    topic = group.topics[0];
    step = 0;
    quiz = null;
  }

  function handle(command, value) {
    if (command === 'bio-study') {
      quiz = null;
    } else if ((command === 'bio-quiz' && !quiz) || command === 'bio-retry') {
      const questions = shuffle(curriculumQuestions.filter(item => group.topics.includes(item.topic)), Math.random);
      const deck = group.id === 'middle' ? group.topics.map(key => questions.find(item => item.topic === key)) : questions;
      quiz = {
        deck: shuffle(deck, Math.random).map(item => ({ ...item, choices: shuffle(item.choices, Math.random) })),
        index: 0, picked: null, score: 0,
      };
    } else if (!quiz && command === 'bio-grade') {
      const nextGroup = biologyGroups.find(item => item.id === value);
      if (!nextGroup || nextGroup === group) return;
      group = nextGroup;
      topic = group.topics[0];
      step = 0;
    } else if (!quiz && command === 'bio-topic' && group.topics.includes(value) && topic !== value) {
      topic = value;
      step = 0;
    } else if (!quiz && command === 'bio-step' && Number.isInteger(Number(value)) && value !== '' && curriculumTopics[topic].steps[Number(value)]) {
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
    const [caption, alt] = media ? [media.caption, media.alt] : biologyIllustrations[name];
    const credit = media ? link([media.credit, media.url]) + ' · ' + link(media.license) + ' · 크기·형식 조정' : '학습용 삽화 · AI 생성';
    const src = art('biology/' + name);
    return '<figure class="bio-photo">' + zoomableImage(src, alt) + '<figcaption>'
      + '<div class="bio-photo-heading">' + (showCaption ? '<strong>' + caption + '</strong>' : '')
      + imagePreviewButton(src, showCaption ? caption : '문제 사진') + '</div><small>'
      + credit + '</small></figcaption></figure>';
  }

  function study() {
    const active = curriculumTopics[topic];
    const item = active.steps[step];
    const grades = biologyGroups.map(({ id, label }) =>
      selectedButton(label, 'bio-grade', id, 'bio-mode', id === group.id)).join('');
    const topics = group.topics.map(key =>
      selectedButton(curriculumTopics[key].name, 'bio-topic', key, 'bio-topic', key === topic)).join('');
    const steps = active.steps.map(({ label }, index) =>
      selectedButton(label, 'bio-step', index, 'bio-step', index === step)
    ).join(active.flow ? '<span class="bio-flow-arrow" aria-hidden="true">→</span>' : '');
    const source = item.source ?? active.source;
    const digestion = topic === 'body' && step === 1;
    let plantMode;
    if (topic === 'plants' && step < 2) plantMode = step === 0 ? 'sprout' : 'grow';
    if (topic === 'plant-parts' && step === 2) plantMode = 'photosynthesis';
    if (topic === 'autumn') plantMode = 'autumn';
    const model = digestion ? digestionModel() : plantMode ? plantModel(plantMode, step) : '';
    const heading = model ? 'bio-model-note-title' : 'bio-heading';
    const notes = '<div class="bio-exhibit' + (item.image ? '' : ' bio-exhibit-text') + '">'
      + (item.image ? photo(item.image, true) : '') + '<section class="bio-notes" aria-labelledby="' + heading + '">'
      + (model ? '<h4 id="' + heading + '">' + item.title + '</h4>' : '<h3 id="' + heading + '" tabindex="-1">' + item.title + '</h3>')
      + '<p>' + item.text + '</p><div class="bio-observe"><strong>관찰 포인트</strong><p>' + item.look + '</p></div>'
      + '<div class="bio-listen"><strong id="bio-audio-label">한국어 해설 듣기</strong>'
      + '<audio controls preload="none" aria-labelledby="bio-audio-label" src="./assets/sunlit/biology/audio/' + topic + '-' + (step + 1) + '.wav"></audio></div>'
      + '<small>' + (group.id === 'extra' ? link(source) : link(curriculumSource) + (source ? ' · ' + link(source) : ''))
      + '</small></section></div>';
    const lesson = model
      ? model + '<details class="' + (digestion ? 'bio-digest-notes' : 'bio-plant-notes')
        + '"><summary>' + (item.image ? '사진과 음성 해설' : '교과서 설명과 음성 해설') + '</summary>' + notes + '</details>'
      : notes + biologyModel(topic, step, control);
    return '<nav class="bio-grades" aria-label="학년군">' + grades + '</nav>'
      + '<nav class="bio-topics" aria-label="생물 주제">' + topics + '</nav>'
      + '<div class="bio-steps' + (active.flow ? ' bio-flow' : '') + '" role="group" aria-label="' + (active.flow ?? active.name + ' 살펴보기') + '">'
      + steps + '</div>' + lesson;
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
    return '<section class="bio-quiz" aria-labelledby="bio-heading"><header><span>' + group.label + ' · 문제 ' + (quiz.index + 1) + ' / ' + quiz.deck.length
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

  return { handle, refresh, render, reset };
}
