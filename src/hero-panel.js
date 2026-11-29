import { canAfford, heroRecruitCost } from './model.js';
import { RECRUIT_LETTERS_REQUIRED, recruitLetterCount } from './adventure.js';
import { HEROES, HERO_GROWTH, HERO_PARTY_LIMIT, heroParty, heroProgress, heroRecord, learnedSpells, SPELLS, spellCost } from './hero.js';
import { HERO_JOBS } from './hero-catalog.js';
import { HERO_SKILLS, SIGNATURE_LEVEL, signatureStats } from './hero-skills.js';
import { renderHeroChooser } from './hero-roster.js';

function renderSignatureStats(job, level) {
  const currentLevel = Math.max(level, SIGNATURE_LEVEL);
  const current = signatureStats(job, currentLevel);
  const next = currentLevel < HERO_GROWTH.maxLevel ? signatureStats(job, currentLevel + 1) : null;
  const metrics = [
    ['power', job === 'healer' ? '대상당 회복' : job === 'mage' ? '첫 대상 피해' : '대상당 피해', ''],
    ['range', HERO_SKILLS[job].aura ? '효과 반경' : '시전 거리', '칸'],
    ['radius', job === 'mage' ? '연쇄 거리' : '명중 반경', '칸'],
    ['targets', '최대 대상', '곳'],
    ['duration', '지속 시간', '초'],
    ['attackBonus', '공격 피해 증가', '%'],
  ];
  return '<table class="signature-stats" aria-label="레벨별 기술 효과"><thead><tr><th scope="col">효과</th>'
    + '<th scope="col">Lv. ' + currentLevel + (currentLevel > level ? ' 해금' : '') + '</th>'
    + (next ? '<th scope="col">Lv. ' + (currentLevel + 1) + '</th>' : '') + '</tr></thead><tbody>'
    + metrics.filter(([key]) => current[key] !== undefined).map(([key, label, unit]) =>
      '<tr><th scope="row">' + label + '</th><td>' + current[key] + unit + '</td>'
      + (next ? '<td>' + next[key] + unit + '</td>' : '') + '</tr>').join('') + '</tbody></table>';
}

export function renderHeroPanel(state, id, { art, action, amounts, n }) {
  const party = heroParty(state);
  const active = party[0];
  const teammate = party.includes(id);
  const definition = HEROES[id];
  const hero = heroRecord(state, id);
  const letters = recruitLetterCount(state);
  const { level, xp, goal, hp, damage, defense, range, speed } = heroProgress(hero, id);
  const knownSpells = learnedSpells(hero, id);
  let training = '';
  if (!hero) {
    const cost = amounts(definition.cost);
    const short = !canAfford(state, definition.cost);
    training = (short ? '<p id="hero-recruit-tip">영입하려면 표시된 자원을 더 모아 주세요.</p>' : '')
      + action(definition.name + ' 영입 ' + (cost || '<small>무료</small>'), 'hero-recruit', id, 'primary', short, short ? 'hero-recruit-tip' : '');
    if (cost) {
      const discounted = heroRecruitCost(id, true);
      const missingLetters = RECRUIT_LETTERS_REQUIRED - letters;
      const blocked = missingLetters > 0 ? '추천서가 ' + n(missingLetters) + '장 더 필요해요.'
        : !canAfford(state, discounted) ? '할인된 비용을 내려면 자원을 더 모아 주세요.' : '';
      training += '<div class="hero-letter-offer">'
        + action('추천서 ' + RECRUIT_LETTERS_REQUIRED + '장으로 영입 <span class="button-cost">' + amounts(discounted) + '</span>',
          'hero-recruit-with-letters', id, 'recruit-letter-action', Boolean(blocked), blocked ? 'hero-letter-tip' : '')
        + (blocked ? '<p id="hero-letter-tip">' + blocked + '</p>' : '') + '</div>';
    }
  } else {
    const short = Math.max(0, HERO_GROWTH.practiceCost.aether - state.resources.aether);
    training = (!goal ? '<p>최고 레벨에 도달했어요.</p>' : '<p' + (short ? ' id="hero-training-tip"' : '') + '>'
      + (short ? '반짝이가 ' + n(short) + '개 더 필요해요.' : '훈련하면 경험치 ' + HERO_GROWTH.practiceXp + '을 얻어요.') + '</p>'
      + action('훈련하기 ' + amounts(HERO_GROWTH.practiceCost), 'hero-practice', id, 'quiet', short > 0, short ? 'hero-training-tip' : ''))
      + (id === active ? '' : action('대장으로 선택', 'hero-choose', id, 'quiet')
        + action(teammate ? '팀에서 빼기' : '출전팀에 넣기', 'hero-support', id, teammate ? 'quiet' : 'primary',
          !teammate && party.length >= HERO_PARTY_LIMIT));
  }
  const progress = goal && hero ? '<div class="hero-progress"><div><span>다음 레벨까지</span><strong>'
    + xp + ' / ' + goal + ' 경험치</strong></div><progress value="' + xp + '" max="' + goal
    + '" aria-label="다음 레벨 경험치"></progress></div>' : '';
  const profile = '<div class="hero-page"><figure class="hero-portrait" data-level="' + level + '"><img src="' + art(definition.art)
    + '" data-hero-palette="' + (definition.palette ?? '') + '" alt="' + definition.title + ' ' + definition.name
    + '"><figcaption>' + (hero ? 'Lv. ' + level : '영입 가능') + '</figcaption></figure>'
    + '<section class="hero-profile" id="hero-profile" tabindex="-1"><div class="hero-job-label">' + HERO_JOBS[definition.job].name + ' · ' + definition.specialty + '</div>'
    + '<h3>' + definition.title + ' ' + definition.name + '</h3><p>' + definition.description + '</p>'
    + progress + '<dl class="hero-stats"><div><dt>체력</dt><dd>' + hp + '</dd></div><div><dt>공격력</dt><dd>' + damage
    + '</dd></div><div><dt>사거리</dt><dd>' + range + '</dd></div><div><dt>이동 속도</dt><dd>' + speed
    + '</dd></div><div><dt>방어 훈련 성 체력</dt><dd>+' + defense + '</dd></div></dl>'
    + '<div class="hero-training">' + training + '</div></section></div>'
    + (hero ? '<p class="hero-experience">원정에 배치한 영웅은 승리하면 경험치를 얻어요. 방어 훈련에는 대장이 출전해요.</p>' : '');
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
  const signature = HERO_SKILLS[definition.job];
  const signatureLabel = hero?.signatureLearned ? '배움 완료' : !hero ? '영입 필요'
    : level < SIGNATURE_LEVEL ? '레벨 ' + SIGNATURE_LEVEL + ' 필요' : '고유 기술 배우기';
  const jobSkill = '<section class="hero-spellbook" aria-labelledby="hero-signature-title"><h3 id="hero-signature-title">직업 고유 기술</h3>'
    + '<article class="hero-spell-card hero-signature-card"><span class="spell-mark signature-mark" aria-hidden="true">' + signature.icon
    + '</span><div><h4>' + signature.name + '</h4><p>' + signature.description + '</p>'
    + '<p>레벨 ' + SIGNATURE_LEVEL + '에 무료로 배워 전투마다 한 번 사용해요. 레벨이 오르면 자동으로 강화됩니다.</p></div>'
    + '<div class="hero-spell-learn">' + action(signatureLabel, 'hero-learn-signature', id, 'quiet', signatureLabel !== '고유 기술 배우기')
    + '</div></article>' + renderSignatureStats(definition.job, level) + '</section>';
  const lineup = '<section class="hero-lineup" aria-label="출전팀"><strong>출전팀 ' + party.length + ' / ' + HERO_PARTY_LIMIT + '명</strong>'
    + '<div>' + party.map((member, index) => action((index ? '동료 ' : '대장 ') + HEROES[member].name, 'hero-view', member,
      member === id ? 'primary' : 'quiet')).join('')
    + (party.length ? '' : '<small>영웅을 영입하면 팀을 꾸릴 수 있어요.</small>') + '</div></section>';
  const wallet = '<section class="recruit-letters hero-letter-wallet" aria-labelledby="hero-letter-title">'
    + '<div class="recruit-letter-heading"><h3 id="hero-letter-title">영입 추천서</h3>'
    + '<strong class="recruit-letter-count">보유 ' + n(letters) + '장</strong></div>'
    + '<p>추천서 ' + RECRUIT_LETTERS_REQUIRED + '장을 사용하면 선택한 영웅을 절반 비용으로 영입해요.</p>'
    + (state.buildings.some(item => item.kind === 'arcade' && item.level > 0)
      ? action('배움 게임장 의뢰 보기', 'open-recruit-quests', '', 'quiet') : '') + '</section>';
  return lineup + wallet + renderHeroChooser(true) + profile + jobSkill + '<section class="hero-spellbook" aria-labelledby="hero-spellbook-title">'
    + '<h3 id="hero-spellbook-title">마법 배우기</h3><p>배운 마법은 전투에서 각각 한 번 쓸 수 있어요.</p>' + spells + '</section>';
}
