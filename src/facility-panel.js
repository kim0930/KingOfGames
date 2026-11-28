import { MAX_PET_BOND, PET_CARE, petDay, petTrick, PRACTICE_FIELDS, PRACTICE_UNITS_PER_KIND, SHELTER_ANIMALS } from './facilities.js';
import { HEROES, SPELLS } from './hero.js';
import { petTrickProps, startPetPerformance } from './pet-performance.js';

export function renderShelter(state, kind, { art, action, safeText, selectedTrick }) {
  const unlocked = state.adventure?.treasureCleared === true;
  const pet = state.shelter?.pets[kind];
  const animal = SHELTER_ANIMALS[kind];
  const animals = Object.entries(SHELTER_ANIMALS).map(([id, item]) => {
    const companion = state.shelter?.pets[id];
    return '<button type="button" class="facility-choice" data-action="pet-view" data-value="' + id
      + '" aria-pressed="' + (kind === id) + '"><img src="' + art('residents/' + id) + '" alt=""><strong>'
      + safeText(companion?.name ?? item.species) + '</strong></button>';
  }).join('');
  let detail;
  if (!unlocked) {
    detail = '<p>무지개 보물섬을 공략하면 동물 친구들을 마을로 데려올 수 있어요.</p>'
      + action('보물지도 보기', 'expedition-mode', 'treasure', 'primary');
  } else if (!pet) {
    detail = '<p>' + animal.species + '에게 쉼터를 마련해 주세요.</p>' + action('마을로 데려오기', 'pet-adopt', kind, 'primary');
  } else {
    const today = petDay(state, pet) === pet.day ? pet.cared : [];
    const walking = state.shelter.active === kind;
    detail = '<p>친밀도 <strong>' + pet.bond + ' / ' + MAX_PET_BOND + '</strong>'
      + (walking ? ' · 마을에서 누르면 재주를 보여줘요.' : '') + '</p>'
      + '<form class="pet-rename" id="pet-rename" data-kind="' + kind + '"><label>동물 이름<input name="name" value="' + safeText(pet.name)
      + '" maxlength="24" required aria-describedby="pet-name-feedback"></label><button type="submit" class="action quiet">이름 저장</button></form>'
      + '<p id="pet-name-feedback" class="pet-name-feedback" role="status"></p>'
      + '<p>돌보기 활동마다 하루 한 번 친밀도가 올라요.</p><div class="facility-actions">'
      + ['feed', 'pet'].map(id => action(PET_CARE[id] + (today.includes(id) ? ' ✓' : ''), 'pet-care', kind + ':' + id, 'quiet', today.includes(id))).join('')
      + (walking ? '' : action('마을에서 함께 산책', 'pet-adopt', kind, 'quiet')) + '</div>'
      + renderPetPlay(kind, pet, selectedTrick, today.includes('play'), { art, action });
  }
  return '<div class="facility-choices" role="group" aria-label="쉼터 동물">' + animals + '</div><section class="facility-detail"><h3>'
    + safeText(pet?.name ?? animal.species) + '</h3>' + detail + '</section>';
}

function renderPetPlay(kind, pet, selectedTrick, played, { art, action }) {
  const current = petTrick(kind, pet.bond, selectedTrick);
  const choices = SHELTER_ANIMALS[kind].tricks.map(trick => '<li>' + (pet.bond >= trick.bond
    ? '<button type="button" class="raid-filter pet-trick-choice" data-action="pet-trick" data-value="' + trick.id
      + '" aria-pressed="' + (current.id === trick.id) + '">' + trick.name + '</button>'
    : '<span class="pet-trick-locked"><strong>' + trick.name + '</strong><small>친밀도 ' + trick.bond + '에 배워요</small></span>') + '</li>').join('');
  const progress = pet.bond === MAX_PET_BOND ? '친밀도가 가득 찼어요. 배운 재주를 다시 볼 수 있어요.'
    : played ? '오늘 친밀도를 이미 올렸어요. 재주는 다시 볼 수 있어요.' : '오늘 처음 놀면 친밀도가 1 올라요.';
  return '<section class="pet-play" aria-labelledby="pet-play-title"><h4 id="pet-play-title">배운 재주</h4><ul class="pet-trick-list">' + choices + '</ul>'
    + '<div class="pet-play-card"><div class="pet-play-area pet-performance" data-animal="' + kind + '" aria-hidden="true"><span class="pet-play-shadow"></span>'
    + '<img class="pet-play-animal" src="' + art('residents/' + kind) + '" alt="">' + petTrickProps(kind, art) + '</div>'
    + '<div class="pet-play-info"><p><strong>' + current.name + '</strong><br>' + current.description + '</p>'
    + action('함께 놀기', 'pet-play', '', 'primary')
    + '<small>' + progress + '</small></div></div>'
    + '<p class="pet-play-status pet-name-feedback" role="status"></p></section>';
}

export function showPetPlay(dialog, petName, trick, learned) {
  const stage = dialog.querySelector('.pet-play-area');
  const status = dialog.querySelector('.pet-play-status');
  if (!stage || !status) return;
  startPetPerformance(stage, trick);
  status.textContent = (learned ? '새 재주를 배웠어요! ' + learned.name + '. ' : '') + (trick ? petName + ' · ' + trick.description : '');
}

export function renderPractice(options, { art, action }) {
  const { field, hero } = options;
  const fields = Object.entries(PRACTICE_FIELDS).map(([id, item]) => '<button type="button" class="raid-filter" data-action="practice-field" data-value="'
    + id + '" aria-pressed="' + (field === id) + '">' + item.name + '</button>').join('');
  const heroes = Object.entries(HEROES).map(([id, item]) => '<button type="button" class="facility-choice" data-action="practice-hero" data-value="'
    + id + '" aria-pressed="' + (hero === id) + '"><img src="' + art(item.art) + '" alt=""><strong>' + item.name + '</strong></button>').join('');
  const spells = Object.keys(HEROES[hero].spells).map(id => SPELLS[id].name).join(' · ');
  return '<p class="dialog-context">영웅을 영입하기 전에도 마법을 쓸 수 있어요. 연습 친구는 종류별로 ' + PRACTICE_UNITS_PER_KIND
    + '명씩 준비돼 있고 마을 병력은 그대로예요.</p><section class="facility-detail"><h3>연습 장소</h3><div class="facility-actions" role="group" aria-label="연습 장소">'
    + fields + '</div><p>' + PRACTICE_FIELDS[field].description + '</p></section><section class="facility-detail"><h3>연습 영웅</h3>'
    + '<div class="facility-choices" role="group" aria-label="연습 영웅">' + heroes + '</div><p>' + spells + '</p>'
    + action('연습 시작', 'practice-start', '', 'primary') + '</section>';
}
