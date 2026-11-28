const attacks = {
  sentinel: { duration: 315, prepare: [-9, 0, -15], strike: [17, -2, 13], hit: '❧' },
  weaver: { duration: 425, prepare: [-6, 3, -10], strike: [3, -15, 8], shot: '✿', travel: 290, hit: '✧' },
  beetle: { duration: 345, prepare: [-12, 5, -6], strike: [23, -1, 7], hit: '✷' },
  fox: { duration: 390, prepare: [-7, 4, -9], strike: [10, -23, 13], shot: '✦', travel: 310, hit: '✧' },
  golem: { duration: 480, prepare: [-2, -18, -8], strike: [3, 4, 3, 1.13, .79], hit: '✦', stomp: true },
  lumi: { duration: 380, prepare: [-6, -4, -17], strike: [18, -4, 21], hit: '☀' },
  miru: { duration: 460, prepare: [-5, -9, -23], strike: [10, -12, 25], shot: '✧', travel: 320, hit: '✧' },
  naru: { duration: 440, prepare: [-4, 2, 11], strike: [7, -11, -17], shot: '', travel: 300, hit: '◦' },
};

function pose(facing, [x, y, lean, width = 1, height = 1]) {
  return 'translate(' + x * facing + '%, ' + y + '%) rotate(' + lean * facing + 'deg) scale(' + width * facing + ', ' + height + ')';
}

export function playBattleAttack(kind, from, to, sprite, layer, position) {
  const action = attacks[kind];
  if (!action) return false;

  const facing = from.facing ?? 1;
  if (sprite) {
    const rest = pose(facing, [0, 0, 0]);
    const motion = sprite.animate([
      { transform: rest, offset: 0 },
      { transform: pose(facing, action.prepare), offset: .27 },
      { transform: pose(facing, action.strike), offset: .52 },
      { transform: rest, offset: 1 },
    ], { duration: action.duration, easing: 'cubic-bezier(.24, .7, .38, 1)' });
    motion.id = 'attack-' + kind;
  }

  const start = position(from.x, from.y);
  const end = position(to.x, to.y);
  const release = Math.round(action.duration * .41);
  const contact = Math.round(action.duration * .52);

  function place(type, point, delay, glyph = '') {
    const effect = document.createElement('span');
    effect.className = 'attack-' + type;
    effect.dataset.attack = kind;
    effect.style.left = point.left + '%';
    effect.style.top = point.top + '%';
    effect.style.animationDelay = delay + 'ms';
    effect.textContent = glyph;
    effect.addEventListener('animationend', event => {
      if (event.target === effect && !event.pseudoElement) effect.remove();
    });
    layer.append(effect);
    return effect;
  }

  if (action.travel) {
    const shot = place('shot', start, release, action.shot);
    shot.style.setProperty('--dx', (end.left - start.left) + 'cqw');
    shot.style.setProperty('--dy', (end.top - start.top) * 2 / 3 + 'cqw');
    shot.style.animationDuration = action.travel + 'ms';
  }
  if (action.stomp) place('stomp', start, contact);
  place('hit', end, action.travel ? release + action.travel : contact, action.hit);
  return true;
}
