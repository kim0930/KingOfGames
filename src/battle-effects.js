import { HEROES, SPELLS } from './hero.js';
import { HERO_SKILLS } from './hero-skills.js';

const attacks = {
  sentinel: { duration: 315, prepare: [-9, 0, -15], strike: [19, -2, 18], hit: '❧', sweep: true },
  weaver: { duration: 425, prepare: [-6, 3, -10], strike: [3, -15, 8], shot: '✿', travel: 280, arc: 1.5, hit: '✿' },
  beetle: { duration: 345, prepare: [-12, 5, -6], strike: [25, -2, 9], hit: '✷', sweep: true },
  fox: { duration: 390, prepare: [-7, 4, -9], strike: [10, -23, 13], shot: '✦', travel: 300, arc: 2.7, hit: '✧' },
  golem: { duration: 480, prepare: [-2, -18, -8], strike: [3, 4, 3, 1.13, .79], hit: '✦', ground: true },
  lumi: { duration: 380, prepare: [-6, -4, -17], strike: [18, -4, 21], hit: '☀', sweep: true },
  miru: { duration: 460, prepare: [-5, -9, -23], strike: [10, -12, 25], shot: '✧', travel: 320, arc: 2.4, hit: '✧' },
  naru: { duration: 440, prepare: [-4, 2, 11], strike: [7, -11, -17], shot: '•', travel: 270, arc: 1.4, hit: '◦' },
  tower: { duration: 290, prepare: [0, -1, -2], strike: [-2, 1, -4], shot: '❧', travel: 225, arc: .85, height: 4.7, hit: '✧' },
  mortar: { duration: 440, prepare: [-2, 3, -5], strike: [-4, -3, -8, 1.03, .95], shot: '❋', travel: 390, arc: 5.4, height: 4.1, hit: '✿', ground: true },
  knight: { duration: 360, prepare: [-10, -3, -23], strike: [22, -4, 24], hit: '✦', sweep: true },
  mage: { duration: 430, prepare: [-4, -6, -14], strike: [8, -15, 19], shot: '✦', travel: 320, arc: 2.8, hit: '✧' },
  healer: { duration: 415, prepare: [-3, 4, -9], strike: [5, -13, 14], shot: '✚', travel: 285, arc: 1.8, hit: '✧' },
  archer: { duration: 390, prepare: [-8, 1, -3], strike: [4, -2, 5], shot: '➤', travel: 230, arc: .4, hit: '✷' },
  guardian: { duration: 490, prepare: [-3, -12, -8], strike: [11, 6, 5, 1.1, .88], hit: '✷', ground: true },
  scout: { duration: 310, prepare: [-10, 2, -14], strike: [26, -10, 21], hit: '✧', sweep: true },
  druid: { duration: 445, prepare: [-6, -5, -12], strike: [5, -16, 18], shot: '❧', travel: 295, arc: 2.5, hit: '❋' },
  engineer: { duration: 460, prepare: [-4, 1, -5], strike: [-9, -5, -10], shot: '✿', travel: 350, arc: 4.5, hit: '✿' },
  bard: { duration: 425, prepare: [-3, 3, 8], strike: [7, -9, -16], shot: '♪', travel: 310, arc: 2.1, hit: '♫' },
  elementalist: { duration: 445, prepare: [-5, -4, -16], strike: [9, -17, 22], shot: '❈', travel: 330, arc: 2.7, hit: '❈' },
};

const sparks = '<span class="vfx-sparks"><i></i><i></i><i></i><i></i><i></i><i></i></span>';
const rings = '<i></i><i></i><i></i>';

function place(layer, type, key, point, markup, life, delay = 0) {
  const effect = document.createElement('span');
  effect.className = 'battle-vfx ' + type;
  effect.dataset.effect = key;
  effect.setAttribute('aria-hidden', 'true');
  effect.style.left = point.left + '%';
  effect.style.top = point.top + '%';
  effect.style.setProperty('--delay', delay + 'ms');
  effect.innerHTML = markup;
  layer.append(effect);
  setTimeout(() => effect.remove(), life + delay);
  return effect;
}

function pose(facing, flip, [x, y, lean, width = 1, height = 1]) {
  return 'translate(' + x * facing + '%, ' + y + '%) rotate(' + lean * facing + 'deg) scale(' + width * flip + ', ' + height + ')';
}

const angle = (start, end) => Math.atan2((end.top - start.top) * .67, end.left - start.left) + 'rad';

function sizeArea(effect, center, radius, position) {
  const point = position(center.x, center.y);
  const edge = position(center.x + radius, center.y);
  effect.style.width = Math.abs(edge.left - point.left) * 2 * Math.SQRT2 + '%';
  effect.style.height = Math.abs(edge.top - point.top) * 2 * Math.SQRT2 + '%';
}

function fly(effect, start, end, originHeight, targetHeight, arc, duration, delay) {
  const keyframe = (progress, lift, opacity, scale) => ({
    left: (start.left + (end.left - start.left) * progress) + '%',
    top: (start.top + (end.top - start.top) * progress) + '%',
    transform: 'translate(-50%, calc(-50% - ' + lift + 'cqw)) scale(' + scale + ')',
    opacity, offset: progress,
  });
  effect.animate([
    keyframe(0, originHeight, 0, .64),
    keyframe(.14, originHeight * .86 + targetHeight * .14 + arc * .46, 1, 1),
    keyframe(.5, (originHeight + targetHeight) / 2 + arc, 1, 1.12),
    keyframe(.9, originHeight * .1 + targetHeight * .9 + arc * .36, 1, .92),
    keyframe(1, targetHeight, 0, .63),
  ], { duration, delay, fill: 'both' });
}

export function playBattleAttack(kind, from, to, sprite, layer, position) {
  kind = Object.hasOwn(attacks, kind) ? kind : HEROES[kind]?.job;
  const action = attacks[kind];
  if (!action) return;
  const start = position(from.x, from.y);
  const end = position(to.x, to.y);
  const facing = from.facing ?? (end.left < start.left ? -1 : 1);
  if (sprite) {
    const flip = from.facing ?? 1;
    const rest = pose(facing, flip, [0, 0, 0]);
    sprite.animate([
      { transform: rest },
      { transform: pose(facing, flip, action.prepare), offset: .27 },
      { transform: pose(facing, flip, action.strike), offset: .52 },
      { transform: rest },
    ], { duration: action.duration, easing: 'cubic-bezier(.24,.7,.38,1)' });
  }

  const release = Math.round(action.duration * .41);
  const contact = action.travel ? release + action.travel : Math.round(action.duration * .52);
  const direction = angle(start, end);
  const height = action.height ?? 2.55;
  const targetHeight = action.ground ? .6 : 1.95;
  if (action.travel) {
    const muzzle = place(layer, 'vfx-muzzle', kind, start, '<b>' + action.shot + '</b>', 330, release);
    muzzle.style.setProperty('--lift', height + 'cqw');
    const shot = place(layer, 'vfx-shot', kind, start, '<i></i><b>' + action.shot + '</b>', action.travel + 30, release);
    shot.style.setProperty('--direction', direction);
    fly(shot, start, end, height, targetHeight, action.arc, action.travel, release);
  } else if (action.sweep) {
    const sweep = place(layer, 'vfx-sweep', kind, end, '', 440, contact - 70);
    sweep.style.setProperty('--direction', direction);
  }
  if (action.ground) place(layer, 'vfx-ground', kind, action.travel ? end : start, rings, 660, contact);
  const hit = place(layer, 'vfx-hit', kind, end, '<b>' + action.hit + '</b>' + sparks, 490, contact);
  hit.style.setProperty('--lift', targetHeight + 'cqw');
}

export function playHeroSpell(id, hero, { origin, hits }, layer, position, reducedMotion) {
  const spell = SPELLS[id];
  const start = position(origin.x, origin.y);
  const cast = place(layer, 'vfx-cast', id, start, '<b>' + spell.icon + '</b>', 850);
  cast.dataset.hero = Object.hasOwn(attacks, hero) ? hero : HEROES[hero]?.job;
  const area = place(layer, 'vfx-spell-area', id, start, rings, 1050);
  sizeArea(area, origin, spell.radius, position);

  for (const { target, hpChange } of hits) {
    const end = position(target.x, target.y);
    const distance = Math.hypot(target.x - origin.x, target.y - origin.y);
    const travel = Math.round(170 + distance * 38);
    const delay = reducedMotion ? 0 : id === 'lull' ? Math.round(distance * 60) : travel + 45;
    if (!reducedMotion && distance > .15 && (id === 'heal' || id === 'bloom')) {
      const shot = place(layer, 'vfx-shot vfx-spell-shot', id, start, '<i></i><b>' + spell.icon + '</b>', travel + 25, 45);
      shot.style.setProperty('--direction', angle(start, end));
      fly(shot, start, end, 3.4, id === 'heal' ? 1.9 : .8, id === 'bloom' ? 4.9 : 1.65, travel, 45);
    }
    const glyph = id === 'heal' ? '+' + hpChange : spell.icon;
    place(layer, 'vfx-spell-target', id, end, '<i></i><b>' + glyph + '</b>' + (reducedMotion ? '' : sparks), 1080, delay);
  }
}

function signatureArrows(rank) {
  const count = [10, 14, 18, 24][rank];
  return Array.from({ length: count }, (_, index) => {
    const radius = 42 * Math.sqrt((index + .5) / count);
    const turn = index * 2.399963;
    const x = 50 + radius * Math.cos(turn);
    const y = 50 + radius * Math.sin(turn);
    const delay = index % 4 * 53 + Math.floor(index / 12) * 125;
    return '<i style="--arrow-x:' + x.toFixed(1) + '%;--arrow-y:' + y.toFixed(1) + '%;--arrow-delay:' + delay + 'ms"></i>';
  }).join('');
}

function screenVector(layer, start, end) {
  const dx = (end.left - start.left) * layer.clientWidth / 100;
  const dy = (end.top - start.top) * layer.clientHeight / 100;
  return { length: Math.max(5, Math.hypot(dx, dy)), direction: Math.atan2(dy, dx) + 'rad' };
}

function signatureTrail(draw, layer, start, end, delay) {
  const trail = draw('signature-trail', start, '', 600, delay);
  const { length, direction } = screenVector(layer, start, end);
  trail.style.width = length + 'px';
  trail.style.setProperty('--direction', direction);
}

function dashImage(draw, start, end, look, duration, delay) {
  const copy = draw('signature-runner', start, '<img alt="" src="' + look.source
    + '" data-hero-palette="' + look.palette + '"><i></i>', duration + 25, delay);
  const flip = Math.abs(end.left - start.left) > .1 ? Math.sign(end.left - start.left) : look.facing;
  copy.style.setProperty('--dash-facing', flip);
  fly(copy, start, end, 2.25, 2.25, .48, duration, delay);
}

function signatureFlight(draw, layer, job, { start, ends, landing, waveEnd }, look) {
  if (job === 'knight' || job === 'scout') {
    const route = job === 'knight' ? [landing ?? ends[0]] : [...ends, start];
    if (job === 'knight' && !landing) route.push(start);
    const duration = job === 'knight' ? 290 : 150;
    let previous = start;
    for (const [index, next] of route.entries()) {
      dashImage(draw, previous, next, look, duration, index * duration);
      signatureTrail(draw, layer, previous, next, index * duration);
      previous = next;
    }
    look.sprite?.animate([{ opacity: .05, offset: 0 }, { opacity: .12, offset: .68 }, { opacity: 1, offset: 1 }],
      { duration: duration * route.length });
  } else if (job === 'mage') {
    let previous = start;
    for (const [index, next] of ends.entries()) {
      signatureTrail(draw, layer, previous, next, index * 120);
      previous = next;
    }
  } else if (job === 'engineer') {
    const charge = draw('signature-charge', start, '<b>⚙</b>', 565, 60);
    fly(charge, start, ends[0], 2.85, .6, 6, 490, 60);
  } else if (job === 'elementalist') {
    const wave = draw('signature-wave', start, rings, 880);
    const { length, direction } = screenVector(layer, start, waveEnd);
    wave.style.width = length + 'px';
    wave.style.height = length * .58 + 'px';
    wave.style.setProperty('--direction', direction);
  }
}

export function playHeroSignature(job, { origin, landing, center, hits, stats }, look, layer, position, reducedMotion) {
  const skill = HERO_SKILLS[job];
  const { rank } = stats;
  const draw = (type, point, markup, life, delay) => {
    const node = place(layer, 'signature-vfx ' + type, job, point, markup, life, delay);
    node.dataset.rank = rank;
    return node;
  };
  const project = point => position(point.x, point.y);
  const start = project(origin);
  const aim = project(center ?? hits[0].target);
  const ends = hits.map(({ target }) => project(target));
  const arrived = landing && project(landing);
  const crest = rank > 1 ? '<i class="signature-orbit"></i>' : '';
  draw('signature-crest', start, '<b>' + skill.icon + '</b>' + crest, 780);
  if (['archer', 'healer', 'guardian', 'druid', 'bard'].includes(job)) {
    const salvo = job === 'archer' && !reducedMotion ? signatureArrows(rank) : '';
    const area = draw('signature-area', center ? aim : start, '<span>' + rings + '</span>' + salvo, 1350);
    sizeArea(area, center ?? origin, job === 'archer' ? stats.radius : stats.range, position);
  }
  if (!reducedMotion) {
    let waveEnd;
    if (job === 'elementalist') {
      const x = center.x - origin.x;
      const y = center.y - origin.y;
      const distance = Math.hypot(x, y);
      waveEnd = distance > .01 ? position(origin.x + x * stats.range / distance, origin.y + y * stats.range / distance)
        : position(origin.x + stats.range, origin.y);
    }
    signatureFlight(draw, layer, job, { start, ends, landing: arrived, waveEnd }, look);
    if (rank > 0) {
      draw('signature-echo', skill.aura ? start : arrived ?? aim,
        rank === 3 ? '<i></i><i></i><i></i>' : '<i></i><i></i>', 1050, job === 'archer' ? 390 : 160);
    }
  }
  const timing = { knight: 220, mage: 90, healer: 210, archer: 470, guardian: 130, scout: 100, druid: 210, engineer: 520, bard: 180, elementalist: 310 };
  for (const [index, hit] of hits.entries()) {
    const stagger = job === 'mage' ? 120 : job === 'scout' ? 150 : 0;
    const delay = reducedMotion ? 0 : timing[job] + index * stagger;
    const glyph = job === 'healer' ? '+' + hit.hpChange : skill.icon;
    const detail = job === 'bard' ? '<em>♪</em><em>♫</em>' : job === 'druid' ? '<em>❧</em><em>❧</em>' : '';
    const burst = rank >= 2 && !reducedMotion ? sparks : '';
    draw('signature-hit', ends[index], '<i></i><b>' + glyph + '</b>' + detail + burst, 1030, delay);
  }
}
