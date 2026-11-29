import { HERO_JOBS } from './hero-catalog.js';
import { HEROES, heroParty, heroProgress, heroRecord } from './hero.js';

const perPage = 10;
const byJob = Object.keys(HERO_JOBS).map(job => Object.entries(HEROES).filter(([, hero]) => hero.job === job));
const catalog = Array.from({ length: Math.max(...byJob.map(group => group.length)) }, (_, index) =>
  byJob.flatMap(group => group.slice(index, index + 1))).flat();

export function renderHeroChooser(ownedFilter = false) {
  return '<section class="hero-chooser" aria-label="영웅 목록"><div class="hero-catalog-filters">'
    + '<label>직업<select id="hero-job" data-action="hero-filter-job"><option value="">모든 직업</option>'
    + Object.entries(HERO_JOBS).map(([id, job]) => '<option value="' + id + '">' + job.name + '</option>').join('')
    + '</select></label><label>검색<input id="hero-search" data-action="hero-filter-query" type="search" maxlength="40" placeholder="이름 또는 칭호" autocomplete="off"></label>'
    + (ownedFilter ? '<label class="hero-owned-filter"><input type="checkbox" id="hero-owned" data-action="hero-filter-owned"> 내 영웅</label>' : '')
    + '</div><div id="hero-options"></div></section>';
}

export function renderHeroOptions(state, selected, browser, { action, art, practice }) {
  const party = heroParty(state);
  const query = browser.query.normalize('NFC').trim().toLowerCase();
  const matching = catalog.filter(([id, hero]) => {
    return (!browser.job || hero.job === browser.job)
      && (!browser.owned || heroRecord(state, id))
      && (!query || (hero.name + ' ' + hero.title + ' ' + HERO_JOBS[hero.job].name).toLowerCase().includes(query));
  });
  const pageCount = Math.max(1, Math.ceil(matching.length / perPage));
  const page = Math.min(browser.page, pageCount - 1);
  const cards = matching.slice(page * perPage, (page + 1) * perPage).map(([id, hero]) => {
    const record = heroRecord(state, id);
    const slot = party.indexOf(id);
    const label = practice ? hero.role : slot === 0 ? '대장' : slot > 0 ? '동료' : record ? 'Lv. ' + heroProgress(record, id).level : '영입 가능';
    return '<button type="button" class="hero-roster-card" data-action="' + (practice ? 'practice-hero' : 'hero-view') + '" data-value="' + id
      + '" aria-pressed="' + (id === selected) + '"><img src="' + art(hero.art) + '" data-hero-palette="' + (hero.palette ?? '') + '" alt="">'
      + '<span><strong>' + hero.name + '</strong><small>' + HERO_JOBS[hero.job].name + '</small><small>' + label + '</small></span></button>';
  }).join('');
  const heading = '<span role="status">' + matching.length + ' / ' + catalog.length + '명</span>';
  const paging = pageCount > 1 ? '<div class="hero-catalog-pagination">'
    + action('이전', 'hero-page', page - 1, 'quiet', page === 0)
    + '<span>' + (page + 1) + ' / ' + pageCount + '쪽</span>'
    + action('다음', 'hero-page', page + 1, 'quiet', page === pageCount - 1) + '</div>' : '';
  return '<div class="hero-catalog-status">' + heading + paging + '</div>'
    + (cards ? '<div class="hero-roster" role="group" aria-label="영웅 선택">' + cards + '</div>' : '<p class="hero-list-empty">조건에 맞는 영웅이 없어요.</p>');
}
