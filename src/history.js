import { historyChapters } from './history-data.js';
import { imagePreviewButton, zoomableImage } from './arcade-image-viewer.js';
import { kingMedia } from './history-king-media.js';
import { createKingQuiz } from './history-king-quiz.js';
import { historyMapFor } from './history-maps.js';
import { historyPhotos } from './history-photos.js';
import { comparisonSelection, historyEventKey, renderHistoryComparison } from './history-comparison.js';
import { dynasties, rankChanges, socialRanks } from './korean-history-topics.js';

const koreanHistory = 'korean-history';
const worldTopics = {
  'world-history': '세계사 전체',
  'us-history': '미국 역사',
};
const historyModes = [
  ['timeline', '사건 연표'],
  ['status', '신분제'],
  ['kings', '역대 왕'],
];

function external(label, url) {
  return '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
}

function illustrationCaption(media, src, label) {
  const license = media.license ? ' · ' + external(...media.license) : '';
  const adjustments = media.adjustments ?? '크기·형식 조정';
  return '<figcaption><div class="history-media-heading"><span>' + label + '</span>'
    + imagePreviewButton(src, media.caption) + '</div>'
    + '<strong>' + media.caption + '</strong><small>' + external(media.credit, media.url) + license
    + ' · ' + adjustments + '</small></figcaption>';
}

function illustration(media, src, label, lazy = false) {
  return '<figure class="history-illustration">' + zoomableImage(src, media.alt, lazy)
    + illustrationCaption(media, src, label) + '</figure>';
}

function reveal(rail, item, leftInset = 0) {
  const view = rail.getBoundingClientRect();
  const bounds = item.getBoundingClientRect();
  if (bounds.left < view.left + leftInset + 3) rail.scrollLeft += bounds.left - view.left - leftInset - 3;
  else if (bounds.right > view.right - 3) rail.scrollLeft += bounds.right - view.right + 3;
}

export function historyPosition(dialog) {
  const study = dialog.querySelector('.history-study');
  if (!study) return null;
  const position = { chapter: study.dataset.history };
  const timeline = study.querySelector('.history-timeline');
  if (!timeline) return position;
  const eras = study.querySelector('.history-eras');
  const comparison = study.querySelector('.history-comparison-rail');
  return {
    ...position,
    era: timeline.dataset.era,
    eraScroll: eras.scrollLeft,
    eventScroll: timeline.scrollLeft,
    comparisonScroll: comparison.scrollLeft,
  };
}

export function keepHistoryPosition(dialog, clicked, previous) {
  const study = dialog.querySelector('.history-study');
  if (!study) return;
  if (clicked.startsWith('learn-history-king-quiz-')) {
    const selector = {
      'learn-history-king-quiz-answer': '#history-quiz-feedback',
      'learn-history-king-quiz-back': '.history-king-quiz-launch button',
    }[clicked] ?? '#history-quiz-question';
    study.querySelector(selector)?.focus();
    return;
  }
  const studyControl = clicked === 'learn-history-mode' || clicked === 'learn-history-dynasty' || clicked === 'learn-history-world-topic';
  const activeStudyControl = studyControl ? study.querySelector('[data-action="' + clicked + '"][aria-pressed="true"]') : null;
  const timeline = study.querySelector('.history-timeline');
  if (!timeline) {
    activeStudyControl?.focus({ preventScroll: true });
    return;
  }
  const eras = study.querySelector('.history-eras');
  const comparison = study.querySelector('.history-comparison-rail');
  if (previous.eraScroll !== undefined && study.dataset.history === previous.chapter) {
    eras.scrollLeft = previous.eraScroll;
    if (previous.era === timeline.dataset.era) timeline.scrollLeft = previous.eventScroll;
  }
  if (previous.comparisonScroll !== undefined) comparison.scrollLeft = previous.comparisonScroll;
  const activeEra = eras.querySelector('[aria-pressed="true"]');
  const activeEvent = timeline.querySelector('[aria-pressed="true"]');
  const activeCompared = comparison.querySelector('[aria-pressed="true"]');
  reveal(eras, activeEra);
  reveal(timeline, activeEvent);
  if (activeCompared) {
    reveal(comparison, activeCompared, comparison.querySelector('th').offsetWidth);
  }
  if (activeStudyControl) activeStudyControl.focus({ preventScroll: true });
  else if (clicked === 'learn-history-compare-event' && previous.era === undefined) study.querySelector('#history-event-heading').focus();
  else if (clicked === 'learn-history-compare-event') activeCompared?.focus({ preventScroll: true });
  else if (clicked === 'learn-history-era') activeEra.focus({ preventScroll: true });
  else if (clicked === 'learn-history-event' || !document.activeElement?.closest('[data-action="learn-history-turn"]')) activeEvent.focus({ preventScroll: true });
}

export function createHistory(art, control, finishQuiz = () => {}) {
  const kingQuiz = createKingQuiz(art, control, illustrationCaption, undefined, finishQuiz);
  let eraIndex = 0;
  let eventIndex = 0;
  let mode = 'timeline';
  let dynasty = 'goryeo';

  function reset() {
    eraIndex = 0;
    eventIndex = 0;
    mode = 'timeline';
    dynasty = 'goryeo';
    kingQuiz.reset();
  }

  function handle(chapter, command, value) {
    if (command === 'history-mode' && chapter === koreanHistory && historyModes.some(([id]) => id === value)) {
      mode = value;
      kingQuiz.reset();
      return;
    }
    const quizPrefix = 'history-king-quiz-';
    if (command.startsWith(quizPrefix) && chapter === koreanHistory && mode === 'kings') {
      kingQuiz.handle(command.slice(quizPrefix.length), value);
      return;
    }
    if (command === 'history-dynasty' && chapter === koreanHistory && mode === 'kings' && Object.hasOwn(dynasties, value)) {
      dynasty = value;
      return;
    }
    if (command === 'history-world-topic' && Object.hasOwn(worldTopics, chapter) && Object.hasOwn(worldTopics, value)) {
      if (chapter !== value) {
        reset();
        return value;
      }
      return;
    }
    const { eras } = historyChapters[chapter];
    const index = value === '' ? -1 : Number(value);
    if (command === 'history-compare-event') {
      let selected = comparisonSelection(value);
      if (!selected) return;
      if (chapter === 'us-history' && selected.id === 'world-history') {
        const title = historyChapters[selected.id].eras[selected.era].events[selected.event].title;
        selected = comparisonSelection(historyEventKey(chapter, title)) ?? selected;
      }
      mode = 'timeline';
      eraIndex = selected.era;
      eventIndex = selected.event;
      return selected.id;
    }
    if (command === 'history-era' && eras[index]) {
      eraIndex = index;
      eventIndex = 0;
    } else if (command === 'history-event' && eras[eraIndex].events[index]) {
      eventIndex = index;
    } else if (command === 'history-turn' && value === 'next') {
      if (eventIndex < eras[eraIndex].events.length - 1) eventIndex++;
      else if (eraIndex < eras.length - 1) {
        eraIndex++;
        eventIndex = 0;
      }
    } else if (command === 'history-turn' && value === 'previous') {
      if (eventIndex > 0) eventIndex--;
      else if (eraIndex > 0) {
        eraIndex--;
        eventIndex = eras[eraIndex].events.length - 1;
      }
    }
  }

  function cover(chapter) {
    return '<img class="history-cover" src="' + art('history/' + historyChapters[chapter].cover) + '" alt="" draggable="false">';
  }

  function button(markup, action, index, css, selected) {
    return control(markup, action, index, css).replace('<button ', '<button aria-pressed="' + selected + '" ');
  }

  function relatedEvent(title) {
    const key = historyEventKey(koreanHistory, title);
    return key ? control('연표에서 보기', 'history-compare-event', key, 'history-topic-link', false, title + ' 연표에서 보기') : '';
  }

  function renderSocialRanks() {
    const cards = socialRanks.map(({ name, summary, groups, source }) =>
      '<article class="history-rank-card"><h4>' + name + '</h4><p>' + summary + '</p><dl>'
      + groups.map(([rank, description]) => '<div><dt>' + rank + '</dt><dd>' + description + '</dd></div>').join('')
      + '</dl><p class="history-topic-source">' + external(...source) + '</p></article>'
    ).join('');
    const changes = rankChanges.map(([year, title, summary]) =>
      '<li><span class="history-detail-year">' + year + '</span><h5>' + title + '</h5><p>' + summary + '</p>'
      + relatedEvent(title) + '</li>'
    ).join('');
    return '<section class="history-topic" aria-labelledby="history-ranks-heading">'
      + '<h3 id="history-ranks-heading">고려와 조선의 신분제</h3>'
      + '<p>신분제는 태어난 집안 등에 따라 사람들을 나누고, 신분마다 권리와 의무를 다르게 정한 제도예요.</p>'
      + '<div class="history-rank-grid">' + cards + '</div>'
      + '<h4 class="history-changes-heading">신분제는 어떻게 달라졌을까요?</h4>'
      + '<ol class="history-rank-changes">' + changes + '</ol></section>';
  }

  function renderKings() {
    const quiz = kingQuiz.render();
    if (quiz) return quiz;
    const selected = dynasties[dynasty];
    const choices = Object.entries(dynasties).map(([id, item]) =>
      button(item.name + ' <small>' + item.kings.length + '명</small>', 'history-dynasty', id, 'history-switch', id === dynasty)
    ).join('');
    const kings = selected.kings.map(([name, reign, detail, event, title], index) => {
      const order = index + 1;
      const figures = (kingMedia[dynasty + '-' + order] ?? [])
        .map(media => illustration(media, art('history/' + media.asset), media.kind, true)).join('');
      return '<li><details class="history-king"><summary><span class="history-king-title"><small>' + (title ?? order + '대')
        + '</small><strong>' + name + '</strong></span><span class="history-king-reign">' + reign + '</span></summary>'
        + '<div class="history-king-detail"><p>' + detail + '</p>'
        + (figures ? '<div class="history-king-media">' + figures + '</div>' : '')
        + (event ? relatedEvent(event) : '') + '</div></details></li>';
    }).join('');
    const citations = [selected.source, selected.record].filter(Boolean).map(source => external(...source)).join(' · ');
    return '<section class="history-topic" aria-labelledby="history-kings-heading">'
      + '<h3 id="history-kings-heading">고려와 조선의 역대 왕</h3>'
      + kingQuiz.launch()
      + '<div class="history-switches" role="group" aria-label="왕조 선택">' + choices + '</div>'
      + '<p>' + selected.description + ' 이름을 누르면 주요 사건과 관련 이미지를 볼 수 있어요.</p>'
      + '<p class="history-topic-source">' + citations + '</p>'
      + '<ol class="history-king-list" aria-label="' + selected.name + ' 군주의 재위 순서">' + kings + '</ol></section>';
  }

  function materials(event) {
    const map = historyMapFor(event.title);
    const photo = historyPhotos[event.photo];
    if (!map && !photo) return '';
    return '<div class="history-materials">'
      + (map ? illustration(map, art('history/' + map.asset), '지도') : '')
      + (photo ? illustration(photo, art('history/' + event.photo), '사진·기록') : '')
      + '</div>';
  }

  function render(chapterId) {
    const chapter = historyChapters[chapterId];
    const korean = chapterId === koreanHistory;
    const menu = korean ? '<nav class="history-switches" aria-label="한국 역사 주제">'
      + historyModes.map(([id, label]) => button(label, 'history-mode', id, 'history-switch', mode === id)).join('')
      + '</nav>' : '<nav class="history-switches" aria-label="세계 역사 주제">'
      + Object.entries(worldTopics).map(([id, label]) => button(label, 'history-world-topic', id, 'history-switch', chapterId === id)).join('')
      + '</nav>';
    const start = '<div class="history-study" data-history="' + chapterId + '">' + menu;
    if (korean && mode !== 'timeline') {
      return { title: chapter.name, body: start + (mode === 'status' ? renderSocialRanks() : renderKings()) + '</div>', footer: '' };
    }
    const era = chapter.eras[eraIndex];
    const event = era.events[eventIndex];
    const isFirst = eraIndex === 0 && eventIndex === 0;
    const isLast = eraIndex === chapter.eras.length - 1 && eventIndex === era.events.length - 1;
    const selectedKey = [chapterId, eraIndex, eventIndex].join(':');

    const eraButtons = chapter.eras.map((item, index) =>
      button('<strong>' + item.title + '</strong><small>' + item.span + '</small>', 'history-era', index, 'history-era', eraIndex === index)
    ).join('');
    const eventButtons = era.events.map((item, index) =>
      '<li>' + button('<span class="history-year">' + item.year + '</span><strong>' + item.title + '</strong><small>' + item.summary + '</small>',
        'history-event', index, 'history-event', eventIndex === index) + '</li>'
    ).join('');
    const arrows = control('‹', 'history-turn', 'previous', 'square-button history-arrow', isFirst, '이전 사건')
      + control('›', 'history-turn', 'next', 'square-button history-arrow', isLast, '다음 사건');

    return {
      title: chapter.name,
      body: start
        + renderHistoryComparison(selectedKey, button, art)
        + '<nav class="history-eras" aria-label="시대 바로가기">' + eraButtons + '</nav>'
        + '<section class="history-overview" aria-labelledby="history-era-heading"><div class="history-overview-header">'
        + '<div><h3 id="history-era-heading" tabindex="-1">' + era.title + ' 연표</h3><p>' + era.overview + '</p></div>'
        + '<div class="history-controls">' + arrows + '</div></div>'
        + '<ol class="history-timeline" data-era="' + eraIndex + '" aria-label="' + era.title + ' 사건 연표">' + eventButtons + '</ol></section>'
        + '<article class="history-detail" aria-labelledby="history-event-heading"><div class="history-copy">'
        + '<span class="history-detail-year">' + event.year + '</span><h3 id="history-event-heading" tabindex="-1">' + event.title + '</h3>'
        + '<p>' + event.detail + '</p><p class="history-source">' + external(...event.source) + '</p></div>'
        + materials(event) + '</article></div>',
      footer: '',
    };
  }

  return { reset, handle, render, cover };
}
