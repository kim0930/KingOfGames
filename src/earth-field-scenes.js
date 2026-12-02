import { WIDTH, HEIGHT, TAU, clamp, ease, fill, stroke, gradient, circle, grain, layer, drawLayer, arrow, label } from './earth-geology-art.js';

const pale = '#cceff5';
const sand = '#f4cb82';
const mix = (a, b, t) => a + (b - a) * t;

function sky(ctx) {
  ctx.fillStyle = gradient(ctx, 0, 0, 0, HEIGHT, ['#41758f', '#afd1cd', '#ecd9a7']);
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  fill(ctx, circle(85, 59, 24), '#f5df98');
  fill(ctx, new Path2D('M0 182 Q63 138 116 148 T254 173 Q319 119 372 148 T496 146 Q565 110 640 144 V254H0Z'), '#699b91');
}

function sprinkle(ctx, time, strong) {
  for (const [left, right] of [[35, 292], [344, 601]]) {
    for (let i = 0; i < (strong ? 20 : 10); i++) {
      const fall = (i * .617 + time * 3.7) % 1;
      const x = left + (right - left) * ((i * .373) % 1);
      const y = 114 + 101 * fall;
      stroke(ctx, new Path2D('M' + x + ' ' + y + 'l-3 9'), '#d2f5faac', 1.8);
    }
  }
}

function water(ctx, t, strong, background, texture) {
  drawLayer(ctx, background);
  const cloud = new Path2D('M207 94 Q210 74 231 75 Q236 52 262 59 Q277 35 302 61 Q331 51 343 75 Q371 66 383 90 Q401 88 423 91 Q442 75 462 83 Q467 63 492 63 Q521 60 528 83 Q555 82 558 102 H206Z');
  const soil = new Path2D('M0 225H310V400H0Z M330 225H640V400H330Z');
  fill(ctx, soil, gradient(ctx, 0, 226, 0, HEIGHT, ['#ab805c', '#5d524c']));
  ctx.save();
  ctx.clip(soil);
  drawLayer(ctx, texture);
  fill(ctx, new Path2D('M0 365Q84 347 179 367T310 367V400H0Z M330 365Q429 350 511 367T640 367V400H330Z'), '#507b86');
  ctx.restore();
  fill(ctx, new Path2D('M0 222H311V229H0Z'), '#aab073');
  fill(ctx, new Path2D('M329 219H640 V234H329Z'), '#435968');
  stroke(ctx, new Path2D('M329 224H640'), '#acb8b297', 2);
  fill(ctx, new Path2D('M0 207H82L91 224H0Z'), '#527c93');
  fill(ctx, new Path2D('M591 214H640 V231H609Z'), '#5d96a7');
  const rise = ease(clamp(t / .26));
  for (let i = 0; i < 5; i++) {
    const v = clamp(rise * 1.35 - i * .09);
    fill(ctx, circle(mix(42, 243, v), mix(203, 80, v) - 15 * Math.sin(v * Math.PI), 4), '#effcffaa');
  }
  fill(ctx, cloud, gradient(ctx, 0, 59, 0, 109, ['#f3f2e3', '#a3c2c5']));
  if (t > .22 && t < .78) sprinkle(ctx, t, strong);
  const split = ease(clamp((t - .45) / .43));
  if (split > 0) {
    for (const [i, x] of [105, 142, 176, 214, 251].entries()) {
      const end = 229 + (131 + i % 3 * 9) * split;
      stroke(ctx, new Path2D('M' + x + ' 223 q-12 34 4 ' + (end - 223)), '#b5e7eb6f', strong ? 6 : 4);
      fill(ctx, circle(x + 4, end, 3.3), pale);
    }
    stroke(ctx, new Path2D('M366 215 H' + (366 + 246 * split)), '#9fdef0', strong ? 7 : 4);
    arrow(ctx, 366 + 246 * split, 215, 0, 24, pale);
    stroke(ctx, new Path2D('M342 228 q-8 23 4 ' + (126 * split)), '#b5e7eb6f', 2.7);
  }
  const phase = t < .25 ? '증발 → 구름' : t < .57 ? '양쪽에 같은 양의 비' : '스며드는 물과 흐르는 물';
  label(ctx, phase, 323, 34, t < .25 ? 217 : 328, 85, pale);
  label(ctx, '흙길', 134, 250, 118, 226, sand);
  label(ctx, '포장도로', 464, 250, 466, 225, pale);
  label(ctx, '지하수', 120, 380, 168, 367, pale);
}

function river(ctx, t, steep, background, texture) {
  drawLayer(ctx, background);
  const bed = x => 129 + (steep ? 146 : 75) * ease(clamp((x - 33) / 420)) + 4 * Math.sin(x / 56);
  const ground = new Path2D();
  const waterline = new Path2D();
  ground.moveTo(0, bed(0));
  waterline.moveTo(0, bed(0) - 9);
  for (let x = 8; x <= WIDTH; x += 8) {
    ground.lineTo(x, bed(x));
    waterline.lineTo(x, bed(x) - 9);
  }
  ground.lineTo(WIDTH, HEIGHT);
  ground.lineTo(0, HEIGHT);
  ground.closePath();
  fill(ctx, ground, gradient(ctx, 0, 132, 0, 410, ['#ac9a66', '#976e55', '#574c52']));
  ctx.save();
  ctx.clip(ground);
  drawLayer(ctx, texture);
  ctx.restore();
  stroke(ctx, waterline, '#286782', 19);
  stroke(ctx, waterline, '#86ccdb', 5);
  const p = ease(clamp((t - .12) / .74));
  for (let i = 0; i < 26; i++) {
    const gravel = i % 4 === 0;
    const end = (gravel ? (steep ? 423 : 228) : (steep ? 566 : 451)) + i % 6 * 9;
    const x = mix(36 + i * 3.4, end, clamp(p * 1.18 - i * .006));
    const y = bed(x) - (gravel ? 7 : 12) - 2 * Math.sin(i * 3.1 + x / 7);
    fill(ctx, circle(x, y, gravel ? 5.4 : 2.2), gravel ? '#34424b' : '#ffd38b');
  }
  if (p > .05) arrow(ctx, 105 + 98 * p, bed(105 + 98 * p) - 36, steep ? .4 : .21, 39, pale);
  label(ctx, '상류', 87, 66, 74, bed(74) - 8, pale);
  label(ctx, '하류', 535, 105, 550, bed(550) - 10, pale);
  label(ctx, '자갈', 167, 332, (steep ? 436 : 230), bed(steep ? 436 : 230) - 6, '#e5e7dc');
  label(ctx, '모래', 522, 349, (steep ? 568 : 455), bed(steep ? 568 : 455) - 12, sand);
}

function strata(ctx, t, texture) {
  ctx.fillStyle = gradient(ctx, 0, 0, 0, HEIGHT, ['#456e7b', '#bad4c6', '#d7c3a2']);
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const pack = ease(clamp(t * 4));
  const tilt = ease(clamp((t - .26) * 5));
  const erosion = ease(clamp((t - .43) * 4.8));
  const cap = ease(clamp((t - .7) * 4));
  const upper = x => 217 + 8 * Math.sin(x / 53);
  const before = x => 325 - pack * 178 + tilt * (x - 320) * .19;
  const edge = x => mix(before(x), Math.max(before(x), upper(x)), erosion);
  const old = new Path2D('M35 ' + edge(35));
  for (let x = 40; x <= 605; x += 5) old.lineTo(x, edge(x));
  old.lineTo(605, 400);
  old.lineTo(35, 400);
  old.closePath();
  ctx.save();
  ctx.clip(old);
  ['#d4a366','#9c674e','#c08755','#75555a','#aa795c'].forEach((color, i) => {
    const y = before(35) + i * 31 * pack;
    const line = new Path2D('M35 ' + y + ' L605 ' + (before(605) + i * 31 * pack) + 'V540H35Z');
    fill(ctx, line, color);
  });
  drawLayer(ctx, texture);
  ctx.restore();
  const unconformity = new Path2D('M35 ' + upper(35));
  for (let x = 40; x <= 605; x += 5) unconformity.lineTo(x, upper(x));
  if (erosion > .96) {
    const newBed = new Path2D(unconformity);
    newBed.lineTo(605, 218 - 55 * cap);
    newBed.lineTo(35, 218 - 55 * cap);
    newBed.closePath();
    ctx.save();
    ctx.globalAlpha = cap;
    fill(ctx, newBed, '#c9aa7a');
    ctx.clip(newBed);
    for (const y of [170, 186, 202]) stroke(ctx, new Path2D('M35 ' + y + 'H605'), '#e7d49b78', 3);
    drawLayer(ctx, texture);
    ctx.restore();
    ctx.setLineDash([7, 5]);
    stroke(ctx, unconformity, '#493d40', 2.5);
    ctx.setLineDash([]);
    label(ctx, '깎인 경계', 465, 115, 449, upper(449), pale);
  }
  if (cap > .12) label(ctx, '새 지층', 161, 116, 180, 180, sand);
  if (pack > .18) label(ctx, '먼저 쌓인 층', 174, 346, 262, 291, sand);
}

const footings = [[106,279],[205,210],[304,279],[406,210],[512,279]];
const printOutline = ('M-22 0 Q-31-15-15-17 L3-16 24-29 Q33-30 31-22 L17-9 41-8 Q52-5 43 3 L18 8 34 20 Q40 29 28 29 L5 17 Q-21 23-22 0Z');

function tracks(ctx, t, traced, texture, print) {
  ctx.fillStyle = gradient(ctx, 0, 46, WIDTH, HEIGHT, ['#a79f8c', '#768782', '#8b8170']);
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  for (const [y, bend] of [[47, 33], [109, 25], [319,-21], [375,9]]) {
    stroke(ctx, new Path2D('M0 ' + y + ' Q195 ' + (y + bend) + ' 342 ' + y + ' T640 ' + (y - bend)), '#d1c5a57d', 2.2);
  }
  drawLayer(ctx, texture);
  const visible = traced ? Math.min(footings.length, 1 + Math.floor(t * 4.99)) : 0;
  ctx.save();
  ctx.setLineDash([5, 8]);
  for (let i = 1; i < visible; i++) {
    const [x, y] = footings[i - 1];
    const [nextX, nextY] = footings[i];
    stroke(ctx, new Path2D('M' + x + ' ' + y + 'L' + nextX + ' ' + nextY), '#e6cea0', 4);
  }
  ctx.restore();
  for (const [index, [x, y]] of footings.entries()) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(index % 2 ? -.13 : .12);
    fill(ctx, print, '#384b4a');
    stroke(ctx, print, index < visible ? '#f9e6aa' : '#cac4a49a', 3);
    ctx.restore();
  }
  if (traced && t > .8) {
    label(ctx, '발가락 끝', 457, 84, 448, 209, sand);
    arrow(ctx, 560, 345, 0, 114, pale);
  }
}

export function createFieldScene(index) {
  const texture = layer(ctx => grain(ctx, 916, 5600));
  const background = index < 2 ? layer(sky) : null;
  const print = index === 3 ? new Path2D(printOutline) : null;
  return (ctx, time, setting, solved) => {
    if (index === 0) water(ctx, time, setting === 'strong', background, texture);
    else if (index === 1) river(ctx, time, setting === 'steep', background, texture);
    else if (index === 2) strata(ctx, time, texture);
    else tracks(ctx, time, solved, texture, print);
  };
}
