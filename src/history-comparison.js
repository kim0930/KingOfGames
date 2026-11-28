import { historyChapters } from './history-data.js';
import { historyMapFor } from './history-maps.js';

const eventsByHistory = Object.entries(historyChapters).filter(([, chapter]) => !chapter.comparisonGroup).map(([id, chapter]) => ({
  id,
  name: chapter.name,
  years: eventsByYear(id),
}));

function eventsByYear(group) {
  const years = new Map();
  const included = new Set();
  for (const [id, chapter] of Object.entries(historyChapters)) {
    if ((chapter.comparisonGroup ?? id) !== group) continue;
    chapter.eras.forEach((era, eraIndex) => {
      era.events.forEach((event, eventIndex) => {
        if (included.has(event)) return;
        included.add(event);
        if (!years.has(event.startYear)) years.set(event.startYear, []);
        years.get(event.startYear).push({ event, key: [id, eraIndex, eventIndex].join(':') });
      });
    });
  }
  return years;
}

const years = [...new Set(eventsByHistory.flatMap(history => [...history.years.keys()]))].sort((first, second) => first - second);

export function historyEventKey(chapter, title) {
  for (const [eraIndex, era] of historyChapters[chapter].eras.entries()) {
    const eventIndex = era.events.findIndex(event => event.title === title);
    if (eventIndex >= 0) return [chapter, eraIndex, eventIndex].join(':');
  }
  return '';
}

function tickLabel(year) {
  const history = eventsByHistory.find(item => item.years.has(year));
  return history.years.get(year)[0].event.year.replace(/(\d+년) \d+월(?: \d+일)?$/, '$1');
}

export function comparisonSelection(key) {
  const [id, era, event] = key.split(':');
  if (!Object.hasOwn(historyChapters, id) || !/^\d+$/.test(era) || !/^\d+$/.test(event)) return null;
  const eraIndex = Number(era);
  const eventIndex = Number(event);
  return historyChapters[id].eras[eraIndex]?.events[eventIndex] ? { id, era: eraIndex, event: eventIndex } : null;
}

export function renderHistoryComparison(selectedKey, button, art) {
  const selected = comparisonSelection(selectedKey);
  const selectedEvent = historyChapters[selected.id].eras[selected.era].events[selected.event];
  const ticks = years.map(year => '<th class="history-axis-tick" scope="col">' + tickLabel(year) + '</th>').join('');
  const rows = eventsByHistory.map(history => {
    const cells = years.map(year => {
      const entries = history.years.get(year) ?? [];
      const cards = entries.map(({ event, key }) => {
        const preview = event.photo || historyMapFor(event.title)?.asset;
        const thumb = preview ? '<img' + (event.photo ? '' : ' class="history-map-thumb"')
          + ' src="' + art('history/' + preview) + '" alt="" loading="lazy">' : '';
        return button(thumb + '<span><small>' + event.year + '</small><strong>' + event.title + '</strong>'
          + '<span class="history-compare-summary">' + event.summary + '</span></span>',
          'history-compare-event', key, 'history-compare-event', event === selectedEvent);
      }).join('');
      return '<td>' + cards + '</td>';
    }).join('');
    return '<tr data-row="' + history.id + '"><th scope="row">' + history.name + '</th>' + cells + '</tr>';
  }).join('');

  return '<section class="history-comparison" aria-labelledby="history-compare-heading">'
    + '<div class="history-comparison-heading"><h3 id="history-compare-heading" tabindex="-1">한국·세계 비교 연대표</h3>'
    + '<p>좌우로 넘기며 한국과 세계의 사건을 비교해 보세요. 사건을 눌러 설명과 관련 자료를 볼 수 있어요.</p></div>'
    + '<div class="history-comparison-rail" tabindex="0" role="region" aria-label="비교 연대표 가로 스크롤">'
    + '<table aria-label="사건 연도순 한국 역사와 세계 역사 비교"><thead><tr><th scope="col">연도</th>' + ticks + '</tr></thead>'
    + '<tbody>' + rows + '</tbody></table></div></section>';
}
