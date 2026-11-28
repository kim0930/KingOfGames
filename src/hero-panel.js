import { canAfford } from './model.js';
import { activeHeroId, HEROES, HERO_GROWTH, heroProgress, heroRecord, learnedSpells, SPELLS, spellCost } from './hero.js';

export function renderHeroPanel(state, id, { art, action, amounts, n }) {
  const active = activeHeroId(state);
  const definition = HEROES[id];
  const hero = heroRecord(state, id);
  const { level, xp, goal, hp, damage, defense } = heroProgress(hero, id);
  const knownSpells = learnedSpells(hero, id);
  const roster = '<nav class="hero-roster" aria-label="영웅 선택">' + Object.entries(HEROES).map(([key, item]) => {
    const record = heroRecord(state, key);
    const status = key === active ? '출전 영웅' : record ? 'Lv. ' + heroProgress(record, key).level : '영입 가능';
    return '<button type="button" class="hero-roster-card" data-action="hero-view" data-value="' + key
      + '" aria-pressed="' + (key === id) + '"><img src="' + art(item.art) + '" alt=""><span><strong>' + item.name
      + '</strong><small>' + status + '</small></span></button>';
  }).join('') + '</nav>';
  let training = '';
  if (!hero) {
    const cost = amounts(definition.cost);
    training = action(definition.name + ' 영입 ' + (cost || '<small>무료</small>'), 'hero-recruit', id, 'primary', !canAfford(state, definition.cost));
  } else {
    const short = Math.max(0, HERO_GROWTH.practiceCost.aether - state.resources.aether);
    training = (!goal ? '<p>최고 레벨에 도달했어요.</p>' : '<p' + (short ? ' id="hero-training-tip"' : '') + '>'
      + (short ? '반짝이가 ' + n(short) + '개 더 필요해요.' : '훈련하면 경험치 ' + HERO_GROWTH.practiceXp + '을 얻어요.') + '</p>'
      + action('훈련하기 ' + amounts(HERO_GROWTH.practiceCost), 'hero-practice', id, 'quiet', short > 0, short ? 'hero-training-tip' : ''))
      + action(id === active ? '출전 영웅' : '출전 영웅으로 선택', 'hero-choose', id, 'primary', id === active);
  }
  const progress = goal && hero ? '<div class="hero-progress"><div><span>다음 레벨까지</span><strong>'
    + xp + ' / ' + goal + ' 경험치</strong></div><progress value="' + xp + '" max="' + goal
    + '" aria-label="다음 레벨 경험치"></progress></div>' : '';
  const profile = '<div class="hero-page"><figure class="hero-portrait" data-level="' + level + '"><img src="' + art(definition.art)
    + '" alt="' + definition.title + ' ' + definition.name + '"><figcaption>' + (hero ? 'Lv. ' + level : '영입 가능') + '</figcaption></figure>'
    + '<section class="hero-profile"><h3>' + definition.title + ' ' + definition.name + '</h3><p>' + definition.description + '</p>'
    + progress + '<dl class="hero-stats"><div><dt>체력</dt><dd>' + hp + '</dd></div><div><dt>별 힘</dt><dd>' + damage
    + '</dd></div><div><dt>방어 훈련 성 체력</dt><dd>+' + defense + '</dd></div></dl>'
    + '<div class="hero-training">' + training + '</div></section></div>'
    + (hero ? '<p class="hero-experience">출전 영웅은 원정 승리나 방어 훈련 성공으로 경험치를 얻어요.</p>' : '');
  const spells = Object.entries(definition.spells).map(([key, unlock]) => {
    const spell = SPELLS[key];
    const learned = knownSpells.includes(key);
    const cost = spellCost(id, key);
    const ready = hero && level >= unlock && canAfford(state, cost);
    const stateLabel = learned ? '배움 완료' : !hero ? '영입 필요' : level < unlock ? '레벨 ' + unlock + ' 필요'
      : ready ? '마법 배우기' : '자원 필요';
    return '<article class="hero-spell-card"><span class="spell-mark" data-spell="' + key + '" aria-hidden="true">' + spell.icon
      + '</span><div><h4>' + spell.name + '</h4><p>' + spell.raid + '</p><p>' + spell.defense + '</p></div><div class="hero-spell-learn">'
      + (learned ? '' : '<small>' + (amounts(cost) || '무료') + '</small>')
      + action(stateLabel, 'hero-learn', id + ':' + key, 'quiet', learned || !ready) + '</div></article>';
  }).join('');
  return roster + profile + '<section class="hero-spellbook" aria-labelledby="hero-spellbook-title">'
    + '<h3 id="hero-spellbook-title">마법 배우기</h3><p>배운 마법은 전투에서 각각 한 번 쓸 수 있어요.</p>' + spells + '</section>';
}
