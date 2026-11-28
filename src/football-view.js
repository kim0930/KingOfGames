import { CELEBRATION_SECONDS, FIELD, KICK_MOTION } from './football.js';

const WIDTH = 1000;
const HEIGHT = 562;
const PITCH = { x: 109, y: 94, width: 782, height: 374 };
const colors = ['#42e0d1', '#ffb153'];
const asset = name => './assets/sunlit/football/' + name;
const FRAME = { width: 160, height: 192, baseline: 181, standingHeight: 146 };
const strides = [1, 2, 3, 2];
const kickFrames = { pass: [4, 5, 6], shoot: [7, 8, 9] };

function footballImage(path) {
  const image = new Image();
  image.src = asset(path);
  return image;
}

const ready = image => image.complete && image.naturalWidth;

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function goal(ctx, right) {
  const width = FIELD.width;
  const center = FIELD.height / 2;
  const top = center - FIELD.goalHalf;
  const length = FIELD.goalHalf * 2;
  const x = right ? width : -27;
  ctx.fillStyle = '#d9f5e228';
  ctx.fillRect(x, top, 27, length);
  ctx.strokeStyle = '#e7f7f16b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 8; i < length; i += 9) {
    ctx.moveTo(x, top + i);
    ctx.lineTo(x + 27, top + i);
  }
  for (const i of [7, 14, 21]) {
    ctx.moveTo(x + i, top);
    ctx.lineTo(x + i, top + length);
  }
  ctx.stroke();
  ctx.strokeStyle = '#f8fff2e6';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, top, 27, length);
}

function pitchLines(ctx) {
  const { width, height } = FIELD;
  const center = height / 2;
  ctx.lineWidth = 2.7;
  ctx.strokeStyle = '#f8ffefdb';
  ctx.fillStyle = '#f8ffefdb';
  ctx.strokeRect(0, 0, width, height);
  ctx.beginPath();
  ctx.moveTo(width / 2, 0);
  ctx.lineTo(width / 2, height);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(width / 2, center, 52, 0, Math.PI * 2);
  ctx.stroke();
  ellipse(ctx, width / 2, center, 3, 3, '#f8ffefdb');
  for (const right of [false, true]) {
    const x = right ? width : 0;
    const sign = right ? -1 : 1;
    ctx.strokeRect(x, center - 111, sign * 126, 222);
    ctx.strokeRect(x, center - 68, sign * 49, 136);
    ellipse(ctx, x + sign * 89, center, 3, 3, '#f8ffefdb');
    ctx.beginPath();
    ctx.arc(x + sign * 89, center, 49, right ? Math.PI * .76 : -Math.PI * .24, right ? Math.PI * 1.24 : Math.PI * .24);
    ctx.stroke();
    goal(ctx, right);
  }
}

export function footballPose(player, celebration) {
  const gait = Math.min(3, Math.floor(player.stride / (Math.PI / 2)));
  if (celebration?.player === player && celebration.elapsed >= .7) {
    const jump = (celebration.elapsed - 1.04) / .62;
    const airborne = jump > 0 && jump < 1;
    return { frame: player.keeper ? null : airborne ? 11 : 10, lift: airborne ? Math.sin(jump * Math.PI) * 18 : 0 };
  }
  if (celebration && celebration.elapsed >= 1.13 && celebration.friends.includes(player) && !player.keeper) return { frame: 10, lift: 0 };
  if (player.kick) {
    const { type, elapsed } = player.kick;
    const afterContact = elapsed - KICK_MOTION[type].contact;
    const phase = afterContact < 0 ? 0 : afterContact < .07 ? 1 : 2;
    return { frame: player.keeper ? 2 : kickFrames[type][phase], lift: 0 };
  }
  if (player.moving) return { frame: player.keeper ? Math.floor(gait / 2) : strides[gait], lift: 0 };
  return { frame: player.keeper ? null : 0, lift: 0 };
}

function drawPlayer(ctx, still, atlas, player, selected, goal) {
  const { x, y, team } = player;
  const { frame, lift } = footballPose(player, goal);
  const frameReady = frame !== null && ready(atlas);
  const bob = lift + (!frameReady && player.moving ? Math.abs(Math.sin(player.stride)) * 2 : 0);
  const sway = !frameReady && player.moving ? Math.sin(player.stride) * .065 : 0;
  const height = 48 + y / FIELD.height * 6;
  ellipse(ctx, x + 3, y + 2, 14 - lift * .2, 5.5 - lift * .1, '#1019185f');
  if (selected) {
    ctx.strokeStyle = goal ? colors[team] : '#6bf7f1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 17, 7.4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(x, y - 1 - bob);
  ctx.rotate(sway);
  ctx.scale(player.face, 1);
  if (frameReady) {
    const column = player.keeper ? frame : frame % 4;
    const row = player.keeper ? team : Math.floor(frame / 4);
    const scale = height / FRAME.standingHeight;
    ctx.drawImage(atlas, column * FRAME.width, row * FRAME.height, FRAME.width, FRAME.height,
      -FRAME.width * scale / 2, -FRAME.baseline * scale, FRAME.width * scale, FRAME.height * scale);
  } else if (ready(still)) {
    const width = height * still.naturalWidth / still.naturalHeight;
    ctx.drawImage(still, -width / 2, -height, width, height);
  } else {
    ellipse(ctx, 0, -19, 8, 13, colors[team]);
    ellipse(ctx, 0, -34, 5, 6, '#e2ac8b');
    ctx.fillStyle = '#e9ece9';
    ctx.fillRect(-6, -11, 12, 6);
  }
  ctx.restore();
  if (selected) {
    ctx.fillStyle = goal ? colors[team] : '#8dfff0';
    const top = y - height - 9 - bob - (goal ? 13 : 0);
    ctx.beginPath();
    ctx.moveTo(x - 6, top);
    ctx.lineTo(x + 6, top);
    ctx.lineTo(x, top + 7);
    ctx.closePath();
    ctx.fill();
  }
}

function drawBall(ctx, ball) {
  const { x, y } = ball;
  ellipse(ctx, x + 2, y + 2, 5.6, 3.2, '#04110ab3');
  ellipse(ctx, x, y - 2, 5.3, 5.4, '#fffef4');
  ctx.fillStyle = '#25343a';
  ctx.beginPath();
  for (let corner = 0; corner < 5; corner++) {
    const angle = -Math.PI / 2 + corner * 2 * Math.PI / 5;
    ctx.lineTo(x + Math.cos(angle) * 2.6, y - 2 + Math.sin(angle) * 2.6);
  }
  ctx.closePath();
  ctx.fill();
}

export function createFootballView() {
  const stadium = footballImage('stadium.jpg');
  const sprites = ['player-teal.png', 'player-orange.png', 'keeper-navy.png', 'keeper-yellow.png'].map(footballImage);
  const motion = ['player-teal-motion.png', 'player-orange-motion.png', 'keepers-motion.png'].map(footballImage);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const background = document.createElement('canvas');
  background.width = WIDTH;
  background.height = HEIGHT;
  const surface = background.getContext('2d');
  let photoDrawn;

  function drawBackground() {
    surface.setTransform(1, 0, 0, 1, 0, 0);
    surface.fillStyle = '#101c25';
    surface.fillRect(0, 0, WIDTH, HEIGHT);
    photoDrawn = Boolean(ready(stadium));
    if (photoDrawn) surface.drawImage(stadium, 0, 0, WIDTH, HEIGHT);
    surface.translate(PITCH.x, PITCH.y);
    surface.scale(PITCH.width / FIELD.width, PITCH.height / FIELD.height);
    if (!photoDrawn) {
      for (let x = 0; x < 10; x++) {
        surface.fillStyle = x % 2 ? '#277044' : '#2f7d49';
        surface.fillRect(x * FIELD.width / 10, 0, FIELD.width / 10, FIELD.height);
      }
    }
    pitchLines(surface);
  }

  return function draw(canvas, match) {
    if (photoDrawn !== Boolean(ready(stadium))) drawBackground();
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const goal = match.celebration;
    if (goal && !reduceMotion.matches) {
      const push = Math.min(1, goal.elapsed / .55, (CELEBRATION_SECONDS - goal.elapsed) / .45) * .27;
      const anchorX = PITCH.x + goal.player.x / FIELD.width * PITCH.width;
      const anchorY = PITCH.y + goal.player.y / FIELD.height * PITCH.height;
      ctx.setTransform(1 + push, 0, 0, 1 + push, -push * anchorX, -push * anchorY);
    }
    ctx.drawImage(background, 0, 0);
    ctx.translate(PITCH.x, PITCH.y);
    ctx.scale(PITCH.width / FIELD.width, PITCH.height / FIELD.height);
    const figures = [...match.players, match.ball].sort((a, b) => a.y - b.y);
    for (const entity of figures) {
      if (entity === match.ball) drawBall(ctx, entity);
      else drawPlayer(ctx, sprites[entity.team + (entity.keeper ? 2 : 0)], motion[entity.keeper ? 2 : entity.team], entity,
        entity === (goal?.player ?? match.controlled), goal);
    }
  };
}
