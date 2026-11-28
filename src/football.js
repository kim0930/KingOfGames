export const FIELD = { width: 900, height: 480, goalHalf: 58 };
export const MATCH_SECONDS = 90;
export const KICK_MOTION = { pass: { contact: .11, duration: .34 }, shoot: { contact: .17, duration: .44 } };
export const CELEBRATION_SECONDS = 2.6;

const formations = [[44, 240], [224, 124], [227, 354], [361, 106], [421, 253]];
const center = FIELD.height / 2;
const clamp = (value, lower, upper) => Math.max(lower, Math.min(upper, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const direction = team => team === 0 ? 1 : -1;
const opposite = team => 1 - team;
const goalX = team => team === 0 ? 0 : FIELD.width;

function makePlayer(team, [x, y], number) {
  const origin = { x: team === 0 ? x : FIELD.width - x, y: team === 0 ? y : FIELD.height - y };
  return { team, number, keeper: number === 1, origin, ...origin, face: direction(team), facingY: 0, stride: 0, moving: false, kick: null };
}

export function createFootballMatch() {
  const teams = [0, 1].map(team => formations.map((spot, index) => makePlayer(team, spot, index + 1)));
  const match = {
    teams, players: teams.flat(), ball: { x: FIELD.width / 2, y: center, vx: 0, vy: 0, grace: 0, owner: null, lastTouch: 0 },
    score: [0, 0], seconds: MATCH_SECONDS, phase: 'ready', controlled: teams[0][4], restartIn: 0,
    banner: '경기 시작을 누르면 킥오프해요.', shots: [0, 0], passes: [0, 0], hold: 0, duel: 0, celebration: null,
  };
  kickoff(match, 0);
  return match;
}

function nearest(players, position) {
  return players.reduce((best, player) => !best || distance(player, position) < distance(best, position) ? player : best, null);
}

function possess(match, owner) {
  const ball = match.ball;
  ball.owner = owner;
  ball.lastTouch = owner.team;
  ball.lastPlayer = owner;
  ball.vx = 0;
  ball.vy = 0;
  ball.grace = 0;
  match.hold = 0;
  match.duel = .38;
  if (owner.team === 0) match.controlled = owner;
}

function kickoff(match, team) {
  for (const player of match.players) {
    Object.assign(player, player.origin, { face: direction(player.team), facingY: 0, moving: false, kick: null, stride: 0 });
  }
  const taker = match.teams[team][4];
  taker.x = FIELD.width / 2 - direction(team) * 12;
  taker.y = center;
  match.ball.x = FIELD.width / 2;
  match.ball.y = center;
  possess(match, taker);
  match.duel = 1.05;
  if (team !== 0) match.controlled = match.teams[0][4];
}

function move(player, dx, dy, speed, delta) {
  const magnitude = Math.hypot(dx, dy);
  player.moving = false;
  if (magnitude <= .01) return;
  const x = dx / magnitude;
  const y = dy / magnitude;
  const nextX = clamp(player.x + x * speed * delta, 8, FIELD.width - 8);
  const nextY = clamp(player.y + y * speed * delta, 8, FIELD.height - 8);
  const traveled = Math.hypot(nextX - player.x, nextY - player.y);
  player.x = nextX;
  player.y = nextY;
  player.moving = traveled > .001;
  if (Math.abs(x) > .14) player.face = Math.sign(x);
  player.facingY = y;
  player.stride = (player.stride + traveled * .075) % (Math.PI * 2);
}

function chase(player, target, speed, delta) {
  const gap = distance(player, target);
  if (gap < 3) {
    player.moving = false;
    return;
  }
  move(player, target.x - player.x, target.y - player.y, Math.min(speed, gap / delta), delta);
}

function strikeBall(match, player, kick) {
  const ball = match.ball;
  const dx = kick.target.x - ball.x;
  const dy = kick.target.y - ball.y;
  const length = Math.max(1, Math.hypot(dx, dy));
  ball.owner = null;
  ball.vx = dx / length * kick.power;
  ball.vy = dy / length * kick.power;
  ball.lastTouch = player.team;
  ball.lastPlayer = player;
  ball.grace = .17;
  match.duel = .22;
  if (kick.type === 'pass') match.passes[player.team]++;
  else match.shots[player.team]++;
  if (player.team === 0) match.banner = kick.type === 'pass' ? '패스!' : '슛!';
}

function prepareKick(player, target, power, type) {
  const dx = target.x - player.x;
  if (Math.abs(dx) > .5) player.face = Math.sign(dx);
  player.moving = false;
  player.kick = { target, power, type, elapsed: 0 };
}

function advanceKicks(match, delta) {
  for (const player of match.players) {
    const kick = player.kick;
    if (!kick) continue;
    const { contact, duration } = KICK_MOTION[kick.type];
    if (kick.elapsed < contact && match.ball.owner !== player) {
      player.kick = null;
      continue;
    }
    const before = kick.elapsed;
    kick.elapsed += delta;
    if (before < contact && kick.elapsed >= contact) strikeBall(match, player, kick);
    if (kick.elapsed >= duration) player.kick = null;
  }
}

function pass(match, from, input) {
  const teammates = match.teams[from.team].filter(player => player !== from && !player.keeper);
  const preferred = Math.hypot(input.x, input.y) ? input : { x: direction(from.team), y: 0 };
  let best;
  let score = -Infinity;
  for (const candidate of teammates) {
    const gap = distance(from, candidate);
    if (gap < 22) continue;
    const alignment = ((candidate.x - from.x) * preferred.x + (candidate.y - from.y) * preferred.y) / gap;
    const value = alignment * 100 - gap * .24;
    if (value > score) { best = candidate; score = value; }
  }
  if (!best) return false;
  const power = clamp(225 + distance(from, best) * .52, 255, 460);
  prepareKick(from, best, power, 'pass');
  return true;
}

function shoot(match, from, input) {
  const defending = opposite(from.team);
  const keeper = match.teams[defending][0];
  const side = input?.y ? Math.sign(input.y) : keeper.y <= center ? 1 : -1;
  const x = goalX(defending) + direction(from.team) * 28;
  const y = center + side * (Math.abs(from.x - goalX(defending)) < 240 ? 43 : 32);
  prepareKick(from, { x, y }, 570, 'shoot');
}

export function footballAction(match, action, input = { x: 0, y: 0 }) {
  if (match.phase !== 'playing' || match.restartIn > 0 || match.celebration) return false;
  const ball = match.ball;
  const player = match.controlled;
  if (ball.owner === player) {
    if (player.kick) return false;
    if (action === 'pass') return pass(match, player, input);
    if (action === 'shoot') { shoot(match, player, input); return true; }
    return false;
  }
  if (action !== 'switch') return false;
  if (ball.owner?.team === 1 && distance(player, ball.owner) < 31 && match.duel <= 0) {
    possess(match, player);
    match.banner = '공을 빼앗았어요!';
  } else {
    const candidates = match.teams[0].filter(member => !member.keeper && member !== player);
    match.controlled = nearest(candidates, ball);
  }
  return true;
}

function restartAt(match, team, position, message, keeper = false) {
  const players = match.teams[team];
  const taker = keeper ? players[0] : nearest(players.slice(1), position);
  for (const player of match.players) { player.kick = null; player.moving = false; }
  Object.assign(taker, position, { moving: false, face: direction(team), facingY: 0 });
  Object.assign(match.ball, position);
  possess(match, taker);
  match.restartIn = .72;
  match.banner = message;
}

function celebrateGoal(match, defending) {
  const team = opposite(defending);
  const ball = match.ball;
  const player = ball.lastPlayer?.team === team ? ball.lastPlayer : nearest(match.teams[team].slice(1), ball);
  const friends = match.teams[team].filter(member => member !== player && !member.keeper && distance(member, player) <= 190);
  for (const member of match.players) { member.kick = null; member.moving = false; }
  ball.x = goalX(defending) + direction(team) * 12;
  ball.vx = 0;
  ball.vy = 0;
  match.celebration = {
    team, player, friends, elapsed: 0,
    spot: { x: clamp(player.x + direction(team) * 65, 36, FIELD.width - 36), y: clamp(player.y + (player.y <= center ? -34 : 34), 54, FIELD.height - 48) },
  };
  match.score[team]++;
  match.banner = (team === 0 ? '골! 파도 팀 ' : '골! 노을 팀 ') + player.number + '번 선수가 득점했어요.';
}

function advanceCelebration(match, delta) {
  const celebration = match.celebration;
  celebration.elapsed += delta;
  if (celebration.elapsed >= CELEBRATION_SECONDS) {
    kickoff(match, opposite(celebration.team));
    match.celebration = null;
    match.restartIn = .65;
    match.banner = '킥오프 준비';
    return;
  }
  const { player, friends, elapsed, spot } = celebration;
  if (elapsed < .7) chase(player, spot, 108, delta);
  else player.moving = false;
  for (const [index, friend] of friends.entries()) {
    if (elapsed < 1.13) chase(friend, { x: player.x - direction(player.team) * (28 + index * 18), y: player.y + (index % 2 === 0 ? 23 : -24) }, 105, delta);
    else friend.moving = false;
  }
}

function fieldBoundary(match) {
  const ball = match.ball;
  if (ball.x <= 0 || ball.x >= FIELD.width) {
    const defending = ball.x <= 0 ? 0 : 1;
    if (Math.abs(ball.y - center) < FIELD.goalHalf) {
      celebrateGoal(match, defending);
    } else if (ball.lastTouch !== defending) {
      restartAt(match, defending, { x: defending === 0 ? 37 : FIELD.width - 37, y: center }, '골킥', true);
    } else {
      restartAt(match, opposite(defending), { x: defending === 0 ? 11 : FIELD.width - 11, y: ball.y < center ? 11 : FIELD.height - 11 }, '코너킥');
    }
    return true;
  }
  if (ball.y <= 0 || ball.y >= FIELD.height) {
    restartAt(match, opposite(ball.lastTouch), { x: clamp(ball.x, 14, FIELD.width - 14), y: clamp(ball.y, 10, FIELD.height - 10) }, '스로인');
    return true;
  }
  return false;
}

function supportSpot(player, ball) {
  const ahead = player.team === 0 ? ball.x : FIELD.width - ball.x;
  const shift = clamp((ahead - FIELD.width / 2) * .36, -120, 138);
  return { x: player.origin.x + shift * direction(player.team), y: player.origin.y + (ball.y - center) * .19 };
}

function moveTeams(match, input, delta) {
  const ball = match.ball;
  const owner = ball.owner;
  const defenders = match.teams.map(team => nearest(team.slice(1), ball));
  for (const player of match.players) {
    if (player.kick) {
      player.moving = false;
    } else if (player === match.controlled) {
      const speed = input.sprint ? (owner === player ? 147 : 171) : (owner === player ? 116 : 139);
      move(player, input.x, input.y, speed, delta);
    } else if (player === owner) {
      const target = player.keeper ? { x: player.origin.x, y: center } : { x: goalX(opposite(player.team)), y: center + (player.y - center) * .38 };
      chase(player, target, player.keeper ? 56 : 82, delta);
    } else if (player.keeper) {
      const own = player.team === 0 ? ball.x : FIELD.width - ball.x;
      const y = clamp(ball.y, center - FIELD.goalHalf + 7, center + FIELD.goalHalf - 7);
      chase(player, { x: player.origin.x - direction(player.team) * 20, y: own < 250 ? y : center }, 102, delta);
    } else if (player === defenders[player.team] && owner?.team !== player.team && player.team === 1) {
      chase(player, ball, owner ? 98 : 113, delta);
    } else if (player === defenders[player.team] && !owner && distance(player, ball) < 130) {
      chase(player, ball, 99, delta);
    } else {
      chase(player, supportSpot(player, ball), 77, delta);
    }
  }
}

function updateBall(match, delta) {
  const ball = match.ball;
  const owner = ball.owner;
  if (owner) {
    ball.x = clamp(owner.x + owner.face * 10, 1, FIELD.width - 1);
    ball.y = clamp(owner.y + owner.facingY * 9 + 5, 1, FIELD.height - 1);
    const defender = nearest(match.teams[opposite(owner.team)], owner);
    if (match.duel <= 0 && distance(owner, defender) < (defender.keeper ? 24 : 15)
      && (defender.keeper || defender.team === 1 || defender !== match.controlled && match.hold > 1.55)) {
      possess(match, defender);
    } else if (!owner.kick && owner.team === 1 && match.hold > .6) {
      const toGoal = owner.x;
      if (!owner.keeper && (toGoal < 198 || (toGoal < 295 && match.hold > 2.4))) shoot(match, owner);
      else if (owner.keeper || (match.hold > 1.7 && distance(owner, defender) < 55)) pass(match, owner, { x: -1, y: 0 });
    }
    return;
  }
  ball.x += ball.vx * delta;
  ball.y += ball.vy * delta;
  if (fieldBoundary(match)) return;
  const friction = Math.exp(-1.2 * delta);
  ball.vx *= friction;
  ball.vy *= friction;
  const catcher = nearest(match.players.filter(player => player !== ball.lastPlayer || ball.grace <= 0), ball);
  const fast = Math.hypot(ball.vx, ball.vy) > 365;
  if (catcher && distance(catcher, ball) < (catcher.keeper ? (fast ? 14 : 23) : fast ? 9 : 16)) possess(match, catcher);
}

export function stepFootball(match, input, delta) {
  if (match.phase !== 'playing' || delta <= 0) return;
  if (match.celebration) {
    advanceCelebration(match, delta);
    return;
  }
  match.seconds = Math.max(0, match.seconds - delta);
  if (!match.seconds) { match.phase = 'finished'; return; }
  if (match.restartIn > 0) {
    match.restartIn = Math.max(0, match.restartIn - delta);
    return;
  }
  match.hold += delta;
  match.duel -= delta;
  match.ball.grace -= delta;
  advanceKicks(match, delta);
  moveTeams(match, input, delta);
  updateBall(match, delta);
}
