import { WIDTH, HEIGHT, TAU, clamp, ease, fill, stroke, gradient, glow, circle, grain, mantleRock, layer, drawLayer, arrow, label, sky, tree, drawContinentalPlate, drawOceanicPlate, slabEdge } from './earth-geology-art.js';
import { drawQuake, quakeCases } from './earth-quakes.js';

const MOTION = {
  quake: [
    { duration: 3200, still: 1 },
    { duration: 3000, still: 1 },
    { duration: 4200, still: .72 },
  ],
  mantle: [
    { duration: 0, still: 1, note: '지각은 실제로 이 그림보다 훨씬 얇아요.' },
    { duration: 8500, still: .62, note: '암석 무늬가 위로 올라가 식은 뒤 내려오고, 아래쪽에서 다시 따뜻해지는 모습을 따라가 보세요.' },
    null, // The globe has its own controls.
    { duration: 14500, still: .94, note: '왼쪽 해령에서는 새 해양 지각이 만들어져요. 오른쪽에서는 가라앉는 해양판에서 빠져나온 물이 위쪽 맨틀 일부를 녹이고, 마그마가 올라와 화산을 만들어요.' },
  ],
};

function drawGlobe() {
  const earth = layer(ctx => {
    ctx.fillStyle = gradient(ctx, 0, 0, 590, HEIGHT, ['#0f2e43', '#162338', '#292138']);
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    glow(ctx, 301, 196, 274, '#47818670');
    const globe = circle(298, 200, 164);
    stroke(ctx, globe, '#81b8bb42', 20);
    ctx.save();
    ctx.clip(globe);
    fill(ctx, globe, gradient(ctx, 113, 60, 332, 369, ['#469db0', '#24768a', '#15394f']));
    const continents = new Path2D('M118 103 Q152 76 185 58 L215 47 235 62 230 76 256 84 267 111 251 122 263 133 246 143 231 166 206 176 202 195 216 208 208 216 192 200 176 179 167 150 149 146 153 129 129 123Z M218 208 L240 200 258 213 282 219 295 243 274 270 254 281 248 309 231 330 216 327 220 298 211 262 216 246 202 224Z M239 33 L282 42 281 61 260 75 246 63Z M137 331 Q204 353 262 342 L282 366H133Z');
    fill(ctx, continents, gradient(ctx, 145, 52, 255, 328, ['#e2d19c', '#6d9e74', '#b0a86d']));
    stroke(ctx, continents, '#173d4b80', 2);
    stroke(ctx, new Path2D('M186 85 Q173 121 200 156 L205 179 M237 231 Q229 269 239 294'), '#e4d1a480', 4);
    glow(ctx, 180, 78, 285, '#faffd143');
    grain(ctx, 340, 5100);
    ctx.save();
    ctx.beginPath();
    ctx.rect(298, 0, WIDTH - 298, HEIGHT);
    ctx.clip();
    fill(ctx, globe, '#d9ac79');
    fill(ctx, circle(298, 200, 158), gradient(ctx, 298, 43, 455, 351, ['#993b42', '#e28953', '#9d4d56']));
    stroke(ctx, circle(298, 200, 145), '#fbbb7859', 2);
    stroke(ctx, circle(298, 200, 129), '#ae514f8a', 3);
    stroke(ctx, circle(298, 200, 109), '#f5b4858a', 1.4);
    fill(ctx, circle(298, 200, 87), gradient(ctx, 298, 121, 385, 280, ['#ffb161', '#f4a049', '#ce683b']));
    fill(ctx, circle(298, 200, 37), gradient(ctx, 298, 161, 332, 237, ['#fff0af', '#ffc86d']));
    stroke(ctx, circle(298, 200, 87), '#ffce8c', 2);
    grain(ctx, 889, 5200);
    ctx.restore();
    stroke(ctx, new Path2D('M298 36 V364'), '#fff0bde0', 2.5);
    ctx.restore();
    stroke(ctx, globe, '#bfe1cd', 2);
    label(ctx, '지각', 485, 64, 408, 80, '#c9ece1');
    label(ctx, '맨틀', 525, 141, 421, 168, '#ffd5a2');
    label(ctx, '핵', 475, 287, 351, 225, '#ffe49a');
  });
  return ctx => drawLayer(ctx, earth);
}

function mantleCrossSection(ctx) {
  sky(ctx, true);
  const coast = 'M0 105 H312 Q341 91 380 91 L425 69 452 80 486 72 522 91 Q585 75 640 91';
  const terrain = new Path2D(coast + 'V400H0Z');
  ctx.save();
  ctx.clip(terrain);
  mantleRock(ctx);
  const seabed = 'M0 141 Q93 149 166 141 T312 145';
  const land = new Path2D(coast + 'V139 Q599 128 565 144 T466 143 Q409 149 386 148 Q350 152 322 155 H0Z');
  fill(ctx, land, gradient(ctx, 0, 78, 0, 160, ['#699060', '#9c9a65', '#845d50']));
  stroke(ctx, new Path2D(coast), '#c0bb82', 3);
  const water = new Path2D(seabed + 'V105H0Z');
  fill(ctx, water, gradient(ctx, 0, 105, 0, 156, ['#70b4bc', '#326a85', '#244d70']));
  stroke(ctx, new Path2D(seabed), '#9dcac2', 2);
  stroke(ctx, new Path2D('M13 116 q45 -5 77 0 m18 4 q48 4 82 -2 m20 9 q41 3 69 -4 M26 130 h37 m12 4 h37'), '#e0f3df7d', 1.75);
  ctx.restore();
  tree(ctx, 370, 93, 19, '#42634c');
  tree(ctx, 397, 86, 22, '#42634c');
  tree(ctx, 534, 89, 26, '#42634c');
  tree(ctx, 556, 86, 19, '#42634c');
}

const mantleTones = [
  [190, 103, 71], [222, 125, 74], [237, 149, 87], [218, 148, 109],
  [179, 139, 124], [120, 144, 152], [74, 136, 160], [104, 113, 145], [190, 103, 71],
];
const mantleFolds = [
  { phase: 0, length: .31, lane: .18, width: .75, shade: -8 },
  { phase: .18, length: .31, lane: -.14, width: .79, shade: 8 },
  { phase: .39, length: .36, lane: .11, width: .81, shade: -3 },
  { phase: .62, length: .31, lane: -.09, width: .79, shade: -12 },
  { phase: .82, length: .31, lane: .07, width: .87, shade: 6 },
];

function mantlePoint(phase, lane, side) {
  const angle = phase * TAU;
  const bend = Math.sin(angle * 2);
  const across = (110 + 35 * lane) * Math.sin(angle) * (1 + .08 * Math.cos(angle * 2));
  return [320 + side * (143 - across + 7 * bend), 272 + (76 + 31 * lane) * Math.cos(angle) + 5 * bend];
}

function mantleTone(phase, shade, opacity) {
  const position = (phase - Math.floor(phase)) * (mantleTones.length - 1);
  const index = Math.floor(position);
  const fraction = position - index;
  const rgb = mantleTones[index].map((value, i) =>
    Math.round(value + (mantleTones[index + 1][i] - value) * fraction + shade));
  return `rgba(${rgb.join(',')},${opacity})`;
}

function drawMantleFold(ctx, fold, track, advance) {
  const start = fold.phase + advance;
  const end = start + fold.length;
  const point = (t, lateral) => {
    const taper = .12 + .88 * Math.sin(Math.PI * t) ** .66;
    const crease = .14 * Math.sin(TAU * (t + fold.phase)) + .05 * Math.sin(TAU * (2 * t + fold.phase));
    return track(start + fold.length * t, fold.lane + crease + lateral * fold.width * taper);
  };
  const sections = 22;
  const rock = new Path2D();
  rock.moveTo(...point(0, 1));
  for (let i = 1; i <= sections; i++) rock.lineTo(...point(i / sections, 1));
  for (let i = sections; i >= 0; i--) rock.lineTo(...point(i / sections, -1));
  rock.closePath();

  const [x0, y0] = point(0, 0);
  const [x1, y1] = point(1, 0);
  const stone = gradient(ctx, x0, y0, x1, y1, [start, (start + end) / 2, end]
    .map(phase => mantleTone(phase, fold.shade, .94)));
  fill(ctx, rock, stone);
  stroke(ctx, rock, '#3424348a', 2);
  ctx.save();
  ctx.clip(rock);
  for (const [lane, color, weight] of [[-.63, '#392c4278', 4.5], [-.28, '#f1ce9b71', 2], [.13, '#46334674', 5], [.59, '#ffe2aa49', 2.7]]) {
    const seam = new Path2D();
    seam.moveTo(...point(.04, lane));
    for (let i = 2; i < sections; i++) seam.lineTo(...point(i / sections, lane));
    stroke(ctx, seam, color, weight);
  }
  // The creases and fractures travel with each rock fold.
  for (const t of [.24, .48, .72]) {
    const [sx, sy] = point(t, -.48);
    const [mx, my] = point(t + .03, -.07);
    const [ex, ey] = point(t + .08, .27);
    stroke(ctx, new Path2D(`M${sx} ${sy} L${mx} ${my} L${ex} ${ey}`), '#25213576', 1.5);
  }
  ctx.restore();
}

function drawFlow() {
  const background = layer(mantleCrossSection);
  const warm = '#ffca86';
  const cool = '#9ee7ef';
  const mantle = new Path2D(`M0 156 H${WIDTH} V${HEIGHT} H0Z`);
  const left = (phase, lane) => mantlePoint(phase, lane, -1);
  const right = (phase, lane) => mantlePoint(phase, lane, 1);
  return (ctx, progress) => {
    drawLayer(ctx, background);
    ctx.save();
    ctx.clip(mantle);
    glow(ctx, 320, 299, 180, '#e899655f');
    glow(ctx, 64, 276, 125, '#4f859e8a');
    glow(ctx, 576, 270, 125, '#4f859e8a');
    for (const fold of mantleFolds) {
      drawMantleFold(ctx, fold, left, progress);
      drawMantleFold(ctx, fold, right, progress + .08);
    }
    ctx.restore();
    label(ctx, '따뜻한 암석', 320, 165, 278, 230, warm);
    label(ctx, '차가운 암석', 117, 337, 63, 283, cool);
  };
}

const ridgeX = 156;
const trenchX = 447;
const magmaArrival = .16;
const crustCoolingTime = .19;
const circulation = [
  [[304, 353], [218, 354], [148, 321], [151, 235]],
  [[151, 235], [154, 172], [233, 176], [308, 201]],
  [[308, 201], [386, 226], [406, 231], [436, 293]],
  [[436, 293], [463, 350], [381, 354], [304, 353]],
];

function ridgeFloor(x) {
  return 150 - 35 * Math.exp(-Math.abs(x - ridgeX) / 36);
}

function oceanFloor(x) {
  const bend = Math.max(0, x - 393);
  return ridgeFloor(x) + 1.39 * (bend - 28 * (1 - Math.exp(-bend / 28)));
}

function tectonicTrack(phase, lane) {
  const position = (phase - Math.floor(phase)) * circulation.length;
  const index = Math.floor(position);
  const t = position - index;
  const u = 1 - t;
  const [a, b, c, d] = circulation[index];
  const x = u ** 3 * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t ** 3 * d[0];
  const y = u ** 3 * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t ** 3 * d[1];
  const dx = u * u * (b[0] - a[0]) + 2 * u * t * (c[0] - b[0]) + t * t * (d[0] - c[0]);
  const dy = u * u * (b[1] - a[1]) + 2 * u * t * (c[1] - b[1]) + t * t * (d[1] - c[1]);
  const width = 25 * lane / Math.hypot(dx, dy);
  return [x - dy * width, y + dx * width];
}

function oppositeTectonicTrack(phase, lane) {
  const [x, y] = tectonicTrack(phase, lane);
  return [ridgeX - (x - ridgeX) * .68, y + 9];
}

function drawRidgeMagma(ctx, chamber, conduit, progress) {
  const ascent = clamp(progress / magmaArrival);
  const front = 198 - 84 * ease(ascent);
  const magma = gradient(ctx, ridgeX, front, ridgeX, 212, ['#ffe0a0', '#f98e51', '#c74640']);
  fill(ctx, chamber, '#9e463d');
  stroke(ctx, chamber, '#5d353b', 2.5);
  fill(ctx, conduit, '#543841');
  ctx.save();
  ctx.clip(conduit);
  ctx.beginPath();
  ctx.rect(ridgeX - 24, front, 48, 218 - front);
  ctx.clip();
  ctx.fillStyle = magma;
  ctx.fillRect(ridgeX - 24, front, 48, 218 - front);
  const pulse = 200 - 84 * ((progress * 5) % 1);
  glow(ctx, ridgeX, pulse, 10, '#fff4bcbd');
  ctx.restore();
  if (ascent < 1) glow(ctx, ridgeX, front + 5, 13, '#ff814853');
}

function drawRidgeCrust(ctx, profile, start, age) {
  const setting = ease(clamp(age / crustCoolingTime));
  const width = 8 + 15 * ease(clamp(age / .065));
  const end = start + width;
  let surface = `M${start} ${profile(start)}`;
  for (let i = 1; i <= 3; i++) {
    const middle = start + width * (i - .5) / 3;
    const edge = start + width * i / 3;
    surface += ` Q${middle} ${profile(middle) - (i % 2 ? 8 : 5) + 4 * setting} ${edge} ${profile(edge)}`;
  }
  const crust = new Path2D(surface + ` L${end} ${profile(end) + 11}${slabEdge(end, start, 11, profile)}Z`);
  // The top color blends from hot lava to the solid layer that is carried away.
  const color = [255, 147, 64].map((value, i) => Math.round(value + ([179, 238, 217][i] - value) * setting));
  fill(ctx, crust, `rgb(${color.join(',')})`);
  stroke(ctx, crust, setting > .8 ? '#497e83' : '#763d3f', 1.6);
}

function drawReleasedWater(ctx, progress) {
  for (const [index, x] of [496, 508, 521].entries()) {
    const travel = ease(clamp((progress - .38 - index * .045) / .17));
    if (travel === 0) continue;
    const depth = oceanFloor(x) + 4;
    const headX = x + (21 + index * 3) * travel;
    const headY = depth - (40 + index * 4) * travel;
    const seep = new Path2D(`M${x} ${depth} Q${x + 16 * travel} ${depth - 7 * travel} ${headX} ${headY}`);
    stroke(ctx, seep, '#325d7487', 7);
    ctx.setLineDash([4, 6]);
    stroke(ctx, seep, '#a4eaf2', 2.4);
    ctx.setLineDash([]);
    fill(ctx, circle(headX, headY, 3.5), '#d6f6f2');
  }
}

function drawSubductionVolcano(ctx, progress, melt, chamber) {
  drawReleasedWater(ctx, progress);
  const melting = ease(clamp((progress - .53) / .14));
  const rising = ease(clamp((progress - .64) / .16));
  const growth = ease(clamp((progress - .8) / .18));
  const height = 46 * growth;
  const crater = 78 - height;
  const front = 230 - 152 * rising - height;

  if (melting > 0) {
    ctx.save();
    ctx.globalAlpha = melting;
    glow(ctx, 542, 223, 41, '#fa936758');
    fill(ctx, melt, gradient(ctx, 529, 209, 557, 241, ['#efac68', '#df704e', '#9b4448']));
    stroke(ctx, melt, '#673c46', 2);
    stroke(ctx, new Path2D('M530 221 l7 4 5 -3 m5 9 l7 -4'), '#ffdb9e', 2);
    ctx.restore();
  }

  if (growth > 0) {
    const cone = new Path2D(`M517 84 Q542 ${83 - height * .38} 562 ${crater - 2}
      L567 ${crater + 3} 575 ${crater} Q592 ${79 - height * .29} 617 80 L625 90 H516Z`);
    fill(ctx, cone, gradient(ctx, 560, crater, 567, 90, ['#a78171', '#8a685d', '#644a4c']));
    stroke(ctx, cone, '#493f47', 2);
    ctx.save();
    ctx.clip(cone);
    for (let i = 1; i <= 3; i++) {
      const y = 86 - height * i / 5;
      stroke(ctx, new Path2D(`M519 ${y + 9} Q557 ${y - height * .24} 570 ${y - height * .16} Q597 ${y - 1} 624 ${y + 11}`),
        i % 2 ? '#c29a7b' : '#573d48', 2.1);
    }
    ctx.restore();
  }

  if (rising > 0) {
    const pipe = new Path2D(`M548 228 C548 199 574 187 563 165 Q555 143 565 117 Q568 96 568 ${crater}`);
    ctx.save();
    ctx.beginPath();
    ctx.rect(509, front, 102, 241 - front);
    ctx.clip();
    if (front < 144) {
      fill(ctx, chamber, '#d97955');
      stroke(ctx, chamber, '#6d4048', 2);
    }
    stroke(ctx, pipe, '#693c45', 10);
    stroke(ctx, pipe, gradient(ctx, 560, front, 548, 230, ['#ffce85', '#f68c55', '#d85443']), 6);
    ctx.restore();
  }

  if (growth > .25) {
    const lava = new Path2D(`M566 ${crater + 1} q5 -3 9 2 q5 3 12 ${height * .29}`);
    stroke(ctx, lava, '#643943', 5);
    stroke(ctx, lava, '#ff9c62', 2.6);
  }

  if (growth > .04) label(ctx, '화산', 532, 22, 578, crater + 10, '#ffc188');
  if (rising > 0) {
    const pointY = Math.max(137, Math.min(224, front + 13));
    label(ctx, '마그마 상승', 567, 183, pointY > 187 ? 551 : 564, pointY, '#ffc188');
  } else if (melting > 0) label(ctx, '맨틀 일부가 녹음', 527, 300, 544, 228, '#ffc188');
  else if (progress > .4) label(ctx, '빠져나온 물', 513, 307, 522, 248, '#9ee7ef');
}

function drawTectonicCycle() {
  const coast = 'L480 92 Q501 80 522 81 Q547 74 569 78 Q603 71 640 83';
  const shore = `M${trenchX} ${oceanFloor(trenchX)} ${coast}`;
  const wedge = new Path2D(`M${trenchX} ${oceanFloor(trenchX)} Q481 157 531 160 T640 165
    V347 Q602 331 552 ${oceanFloor(552)}${slabEdge(552, trenchX, 0, oceanFloor)}Z`);
  const ground = new Path2D(`M0 ${ridgeFloor(0)}${slabEdge(0, trenchX, 0, oceanFloor)} ${coast} V400 H0Z`);
  const mantle = new Path2D(`M0 ${ridgeFloor(0) + 16}${slabEdge(0, trenchX, 16, oceanFloor)} H640 V400 H0Z`);
  const base = layer(ctx => {
    sky(ctx, true);
    ctx.fillStyle = gradient(ctx, 0, 78, 0, 188, ['#7bbcc3', '#40819b', '#285778']);
    ctx.fillRect(0, 78, 526, HEIGHT - 78);
    ctx.save();
    ctx.clip(ground);
    mantleRock(ctx);
    ctx.restore();
    stroke(ctx, new Path2D('M14 93 q40 -5 76 0 m34 1 q33 3 77 -1 m36 -3 q62 -5 106 1 m33 2 q47 3 79 -1'), '#d4eee18a', 2);
  });
  const texture = layer(ctx => grain(ctx, 895, 4850, 63));
  const land = layer(ctx => {
    ctx.save();
    ctx.clip(wedge);
    mantleRock(ctx);
    fill(ctx, wedge, '#d692612b');
    ctx.restore();
    const plateNose = 465;
    drawContinentalPlate(ctx, {
      surface: shore,
      baseY: 170,
      underside: `C579 163 510 166 ${plateNose} ${oceanFloor(plateNose)}${slabEdge(plateNose, trenchX, 0, oceanFloor)}`,
      crustY: 125,
      texture,
    });
    tree(ctx, 509, 84, 16, '#42634c');
    tree(ctx, 630, 80, 19, '#42634c');
  });
  const conduit = new Path2D('M151 114 Q156 111 161 114 L164 145 Q174 163 164 173 L167 198 H145 Q153 178 148 171 Q143 154 150 143Z');
  const chamber = new Path2D('M131 198 Q137 184 153 189 Q172 181 181 195 Q183 211 159 216 Q137 216 131 198Z');
  const vent = new Path2D('M145 126 Q149 117 152 119 Q156 110 160 115 Q163 118 168 125 L165 130 Q156 124 148 130Z');
  const wedgeMelt = new Path2D('M522 229 Q524 215 539 219 Q548 207 558 218 Q575 231 559 240 Q551 246 543 238 Q529 245 522 229Z');
  const volcanoChamber = new Path2D('M547 147 Q549 135 563 139 Q574 134 585 143 Q592 152 577 157 Q566 159 557 155 Q548 156 547 147Z');

  return (ctx, progress) => {
    drawLayer(ctx, base);
    ctx.save();
    ctx.clip(mantle);
    glow(ctx, ridgeX, 254, 130, '#f09b6550');
    glow(ctx, trenchX - 28, 275, 94, '#5a9daf50');
    for (const fold of mantleFolds) {
      drawMantleFold(ctx, fold, oppositeTectonicTrack, progress + .1);
      drawMantleFold(ctx, fold, tectonicTrack, progress);
    }
    ctx.restore();
    drawRidgeMagma(ctx, chamber, conduit, progress);

    const travel = 430 * progress;
    const plateStart = ridgeX + 6 + 4 * ease(clamp(progress / magmaArrival));
    const age = progress - magmaArrival;
    const crustStart = ridgeX + 10 + 430 * Math.max(0, age);
    ctx.save();
    ctx.translate(ridgeX * 2, 0);
    ctx.scale(-1, 1);
    drawOceanicPlate(ctx, { start: plateStart, tip: ridgeX * 2 + 24, travel, profile: ridgeFloor, ridge: true });
    if (age >= 0) drawRidgeCrust(ctx, ridgeFloor, crustStart, age);
    if (age > .065) drawRidgeCrust(ctx, ridgeFloor, plateStart, .035);
    ctx.restore();
    drawOceanicPlate(ctx, { start: plateStart, tip: 479 + 90 * progress, travel, profile: oceanFloor, ridge: true });
    if (age >= 0) drawRidgeCrust(ctx, oceanFloor, crustStart, age);
    if (age > .065) drawRidgeCrust(ctx, oceanFloor, plateStart, .035);
    if (age >= 0) fill(ctx, vent, gradient(ctx, ridgeX, 112, ridgeX, 130, ['#ffce88', '#f67f4c']));
    drawLayer(ctx, land);
    drawSubductionVolcano(ctx, progress, wedgeMelt, volcanoChamber);

    const cool = '#b7f1ee';
    arrow(ctx, 59, 119, Math.PI, 40, cool);
    arrow(ctx, 245, 119, 0, 49, cool);
    label(ctx, '해령 · 발산', 153, 36, ridgeX, ridgeFloor(ridgeX) + 4, '#ffda99');
    label(ctx, '해구 · 섭입', 433, 36, trenchX, oceanFloor(trenchX), cool);
    label(ctx, '대륙판', 591, 110, 611, 144, '#ffda99');
    label(ctx, '맨틀', 595, 315, 610, 270, '#ffc5a9');
    label(ctx, '차가운 해양판', 342, 116, 351, oceanFloor(351) + 14, cool);
    label(ctx, '마그마', 212, 226, ridgeX, 198 - 75 * ease(clamp(progress / magmaArrival)), '#ffc188');
    if (age >= 0) {
      const cooling = age < crustCoolingTime;
      const movingX = 2 * ridgeX - crustStart - 7;
      const formingX = movingX > 23 ? movingX : ridgeX - 39;
      label(ctx, cooling ? '식는 용암' : '새 해양 지각', 81, 187, formingX, ridgeFloor(formingX) + 3, cooling ? '#ffc188' : '#b7f1ee');
    }
    label(ctx, '따뜻한 암석', 105, 319, 150, 247, '#ffca86');
  };
}

export function geologyFigure(chapter, step, description, cause) {
  const { duration, note } = MOTION[chapter][step];
  const playback = duration ? `<div class="earth-motion">
    <button type="button" class="earth-motion-button" aria-label="모형 재생"><span aria-hidden="true">▶</span> 재생</button>
    <input class="earth-motion-slider" type="range" min="0" max="100" value="0" aria-label="모형 재생 위치">
  </div>` : '';
  const causeAttribute = cause ? ` data-cause="${cause}"` : '';
  return `<figure class="earth-figure earth-geology" data-geology="${chapter}" data-step="${step}"${causeAttribute}>
    <canvas width="${WIDTH * 2}" height="${HEIGHT * 2}" role="img" aria-label="${description}"></canvas>
    <figcaption>${playback}<p>${cause ? quakeCases[cause].note : note}</p></figcaption>
  </figure>`;
}

export function refreshGeology(container, onQuakeStep) {
  const figure = container.querySelector('[data-geology]');
  if (!figure || figure.dataset.ready) return;
  figure.dataset.ready = 'true';
  const { geology, cause } = figure.dataset;
  const stages = MOTION[geology];
  const ctx = figure.querySelector('canvas').getContext('2d');
  if (!ctx) return;
  ctx.scale(2, 2);
  const quake = geology === 'quake';
  let step = Number(figure.dataset.step);
  let motion = stages[step];
  const scenes = [];
  let draw = quake ? quakeScene(step) : [drawGlobe, drawFlow, null, drawTectonicCycle][step]();
  const slider = figure.querySelector('.earth-motion-slider');
  const button = figure.querySelector('.earth-motion-button');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let showingPreview = reducedMotion.matches;
  let progress = showingPreview ? motion.still : 0;
  let frame = 0;
  let start = 0;

  function quakeScene(index) {
    return scenes[index] ??= drawQuake(cause, index);
  }

  function setQuakeStep(index) {
    step = index;
    motion = stages[step];
    draw = quakeScene(step);
    figure.dataset.step = step;
    onQuakeStep?.(step);
  }

  function paint() {
    draw(ctx, progress);
    if (slider) slider.value = Math.round(progress * 100);
  }

  function setButton(text, symbol) {
    button.setAttribute('aria-label', '모형 ' + text);
    button.firstElementChild.textContent = symbol;
    button.lastChild.textContent = ' ' + text;
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    const finished = progress >= 1 && !showingPreview;
    setButton(finished ? '다시 보기' : '재생', finished ? '↻' : '▶');
  }

  function tick(now) {
    if (!figure.isConnected || figure.closest('dialog:not([open])')) {
      stop();
      return;
    }
    progress = clamp((now - start) / motion.duration);
    if (progress >= 1 && quake && step < stages.length - 1) {
      setQuakeStep(step + 1);
      progress = 0;
      start = now;
    }
    paint();
    if (progress >= 1) stop();
    else frame = requestAnimationFrame(tick);
  }

  function play() {
    if (progress >= 1) {
      if (quake && step === stages.length - 1 && !showingPreview) setQuakeStep(0);
      progress = 0;
    }
    if (showingPreview) progress = 0;
    showingPreview = false;
    start = performance.now() - progress * motion.duration;
    setButton('일시 정지', 'Ⅱ');
    frame = requestAnimationFrame(tick);
  }

  paint();
  if (!motion.duration) return;
  if (quake) {
    for (const control of container.querySelectorAll('[data-quake-stage]')) {
      control.addEventListener('click', () => {
        stop();
        setQuakeStep(Number(control.dataset.quakeStage));
        showingPreview = reducedMotion.matches;
        progress = showingPreview ? motion.still : 0;
        paint();
        if (showingPreview) stop();
        else play();
      });
    }
  }
  button.addEventListener('click', () => frame ? stop() : play());
  slider.addEventListener('input', () => {
    showingPreview = false;
    progress = Number(slider.value) / 100;
    stop();
    paint();
  });
  if (showingPreview) stop();
  else play();
}
