import { BUILDINGS, DEFENSE_DRILL, GRID_SIZE, MISSIONS, RAIDS, RAID_ZONES, raidSite, RESOURCES, SAMPLE_VILLAGES, SCENERY,
  TREASURE_RAID, UNITS, villageBounds } from './data.js';
import * as game from './model.js';
import { createAccountSync } from './account.js';
import { createOnlineReplay, replayOnlineBattle } from './online-battle.js';
import { isOnlineBattle, ONLINE_STEP } from './online-rules.js';
import { expeditionModes, renderOnlinePanel } from './online-panel.js';
import { defenseResult, renderDefenseHistory } from './defense-history.js';
import { ADVENTURE_ACTIVITIES, attemptMedals, raidMedals, recordAdventure, recordRecruitLetter } from './adventure.js';
import { medalChecklist, medalCount, medalStars, renderQuakeCave, renderQuakeCaveCard, renderTreasure } from './adventure-panel.js';
import { activePet, petTrick, PRACTICE_FIELDS, SHELTER_ANIMALS } from './facilities.js';
import { renderPractice, renderShelter, showPetPlay } from './facility-panel.js';
import { validSave } from './save.js';
import { dailyMissionList, recordDailyProgress, refreshDailyMissions } from './daily-missions.js';
import { activeHeroId, battleHeroSlots, battleSpellBook, battleSpellUsed, DEFAULT_HERO, HEROES, HERO_GROWTH, HERO_PARTY_LIMIT,
  heroDeploymentSlot, heroParty, heroProgress, heroRecord, heroStats, SPELLS } from './hero.js';
import { renderHeroPanel } from './hero-panel.js';
import { renderHeroOptions } from './hero-roster.js';
import { HERO_SKILLS, SIGNATURE_LEVEL } from './hero-skills.js';
import { playBattleAttack, playHeroSignature, playHeroSpell } from './battle-effects.js';
import { garrisonHp, garrisonLimit, villageGarrison } from './garrison.js';
import { createRoamers } from './roamers.js';
import { createBuilders } from './builders.js';
import { createFormation } from './formation.js';
import { createArcade } from './arcade.js';
import { attachArcadeImageViewer } from './arcade-image-viewer.js';
import { historyPosition, keepHistoryPosition } from './history.js';
import { createReactionPlayer } from './metal-reactions.js';
import { createFishing } from './fishing.js';
import { createFootballGame, renderFootball } from './football-panel.js';
import { recordFish } from './fishing-rules.js';
import { winterForecast } from './winter-rules.js';
import { renderWinter } from './winter.js';

const guestOnly = document.documentElement.dataset.mode === 'guest';
const storageKey = guestOnly ? 'kingofgames.save.v1' : 'emberhold.save.v1';
const onlineLogKey = 'emberhold.online-battle.v1';
const $ = id => document.getElementById(id);
const formatter = new Intl.NumberFormat('ko-KR');
const n = value => formatter.format(Math.floor(value));
const art = name => './assets/sunlit/' + name + (name.endsWith('.png') ? '' : '.webp');
const list = Object.entries;
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const dialog = $('dialog');
const closeArcadeImage = attachArcadeImageViewer(dialog, $('arcade-image-viewer'));
const board = $('board');
const cachedMarkup = new WeakMap();
const facilityModal = { arcade: 'arcade', shelter: 'shelter', 'practice-yard': 'practice-setup', stadium: 'football' };
const trackReactionScene = createReactionPlayer();
const seenLevels = new Map();
let state = readSave();
let selected = null;
let visiting = null;
let visitDirectory = { villages: [], status: 'idle' };
let visitingRequest = null;
let visitError = '';
let publishingVillage = false;
let tileScale = 1;
let selectedUnit = Object.keys(UNITS).find(kind => state.troops[kind]) || 'sentinel';
let spellPicker = false;
let selectedCaster = 0;
let placement = null;
let modal = null;
let zoom = 1;
let toastTimeout;
let writer = !navigator.locks;
let releaseSession;
let sessionReady = false;
let switchingAccount = false;
let onlineLog = null;
let onlineAccumulator = 0;
let onlineData = null;
let onlineBusy = false;
let onlineError = '';
let defenseHistory = { records: null, busy: '', error: '' };
let defenseReplay = null;
let activityReward = '';
const setStatus = message => { $('session-status').textContent = message; };
const account = createAccountSync({
  status: setStatus,
  changed(profile) {
    $('account-label').textContent = profile?.username || '로그인';
    $('account-button').setAttribute('aria-label', profile ? '내 계정' : '로그인');
  },
  conflict(progress) {
    if (replaceState(progress)) save();
    notify('다른 기기에서 저장한 진행 상황을 불러왔습니다.');
  },
});

function readSave() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (validSave(saved)) return saved;
  } catch {
    // Play can continue in memory when storage is unavailable.
  }
  return game.newGame();
}

function save(urgent = false) {
  if (!writer || !sessionReady || switchingAccount) return;
  if (onlineLog) {
    try {
      localStorage.setItem(onlineLogKey + ':' + onlineLog.id, JSON.stringify(onlineLog));
      setStatus('온라인 전투 진행 저장됨');
    } catch {
      setStatus('이 기기에 전투를 저장할 수 없어요');
    }
    return;
  }
  if (account.account) {
    account.save(state, urgent);
    return;
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    $('session-status').textContent = '이 기기에 자동 저장';
  } catch {
    $('session-status').textContent = '기기 저장을 사용할 수 없음';
  }
}

function replaceState(progress) {
  if (defenseReplay) clearDefenseReplay();
  state = structuredClone(progress);
  onlineAccumulator = 0;
  onlineLog = isOnlineBattle(state.battle) ? { id: state.battle.onlineId, ticks: 0, actions: [] } : null;
  if (onlineLog) {
    try {
      const record = JSON.parse(localStorage.getItem(onlineLogKey + ':' + onlineLog.id));
      if (record?.id === onlineLog.id) {
        state = replayOnlineBattle(state, record.ticks, record.actions);
        onlineLog = record;
      }
    } catch {
      // An interrupted local record can be restarted from the server's battle snapshot.
    }
  }
  const migrated = game.ensureArcade(state);
  seenLevels.clear();
  builders.sync(null);
  formation.clear();
  roamers.setPetInteractive(false);
  placement = null;
  selected = null;
  visiting = null;
  selectedUnit = Object.keys(UNITS).find(kind => state.troops[kind]) || 'sentinel';
  if (state.battle?.heroTeam && game.canDeployHero(state.battle, 0)) selectedUnit = 'hero:0';
  spellPicker = false;
  selectedCaster = 0;
  $('combatants').replaceChildren();
  $('effects').replaceChildren();
  if (state.battle?.outcome) showModal('result');
  else if (modal?.type === 'result') closeModal();
  else if (modal?.type === 'quake-cave' && !state.adventure?.quakeQuest) showModal('raids');
  update();
  return migrated;
}

function paint(element, html) {
  if (cachedMarkup.get(element) === html) return;
  const focus = element.contains(document.activeElement) ? document.activeElement.dataset : null;
  element.innerHTML = html;
  cachedMarkup.set(element, html);
  if (focus?.action) {
    [...element.querySelectorAll('[data-action]')].find(button => {
      return button.dataset.action === focus.action && button.dataset.value === focus.value && button.dataset.tile === focus.tile;
    })?.focus({ preventScroll: true });
  }
}

function symbol(resource) {
  const definition = RESOURCES[resource];
  return '<span class="symbol ' + definition.color + '" aria-label="' + definition.label + '">' + definition.mark + '</span>';
}

const resourceLine = values => list(values).map(([key, value]) => RESOURCES[key].label + ' ' + n(value) + '개').join(' · ');

function amounts(values) {
  return list(values).map(([resource, amount]) =>
    '<span class="amount">' + symbol(resource) + '<strong>' + n(amount) + '</strong></span>').join('');
}

function action(label, name, value = '', style = '', disabled = false, description = '') {
  return '<button type="button" class="action ' + style + '" data-action="' + name + '" data-value="' + value + '"'
    + (disabled ? ' disabled' : '') + (description ? ' aria-describedby="' + description + '"' : '') + '>' + label + '</button>';
}

function itemIcon(glyph, style = '') {
  return '<span class="item-icon ' + style + '" aria-hidden="true">' + glyph + '</span>';
}

function seconds(end) {
  return Math.max(0, Math.ceil((end - Date.now()) / 1000)) + '초';
}

function clock(value) {
  const time = Math.max(0, Math.ceil(value));
  return Math.floor(time / 60).toString().padStart(2, '0') + ':' + (time % 60).toString().padStart(2, '0');
}

function position(x, y) {
  const center = (GRID_SIZE - 1) / 2;
  x = center + (x - center) * tileScale;
  y = center + (y - center) * tileScale;
  return { left: (768 + (x - y) * 67) / 1536 * 100, top: (103 + (x + y + 1) * 37.4) / 1024 * 100 };
}

function buildingArt(building, level = building.level) {
  const name = BUILDINGS[building.kind].art;
  return art(level >= 2 ? 'level-' + level + '/' + name : name);
}

function buildingSize(building) {
  return BUILDINGS[building.kind].size * (1 + Math.max(0, (building.level || 1) - 1) * .028);
}

function showUpgradeGlow(building) {
  if (motionPreference.matches) return;
  const glow = document.createElement('div');
  glow.className = 'upgrade-glow';
  glow.style.cssText = positionStyle(building.x, building.y) + '--sprite:' + buildingSize(building);
  glow.innerHTML = '<span>✦</span><span>✦</span><span>✧</span>';
  glow.addEventListener('animationend', () => glow.remove(), { once: true });
  $('effects').append(glow);
}

function positionStyle(x, y) {
  const { left, top } = position(x, y);
  return 'left:' + left + '%;top:' + top + '%;';
}

function safeText(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function paintExpansion(previous) {
  if (motionPreference.matches) return;
  const { min, max } = villageBounds(state.expansion);
  const layer = document.createElement('div');
  layer.className = 'land-expansion';
  layer.innerHTML = Array.from({ length: max - min + 1 }, (_, index) => min + index).flatMap(coordinate =>
    (coordinate === min || coordinate === max
      ? [[min, coordinate], [max, coordinate]]
      : [[min, coordinate], [max, coordinate], [coordinate, min], [coordinate, max]])
      .filter(([x, y]) => !game.insideBoard(x, y, previous))
      .map(([x, y]) => '<i class="tile" style="' + positionStyle(x, y) + '"></i>')
  ).join('');
  layer.addEventListener('animationend', () => layer.remove(), { once: true });
  $('effects').append(layer);
}

function notify(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { toast.hidden = true; }, 2800);
}

function renderResources() {
  const resourceCards = list(RESOURCES).map(([key, definition]) => {
    const value = state.resources[key];
    const cap = game.capacity(state, key);
    return '<div class="resource ' + definition.color + '"><span class="resource-icon" aria-hidden="true">'
      + definition.mark + '</span><div class="resource-info"><span>' + definition.label + '</span><div><strong>'
      + n(value) + '</strong>' + (Number.isFinite(cap) ? '<small> / ' + n(cap) + '</small>' : '') + '</div>'
      + (Number.isFinite(cap) ? '<div class="resource-meter"><i style="width:' + value / cap * 100 + '%"></i></div>' : '')
      + '</div></div>';
  });
  const used = game.crewUsed(state);
  paint($('resources'), resourceCards.join('') + '<div class="resource crew"><span class="resource-icon" aria-hidden="true">⚒</span>'
    + '<div class="resource-info"><span>건설대</span><div><strong>' + (game.crewLimit() - used)
    + '</strong><small> / ' + game.crewLimit() + '</small></div></div></div>');
}

function renderMap() {
  const battle = defenseReplay?.player.state.battle ?? state.battle;
  const defending = battle?.mode === 'defense';
  const online = isOnlineBattle(battle);
  const practice = battle?.mode === 'practice';
  const raid = defending ? DEFENSE_DRILL : online ? battle.site : practice ? PRACTICE_FIELDS[battle.raidId] : battle && raidSite(battle.raidId);
  const expansion = raid && !defending ? raid.expansion ?? 0 : visiting?.expansion ?? state.expansion ?? 0;
  const bounds = villageBounds(expansion);
  tileScale = GRID_SIZE / bounds.size;
  $('terrain').style.setProperty('--tile-scale', tileScale);
  const scene = $('game');
  scene.classList.toggle('raid', Boolean(battle) && !defending);
  if (raid?.theme) scene.dataset.raidTheme = raid.theme;
  else delete scene.dataset.raidTheme;
  $('expand-village').hidden = Boolean(battle || visiting);
  const winter = winterForecast(state.winter);
  const atHome = !battle && !visiting;
  $('winter-snow').hidden = !atHome || winter.phase !== 'storm';
  $('winter-button').hidden = !atHome;
  $('defense-lineup').hidden = !atHome;
  $('defense-history').hidden = guestOnly || !atHome;
  $('account-button').disabled = Boolean(defenseReplay);
  $('help').disabled = Boolean(defenseReplay);
  if (atHome) {
    const text = winter.phase === 'storm' ? '눈바람 ' + clock(winter.remaining)
      : winter.phase === 'reward' ? '겨울 선물' : winter.phase === 'finished' ? '눈꽃 축제' : '겨울 준비';
    paint($('winter-button'), '<span aria-hidden="true">❄</span> ' + text);
    $('winter-button').classList.toggle('winter-gift', winter.phase === 'reward');
  }
  $('fishing-spot').hidden = Boolean(battle || visiting || placement);
  $('treasure-decoration').hidden = !atHome || !state.adventure?.treasureCleared;
  $('map-kicker').textContent = defenseReplay ? '방어 다시 보기' : visiting?.revenge ? '복수 정찰' : visiting ? '마을 구경' : defending ? '방어 훈련'
    : practice ? '마법 연습장' : online ? raid.region : raid ? '원정 중' : '내 마을';
  $('map-title').textContent = defenseReplay ? '햇살 마을' : visiting?.name ?? raid?.name ?? '햇살 마을';
  const region = visiting?.region ?? raid?.region ?? '꽃바람 섬';
  const descriptor = raid ? raid.difficulty : bounds.size + ' × ' + bounds.size;
  paint($('map-subtitle'), safeText(region) + ' <span>·</span> ' + safeText(descriptor));

  const activeTiles = [];
  const deploying = battle && !defenseReplay && !defending && !battle.outcome;
  if (deploying) selectedUnit = raidUnit();
  const heroPlacement = deploying && battle.heroTeam && heroDeploymentSlot(selectedUnit) !== undefined;
  if (placement || (deploying && selectedUnit)) {
    for (let y = bounds.min; y <= bounds.max; y++) {
      for (let x = bounds.min; x <= bounds.max; x++) {
        if (battle ? !game.battleDeployTile(battle, selectedUnit, x, y) : game.tileAt(state, x, y) || game.defenseAt(state, x, y)) continue;
        const outer = !battle && !game.insideBoard(x, y, 0);
        activeTiles.push('<button type="button" class="tile ' + (battle ? 'deploy-tile' + (heroPlacement ? ' hero-deploy-tile' : '')
          : placement?.defense ? 'defense-tile' : outer ? 'expanded-tile' : '')
          + '" data-action="tile" data-tile="' + x + ',' + y + '" style="' + positionStyle(x, y) + '" aria-label="'
          + (battle ? '배치' : placement?.defense ? '수비' : '설치') + ' 위치 ' + (x - bounds.min + 1) + ', ' + (y - bounds.min + 1) + '"><i></i></button>');
      }
    }
    if (!battle) {
      for (const [index, unit] of (state.defenseLineup ?? []).entries()) {
        activeTiles.push('<span class="defense-pin' + (placement.defense?.index === index ? ' moving' : '') + '" aria-hidden="true" style="'
          + positionStyle(unit.x, unit.y) + '">' + (index + 1) + '</span>');
      }
    }
  }
  for (const guard of visiting?.revenge?.garrison.units ?? []) {
    activeTiles.push('<span class="sprite combatant troop hostile garrison-unit" role="img" aria-label="상대 수비병 '
      + UNITS[guard.kind].name + '" style="' + positionStyle(guard.x, guard.y) + '--sprite:' + garrisonSize(guard.kind)
      + ';--facing:1;z-index:' + (41 + (guard.x + guard.y) * 10) + '"><img src="' + art(UNITS[guard.kind].art)
      + '" alt="" draggable="false"><span class="garrison-badge" aria-hidden="true">수비</span></span>');
  }
  paint($('tiles'), activeTiles.join(''));
  const center = (GRID_SIZE - 1) / 2;
  paint($('scenery'), SCENERY.map(tree => {
    const x = center + (tree.x - center) / tileScale;
    const y = center + (tree.y - center) / tileScale;
    return '<img class="tree sprite" alt="" draggable="false" src="' + art('pine')
      + '" style="' + positionStyle(x, y) + '--sprite:' + tree.size / Math.sqrt(tileScale)
      + ';z-index:' + Math.round((x + y + 2) * 10) + '">';
  }).join(''));

  if (!battle) {
    const buildings = visiting?.buildings ?? state.buildings;
    const heroes = [...new Set([...heroParty(state), ...Object.keys(state.heroes ?? {}).reverse(), state.hero ? DEFAULT_HERO : null])]
      .filter(Boolean).slice(0, 3).map(id => ({ id, level: heroProgress(heroRecord(state, id), id).level }));
    const reserved = visiting ? [] : formation.sync(buildings, state.troops, expansion, game.troopLimit(state), heroes);
    roamers.setLayout(buildings, expansion, reserved, visiting ? null : activePet(state));
    paint($('village'), buildings.map(building => {
      const definition = BUILDINGS[building.kind];
      const current = selected === building.id;
      if (!visiting) {
        const previousLevel = seenLevels.get(building.id);
        if (previousLevel > 0 && building.level > previousLevel) showUpgradeGlow(building);
        seenLevels.set(building.id, building.level);
      }
      const training = !visiting && building.kind === 'lodge' && building.level > 0 && state.queue.length;
      const above = building.job ? '<span class="map-tag job">⚒ ' + seconds(building.job.end) + '</span>'
        : building.stored >= 35 ? '<span class="map-tag ready ' + RESOURCES[definition.resource].color + '">'
          + RESOURCES[definition.resource].mark + '</span>'
        : training ? '<span class="map-tag training">훈련 · ' + state.queue.length + '명</span>' : '';
      const level = building.level >= 2 ? '<span class="map-level" aria-hidden="true">' + building.level + '</span>' : '';
      const motion = building.level > 0 ? '<span class="building-motion" aria-hidden="true"><i></i><i></i></span>' : '';
      const facilitySign = (building.kind === 'arcade' || building.kind === 'stadium') && building.level > 0 && !visiting
        ? '<span class="arcade-sign" aria-hidden="true">' + definition.name + '</span>' : '';
      const site = building.job ? '<span class="build-site" aria-hidden="true"><i></i><i></i><i></i></span>' : '';
      return '<button class="building sprite ' + (current ? 'selected ' : '') + (building.level === 0 ? 'under-construction' : '')
        + '" data-action="select" data-kind="' + building.kind + '" data-value="' + building.id
        + '" aria-pressed="' + current + '" aria-label="' + definition.name
        + (building.level > 0 ? ', 레벨 ' + building.level : ', 건설 중') + (training ? ', 훈련 예약 ' + state.queue.length + '명' : '')
        + '" style="' + positionStyle(building.x, building.y)
        + '--sprite:' + buildingSize(building) + ';--phase:-' + (building.id % 11) * .31 + 's;z-index:' + (40 + (building.x + building.y) * 10)
        + '"><span class="selection-ring"></span><img src="' + buildingArt(building) + '" alt="" draggable="false">' + site + above + level + motion + facilitySign + '</button>';
    }).join(''));
  }
  $('village').hidden = Boolean(battle);
  $('roamers').hidden = Boolean(battle);
  roamers.setPetInteractive(atHome && !placement);
  $('combatants').hidden = !battle;
  if (battle || visiting) formation.clear();
  if (battle) renderCombatants();
  builders.sync(battle || visiting ? null : state.buildings, expansion, motionPreference.matches);

  const message = $('board-message');
  message.hidden = !placement;
  if (placement) {
    const title = placement.defense ? UNITS[placement.defense.kind].name + ' 수비 위치'
      : placement.kind ? BUILDINGS[placement.kind].name + ' 건설' : '시설 이동';
    paint(message, itemIcon('⌖') + '<span>' + title
      + ' <small>비어 있는 칸을 선택하세요</small></span>' + action('취소', 'cancel-placement', '', 'quiet'));
  }
}

function renderCombatants() {
  const layer = $('combatants');
  const entities = new Set();
  const battle = defenseReplay?.player.state.battle ?? state.battle;
  const defending = battle.mode === 'defense';
  const home = defending || Boolean(defenseReplay);
  const draw = (entity, type, source, size, maxHp, palette = '') => {
    const key = type.split(' ').at(-1) + entity.id;
    entities.add(key);
    let element = document.getElementById(key);
    if (!element) {
      element = document.createElement('div');
      element.id = key;
      element.className = 'sprite combatant ' + type;
      element.innerHTML = '<span class="health"><i></i></span><img alt="" draggable="false" src="' + source + '">';
      if (palette) element.querySelector('img').dataset.heroPalette = palette;
      if (type.endsWith('garrison-unit')) {
        element.setAttribute('role', 'img');
        element.setAttribute('aria-label', (home ? '아군 수비병 ' : '상대 수비병 ') + UNITS[entity.kind].name);
        element.insertAdjacentHTML('beforeend', '<span class="garrison-badge" aria-hidden="true">수비</span>');
      }
      layer.append(element);
    }
    const { left, top } = position(entity.x, entity.y);
    element.style.left = left + '%';
    element.style.top = top + '%';
    element.style.zIndex = 40 + Math.round((entity.x + entity.y) * 10);
    element.style.setProperty('--sprite', size);
    element.style.setProperty('--health', entity.hp / maxHp * 100 + '%');
    element.style.setProperty('--facing', entity.facing || 1);
    element.classList.toggle('destroyed', entity.hp <= 0);
    element.classList.toggle('walking', Boolean(entity.walking));
    element.classList.toggle('shielded', entity.shieldUntil > battle.elapsed);
    element.classList.toggle('quieted', entity.quietUntil > battle.elapsed);
    element.classList.toggle('bulwark', entity.bulwarkUntil > battle.elapsed);
    element.classList.toggle('rooted', entity.rootUntil > battle.elapsed);
    element.classList.toggle('inspired', entity.inspiredUntil > battle.elapsed);
  };
  for (const item of battle.buildings) draw(item, home ? 'friendly' : 'enemy', buildingArt(item), buildingSize(item), item.maxHp);
  for (const unit of battle.troops) {
    if (unit.hp > 0) {
      draw(unit, 'troop', art(UNITS[unit.kind].art), unit.kind === 'beetle' || unit.kind === 'golem' ? 63 : 51, UNITS[unit.kind].hp);
      document.getElementById('troop' + unit.id).classList.toggle('hostile', home);
    }
  }
  for (const guard of battle.garrison?.units ?? []) {
    if (guard.hp <= 0) continue;
    draw(guard, home ? 'troop garrison-unit' : 'troop hostile garrison-unit',
      art(UNITS[guard.kind].art), garrisonSize(guard.kind), garrisonHp(guard.kind));
  }
  for (const slot of battleHeroSlots(battle)) {
    const heroId = slot.heroKind ?? DEFAULT_HERO;
    const hero = HEROES[heroId];
    if (slot.hero?.hp > 0) {
      draw(slot.hero, home ? 'troop hostile hero-combatant' : 'troop hero-combatant',
        art(hero.art), 68, heroStats(slot.heroLevel, heroId).hp, hero.palette);
    } else if (defending) {
      const keep = battle.buildings.find(item => item.kind === 'keep');
      draw({ id: 1, x: keep.x + .53, y: keep.y + .12, hp: keep.hp }, 'troop hero-defender', art(hero.art), 60, keep.maxHp, hero.palette);
    }
  }
  for (const element of layer.children) {
    if (!entities.has(element.id)) element.remove();
  }
}

function garrisonSize(kind) {
  return kind === 'golem' || kind === 'beetle' ? 62 : 54;
}

function renderLeft() {
  const panel = $('left-panel');
  panel.hidden = Boolean(visiting && !visiting.revenge);
  if (visiting?.revenge) {
    const { garrison } = visiting.revenge;
    const count = garrison.units.length + garrison.waves.flatMap(wave => wave.kinds).length;
    paint(panel, '<div class="panel-eyebrow">상대 마을</div><h3>수비 살펴보기</h3>'
      + '<div class="battle-meta"><span>햇살 성</span><strong>Lv. ' + n(visiting.keepLevel) + '</strong></div>'
      + '<div class="battle-meta garrison-info"><span>' + (garrison.positions ? '배치된 수비병' : '자동 출동 수비병') + '</span><strong>' + n(count) + '명</strong></div>');
    return;
  }
  if (visiting) return;
  if (defenseReplay) {
    const { summary, player } = defenseReplay;
    const keep = player.state.battle.buildings.find(building => building.kind === 'keep');
    paint(panel, '<div class="panel-eyebrow">공격한 마을</div><h3>' + safeText(summary.attacker) + '</h3>'
      + '<div class="battle-meter"><i style="width:' + keep.hp / keep.maxHp * 100 + '%"></i></div>'
      + '<div class="battle-meta"><span>성의 힘</span><strong>' + n(keep.hp) + ' / ' + n(keep.maxHp) + '</strong></div>'
      + '<span class="defense-result" data-result="' + summary.outcome + '">' + defenseResult(summary.outcome) + '</span>');
    return;
  }
  if (state.battle) {
    const { buildings, remaining, started, mode, garrison } = state.battle;
    const defending = mode === 'defense';
    const practice = mode === 'practice';
    const keep = buildings.find(item => item.kind === 'keep');
    paint(panel, '<div class="panel-eyebrow">' + (defending ? '방어 목표' : practice ? '연습 목표' : '원정 목표') + '</div><h3>'
      + (defending ? '마을 지키기' : practice ? '배치와 마법 시험' : '상대 깃발 얻기') + '</h3><p>'
      + (defending ? '수비병과 방어 시설로 마을을 지켜 보세요.' : practice ? '가장자리에 영웅을 배치하고 마법을 열어 보세요.'
        : '가장자리에 탐험 친구를 배치하면 전투가 시작됩니다.') + '</p>'
      + '<div class="battle-meter"><i style="width:' + keep.hp / keep.maxHp * 100 + '%"></i></div>'
      + '<div class="battle-meta"><span>성의 힘</span><strong>' + keep.hp + ' / ' + keep.maxHp + '</strong></div>'
      + (garrison ? '<div class="battle-meta garrison-info' + (defending ? ' friendly' : '') + '"><span>' + (defending ? '아군' : '상대') + ' 수비병</span><strong>'
        + garrison.units.filter(guard => guard.hp > 0).length + '명'
        + (garrison.positions ? '' : ' · 출동 대기 ' + (garrison.waves.length - garrison.next) + '회') + '</strong></div>' : '')
      + '<div class="battle-clock" aria-label="남은 전투 시간">' + clock(remaining) + '</div>'
      + '<div class="battle-caption">' + (started ? '남은 시간' : '탐험 친구 배치 대기') + '</div>');
    return;
  }
  const mission = MISSIONS.find(item => !state.claimed.includes(item.key));
  const daily = dailyMissionList(state);
  const dailyClaimed = daily.filter(item => item.claimed).length;
  const dailyReady = daily.filter(item => !item.claimed && item.progress >= item.target).length;
  const dailyLink = dailyClaimed < daily.length
    ? action('오늘의 임무' + (dailyReady ? ' <span aria-hidden="true">+' + dailyReady + '</span>' : ''),
      'modal', 'daily-missions', (dailyReady ? 'primary' : 'quiet') + (mission ? ' daily-link' : ''))
    : '';
  if (!mission) {
    panel.hidden = !dailyLink;
    paint(panel, dailyLink ? '<div class="panel-eyebrow">매일 자정에 갱신</div>'
      + '<div class="mission-meta"><span>보상 ' + dailyClaimed + ' / ' + daily.length + '</span></div>' + dailyLink : '');
    return;
  }
  const complete = state.progress[mission.key] >= mission.target;
  const progress = Math.min(state.progress[mission.key], mission.target);
  paint(panel, '<div class="panel-eyebrow">임무</div><h3>탐험 일기</h3>'
    + '<div class="mission-rule"></div><div class="mission-name">' + itemIcon(complete ? '✓' : '✦')
    + '<strong>' + mission.name + '</strong></div><p>' + mission.text + '</p>'
    + '<div class="mission-progress"><i style="width:' + progress / mission.target * 100 + '%"></i></div>'
    + '<div class="mission-meta"><span>' + n(progress) + ' / ' + n(mission.target) + '</span><div>' + amounts(mission.reward) + '</div></div>'
    + action(complete ? '보상 받기' : '임무 보기 <span aria-hidden="true">›</span>',
      complete ? 'claim' : 'modal', complete ? mission.key : 'missions', complete ? 'primary' : 'quiet') + dailyLink);
}

function upgradeTips(requirements, id, title = '강화 안내') {
  if (!requirements.length) return '';
  const messages = requirements.map(requirement => {
    switch (requirement.kind) {
      case 'building': return '건설이 끝나면 강화할 수 있어요. ' + seconds(requirement.end) + ' 남았어요.';
      case 'upgrading': return '지금 강화 중이에요. ' + seconds(requirement.end) + ' 남았어요.';
      case 'maximum': return '최고 레벨(Lv. ' + requirement.level + ')에 도달했어요.';
      case 'keep': return '햇살 성을 Lv. ' + requirement.level + '까지 키워 주세요. 현재 Lv. ' + requirement.current + '이에요.';
      case 'crew': return '건설대가 모두 작업 중이에요. ' + seconds(requirement.end) + ' 후에 한 팀이 비어요.';
      case 'capacity': return '저장고를 키워 ' + resourceLine(requirement.limits) + '를 담을 수 있게 해 주세요.';
      case 'resources': return resourceLine(requirement.shortage) + '가 더 필요해요.';
      default: return '이 건물을 찾을 수 없어요.';
    }
  });
  return '<div class="upgrade-tip" id="' + id + '"><strong>' + title + '</strong><ul>'
    + messages.map(message => '<li>' + message + '</li>').join('') + '</ul></div>';
}

function renderDetail() {
  const panel = $('detail-panel');
  const item = !defenseReplay && !state.battle && (visiting?.buildings ?? state.buildings).find(building => building.id === selected);
  panel.hidden = !item;
  if (!item) return;
  const definition = BUILDINGS[item.kind];
  if (visiting) {
    paint(panel, '<div class="detail-top"><span>' + definition.role + '</span><span class="level-tag">Lv. ' + item.level
      + '</span></div><div class="detail-art"><span></span><img src="' + buildingArt(item) + '" alt=""></div>'
      + '<h3>' + definition.name + '</h3><p>' + definition.description + '</p>');
    return;
  }
  const { details, requirements } = game.upgradeStatus(state, item);
  const stats = definition.resource
    ? ['분당 생산량', n(game.productionRate(item)) + ' ' + RESOURCES[definition.resource].label]
    : definition.damage ? ['타격력', n(definition.damage * (1 + (item.level - 1) * .4))]
      : definition.capacity ? ['추가 저장량', n(item.level * 450)]
        : item.kind === 'lodge' ? ['함께할 친구 수', game.troopLimit(state) + '명']
          : ['내구도', n(definition.hp * (1 + (item.level - 1) * .32))];

  let extra = '';
  if (!item.job && definition.resource && Math.floor(item.stored) >= 1) {
    extra = action('수확 <span class="button-cost">' + amounts({ [definition.resource]: item.stored }) + '</span>', 'harvest', item.id, 'primary');
  } else if (!item.job && item.kind === 'lodge') {
    extra = action('탐험 친구 훈련', 'modal', 'train', 'primary');
  }
  const disabled = requirements.length > 0;
  const upgrade = action('강화' + (!extra && details ? ' <span class="button-cost">' + amounts(details.cost) + '</span>' : ''),
    'upgrade-menu', item.id, extra ? 'quiet' : 'primary', disabled, disabled ? 'building-upgrade-tip' : '');

  paint(panel, '<div class="detail-top"><span>' + definition.role + '</span><span class="level-tag">' + (item.level ? 'Lv. ' + item.level : '건설 중')
    + '</span></div><div class="detail-art"><span></span><img src="' + buildingArt(item) + '" alt=""></div>'
    + '<h3>' + definition.name + '</h3><p>' + definition.description + '</p>'
    + '<div class="detail-stat"><span>' + stats[0] + '</span><strong>' + stats[1] + '</strong></div>'
    + '<div class="detail-actions">' + (extra || upgrade) + '<div class="secondary-actions">' + (extra ? upgrade : '')
    + action('위치 이동', 'move-menu', item.id, 'quiet') + '</div></div>' + upgradeTips(requirements, 'building-upgrade-tip'));
}

function command(name, label, glyph, hint, style = '') {
  return '<button class="command ' + style + '" type="button" data-action="' + name + '">'
    + itemIcon(glyph) + '<span class="command-copy"><strong>' + label + '</strong><small>' + hint + '</small></span></button>';
}

function raidUnit(troops = game.battleTroops(state)) {
  const battle = state.battle;
  const available = kind => {
    const index = heroDeploymentSlot(kind);
    return index === undefined ? troops[kind] > 0 : game.canDeployHero(battle, index);
  };
  if (available(selectedUnit)) return selectedUnit;
  const heroes = battleHeroSlots(battle).map((_, index) => battle.heroTeam ? 'hero:' + index : 'hero');
  return Object.keys(UNITS).find(available) ?? heroes.find(available) ?? null;
}

function raidSlot(kind, name, image, count, ready, palette = '') {
  const active = kind === selectedUnit;
  const hero = kind === 'hero';
  return '<button type="button" data-action="unit" data-value="' + kind + '" aria-label="' + name + ' ' + count
    + '" aria-pressed="' + active + '" class="unit-slot' + (active ? ' active' : '') + (hero ? ' hero-slot' : '') + '"'
    + (ready ? '' : ' disabled') + '><img src="' + art(image) + '" data-hero-palette="' + palette + '" alt=""><strong>' + count + '</strong></button>';
}

function spellControls(battle, index = 0) {
  const slot = battleHeroSlots(battle)[index];
  if (!slot) return { toggle: '', menu: '' };
  const book = battleSpellBook(slot);
  if (!book.length || battle.outcome) return { toggle: '', menu: '' };
  const remaining = book.filter(id => !battleSpellUsed(slot, id)).length;
  const name = battle.heroTeam ? HEROES[slot.heroKind].name + ' ' : '';
  const toggle = '<button type="button" class="action hero-skill" data-action="toggle-spells" aria-expanded="' + spellPicker
    + '" aria-controls="battle-spell-menu">' + name + '마법 ' + remaining + ' / ' + book.length + '</button>';
  const menu = '<section id="battle-spell-menu" class="battle-spell-menu" aria-label="전투 마법"' + (spellPicker ? '' : ' hidden') + '>'
    + book.map(id => {
      const spell = SPELLS[id];
      const { hint } = game.heroSpellStatus(battle, id, index);
      return '<article><span class="spell-mark" data-spell="' + id + '" aria-hidden="true">' + spell.icon + '</span>'
        + '<div><strong>' + spell.name + '</strong><small id="spell-note-' + id + '">'
        + (hint || (battle.mode === 'defense' ? spell.defense : spell.raid)) + '</small></div>'
        + '<button type="button" class="action quiet" data-action="cast-spell" data-value="' + index + ':' + id + '" aria-label="' + name + spell.name
        + ' 사용" aria-describedby="spell-note-' + id + '"' + (hint ? ' disabled' : '') + '>사용</button></article>';
    }).join('') + '</section>';
  return { toggle, menu };
}

function signatureControl(battle, index = 0) {
  const slot = battleHeroSlots(battle)[index];
  const skill = HERO_SKILLS[slot?.signature];
  if (!skill || battle.outcome) return '';
  const { hint } = game.heroSignatureStatus(battle, index);
  const hintId = 'battle-signature-hint-' + index;
  const label = (battle.heroTeam ? HEROES[slot.heroKind].name + ' ' : '') + skill.name;
  return '<div class="signature-control"><button type="button" class="action signature-action" data-action="cast-signature" data-value="'
    + index + ':' + slot.signature + '" aria-label="' + label + '"' + (hint ? ' disabled aria-describedby="' + hintId + '"' : '') + '>'
    + '<span aria-hidden="true">' + skill.icon + '</span> ' + skill.name
    + (battle.heroTeam ? '' : ' <span class="signature-level" aria-hidden="true">Lv. ' + slot.heroLevel + '</span>')
    + '</button>' + (hint ? '<small id="' + hintId + '">' + hint + '</small>' : '') + '</div>';
}

function battleTeamControls(battle) {
  return '<div class="battle-hero-team" role="group" aria-label="출전팀 영웅">' + battle.heroTeam.map((slot, index) => {
    const hero = HEROES[slot.heroKind];
    const status = !slot.hero ? (selectedUnit === 'hero:' + index ? '배치 위치 선택' : '배치 대기')
      : slot.hero.hp > 0 ? '체력 ' + n(slot.hero.hp) : '쓰러짐';
    return '<div class="battle-hero-card"><button type="button" class="battle-hero-pick" data-action="select-battle-hero" data-value="'
      + index + '" aria-pressed="' + (selectedCaster === index) + '" aria-label="영웅 ' + hero.name + ' 선택">'
      + '<img src="' + art(hero.art) + '" data-hero-palette="' + (hero.palette ?? '') + '" alt="">'
      + '<span><strong>' + hero.name + '</strong><small>' + status + '</small></span></button>'
      + signatureControl(battle, index) + '</div>';
  }).join('') + '</div>';
}

function renderCommands() {
  const container = $('commands');
  if (defenseReplay) {
    const { playing, speed, player, recording } = defenseReplay;
    const seconds = Math.floor(player.elapsed + .0001);
    const duration = Math.floor(recording.ticks * ONLINE_STEP + .0001);
    paint(container, '<div class="defense-player"><div class="defense-player-time"><strong>'
      + (player.done ? '다시 보기 끝' : playing ? '재생 중' : '일시정지') + '</strong><span>'
      + clock(seconds) + ' / ' + clock(duration) + '</span></div><div class="defense-player-actions">'
      + action(playing ? '일시정지' : '재생', 'defense-replay-toggle', '', 'primary', player.done)
      + action(speed === 1 ? '1× 속도' : '2× 속도', 'defense-replay-speed', '', 'quiet')
      + action('처음부터', 'defense-replay-restart', '', 'quiet')
      + action('기록으로', 'defense-replay-close', '', 'quiet') + '</div></div>');
    return;
  }
  if (visiting?.revenge) {
    const ready = game.canStartRaid(state);
    paint(container, '<div class="revenge-commands">' + action('방어 기록으로', 'leave-visit', '', 'quiet')
      + action(onlineBusy ? '준비 중' : '복수 공격 시작', 'revenge-start', '', 'primary', onlineBusy || !ready, ready ? '' : 'revenge-ready')
      + (ready ? '' : '<small id="revenge-ready">탐험 친구를 훈련하거나 영웅을 영입해 주세요.</small>')
      + (onlineError ? '<small role="alert">' + safeText(onlineError) + '</small>' : '') + '</div>');
    return;
  }
  if (visiting) {
    paint(container, command('open-visits', '다른 마을', '⌂', '마을 구경')
      + command('leave-visit', '내 마을로', '↶', '구경 끝내기', 'expedition'));
    return;
  }
  if (state.battle) {
    const battle = state.battle;
    const spells = spellControls(battle, battle.heroTeam ? selectedCaster : 0);
    const signature = battle.heroTeam ? '' : signatureControl(battle);
    if (battle.mode === 'defense') {
      paint(container, '<div class="deployment"><div class="deployment-label">공격 대열 ' + battle.waveIndex + ' / ' + DEFENSE_DRILL.waves.length
        + '</div>' + signature + spells.toggle + action('훈련 종료', 'retreat-menu', '', 'quiet') + spells.menu + '</div>');
      return;
    }
    const troops = game.battleTroops(state);
    const practice = battle.mode === 'practice';
    selectedUnit = raidUnit(troops);
    const units = list(UNITS).map(([kind, unit]) =>
      raidSlot(kind, unit.name, unit.art, (troops[kind] ?? 0) + '명', troops[kind] > 0)).join('');
    const heroDefinition = HEROES[battle.heroKind ?? DEFAULT_HERO];
    const hero = battle.heroLevel
      ? raidSlot('hero', '영웅 ' + heroDefinition.name, heroDefinition.art, 'Lv. ' + battle.heroLevel, game.canDeployHero(battle), heroDefinition.palette) : '';
    paint(container, '<div class="deployment raid-deployment"><div class="deployment-units" aria-label="탐험 친구 배치" role="group">'
      + units + hero + '</div><div class="deployment-actions">' + signature + spells.toggle
      + (practice ? action('다시 연습', 'practice-repeat', '', 'quiet') + action('연습 종료', 'return', '', 'quiet')
        : action('철수', 'retreat-menu', '', 'quiet retreat'))
      + '</div>' + (battle.heroTeam ? battleTeamControls(battle) : '') + spells.menu + '</div>');
    return;
  }
  const ready = game.troopCount(state) + ' / ' + game.troopLimit(state) + '명';
  const training = state.queue.length
    ? command('open-train', '훈련 ' + state.queue.length + '명', '⚑', '출전 가능 ' + ready, 'training-active')
    : command('open-train', '훈련', '⚑', ready);
  paint(container, command('open-build', '건설', '⚒', '시설 배치') + training
    + command('harvest-all', '모두 수확', '◆', '생산 자원 회수') + command('open-visits', '마을 구경', '⌂', guestOnly ? '예시 마을' : '이웃과 예시 마을') + '<div class="command-divider"></div>'
    + command('open-raids', '탐험 출발', '⚔', '섬 탐험', 'expedition'));
}

function update() {
  if (writer && sessionReady && !switchingAccount && !onlineLog && refreshDailyMissions(state)) save();
  renderResources();
  renderMap();
  renderLeft();
  renderDetail();
  renderCommands();
  if (modal) renderModal();
}

function showModal(type, value) {
  closeArcadeImage();
  activityReward = '';
  if (type === 'arcade' || modal?.type === 'arcade') arcade.reset();
  if (type === 'fishing' || modal?.type === 'fishing') fishing.reset();
  if (type === 'football' || modal?.type === 'football') football.reset();
  modal = { type, value };
  if (type === 'hero' || type === 'practice-setup') modal.heroBrowser = { job: '', query: '', owned: false, page: 0 };
  renderModal();
  if (!dialog.open) dialog.showModal();
  if (type !== 'result') $('dialog-close')?.focus();
}

const partyMenus = ['raids', 'medal-goals', 'treasure', 'multiplayer', 'weekend'];

function closeModal() {
  closeArcadeImage();
  if (modal?.type === 'arcade') {
    dialog.querySelector('.earth-video video')?.pause();
    dialog.querySelector('.earth-video-remote')?.removeAttribute('open');
    arcade.reset();
  }
  if (modal?.type === 'fishing') fishing.reset();
  if (modal?.type === 'football') football.reset();
  modal = null;
  trackReactionScene(null);
  if (dialog.open) dialog.close();
}

function card(name, role, desc, image, meta, button, details = '') {
  return '<article class="catalog-card">' + (image ? '<div class="catalog-art"><img src="' + art(image) + '" alt=""></div>' : '')
    + '<div class="catalog-copy"><small>' + role + '</small><h3>' + name + '</h3><p>' + desc + '</p></div>'
    + '<div class="catalog-cta"><div class="catalog-amounts">' + meta + '</div>' + button + '</div>' + details + '</article>';
}

function trainingClock(end) {
  return '<span class="training-time" data-training-end="' + end + '"></span>';
}

function refreshTrainingClocks(now) {
  for (const timer of dialog.querySelectorAll('[data-training-end]')) {
    const remaining = Math.max(0, Math.ceil((Number(timer.dataset.trainingEnd) - now) / 1000));
    const minutes = Math.floor(remaining / 60);
    const text = (minutes ? minutes + '분 ' : '') + remaining % 60 + '초';
    if (timer.textContent !== text) timer.textContent = text;
  }
}

function trainingPanel(now) {
  const ready = { ...state.troops };
  const queuedByKind = new Map();
  let current;
  let totalQueued = 0;
  for (const item of state.queue) {
    if (item.end <= now) {
      ready[item.kind] = (ready[item.kind] ?? 0) + 1;
      continue;
    }
    current ??= item;
    totalQueued++;
    const queued = queuedByKind.get(item.kind) ?? { count: 0, next: item.end };
    queued.count++;
    queued.last = item.end;
    queuedByKind.set(item.kind, queued);
  }
  const totalReady = Object.values(ready).reduce((sum, count) => sum + count, 0);
  const limit = game.troopLimit(state);
  const active = activeHeroId(state);
  const hero = HEROES[active ?? DEFAULT_HERO];
  const keep = game.keepLevel(state);
  return '<section class="training-overview' + (current ? ' is-active' : '') + '" aria-label="전체 훈련 현황">'
    + '<p>출전 가능 <strong>' + totalReady + '명</strong> · 훈련 예약 <strong>' + totalQueued + '명</strong> · 정원 ' + limit + '명</p>'
    + (current ? '<p><strong>지금 훈련 중</strong> ' + UNITS[current.kind].name + ' · ' + trainingClock(current.end) + ' 남음</p>'
      : '<p>예약한 훈련이 없어요.</p>') + '</section>'
    + '<div class="hero-training-entry"><img src="' + art(hero.art) + '" data-hero-palette="' + (hero.palette ?? '') + '" alt=""><div><strong>영웅 모임터</strong><small>'
    + (active ? '출전팀 ' + heroParty(state).length + '명 · 대장 ' + hero.name : '루미 무료 영입 가능') + '</small></div>'
    + action('영웅 키우기', 'open-hero', '', 'hero-entry') + '</div>'
    + list(UNITS).map(([kind, unit]) => {
      const queued = queuedByKind.get(kind);
      const training = Number(current?.kind === kind);
      const waiting = (queued?.count ?? 0) - training;
      const unlocked = keep >= (unit.unlock || 1);
      const details = '<dl class="training-stats' + (training ? ' is-active' : '') + '">'
        + '<div><dt>출전 가능</dt><dd>' + (ready[kind] ?? 0) + '명</dd></div>'
        + '<div><dt>훈련 중</dt><dd>' + training + '명</dd></div><div><dt>대기</dt><dd>' + waiting + '명</dd></div>'
        + '<div><dt>다음 완료</dt><dd>' + (queued ? trainingClock(queued.next) : '—') + '</dd></div>'
        + (queued?.count > 1 ? '<div><dt>전체 완료</dt><dd>' + trainingClock(queued.last) + '</dd></div>' : '') + '</dl>';
      return card(unit.name, unit.role, unit.description + ' 체력 ' + unit.hp + ' · 별 힘 ' + unit.damage, unit.art,
        amounts(unit.cost) + ' <small>1명당 ' + unit.time + '초</small>', action(unlocked ? '훈련' : '성 Lv. ' + unit.unlock,
          'train', kind, 'primary', !unlocked || totalReady + totalQueued >= limit || !game.canAfford(state, unit.cost)), details);
    }).join('');
}

const raidFilters = { ...RAID_ZONES, defense: '방어 훈련' };

function nextRaid() {
  return RAIDS.find(raid => !state.victories.includes(raid.id) && !game.raidRequirements(state, raid).length);
}

function raidBrowser(filter) {
  const cleared = RAIDS.filter(raid => state.victories.includes(raid.id)).length;
  const stars = RAIDS.reduce((total, raid) => total + medalCount(raidMedals(state, raid.id)), 0);
  const ready = game.canStartRaid(state);
  const filters = Object.entries(raidFilters).map(([id, label]) =>
    '<button type="button" class="raid-filter" data-action="raid-filter" data-value="' + id
    + '" aria-pressed="' + (filter === id) + '">' + label + '</button>').join('');
  const zones = Object.entries(RAID_ZONES).filter(([id]) => filter === id).map(([id, name]) => {
    const destinations = RAIDS.filter(raid => raid.zone === id).map(raid => {
      const missing = game.raidRequirements(state, raid);
      const locked = missing.length > 0;
      const clearStatus = state.victories.includes(raid.id) ? ' · 공략 완료' : '';
      const medals = raidMedals(state, raid.id);
      const requirements = locked ? '<span class="raid-unlock-note">' + missing
        .map(key => RAIDS.find(item => item.id === key).name).join(' · ')
        + (missing.length > 1 ? ' 두 곳을 모두 공략하면 열려요.</span>' : ' 공략 후 열려요.</span>') : '';
      const detail = raid.tip + requirements;
      return card(raid.name, raid.stage + '단계 · ' + raid.difficulty + ' · ' + raid.seconds + '초' + clearStatus, detail,
        raid.cover, amounts(raid.reward) + (locked ? '' : medalStars(medals)),
        (locked ? '' : action('도전 목표', 'medal-goals', raid.id, 'quiet'))
        + action(locked ? '잠김' : ready ? '출발' : '훈련 필요', 'raid', raid.id, 'primary', locked || !ready));
    }).join('');
    return '<section class="raid-zone" data-zone="' + id + '" aria-labelledby="raid-zone-' + id + '">'
      + '<h3 id="raid-zone-' + id + '">' + name + '</h3>' + destinations + '</section>';
  }).join('');
  const drill = filter === 'defense'
    ? '<section class="raid-zone" data-zone="defense" aria-labelledby="raid-zone-defense"><h3 id="raid-zone-defense">방어 훈련</h3>'
      + card(DEFENSE_DRILL.name, '내 마을 · 30초', '세 번 찾아오는 연습 친구를 막으며 마을 배치를 시험해요.', 'tower',
        state.drillCleared ? '<small>첫 보상 수령 완료</small>' : amounts(DEFENSE_DRILL.reward), action('시작', 'defend', '', 'quiet'))
      + '</section>' : '';
  return expeditionModes('raids', guestOnly) + '<div class="raid-browser"><div class="raid-overview"><strong>공략 ' + cleared + ' / ' + RAIDS.length + '곳'
    + ' · 도전 별 ' + stars + ' / ' + RAIDS.length * 3 + '개</strong><p>원정 중에는 상대 마을에서 수비병이 나와요. 첫 승리로 별 하나를 얻고 재도전해 더 많은 별을 모아 보세요.</p>'
    + '</div>' + renderQuakeCaveCard(state.adventure?.quakeQuest, {
      action, hasArcade: state.buildings.some(item => item.kind === 'arcade' && item.level > 0),
    }) + '<nav class="raid-filters" aria-label="원정 권역">'
    + filters + '</nav>' + zones + drill + '</div>';
}

function renderDefenseLineup() {
  const lineup = state.defenseLineup;
  const level = game.keepLevel(state);
  const limit = garrisonLimit(level);
  const { min } = villageBounds(state.expansion);
  const active = villageGarrison(state.troops, level, lineup);
  const ready = active.positions ?? [];
  const entry = (name, kind, detail, controls) => '<li class="defense-row"><img src="' + art(UNITS[kind].art)
    + '" alt=""><div><strong>' + name + '</strong><small>' + detail + '</small></div><div class="defense-row-actions">' + controls + '</div></li>';
  const assigned = (lineup ?? []).map(({ kind, x, y }, index) => {
    const readyHere = ready.some(unit => unit.x === x && unit.y === y);
    return entry((index + 1) + '. ' + UNITS[kind].name, kind, '위치 ' + (x - min + 1) + ', ' + (y - min + 1)
      + (readyHere ? '' : ' · 훈련 필요'), action('옮기기', 'defense-move', index, 'quiet') + action('빼기', 'defense-remove', index, 'quiet'));
  }).join('');
  const recruits = list(UNITS).filter(([, unit]) => level >= (unit.unlock ?? 1)).map(([kind, unit]) => {
    const available = game.availableDefenders(state, kind);
    return entry(unit.name, kind, '추가 가능 ' + available + '명',
      action('위치 선택', 'defense-add', kind, 'quiet', !available || lineup?.length >= limit));
  }).join('');
  const note = lineup ? '지정한 칸에서 가까운 상대를 막아요. 훈련된 병사가 부족하면 그 자리는 비워 둬요.'
    : '자동 편성에서는 수비병이 차례로 출동해요. 병사를 골라 칸을 지정하면 직접 편성으로 바뀌어요.';
  const status = lineup ? lineup.length + ' / ' + limit + '명 배치 · ' + ready.length + '명 출동 가능'
    : active.waves.flatMap(wave => wave.kinds).length + '명 자동 출동 · 최대 ' + limit + '명';
  return {
    title: '수비대 편성', label: '내 마을',
    body: '<div class="defense-editor"><div class="defense-summary"><strong>' + (lineup ? '직접 편성' : '자동 편성')
      + '</strong><span>' + status + '</span><p>' + note + '</p></div>'
      + (lineup ? '<section><h3>지정한 수비 위치</h3>' + (assigned ? '<ul>' + assigned + '</ul>' : '<p>배치한 수비병이 없어요.</p>') + '</section>' : '')
      + '<section><h3>훈련한 병사</h3><ul>' + recruits + '</ul></section></div>',
    footer: (lineup ? action('자동 편성으로 전환', 'defense-reset', '', 'quiet') : '')
      + action('방어 훈련 시작', 'defend', '', 'primary'),
  };
}

function renderModal() {
  const { type, value } = modal;
  let title = '', label = '', body = '', footer = '';
  dialog.dataset.kind = type;
  if (type === 'winter') {
    ({ title, label, body, footer } = renderWinter(state, { art, action, amounts, clock, resourceLine }));
  } else if (type === 'defense-lineup') {
    ({ title, label, body, footer } = renderDefenseLineup());
  } else if (type === 'defense-history') {
    title = '방어 기록';
    label = '내 마을';
    ({ body, footer } = renderDefenseHistory(defenseHistory, Boolean(account.account), { action, n, safeText }));
  } else if (type === 'fishing') {
    ({ title, label, body, footer } = fishing.render());
  } else if (type === 'football') {
    title = '축구장'; label = '내 마을';
    body = renderFootball(action);
    footer = action('건물 위치 옮기기', 'move-facility', value, 'quiet');
  } else if (type === 'arcade') {
    const panel = arcade.render(state);
    ({ title, label, body, footer } = panel);
    if (panel.library) footer = action('건물 위치 옮기기', 'move-arcade', value, 'quiet');
  } else if (type === 'shelter' || type === 'practice-setup') {
    const shelter = type === 'shelter';
    const kind = shelter ? 'shelter' : 'practice-yard';
    title = BUILDINGS[kind].name;
    label = '내 마을';
    body = shelter ? renderShelter(state, value, { art, action, safeText, selectedTrick: modal.trick }) : renderPractice(value, { action });
    const building = state.buildings.find(item => item.kind === kind);
    footer = action('건물 위치 옮기기', 'move-facility', building.id, 'quiet');
  } else if (type === 'account-login' || type === 'account-register') {
    const registering = type === 'account-register';
    title = registering ? '계정 만들기' : '로그인';
    label = '내 게임 저장';
    const switchButton = registering
      ? action('로그인으로 돌아가기', 'modal', 'account-login', 'quiet')
      : action('계정 만들기', 'modal', 'account-register', 'quiet');
    body = '<form id="account-form" class="account-form" data-mode="' + (registering ? 'register' : 'login') + '">'
      + '<p class="dialog-context">' + (registering ? '아이디와 비밀번호를 정하면 탐험을 다른 기기에서도 이어갈 수 있어요.' : '아이디와 비밀번호를 입력해 주세요.') + '</p>'
      + '<label>아이디<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required minlength="3" maxlength="20"></label>'
      + (registering ? '<small>한글, 영문, 숫자, 밑줄로 3~20자</small>' : '')
      + '<label>비밀번호<input name="password" type="password" autocomplete="' + (registering ? 'new-password' : 'current-password')
      + '" required minlength="8" maxlength="128"></label>'
      + (registering && !account.account ? '<label class="import-check"><input type="checkbox" name="import" checked> 이 기기에서 하던 게임 이어하기</label>' : '')
      + '<p id="account-error" class="account-error" role="alert"></p><div class="account-choices"><button type="submit" class="action primary">'
      + (registering ? '계정 만들기' : '로그인') + '</button>' + switchButton + '</div></form>';
  } else if (type === 'account') {
    title = '내 계정'; label = '내 게임 저장';
    body = '<p class="dialog-context">로그인한 아이디 <strong id="account-profile"></strong></p>'
      + '<p class="dialog-context">이 계정으로 로그인하면 저장한 탐험을 이어갈 수 있어요.</p>';
    const published = account.account?.villagePublished === true;
    body += '<div class="village-sharing"><strong>마을 공개 · ' + (published ? '공개 중' : '비공개') + '</strong>'
      + '<p>공개하면 다른 사람이 이 마을의 건물 배치와 레벨을 볼 수 있어요.</p>'
      + action(published ? '비공개로 전환' : '내 마을 공개', 'publish-village', published ? 'off' : 'on', 'quiet', publishingVillage)
      + '<p id="publication-result" role="status"></p></div>';
    footer = action('다시 로그인', 'modal', 'account-login', 'quiet', publishingVillage)
      + action('로그아웃', 'logout', '', 'primary', publishingVillage);
  } else if (type === 'expansion') {
    title = '마을 확장'; label = '내 마을';
    const { current, plan, ready } = game.expansionDetails(state);
    const { size } = villageBounds(current);
    if (plan) {
      const next = villageBounds(current + 1).size;
      const requirements = [];
      const castle = game.keepLevel(state);
      if (castle < plan.keep) requirements.push({ kind: 'keep', current: castle, level: plan.keep });
      const shortage = Object.fromEntries(list(plan.cost).filter(([resource, cost]) => state.resources[resource] < cost)
        .map(([resource, cost]) => [resource, cost - state.resources[resource]]));
      if (Object.keys(shortage).length) requirements.push({ kind: 'resources', shortage });
      body = '<div class="expansion-plan"><div><span>지금</span><strong>' + size + ' × ' + size + '</strong></div>'
        + '<span aria-hidden="true">→</span><div><span>확장 후</span><strong>' + next + ' × ' + next + '</strong></div></div>'
        + '<p class="dialog-context">땅 ' + (next ** 2 - size ** 2) + '칸이 열리고 자원·방어·저장 건물의 한도가 1개씩 늘어요.</p>'
        + '<div class="expansion-cost"><strong>필요한 자원</strong>' + amounts(plan.cost) + '</div>'
        + upgradeTips(requirements, 'expand-requirements', '확장 안내');
      footer = action('마을 넓히기', 'expand', '', 'primary', !ready, !ready ? 'expand-requirements' : '');
    } else {
      body = '<p class="dialog-context">마을이 최대 크기 ' + size + ' × ' + size + '에 도달했어요.</p>';
    }
  } else if (type === 'visits') {
    title = '마을 구경'; label = '햇살 군도';
    const villageCard = village => {
      const level = Number(village.keepLevel ?? village.buildings?.find(building => building.kind === 'keep')?.level);
      const { size } = villageBounds(village.expansion);
      return card(safeText(village.name), safeText(village.region) + ' · 성 Lv. ' + n(level),
        size + ' × ' + size + ' · 건물 ' + n(village.buildingCount ?? village.buildings.length) + '개',
        level > 1 ? 'level-' + level + '/keep' : 'keep', '', action('구경하기', 'visit', village.id, 'primary', Boolean(visitingRequest)));
    };
    const { villages, status } = visitDirectory;
    const publicStatus = status === 'loading' ? '공개 마을을 찾고 있어요.'
      : status === 'offline' ? '연결하면 이웃 마을을 구경할 수 있어요.'
        : villages.length ? '' : '아직 공개한 이웃 마을이 없어요.';
    body = '<h3 class="visit-heading">예시 마을</h3>' + SAMPLE_VILLAGES.map(villageCard).join('')
      + (guestOnly ? '' : '<h3 class="visit-heading">이웃 마을</h3>'
        + (publicStatus ? '<p class="dialog-context">' + publicStatus + '</p>' : villages.map(villageCard).join('')))
      + (visitError ? '<p class="account-error" role="alert">' + safeText(visitError) + '</p>' : '');
    footer = guestOnly ? '' : action('내 마을 공개 설정', 'account-open', '', 'quiet');
  } else if (type === 'build') {
    title = '시설 건설'; label = '내 마을';
    body = '<p class="dialog-context">만들 건물을 골라서 지도에 놓아 보세요.</p>' + list(BUILDINGS).filter(([kind]) => kind !== 'keep' && (kind !== 'arcade' || !state.buildings.some(item => item.kind === 'arcade'))).map(([kind, definition]) => {
      const unlocked = game.keepLevel(state) >= (definition.unlock || 1);
      const count = state.buildings.filter(item => item.kind === kind).length;
      const limit = game.buildingLimit(state, kind);
      const reason = !unlocked ? '성 Lv. ' + definition.unlock : count >= limit ? '건설 한도' : game.crewUsed(state) >= game.crewLimit() ? '건설대 작업 중' : '배치';
      return card(definition.name, definition.role + ' · ' + count + '/' + limit, definition.description, definition.art,
        amounts(definition.cost) + ' <small>' + definition.time + '초</small>', action(reason, 'place', kind, 'primary',
          reason !== '배치' || !game.canAfford(state, definition.cost)));
    }).join('');
  } else if (type === 'train') {
    title = '탐험 친구 훈련'; label = '친구 모임터';
    body = trainingPanel(Date.now());
  } else if (type === 'hero') {
    title = '영웅 키우기'; label = '친구 모임터';
    body = renderHeroPanel(state, value ?? activeHeroId(state) ?? DEFAULT_HERO, { art, action, amounts, n });
    footer = modal.partyMenu ? action('전투 준비로 돌아가기', 'return-party-menu', '', 'quiet') : action('탐험 친구 훈련', 'open-train', '', 'quiet');
  } else if (type === 'raids') {
    title = '원정 지역'; label = '햇살 군도';
    body = raidBrowser(value ?? nextRaid()?.zone ?? RAIDS.at(-1).zone);
  } else if (type === 'quake-cave') {
    title = '숨은 동굴'; label = '섬 원정';
    body = renderQuakeCave(state.adventure?.quakeQuest, {
      action, amounts, missed: modal.caveMissed, fits: game.quakeChestFits(state),
    });
    footer = action('원정 지역으로 돌아가기', 'quake-cave-map', '', 'quiet');
  } else if (type === 'medal-goals') {
    const raid = raidSite(value);
    const medals = raidMedals(state, value);
    const ready = game.canStartRaid(state);
    title = raid.name; label = '별 3개 도전';
    body = '<div class="medal-overview">' + medalStars(medals) + medalChecklist(raid, medals)
      + '<p>여러 번 도전해서 별을 하나씩 모을 수 있어요. 처음으로 별 3개를 모으면 창고 빈자리만큼 햇살석 120개와 반짝이 80개를 더 받아요.</p></div>';
    footer = action('원정 목록', 'modal', 'raids', 'quiet') + action(ready ? '출발' : '훈련 필요', 'raid', value, 'primary', !ready);
  } else if (type === 'treasure') {
    title = '보물지도 원정'; label = '햇살 군도';
    body = expeditionModes(type, guestOnly) + renderTreasure(state, { art, action, card, amounts, ready: game.canStartRaid(state) });
  } else if (type === 'multiplayer' || type === 'weekend' || type === 'festival') {
    title = type === 'multiplayer' ? '마을 대전' : type === 'weekend' ? '주말 습격전' : '클랜 마을 축제'; label = '햇살 군도';
    body = renderOnlinePanel(type, onlineData, { busy: onlineBusy, error: onlineError, signedIn: Boolean(account.account),
      ready: game.canStartRaid(state), art, action, card, safeText, n });
  } else if (type === 'missions') {
    title = '탐험 일기'; label = '임무';
    body = MISSIONS.filter(mission => !state.claimed.includes(mission.key)).map(mission => {
      const progress = Math.min(state.progress[mission.key], mission.target);
      return card(mission.name, n(progress) + ' / ' + n(mission.target), mission.text, '', amounts(mission.reward),
        action('보상 받기', 'claim', mission.key, 'primary', progress < mission.target));
    }).join('');
  } else if (type === 'daily-missions') {
    title = '오늘의 임무'; label = '내 마을';
    body = '<p class="dialog-context">한국 시간으로 매일 자정에 새 임무가 열려요. 보상은 당일에 받아 주세요.</p>'
      + dailyMissionList(state).map(mission => card(mission.name, n(mission.progress) + ' / ' + n(mission.target),
        mission.text, '', amounts(mission.reward),
        action(mission.claimed ? '수령 완료' : '보상 받기', 'claim-daily', mission.key, 'primary',
          mission.claimed || mission.progress < mission.target))).join('');
  } else if (type === 'upgrade') {
    const item = state.buildings.find(building => building.id === Number(value));
    const { details, requirements } = game.upgradeStatus(state, item);
    title = item ? BUILDINGS[item.kind].name + ' 강화' : '건물 강화'; label = '내 마을';
    if (details) {
      const preview = (level, caption) => '<figure><figcaption><span>' + caption + '</span><strong>Lv. ' + level
        + '</strong></figcaption><img src="' + buildingArt(item, level) + '" alt=""></figure>';
      body = '<div class="upgrade-preview">' + preview(item.level, '지금') + '<span class="upgrade-arrow" aria-hidden="true">→</span>'
        + preview(item.level + 1, '강화 후') + '</div><div class="upgrade-summary"><span>예상 작업 시간 <strong>'
        + details.seconds + '초</strong></span><div><span>필요한 자원</span> ' + amounts(details.cost) + '</div></div>';
    }
    body += upgradeTips(requirements, 'dialog-upgrade-tip');
    footer = action('강화 시작', 'upgrade', value, 'primary', requirements.length > 0,
      requirements.length ? 'dialog-upgrade-tip' : '');
  } else if (type === 'retreat') {
    const defending = state.battle.mode === 'defense';
    const mode = state.battle.mode;
    title = defending ? '방어 훈련 종료' : mode === 'multiplayer' ? state.battle.site.region + ' 철수' : mode === 'weekend' ? '습격 철수' : '원정 철수';
    label = defending ? '방어' : '전투';
    body = '<p class="dialog-context">'
      + (defending ? '훈련을 끝내고 내 마을로 돌아갈까요?' : '전투를 끝내고 내 마을로 돌아갑니다. 이미 배치한 탐험 친구는 대기 명단에서 빠져요.') + '</p>';
    footer = action('전투 계속', 'close', '', 'quiet') + action(defending ? '종료' : '철수', 'retreat', '', 'primary');
  } else if (type === 'result') {
    const battle = state.battle;
    const won = battle.outcome === 'win';
    const defending = battle.mode === 'defense';
    const online = isOnlineBattle(battle);
    const practice = battle.mode === 'practice';
    const treasure = battle.raidId === TREASURE_RAID.id;
    if (online) title = won ? (battle.mode === 'weekend' ? '습격지 공략 성공'
      : battle.site.region === '복수 대전' ? '복수 대전 승리' : '마을 대전 승리') : '온라인 전투 종료';
    else if (practice) title = won ? '연습 목표 달성!' : '마법 연습 종료';
    else if (defending) title = won ? '방어 성공' : battle.outcome === 'retreat' ? '훈련 종료' : '연습 종료';
    else title = won ? (treasure ? '보물을 찾았어요!' : '원정 승리') : battle.outcome === 'retreat' ? '원정 철수' : '다음에 다시 도전!';
    label = '전투 결과';
    body = '<div class="result-art"><img src="' + art(won ? 'keep' : 'sentinel') + '" alt=""></div><p class="dialog-context center">'
      + (practice ? '마법을 다시 준비하고 같은 배치를 연습할 수 있어요.'
        : online ? (battle.mode === 'weekend' ? '결과를 저장하면 클랜이 이번 공격을 이어받아요.' : '전투 결과를 서버에 저장해요.')
        : won ? (defending ? '햇살 마을을 지켰어요!' : treasure ? '무지개 바람개비를 마을 길가에 놓았어요.' : '상대의 깃발을 얻었어요!') : '내 마을로 돌아갑니다.') + '</p>'
      + (Object.keys(battle.loot).length ? '<div class="loot">' + amounts(battle.loot) + '</div>' : '');
    for (const slot of battleHeroSlots(battle)) {
      if (!slot.heroXp) continue;
      const id = slot.heroKind ?? DEFAULT_HERO;
      const hero = HEROES[id];
      const level = heroProgress(heroRecord(state, id), id).level;
      body += '<p class="hero-result"><img src="' + art(hero.art) + '" data-hero-palette="' + (hero.palette ?? '') + '" alt=""><strong>' + hero.name + ' 경험치 +' + slot.heroXp
        + (level > slot.heroLevel ? ' · Lv. ' + slot.heroLevel + ' → Lv. ' + level : '') + '</strong></p>';
    }
    if (online) {
      if (onlineError) body += '<p class="account-error" role="alert">' + safeText(onlineError) + '</p>';
      footer = action(onlineBusy ? '저장 중' : '결과 저장하고 돌아가기', 'online-finish', '', 'primary', onlineBusy);
    } else if (practice) {
      footer = action('내 마을로 복귀', 'return', '', 'quiet') + action('다시 연습', 'practice-repeat', '', 'primary');
    } else {
      if (won && !defending && !treasure) {
        const raid = raidSite(battle.raidId);
        const medals = raidMedals(state, raid.id);
        body += '<div class="medal-overview"><strong>이번 도전</strong>' + medalChecklist(raid, attemptMedals(raid, battle))
          + '<p>모은 도전 별 ' + medalCount(medals) + ' / 3개</p>' + medalStars(medals) + '</div>';
        body += '<p class="activity-reward">' + adventureRewardText('raid', state.adventure?.activities?.raid === 1) + '</p>';
      }
      const upcoming = won && !defending && !treasure && nextRaid();
      if (upcoming) body += '<p class="dialog-context center">다음 원정은 ' + upcoming.stage + '단계 ' + upcoming.name + '이에요.</p>';
      footer = action('내 마을로 복귀', 'return', '', 'primary');
    }
  } else {
    title = '게임 방법'; label = '도움말';
    body = '<ol class="guide"><li>지도의 시설을 선택해 수확하고, 위치를 옮기거나 강화하세요.</li>'
      + '<li>건설 메뉴에서 건물을 선택하고, 빈 타일을 누르세요.</li>'
      + '<li>마을 이름 아래에서 마을을 확장하고, 아래 메뉴에서 이웃 마을을 구경할 수 있어요.</li>'
      + '<li>지도 위에서 마우스 휠을 위로 굴리면 확대되고 아래로 굴리면 축소돼요.</li>'
      + '<li>물가의 나무 선착장을 누르면 낚시를 할 수 있어요. 잡은 물고기는 도감에 남아요.</li>'
      + '<li>동물 쉼터에서 보물섬 친구를 돌보고, 마법 연습장에서 마을 병력 소모 없이 배치를 시험하세요.</li>'
      + '<li>마을 이름 아래의 겨울 준비에서 화로와 쉼터를 챙기고 눈바람을 맞이할 수 있어요.</li>'
      + '<li>막사에서 탐험 친구를 훈련하고, 원정 지역을 선택하세요.</li>'
      + '<li>탐험 친구와 지도의 가장자리 타일을 차례로 눌러 배치하세요. 제한 시간 안에 상대 성의 힘을 모두 줄이면 승리합니다.</li>'
      + '<li>원정 지역 메뉴의 방어 훈련에서 내 마을의 방어 시설을 시험할 수 있습니다.</li>'
      + '<li>건설, 생산, 훈련은 게임을 닫아도 진행됩니다. 한 기기의 같은 브라우저에서 진행 상황을 이어갈 수 있습니다.</li></ol>';
  }
  if (partyMenus.includes(type)) {
    const party = heroParty(state);
    body = '<div class="hero-lineup expedition-lineup"><div><strong>출전팀</strong><small>'
      + (party.length ? party.map(id => HEROES[id].name).join(' · ') : '영입한 영웅을 편성할 수 있어요.')
      + '</small></div>' + action('영웅 편성 ' + party.length + ' / ' + HERO_PARTY_LIMIT, 'open-hero', '', 'quiet', onlineBusy)
      + '</div>' + body;
  }
  if (activityReward && (type === 'fishing' || type === 'arcade')) body += '<p class="activity-reward" role="status">' + activityReward + '</p>';
  const focusedAction = document.activeElement?.dataset.action;
  const timingActionFocused = type === 'fishing' ? focusedAction?.startsWith('fish-')
    : type === 'winter' && focusedAction?.startsWith('winter-');
  paint($('dialog-content'), '<div class="dialog-head"><div><div class="panel-eyebrow">' + label + '</div><h2 id="dialog-title">' + title + '</h2></div>'
    + (type === 'result' ? '' : '<button id="dialog-close" type="button" class="square-button" data-action="close" aria-label="닫기">×</button>')
    + '</div><div class="dialog-body">' + body + '</div>' + (footer ? '<div class="dialog-footer">' + footer + '</div>' : ''));
  if (type === 'arcade') arcade.refresh(dialog);
  if (type === 'train') refreshTrainingClocks(Date.now());
  if (modal.heroBrowser) refreshHeroChooser();
  if (type === 'football') football.setup(dialog);
  trackReactionScene(type === 'arcade' ? dialog.querySelector('[data-reaction-scene]') : null);
  if (timingActionFocused && !dialog.contains(document.activeElement)) {
    const next = dialog.querySelector('.dialog-footer .primary:not(:disabled)') ?? $('dialog-close');
    next?.focus({ preventScroll: true });
  }
  if (type === 'account') $('account-profile').textContent = account.account?.username || '';
}

function refreshHeroChooser() {
  const browser = modal.heroBrowser;
  const search = $('hero-search');
  if (!search.dataset.initialized) {
    search.value = browser.query;
    $('hero-job').value = browser.job;
    if ($('hero-owned')) $('hero-owned').checked = browser.owned;
    search.dataset.initialized = 'true';
  }
  const practice = modal.type === 'practice-setup';
  paint($('hero-options'), renderHeroOptions(state, practice ? modal.value.heroes[modal.value.slot] : modal.value, browser, { action, art, practice }));
}

function impact(from, to) {
  if (motionPreference.matches) return;
  const battle = defenseReplay?.player.state.battle ?? state.battle;
  const slot = battleHeroSlots(battle).find(entry => entry.hero === from);
  const kind = slot ? slot.heroKind ?? DEFAULT_HERO : from.kind;
  const type = slot ? 'hero-combatant' : battle.garrison?.units.includes(from) ? 'garrison-unit'
    : Object.hasOwn(UNITS, kind) ? 'troop' : battle.mode === 'defense' || defenseReplay ? 'friendly' : 'enemy';
  playBattleAttack(kind, from, to, $(type + from.id)?.querySelector('img'), $('effects'), position);
}

function recordOnlineAction(command, ...values) {
  if (onlineLog) onlineLog.actions.push([onlineLog.ticks, command, ...values]);
}

async function fetchOnline(command, payload) {
  if (!account.account || onlineBusy) return;
  onlineBusy = true;
  onlineError = '';
  if (modal) renderModal();
  try {
    if (modal?.type === 'festival') await account.flush();
    onlineData = command ? await account.onlineCommand(command, payload) : await account.onlineOverview();
  } catch (error) {
    onlineError = error.message;
  } finally {
    onlineBusy = false;
    if (modal) renderModal();
  }
}

async function loadDefenseHistory() {
  if (!account.account || defenseHistory.busy) return;
  const request = defenseHistory;
  request.busy = 'list';
  request.error = '';
  renderModal();
  try {
    request.records = await account.defenseHistory();
  } catch (error) {
    request.error = error.message;
  } finally {
    request.busy = '';
    if (request === defenseHistory && modal?.type === 'defense-history') renderModal();
  }
}

function resetDefenseReplay() {
  const { recording } = defenseReplay;
  defenseReplay.player = createOnlineReplay(recording.initial, recording.ticks, recording.actions);
  defenseReplay.accumulator = ONLINE_STEP;
  defenseReplay.playing = true;
  $('combatants').replaceChildren();
  $('effects').replaceChildren();
}

function clearDefenseReplay() {
  defenseReplay = null;
  $('combatants').replaceChildren();
  $('effects').replaceChildren();
}

async function openDefenseRecord(id, purpose) {
  if (!account.account || defenseHistory.busy || state.battle || visiting) return;
  const panel = modal;
  const request = defenseHistory;
  request.busy = purpose;
  request.error = '';
  renderModal();
  try {
    const data = await (purpose === 'scout' ? account.revengeVillage(id) : account.defenseRecording(id));
    if (panel !== modal || state.battle || !account.account) return;
    if (purpose === 'scout') {
      onlineError = '';
      showVisitedVillage({ ...data.village, region: '성 Lv. ' + data.village.keepLevel, revenge: { id, garrison: data.garrison } });
      const commands = $('commands');
      (commands.querySelector('[data-action="revenge-start"]:enabled') ?? commands.querySelector('[data-action="leave-visit"]'))?.focus();
      return;
    }
    defenseReplay = { ...data, speed: 1 };
    resetDefenseReplay();
    closeModal();
    update();
    $('commands').querySelector('[data-action="defense-replay-toggle"]')?.focus();
  } catch (error) {
    if (defenseReplay) clearDefenseReplay();
    request.error = error.message;
  } finally {
    request.busy = '';
    if (panel === modal) renderModal();
  }
}

function handleDefenseReplay(name) {
  const { player } = defenseReplay;
  if (name === 'defense-replay-toggle' && !player.done) {
    defenseReplay.playing = !defenseReplay.playing;
  } else if (name === 'defense-replay-speed') {
    defenseReplay.speed = defenseReplay.speed === 1 ? 2 : 1;
  } else if (name === 'defense-replay-restart') {
    resetDefenseReplay();
    renderCombatants();
  } else if (name === 'defense-replay-close') {
    clearDefenseReplay();
    showModal('defense-history');
    update();
    return;
  }
  renderCommands();
}

function stepDefenseReplay(dt) {
  const replay = defenseReplay;
  if (!replay.playing || replay.player.done) return;
  replay.accumulator += dt * replay.speed;
  try {
    while (!replay.player.done && replay.accumulator >= ONLINE_STEP) {
      replay.player.advance(impact, (id, result) => {
        renderCombatants();
        showSpellEffect(id, result);
      }, (job, result) => {
        renderCombatants();
        showSignatureEffect(job, result);
      });
      replay.accumulator -= ONLINE_STEP;
    }
    renderCombatants();
    if (replay.player.done) {
      replay.playing = false;
      renderLeft();
      renderCommands();
    }
  } catch (error) {
    if (!(error instanceof game.GameRule)) throw error;
    defenseHistory.error = '이 전투의 다시 보기를 완료할 수 없어요.';
    handleDefenseReplay('defense-replay-close');
  }
}

function openExpeditionMode(type) {
  if (type === 'raids' || type === 'treasure') {
    showModal(type);
  } else if (type === 'multiplayer' || type === 'weekend' || type === 'festival') {
    onlineData = null;
    onlineError = '';
    showModal(type);
    void fetchOnline();
  }
}

async function startOnline(mode, destination) {
  if (state.battle || !account.account || onlineBusy || switchingAccount) return;
  save();
  switchingAccount = onlineBusy = true;
  onlineError = '';
  if (modal) renderModal();
  else renderCommands();
  try {
    const progress = await account.startOnline(mode, destination);
    closeModal();
    replaceState(progress);
  } catch (error) {
    const progress = error.status === 0 || error.status === 409 ? await account.restore() : null;
    if (isOnlineBattle(progress?.battle)) {
      closeModal();
      replaceState(progress);
    } else {
      onlineError = error.message;
    }
  } finally {
    switchingAccount = onlineBusy = false;
    update();
  }
}

async function finishOnline() {
  if (!onlineLog || onlineBusy || !account.account) return;
  save();
  switchingAccount = onlineBusy = true;
  onlineError = '';
  renderModal();
  try {
    const { id, ticks, actions } = onlineLog;
    const { progress, receipt } = await account.finishOnline(id, ticks, actions);
    try { localStorage.removeItem(onlineLogKey + ':' + id); } catch {}
    closeModal();
    replaceState(progress);
    const loot = resourceLine(receipt.loot);
    const result = receipt.mode === 'weekend'
      ? (receipt.cleared ? '습격지 공략 완료!' : '클랜 습격 피해 ' + n(receipt.damage) + ' 저장 완료!')
      : '마을 대전 결과를 저장했어요.';
    notify(receipt.expired ? '전투 시간이 지나 마을로 돌아왔어요.' : result + (loot ? ' ' + loot : ''));
  } catch (error) {
    onlineError = error.message;
  } finally {
    switchingAccount = onlineBusy = false;
    update();
  }
}

function showSpellEffect(id, result) {
  const battle = defenseReplay?.player.state.battle ?? state.battle;
  const slot = battleHeroSlots(battle)[result.casterIndex];
  playHeroSpell(id, slot.heroKind ?? DEFAULT_HERO, result, $('effects'), position, motionPreference.matches);
}

function showSignatureEffect(job, result) {
  const battle = defenseReplay?.player.state.battle ?? state.battle;
  const slot = battleHeroSlots(battle)[result.casterIndex];
  const hero = HEROES[slot.heroKind];
  const sprite = $(battle.mode === 'defense' ? 'hero-defender1' : 'hero-combatant' + slot.hero?.id)?.querySelector('img');
  const look = { source: art(hero.art), palette: hero.palette ?? '', sprite, facing: slot.hero?.facing ?? 1 };
  playHeroSignature(job, result, look, $('effects'), position, motionPreference.matches);
}
function openVisitMenu() {
  const directory = { villages: [], status: 'loading' };
  visitDirectory = directory;
  visitError = '';
  visitingRequest = null;
  showModal('visits');
  if (guestOnly) return;
  void account.listVillages().then(villages => {
    directory.villages = villages.filter(village => /^[a-f0-9]{32}$/.test(village.id));
    directory.status = 'ready';
  }).catch(() => {
    directory.status = 'offline';
  }).finally(() => {
    if (modal?.type === 'visits' && directory === visitDirectory) renderModal();
  });
}

async function visitVillage(id) {
  if (visitingRequest) return;
  const request = {};
  visitingRequest = request;
  visitError = '';
  renderModal();
  try {
    const village = SAMPLE_VILLAGES.find(item => item.id === id) ?? await account.getVillage(id);
    if (visitingRequest !== request || modal?.type !== 'visits') return;
    showVisitedVillage(village);
  } catch (error) {
    if (visitingRequest === request) visitError = error.message;
  } finally {
    if (visitingRequest === request) {
      visitingRequest = null;
      if (modal?.type === 'visits') renderModal();
    }
  }
}

function showVisitedVillage(village) {
  visiting = village;
  selected = null;
  placement = null;
  $('effects').replaceChildren();
  setZoom(1);
  closeModal();
  update();
}

async function publishVillage(published) {
  if (!account.account || publishingVillage) return;
  if (published) save(true);
  publishingVillage = true;
  renderModal();
  let message;
  try {
    await account.setVillagePublication(published);
    message = published ? '이웃이 마을을 구경할 수 있어요.' : '마을을 비공개로 바꿨어요.';
  } catch (error) {
    message = error.message;
  } finally {
    publishingVillage = false;
    if (modal?.type === 'account') {
      renderModal();
      $('publication-result').textContent = message;
    } else notify(message);
  }
}

const visitActions = new Set(['open-visits', 'visit', 'leave-visit', 'select', 'close', 'modal', 'account-open', 'logout', 'publish-village', 'revenge-start']);

function perform(name, value, tile) {
  if (defenseReplay) {
    if (name.startsWith('defense-replay-')) handleDefenseReplay(name);
    return;
  }
  if (visiting && !visitActions.has(name)) return;
  if (name.startsWith('football-')) {
    if (modal?.type === 'football') football.handle(name.slice(9));
    return;
  }
  if (name.startsWith('fish-')) {
    if (modal?.type !== 'fishing') return;
    activityReward = '';
    fishing.handle(name.slice(5), value);
    renderModal();
    fishing.refresh(dialog);
    return;
  }
  if (name.startsWith('learn-')) {
    if (modal?.type !== 'arcade') return;
    activityReward = '';
    const previousHistory = name.startsWith('learn-history-') ? historyPosition(dialog) : null;
    const compareToModel = name === 'learn-earth-quake-cause' && dialog.querySelector('.earth-korea-compare');
    arcade.handle(name.slice(6), value, state);
    renderModal();
    if (previousHistory) keepHistoryPosition(dialog, name, previousHistory);
    if (name === 'learn-open') dialog.querySelector('#history-compare-heading')?.focus({ preventScroll: true });
    if ((name === 'learn-open' && value === 'earth') || name === 'learn-earth-quest') {
      dialog.querySelector('.earth-active-heading')?.focus({ preventScroll: name !== 'learn-earth-quest' });
    }
    if (name === 'learn-earth-quest-answer') {
      (state.adventure?.quakeQuest ? $('quake-quest-heading') : $('quake-quest-hint'))?.focus();
    }
    if (name === 'learn-recruit-quest-open') $('daily-quest-title')?.focus();
    if (name === 'learn-recruit-quest-answer') ($('daily-quest-result') ?? $('daily-quest-hint'))?.focus();
    if (name === 'learn-recruit-quest-study') dialog.querySelector('#math-heading, #history-event-heading, .earth-active-heading')?.focus();
    if ((name === 'learn-open' && value === 'biology') || ['learn-bio-study', 'learn-bio-quiz', 'learn-bio-retry', 'learn-bio-next'].includes(name)) {
      $('bio-heading')?.focus();
    }
    if (name === 'learn-bio-answer') $('bio-feedback')?.focus();
    if (['learn-bio-grade', 'learn-bio-topic', 'learn-bio-step'].includes(name)) {
      dialog.querySelector('[data-action="' + name + '"][aria-pressed="true"]')?.focus({ preventScroll: true });
    }
    if ((name === 'learn-open' && value === 'math') || name.startsWith('learn-math-')) {
      $(name === 'learn-math-answer' ? 'math-feedback' : 'math-heading')?.focus();
    }
    if (name === 'learn-earth-chapter' || name === 'learn-earth-step' || name === 'learn-earth-quake-cause' || name === 'learn-earth-quake-view') {
      dialog.querySelector('[data-action="' + name + '"][aria-pressed="true"]')?.focus({ preventScroll: true });
    }
    if (compareToModel) dialog.querySelector('[data-geology="quake"]')?.scrollIntoView({ block: 'nearest' });
    if (name === 'learn-answer') dialog.querySelector('.learn-answer:not(:disabled)')?.focus({ preventScroll: true });
    if (name === 'learn-elem-pick') dialog.querySelector('[data-action="learn-elem-next"]')?.focus({ preventScroll: true });
    if (name === 'learn-elem-lab-show') {
      const model = $('reaction-lab');
      model?.focus({ preventScroll: true });
      model?.scrollIntoView({ block: 'start' });
    }
    if ((name === 'learn-open' && value === 'elements')
      || ['learn-elem-start', 'learn-elem-next', 'learn-elem-resume', 'learn-elem-table'].includes(name)) {
      const next = dialog.querySelector('.element-page-heading, .element-cell[aria-pressed="true"], .activity-tile[aria-pressed="true"]');
      next?.focus();
    }
    return;
  }
  const saveDefense = name === 'defense-remove' || name === 'defense-reset' || (name === 'tile' && !!placement?.defense);
  switch (name) {
    case 'village-pet-trick': {
      if (state.battle || placement || dialog.open) return;
      const pet = activePet(state);
      if (pet?.kind === value) roamers.performTrick(value, petTrick(value, pet.bond));
      return;
    }
    case 'account-open':
      if (!state.battle?.outcome) showModal(account.account ? 'account' : 'account-login');
      return;
    case 'logout': void signOut(); return;
    case 'modal': showModal(value); return;
    case 'open-build': showModal('build'); return;
    case 'open-fishing':
      if (!state.battle && !placement) showModal('fishing');
      return;
    case 'open-expansion': showModal('expansion'); return;
    case 'open-winter':
      if (!state.battle) showModal('winter');
      return;
    case 'winter-open': game.openWinter(state); break;
    case 'winter-helpers': game.placeWinterHelpers(state, Number(value)); break;
    case 'winter-supply': game.prepareWinter(state, value); break;
    case 'winter-storm': game.startWinterStorm(state); break;
    case 'winter-claim': {
      const added = game.claimWinterStage(state);
      notify('겨울 선물을 받았어요. ' + resourceLine(added));
      break;
    }
    case 'open-visits': openVisitMenu(); return;
    case 'visit': void visitVillage(value); return;
    case 'publish-village': void publishVillage(value === 'on'); return;
    case 'leave-visit': {
      const wasScouting = Boolean(visiting?.revenge);
      visiting = null;
      selected = null;
      setZoom(1);
      if (wasScouting) showModal('defense-history');
      update();
      if (wasScouting) void loadDefenseHistory();
      return;
    }
    case 'expand': {
      const previous = state.expansion ?? 0;
      game.expandVillage(state);
      closeModal();
      save();
      update();
      paintExpansion(previous);
      notify('마을이 더 넓어졌어요!');
      return;
    }
    case 'open-train': showModal('train'); return;
    case 'open-recruit-quests': {
      const building = state.buildings.find(item => item.kind === 'arcade' && item.level > 0);
      if (modal?.type !== 'hero' || !building) return;
      showModal('arcade', building.id);
      $('recruit-quests-title')?.focus();
      return;
    }
    case 'open-hero': {
      if (state.battle || placement) return;
      const menu = partyMenus.includes(modal?.type) ? { type: modal.type, value: modal.value } : null;
      showModal('hero', Object.hasOwn(HEROES, value) ? value : activeHeroId(state) ?? DEFAULT_HERO);
      if (menu) {
        modal.partyMenu = menu;
        renderModal();
      }
      return;
    }
    case 'return-party-menu':
      if (modal?.type === 'hero' && modal.partyMenu) showModal(modal.partyMenu.type, modal.partyMenu.value);
      return;
    case 'hero-view':
      if (modal?.type === 'hero' && Object.hasOwn(HEROES, value)) {
        modal.value = value;
        renderModal();
        $('hero-profile')?.focus({ preventScroll: true });
        $('hero-profile')?.scrollIntoView({ block: 'nearest' });
      }
      return;
    case 'hero-page':
      if (modal?.heroBrowser) {
        const browser = modal.heroBrowser;
        const direction = Math.sign(Number(value) - browser.page);
        browser.page = Math.max(0, Number(value));
        refreshHeroChooser();
        const buttons = [...$('hero-options').querySelectorAll('[data-action="hero-page"]:enabled')];
        const button = buttons.find(item => Math.sign(Number(item.dataset.value) - browser.page) === direction);
        (button ?? buttons.at(-1))?.focus({ preventScroll: true });
      }
      return;
    case 'hero-recruit':
      game.recruitHero(state, value);
      notify(HEROES[value].name + ' 영입 완료! 마을에서 만날 수 있어요.');
      break;
    case 'hero-recruit-with-letters':
      if (modal?.type !== 'hero') return;
      game.recruitHero(state, value, true);
      notify(HEROES[value].name + '를 추천서로 영입했어요!');
      save(true);
      update();
      $('hero-profile')?.focus({ preventScroll: true });
      return;
    case 'hero-choose':
      game.chooseHero(state, value);
      notify(HEROES[value].name + '를 출전팀 대장으로 선택했어요.');
      break;
    case 'hero-support':
      game.toggleHeroSupport(state, value);
      notify(heroParty(state).includes(value) ? HEROES[value].name + '를 출전팀에 넣었어요.' : HEROES[value].name + '를 출전팀에서 뺐어요.');
      break;
    case 'select-battle-hero': {
      const index = Number(value);
      if (!state.battle?.heroTeam?.[index]) return;
      selectedCaster = index;
      if (game.canDeployHero(state.battle, index)) selectedUnit = 'hero:' + index;
      else if (heroDeploymentSlot(selectedUnit) !== undefined) selectedUnit = null;
      update();
      return;
    }
    case 'hero-practice': {
      const previous = heroProgress(heroRecord(state, value), value).level;
      const xp = game.practiceHero(state, value);
      const level = heroProgress(heroRecord(state, value), value).level;
      notify(HEROES[value].name + (level > previous ? ' 레벨 ' + level + ' 달성!' : ' 경험치 +' + xp));
      break;
    }
    case 'hero-learn': {
      const [id, spell] = value.split(':');
      game.learnHeroSpell(state, id, spell);
      notify(SPELLS[spell].name + ' 마법을 배웠어요!');
      break;
    }
    case 'hero-learn-signature':
      game.learnHeroSignature(state, value);
      notify(HERO_SKILLS[HEROES[value].job].name + ' 기술을 배웠어요!');
      break;
    case 'toggle-spells':
      spellPicker = !spellPicker;
      renderCommands();
      return;
    case 'cast-spell': {
      const [index, spell] = value.split(':');
      const cast = game.useHeroSpell(state, spell, Number(index));
      recordOnlineAction('spell', spell, Number(index));
      showSpellEffect(spell, cast);
      if (state.battle.outcome) showModal('result');
      notify(SPELLS[spell].name + ' 마법을 사용했어요!');
      break;
    }
    case 'cast-signature': {
      const [index, job] = value.split(':');
      const cast = game.useHeroSignature(state, job, Number(index));
      recordOnlineAction('signature', job, Number(index));
      renderCombatants();
      showSignatureEffect(job, cast);
      if (state.battle.outcome) showModal('result');
      notify(HERO_SKILLS[job].name + ' 기술을 사용했어요!');
      break;
    }
    case 'open-raids': showModal('raids'); return;
    case 'quake-cave-quest': {
      if (modal?.type !== 'raids') return;
      const building = state.buildings.find(item => item.kind === 'arcade' && item.level > 0);
      if (!building) return;
      showModal('arcade', building.id);
      arcade.handle('earth-quest');
      renderModal();
      dialog.querySelector('.earth-active-heading')?.focus();
      return;
    }
    case 'quake-cave-map':
      if (!['arcade', 'quake-cave'].includes(modal?.type) || !state.adventure?.quakeQuest) return;
      showModal('raids');
      $('quake-cave-card-title')?.focus();
      return;
    case 'quake-cave-open':
      if (modal?.type !== 'raids' || state.battle || !state.adventure?.quakeQuest) return;
      showModal('quake-cave');
      $('quake-cave-start')?.focus();
      return;
    case 'quake-cave-entrance':
      if (modal?.type !== 'quake-cave' || state.battle || state.adventure?.quakeQuest !== 'clue') return;
      if (value === 'a') modal.caveMissed = true;
      else if (game.openQuakeChest(state, value)) save(true);
      else return;
      renderModal();
      $('quake-cave-result')?.focus();
      return;
    case 'quake-cave-claim':
      if (modal?.type !== 'quake-cave' || !game.claimQuakeChest(state)) return;
      save(true);
      update();
      $('quake-cave-result')?.focus();
      return;
    case 'expedition-mode': openExpeditionMode(value); return;
    case 'online-refresh': void fetchOnline(); return;
    case 'online-opt-in': void fetchOnline('participation', { active: value === 'on' }); return;
    case 'online-clan-leave': void fetchOnline('clan-leave', {}); return;
    case 'online-attack': void startOnline('multiplayer', { target: value }); return;
    case 'revenge-start':
      if (visiting?.revenge && game.canStartRaid(state)) void startOnline('multiplayer', { revenge: visiting.revenge.id });
      return;
    case 'online-weekend-start': void startOnline('weekend'); return;
    case 'online-finish': void finishOnline(); return;
    case 'festival-contribute': {
      if (modal?.type !== 'festival') return;
      const [activity, clanCode, spent] = value.split(':');
      void fetchOnline('festival-contribute', { activity, clanCode, spent: Number(spent) });
      return;
    }
    case 'medal-goals': {
      const raid = raidSite(value);
      if (modal?.type === 'raids' && raid?.stage && !game.raidRequirements(state, raid).length) showModal('medal-goals', value);
      return;
    }
    case 'raid-filter':
      if (modal?.type === 'raids' && Object.hasOwn(raidFilters, value)) {
        modal.value = value;
        renderModal();
      }
      return;
    case 'close': closeModal(); return;
    case 'select': {
      const id = Number(value);
      const building = !visiting && !state.battle && state.buildings.find(item => item.id === id && item.level > 0);
      const room = building && facilityModal[building.kind];
      selected = room ? null : id;
      renderMap();
      renderDetail();
      if (room === 'arcade' || room === 'football') showModal(room, building.id);
      else if (room === 'shelter') showModal(room, state.shelter?.active ?? 'rabbit');
      else if (room === 'practice-setup') {
        const heroes = heroParty(state);
        showModal(room, { field: 'targets', heroes: heroes.length ? heroes : [DEFAULT_HERO], slot: 0 });
      }
      return;
    }
    case 'move-arcade':
      if (modal?.type !== 'arcade') return;
      closeModal();
      placement = { id: Number(value) };
      renderMap();
      return;
    case 'move-facility':
      if (!['shelter', 'practice-setup', 'football'].includes(modal?.type)) return;
      closeModal();
      placement = { id: Number(value) };
      renderMap();
      return;
    case 'pet-view':
      if (modal?.type === 'shelter' && modal.value !== value && Object.hasOwn(SHELTER_ANIMALS, value)) {
        modal.value = value;
        modal.trick = undefined;
        renderModal();
      }
      return;
    case 'pet-adopt':
      if (modal?.type !== 'shelter') return;
      game.adoptPet(state, value);
      break;
    case 'pet-care': {
      if (modal?.type !== 'shelter') return;
      const [kind, activity] = value.split(':');
      const learned = game.careForPet(state, kind, activity);
      save();
      update();
      if (learned) showPetPlay(dialog, '', null, learned);
      return;
    }
    case 'pet-trick': {
      if (modal?.type !== 'shelter') return;
      const pet = state.shelter?.pets[modal.value];
      if (pet && petTrick(modal.value, pet.bond, value).id === value) {
        modal.trick = value;
        renderModal();
      }
      return;
    }
    case 'pet-play': {
      if (modal?.type !== 'shelter') return;
      const { firstToday, trick, learned } = game.playWithPet(state, modal.value, modal.trick);
      if (firstToday) {
        save();
        update();
      }
      showPetPlay(dialog, state.shelter.pets[modal.value].name, trick, learned);
      return;
    }
    case 'practice-field':
    case 'practice-level':
    case 'practice-slot':
    case 'practice-drop':
    case 'practice-hero': {
      if (modal?.type !== 'practice-setup') return;
      const options = modal.value;
      const number = Number(value);
      if (name === 'practice-field' && Object.hasOwn(PRACTICE_FIELDS, value)) options.field = value;
      if (name === 'practice-level' && Number.isInteger(number) && number >= SIGNATURE_LEVEL && number <= HERO_GROWTH.maxLevel) options.level = number;
      if (name === 'practice-slot' && Number.isInteger(number) && number >= 0 && number <= options.heroes.length && number < HERO_PARTY_LIMIT) options.slot = number;
      if (name === 'practice-drop' && Number.isInteger(number) && number > 0 && number < options.heroes.length) {
        options.heroes.splice(number, 1);
        options.slot = Math.min(options.slot, options.heroes.length - 1);
      }
      if (name === 'practice-hero' && Object.hasOwn(HEROES, value)) {
        const previous = options.heroes.indexOf(value);
        if (previous >= 0) options.slot = previous;
        else options.heroes[options.slot] = value;
      }
      renderModal();
      return;
    }
    case 'practice-start':
    case 'practice-repeat': {
      if (name === 'practice-start' && modal?.type !== 'practice-setup') return;
      if (name === 'practice-repeat' && state.battle?.mode !== 'practice') return;
      const slots = battleHeroSlots(state.battle);
      const { field, heroes, level } = name === 'practice-start' ? modal.value
        : { field: state.battle.raidId, heroes: slots.map(slot => slot.heroKind), level: slots[0]?.heroLevel };
      game.beginPractice(state, field, heroes, level);
      spellPicker = false;
      placement = null;
      $('combatants').replaceChildren();
      $('effects').replaceChildren();
      selectedUnit = state.battle.heroTeam ? 'hero:0' : 'hero';
      selectedCaster = 0;
      closeModal();
      break;
    }
    case 'open-defense-history':
      if (state.battle || visiting) return;
      placement = null;
      selected = null;
      defenseHistory = { records: null, busy: '', error: '' };
      showModal('defense-history');
      update();
      void loadDefenseHistory();
      return;
    case 'refresh-defense-history':
      if (modal?.type === 'defense-history') void loadDefenseHistory();
      return;
    case 'watch-defense-record':
      if (modal?.type === 'defense-history') void openDefenseRecord(value, 'replay');
      return;
    case 'scout-revenge':
      if (modal?.type === 'defense-history') void openDefenseRecord(value, 'scout');
      return;
    case 'open-defense-lineup':
      if (state.battle || visiting) return;
      placement = null;
      showModal('defense-lineup');
      update();
      return;
    case 'defense-add':
    case 'defense-move': {
      if (modal?.type !== 'defense-lineup') return;
      const index = name === 'defense-move' ? Number(value) : undefined;
      const kind = index === undefined ? value : state.defenseLineup?.[index]?.kind;
      if (!Object.hasOwn(UNITS, kind)) return;
      placement = { defense: { kind, index } };
      closeModal();
      update();
      $('tiles').querySelector('.defense-tile')?.focus({ preventScroll: true });
      return;
    }
    case 'defense-remove':
      if (modal?.type !== 'defense-lineup') return;
      game.removeDefender(state, Number(value));
      break;
    case 'defense-reset':
      if (modal?.type !== 'defense-lineup') return;
      game.resetDefenseLineup(state);
      break;
    case 'cancel-placement':
      if (placement?.defense) showModal('defense-lineup');
      placement = null;
      break;
    case 'place':
      placement = { kind: value };
      closeModal();
      break;
    case 'move-menu':
      placement = { id: Number(value) };
      break;
    case 'upgrade-menu': showModal('upgrade', value); return;
    case 'upgrade':
      game.upgrade(state, Number(value));
      closeModal();
      notify('건물 강화를 시작했어요!');
      break;
    case 'tile': {
      const [x, y] = tile.split(',').map(Number);
      if (state.battle) {
        const unit = selectedUnit;
        game.deploy(state, unit, x, y);
        recordOnlineAction('deploy', unit, x, y);
        selectedUnit = raidUnit();
      } else if (placement?.defense) {
        game.setDefensePosition(state, x, y, placement.defense);
        placement = null;
        showModal('defense-lineup');
      } else if (placement?.kind) {
        selected = game.build(state, placement.kind, x, y).id;
        placement = null;
        notify('시설 건설을 시작했습니다.');
      } else if (placement?.id) {
        game.move(state, placement.id, x, y);
        selected = placement.id;
        placement = null;
        notify('건물을 옮겼어요!');
      }
      break;
    }
    case 'harvest':
    case 'harvest-all': {
      const collected = game.harvest(state, name === 'harvest-all' ? null : Number(value));
      notify(list(collected).filter(([, amount]) => amount).map(([key, amount]) => RESOURCES[key].label + ' +' + n(amount)).join(' · '));
      break;
    }
    case 'train':
      game.train(state, value);
      notify(UNITS[value].name + ' 훈련을 예약했습니다.');
      break;
    case 'claim':
      game.claim(state, value);
      if (modal?.type === 'missions' && MISSIONS.every(item => state.claimed.includes(item.key))) closeModal();
      notify('임무 보상을 받았습니다.');
      break;
    case 'claim-daily':
      game.claimDailyMission(state, value);
      if (modal?.type === 'daily-missions' && dailyMissionList(state).every(item => item.claimed)) closeModal();
      notify('오늘의 임무 보상을 받았어요.');
      break;
    case 'raid':
      game.beginRaid(state, value);
      spellPicker = false;
      placement = null;
      $('combatants').replaceChildren();
      selectedCaster = 0;
      selectedUnit = state.battle.heroTeam ? 'hero:0' : raidUnit();
      closeModal();
      break;
    case 'defend':
      game.beginDefense(state);
      spellPicker = false;
      selectedCaster = 0;
      placement = null;
      $('combatants').replaceChildren();
      closeModal();
      break;
    case 'unit': selectedUnit = value; break;
    case 'retreat-menu': showModal('retreat'); return;
    case 'retreat':
      game.finishRaid(state, 'retreat');
      recordOnlineAction('retreat');
      showModal('result');
      break;
    case 'return':
      state.battle = null;
      $('combatants').replaceChildren();
      $('effects').replaceChildren();
      closeModal();
      break;
    default: return;
  }
  save(saveDefense);
  update();
}

async function signOut() {
  if (!account.account || switchingAccount) return;
  save(true);
  switchingAccount = true;
  try {
    await account.signOut();
    closeModal();
    replaceState(readSave());
    setStatus('이 기기에 자동 저장');
    notify('로그아웃했습니다.');
  } catch (error) {
    notify(error.message);
  } finally {
    switchingAccount = false;
  }
}

$('game').addEventListener('submit', async event => {
  if (event.target.id === 'pet-rename') {
    event.preventDefault();
    if (!writer || !sessionReady || switchingAccount || modal?.type !== 'shelter') return;
    const form = event.target;
    try {
      game.renamePet(state, form.dataset.kind, new FormData(form).get('name'));
      save();
      update();
      $('pet-rename').elements.namedItem('name').focus();
      $('pet-name-feedback').textContent = '이름을 저장했어요.';
    } catch (error) {
      if (!(error instanceof game.GameRule)) throw error;
      $('pet-name-feedback').textContent = error.message;
    }
    return;
  }
  if (event.target.matches('form[data-online-form]')) {
    event.preventDefault();
    if (writer && sessionReady && !switchingAccount && ['weekend', 'festival'].includes(modal?.type)) {
      void fetchOnline(event.target.dataset.onlineForm, Object.fromEntries(new FormData(event.target)));
    }
    return;
  }
  if (event.target.id !== 'account-form') return;
  event.preventDefault();
  if (!writer || !sessionReady || switchingAccount) return;
  const form = event.target;
  const fields = new FormData(form);
  const credentials = { username: fields.get('username'), password: fields.get('password') };
  if (form.dataset.mode === 'register' && fields.has('import')) credentials.progress = state;
  save(true);
  switchingAccount = true;
  let migrated = false;
  const submit = form.querySelector('[type=submit]');
  submit.disabled = true;
  $('account-error').textContent = '';
  try {
    const progress = await account.signIn(form.dataset.mode, credentials);
    closeModal();
    migrated = replaceState(progress);
    notify(form.dataset.mode === 'register' ? '계정을 만들었어요!' : '다시 만나 반가워요!');
  } catch (error) {
    if (form.isConnected) $('account-error').textContent = error.message;
    else notify(error.message);
  } finally {
    switchingAccount = false;
    submit.disabled = false;
    if (migrated) save();
  }
});

board.innerHTML = '<div id="tiles"></div><div id="scenery"></div><div id="village"></div><div id="formation"></div><div id="roamers"></div><div id="builders" aria-hidden="true"></div><div id="combatants"></div>';
const roamers = createRoamers($('roamers'), art, position, $('pet-map-status'));
const builders = createBuilders($('builders'), art, position);
const formation = createFormation($('formation'), art, position);
const football = createFootballGame(dialog);

function adventureRewardText(activity, first) {
  const { fragment, material } = ADVENTURE_ACTIVITIES[activity];
  return (first ? '보물지도 ' + fragment + ' 획득 · ' : '') + '축제 재료 ' + material + ' 1개 획득';
}

const fishing = createFishing(art, () => state.fishLog ?? {}, (kind, length) => {
  if (!recordFish(state, kind, length)) return;
  recordDailyProgress(state, { fish: 1 });
  activityReward = adventureRewardText('fish', recordAdventure(state, 'fish'));
  save();
});
const arcade = createArcade(art, mode => state.arcadeRecords?.[mode], (mode, time) => {
  const best = game.recordMultiplication(state, mode, time);
  if (best) save();
  return best;
}, kind => {
  recordDailyProgress(state, { [kind]: 1 });
  activityReward = adventureRewardText('quiz', recordAdventure(state, 'quiz'));
  save();
}, () => {
  const found = game.completeQuakeQuest(state);
  if (!found) return;
  activityReward = adventureRewardText('quiz', found.firstQuiz);
  save(true);
  renderResources();
}, (quest, choice) => {
  if (!recordRecruitLetter(state, quest.subject, quest.day, choice)) return;
  activityReward = adventureRewardText('quiz', recordAdventure(state, 'quiz'));
  save(true);
});
$('game').addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!dialog.open && selected !== null
    && !event.target.closest('#detail-panel, #board-message, [data-action="select"], [data-action="tile"]')) {
    selected = null;
    renderMap();
    renderDetail();
  }
  if (!button || button.disabled) return;
  if (switchingAccount) return;
  if ((!writer || !sessionReady) && !['close', 'select', 'modal', 'open-visits', 'visit', 'leave-visit', 'village-pet-trick'].includes(button.dataset.action)) {
    notify(writer ? '저장한 게임을 불러오는 중이에요.' : '게임이 다른 탭에서 열려 있어요.');
    return;
  }
  const { action: name, value, tile } = button.dataset;
  try {
    perform(name, value, tile);
  } catch (error) {
    if (!(error instanceof game.GameRule)) throw error;
    notify(error.message);
    update();
  }
});

dialog.addEventListener('input', event => {
  if (modal?.heroBrowser && ['hero-search', 'hero-job', 'hero-owned'].includes(event.target.id) && !event.isComposing) {
    const browser = modal.heroBrowser;
    if (event.target.id === 'hero-search') browser.query = event.target.value;
    else if (event.target.id === 'hero-job') browser.job = event.target.value;
    else browser.owned = event.target.checked;
    browser.page = 0;
    refreshHeroChooser();
    return;
  }
  if (event.target.id === 'earth-moon-slider' && modal?.type === 'arcade' && writer && sessionReady && !switchingAccount) {
    arcade.setMoonTick(event.target.valueAsNumber, dialog);
  }
});

dialog.addEventListener('toggle', event => {
  if (event.target.matches('.earth-video') && !event.target.open) {
    event.target.querySelector('video')?.pause();
  }
}, true);

dialog.addEventListener('change', event => {
  const select = event.target.closest('select[data-reaction-role]');
  if (!select || modal?.type !== 'arcade' || !writer || !sessionReady || switchingAccount) return;
  perform('learn-elem-lab-choice', select.dataset.reactionRole + ':' + select.value);
  $(select.id)?.focus({ preventScroll: true });
});

const zoomStep = .16;

function setZoom(amount) {
  zoom = Math.max(.67, Math.min(1.43, amount));
  $('terrain').style.setProperty('--zoom', zoom);
}

$('scene').addEventListener('wheel', event => {
  const mode = event.deltaMode;
  const { deltaX, deltaY } = event;
  if (event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(deltaY) <= Math.abs(deltaX)) return;

  event.preventDefault();
  const pixelsPerUnit = mode === WheelEvent.DOM_DELTA_LINE ? 32 : mode === WheelEvent.DOM_DELTA_PAGE ? 100 : 1;
  const steps = Math.max(-1, Math.min(1, deltaY * pixelsPerUnit / 100));
  setZoom(zoom - steps * zoomStep);
}, { passive: false });
$('zoom-out').addEventListener('click', () => setZoom(zoom - zoomStep));
$('zoom-in').addEventListener('click', () => setZoom(zoom + zoomStep));
$('zoom-reset').addEventListener('click', () => setZoom(1));
$('help').addEventListener('click', () => { if (!state.battle?.outcome) showModal('help'); });
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  if (modal?.type !== 'result' && !switchingAccount) closeModal();
});
dialog.addEventListener('click', event => {
  if (event.target === dialog && modal?.type !== 'result' && !switchingAccount) closeModal();
});
window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && defenseReplay) {
    handleDefenseReplay('defense-replay-close');
    return;
  }
  if (event.key === 'Escape' && !dialog.open && (placement || selected !== null)) {
    if (placement?.defense) showModal('defense-lineup');
    placement = null;
    selected = null;
    update();
  }
});
window.addEventListener('storage', event => {
  if (event.key !== storageKey || account.account || (navigator.locks && writer)) return;
  const saved = readSave();
  if (state.battle?.raidId !== saved.battle?.raidId) $('combatants').replaceChildren();
  state = saved;
  if (state.battle?.outcome) showModal('result');
  else if (modal?.type === 'result') closeModal();
  update();
});
document.addEventListener('visibilitychange', () => {
  arcade.changeVisibility(document.hidden);
  if (document.hidden) save(true);
  else {
    if (writer && sessionReady && !switchingAccount && !onlineLog) game.tickVillage(state);
    update();
  }
});

async function loadSession() {
  sessionReady = false;
  setStatus('저장한 게임 불러오는 중');
  const progress = guestOnly ? null : await account.restore();
  const migrated = replaceState(progress || readSave());
  sessionReady = true;
  if (!account.account) game.tickVillage(state);
  if (migrated || !account.account) save();
}

function startSession() {
  if (!navigator.locks) {
    void loadSession();
    return;
  }
  setStatus('다른 탭이 닫히면 플레이 가능');
  navigator.locks.request(storageKey, async () => {
    writer = true;
    let released;
    const pageHidden = new Promise(resolve => { released = resolve; });
    releaseSession = released;
    await loadSession();
    await pageHidden;
    releaseSession = null;
    writer = false;
  }).catch(() => {
    writer = true;
    void loadSession();
  });
}

window.addEventListener('pagehide', () => {
  save(true);
  releaseSession?.();
});
window.addEventListener('pageshow', event => { if (event.persisted) startSession(); });
window.addEventListener('online', () => {
  if (account.account && writer && sessionReady && !onlineLog) void account.flush().catch(() => {});
});

update();
startSession();

let previous = performance.now();
let lastPaint = previous;
let lastSave = previous;
function frame(now) {
  const dt = Math.min((now - previous) / 1000, .085);
  previous = now;
  if (modal?.type === 'arcade') arcade.refreshClock($('arcade-clock'));
  if (modal?.type === 'football' && !document.hidden) football.step(dt);
  if (modal?.type === 'fishing' && !document.hidden) {
    if (fishing.step(dt)) renderModal();
    fishing.refresh(dialog);
  }
  if (defenseReplay && !document.hidden) stepDefenseReplay(dt);
  if (!defenseReplay && !state.battle && !document.hidden && !motionPreference.matches) {
    roamers.step(dt);
    if (!visiting) builders.step(dt);
  }
  const ongoing = writer && sessionReady && !switchingAccount && state.battle?.started && !state.battle.outcome && !document.hidden;
  if (ongoing) {
    if (onlineLog) {
      onlineAccumulator += dt;
      while (onlineAccumulator >= ONLINE_STEP && !state.battle.outcome) {
        game.tickBattle(state, ONLINE_STEP, impact);
        onlineLog.ticks++;
        onlineAccumulator -= ONLINE_STEP;
      }
    } else {
      game.tickBattle(state, dt, impact);
    }
    renderCombatants();
    if (state.battle.outcome) {
      showModal('result');
      save();
      update();
    }
  }
  if (!document.hidden && now - lastPaint > (ongoing || defenseReplay?.playing ? 250 : 660)) {
    if (writer && !switchingAccount && !onlineLog) game.tickVillage(state);
    update();
    lastPaint = now;
  }
  if (ongoing && now - lastSave > 1600) {
    save();
    lastSave = now;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Emberhold offline cache:', error));
}
