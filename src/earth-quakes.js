import { WIDTH, HEIGHT, clamp, ease, fill, stroke, gradient, glow, circle, grain, layer, drawLayer, arrow, label, sky, tree, createSubductionLandscape, slabDepth, slabEdge } from './earth-geology-art.js';

const usgs = 'https://www.usgs.gov/';
const animations = usgs + 'programs/earthquake-hazards/earthquake-animations';
export const quakeCases = {
  divergent: {
    name: '발산', title: '두 판이 서로 벌어져요',
    text: ['판이 멀어지면 경계 주변의 암석이 양쪽으로 당겨져요. 이런 경계는 바다의 해령이나 육지의 갈라진 골짜기에서 볼 수 있어요.',
      '붙어 있던 단층이 갑자기 미끄러지면 기울어진 단층면 위쪽 암석이 아래로 내려가요. 이를 정단층이라고 해요.',
      '단층이 미끄러지기 시작한 땅속 지점인 진원에서 지진파가 퍼져요. 진원 바로 위 지표의 지점이 진앙이에요.'],
    view: '지층이 양옆으로 당겨지고 단층의 오른쪽 암석이 아래로 미끄러지는 단면',
    note: '화살표와 같은 색의 암층을 따라 판의 이동을 살펴보세요.',
    source: animations,
  },
  subduction: {
    name: '섭입', title: '한 판이 다른 판 아래로 들어가요',
    text: ['밀도가 큰 해양판이 다른 판 아래로 들어가요. 경계의 일부가 마찰로 붙어 있는 동안, 상대 판의 가장자리가 끌려가며 안쪽 암석이 휘기도 해요.',
      '붙어 있던 경계가 갑자기 미끄러지면 휘었던 판이 움직여요. 이 모형에서는 가장자리가 위로 튀어 오르고, 안쪽의 부푼 부분은 내려앉아요.',
      '이 장면에서는 두 판이 맞닿은 곳에서 지진파가 퍼져요. 가라앉는 판 내부에서 생기는 지진은 더 깊을 수 있어요.'],
    view: '푸른 해양판의 암층이 대륙판 아래로 가라앉고, 붙어 있던 경계가 미끄러지며 대륙판 가장자리가 튀어 오르는 단면',
    note: '푸른 암층의 무늬와 대륙판의 해안선을 따라가 보세요. 움직임을 실제보다 크게 표현했어요.',
    source: usgs + 'faqs/where-do-earthquakes-occur',
  },
  collision: {
    name: '대륙 충돌', title: '두 대륙판이 서로 밀어요',
    text: ['대륙판끼리 만나면 지각이 눌려 두꺼워지고 산맥이 자라요. 히말라야가 이렇게 만들어지고 있어요.',
      '압축되는 곳에서 기울어진 단층면 위쪽 암석이 갑자기 위로 밀려 올라갈 수 있어요. 이를 역단층이라고 해요.',
      '산맥 아래 단층 면에서 시작한 지진파가 주변으로 퍼져요. 발산 모형과 비교하면 단층 위쪽 암석이 반대 방향으로 움직여요.'],
    view: '산맥 양쪽 지각이 눌리고 오른쪽 암석이 단층을 따라 위로 밀리는 단면',
    note: '단층 위쪽 암석이 올라가는 방향을 발산 모형의 움직임과 비교해 보세요.',
    source: 'https://pubs.usgs.gov/of/2010/1083/j/',
  },
  transform: {
    name: '보존', title: '두 판이 옆으로 스쳐요',
    text: ['보존형 경계에서는 두 판이 경계를 따라 서로 반대 방향으로 미끄러져요. 맞닿은 곳이 마찰로 잠겨 있으면 힘이 쌓여요.',
      '잠겼던 곳이 갑자기 풀리면 양쪽 땅이 수평으로 어긋나요. 이를 주향 이동 단층이라고 해요.',
      '땅속에서 시작한 지진파가 주변으로 퍼져요. 이 지도에서는 진원 바로 위 지표의 진앙을 표시했어요.'],
    view: '위를 내려다본 지도에서 수평으로 스치는 두 판 때문에 강줄기가 어긋나는 모습',
    note: '위에서 내려다본 모형이에요. 단층 양쪽의 강줄기를 따라가 보세요.',
    source: usgs + 'faqs/what-earthquake-and-what-causes-them-happen',
  },
  intraplate: {
    name: '판 내부', title: '판 한가운데의 오래된 단층이 움직여요',
    text: ['판의 경계에서 생긴 힘은 판 안쪽까지 전달돼요. 경계에서 멀리 떨어진 곳에도 옛날에 만들어진 단층이 남아 있을 수 있어요.',
      '오래된 단층에 힘이 쌓이면 그 단층이 다시 갑자기 미끄러질 수 있어요.',
      '판 안쪽의 단층에서도 지진파가 퍼져요. 그림 속 단층은 땅속에 묻혀 있는 예예요.'],
    view: '판 경계에서 떨어진 지하의 오래된 단층에 힘이 모이고 지진이 발생하는 단면',
    note: '지표가 이어져 있어도 그 아래에 단층이 있을 수 있어요.',
    source: usgs + 'faqs/why-do-earthquakes-occur-middle-continent-far-plate-boundaries',
  },
  volcanic: {
    name: '화산 활동', title: '마그마가 움직이며 주변 암석을 밀어요',
    text: ['화산 아래에서 마그마나 가스가 이동하면 주변 암석에 가해지는 압력이 달라져요.',
      '마그마가 틈을 따라 올라갈 때 주변 암석이 깨지거나 움직이면 지진이 생길 수 있어요.',
      '지진파는 갈라진 암석에서 퍼져요. 마그마가 지표까지 나오지 않아도 땅이 흔들릴 수 있어요.'],
    view: '화산 아래에서 마그마가 상승하고 그 옆의 암석이 갈라져 지진파가 퍼지는 단면',
    note: '주황색 마그마가 올라갈 때 그 옆에서 흔들림이 시작되는 위치를 찾아보세요.',
    source: 'https://pubs.usgs.gov/sir/2024/5062/sir20245062.pdf',
  },
  induced: {
    name: '사람의 활동', title: '사람의 활동이 단층에 영향을 줘요',
    text: ['저수지에 물을 채우거나 지하에 물을 주입하는 활동은 땅속의 힘을 바꿀 수 있어요. 그중 지하 주입의 한 예를 살펴봐요.',
      '주입한 물의 압력 변화가 이미 힘을 받던 단층에 도달하면, 암석이 더 쉽게 미끄러져 지진이 일어날 수 있어요.',
      '지진파는 물을 넣은 관 끝이 아니라 암석이 움직인 단층에서 퍼져요. 주입하는 곳에서 항상 지진이 일어나는 것은 아니에요.'],
    view: '지하 주입으로 전달된 압력 변화가 관에서 떨어진 단층에 이르고 지진이 생기는 단면',
    note: '푸른색은 땅속의 압력 변화가 퍼지는 모습을 나타내요.',
    source: usgs + 'programs/earthquake-hazards/myths-and-misconceptions-about-induced-earthquakes',
  },
  collapse: {
    name: '지하 붕괴', title: '땅속 빈 공간의 천장이 무너져요',
    text: ['동굴이나 광산처럼 땅속에 빈 공간이 있을 수 있어요. 그림에서는 빈 공간을 덮은 암석 천장을 살펴봐요.',
      '천장이 갑자기 무너져 암석이 떨어지면 주변의 땅이 흔들릴 수 있어요.',
      '떨어지는 암석과 무너진 부분에서 진동이 퍼져요. 큰 지하 붕괴는 지진계에도 기록될 수 있어요.'],
    view: '지하 빈 공간의 천장이 무너지며 떨어지는 암석 주변으로 진동이 퍼지는 단면',
    note: '빈 공간 위쪽의 암석 조각이 아래로 떨어지는 모습을 살펴보세요.',
    source: 'https://pubs.usgs.gov/publication/70042583',
  },
};

function house(ctx, x, y, color) {
  fill(ctx, new Path2D(`M${x} ${y} v-20 h25 v20Z`), '#f2d4a5');
  fill(ctx, new Path2D(`M${x + 17} ${y} v-20 h8 v20Z`), '#bfa181');
  fill(ctx, new Path2D(`M${x - 4} ${y - 19} l16 -14 17 14Z`), color);
  fill(ctx, new Path2D(`M${x + 5} ${y - 13} h6 v7 h-6Z M${x + 16} ${y - 11} h5 v11 h-5Z`), '#294652');
}

const FAULT_X = 324;
const FAULT_Y = 110;
const FAULT_SLOPE = (434 - FAULT_X) / (HEIGHT - FAULT_Y);
const SLIP_DEPTH = 24;
const FOCUS_X = 378;
const FOCUS_Y = 252;
const QUAKE_SURFACES = [
  'M0 114 Q57 79 128 98 T244 104 Q289 97 324 110 L449 440 H0Z',
  'M324 110 Q357 109 392 97 Q437 78 486 98 T640 95 V440 H449Z',
];

function rockBlock(ctx, right) {
  const side = right ? 'H640V400H434' : 'H0V400H434';
  ctx.save();
  ctx.clip(new Path2D(`M${FAULT_X} 0 ${side} L${FAULT_X} ${FAULT_Y}Z`));
  ctx.save();
  ctx.clip(new Path2D(QUAKE_SURFACES[Number(right)]));
  ctx.fillStyle = gradient(ctx, 0, 110, 60, HEIGHT, ['#ab7354', '#844f47', '#5e3b42']);
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const bands = [
    ['M0 111 Q103 80 197 110 T374 109 T640 96 V127 Q560 145 454 119 T257 137 Q180 150 93 126 T0 133Z', '#6d8750'],
    ['M0 142 Q68 127 160 154 T328 155 T500 152 T640 144 V165 Q570 162 490 181 T312 176 T173 182 T0 166Z', '#b68b5f'],
    ['M0 189 Q69 172 163 204 T352 201 T512 199 T640 183 V228 Q556 226 476 242 T246 227 T122 223 T0 231Z', '#ba815b'],
    ['M0 254 Q89 228 160 252 T324 261 T505 246 T640 247 V272 Q574 267 486 285 T321 287 T156 276 T0 278Z', '#ddab75'],
    ['M0 297 Q71 282 153 306 T306 310 T492 302 T640 298 V329 Q593 320 507 342 T314 336 T161 330 T0 340Z', '#744951'],
    ['M0 367 Q90 342 191 371 T366 364 T640 358 V376 Q528 381 439 390 T246 389 T0 385Z', '#9d716b'],
  ];
  for (const [shape, color] of bands) {
    const path = new Path2D(shape);
    fill(ctx, path, color);
    stroke(ctx, path, '#40283180', 1.75);
  }
  grain(ctx, 723, 7900, 90);
  stroke(ctx, new Path2D('M10 216 l29 -7 24 5 36 -7 M190 214 l33 10 31 3 M402 206 l31 2 31 -6 23 3 M48 265 l41 -5 38 3 M161 274 l48 12 34 4 M331 275 l41 -3 35 -12 M527 269 l33 -6 29 3 M75 350 l28 -4 40 10 M184 378 l26 7 26 0 M481 356 l31 -8 53 -7'), '#f5d5a269', 2);
  ctx.restore();
  for (const [x, y, h] of [[30, 103, 23], [43, 99, 28], [61, 96, 20], [109, 95, 18], [210, 107, 21], [225, 106, 16], [276, 104, 27], [288, 104, 21], [350, 107, 16], [372, 104, 23], [462, 91, 16], [483, 97, 22], [548, 109, 25], [565, 109, 20], [607, 103, 24]]) {
    tree(ctx, x, y, h, x % 2 ? '#365a45' : '#557749');
  }
  house(ctx, 157, 105, '#804638');
  house(ctx, 502, 104, '#934f3c');
  ctx.restore();
}

function drawFaultSlip(step, reverse) {
  const background = layer(sky);
  const left = layer(ctx => rockBlock(ctx, false));
  const right = layer(ctx => rockBlock(ctx, true));
  const direction = reverse ? -1 : 1;
  const waveArea = new Path2D(QUAKE_SURFACES[0]);
  waveArea.addPath(new Path2D(QUAKE_SURFACES[1]), new DOMMatrix().translate(direction * SLIP_DEPTH * FAULT_SLOPE, direction * SLIP_DEPTH));
  const mountain = new Path2D('M0 120 L67 103 123 75 162 55 186 64 229 23 274 45 324 110 360 68 400 41 438 78 472 52 517 86 557 72 606 109 640 115V132H0Z');
  const snow = new Path2D('M181 68 L229 23 274 45 289 65 247 54 227 63 222 52Z M360 68 L400 41 426 66 405 57 386 63 390 54Z');
  return (ctx, progress) => {
    const slip = rupture(step, progress);
    const shakeTime = progress - .38;
    const shake = step === 1 && shakeTime > 0 ? Math.sin(140 * shakeTime) * 2.8 * Math.exp(-16 * shakeTime) : 0;
    const offset = direction * SLIP_DEPTH * slip;
    drawLayer(ctx, background);
    if (reverse) {
      fill(ctx, mountain, gradient(ctx, 180, 35, 180, 120, ['#879b9a', '#526760']));
      fill(ctx, snow, '#ecf0dd');
    }
    // Translate the block along the fault plane, down in extension and up in compression.
    ctx.fillStyle = '#65424a';
    ctx.fillRect(0, HEIGHT + Math.min(-5, offset), WIDTH, Math.max(5, -offset));
    drawLayer(ctx, left, shake);
    const rightOffset = offset * FAULT_SLOPE + shake;
    drawLayer(ctx, right, rightOffset, offset);
    if (rightOffset < 0) {
      ctx.drawImage(right, right.width - 2, 0, 2, right.height, WIDTH + rightOffset, offset, -rightOffset, HEIGHT);
    }
    if (offset < 0) {
      // Keep the deeper rock texture in frame as the hanging wall rises.
      ctx.save();
      ctx.transform(1, 0, FAULT_SLOPE, 1, rightOffset, HEIGHT + offset - 1);
      ctx.drawImage(right, 0, right.height - 4, right.width, 4, 0, 0, WIDTH, 1 - offset);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(shake, 0);
    const top = Math.min(0, offset);
    const fault = new Path2D(`M${FAULT_X + top * FAULT_SLOPE} ${FAULT_Y + top} L434 400`);
    stroke(ctx, fault, '#382833', 6);
    stroke(ctx, fault, step === 1 && slip > 0 ? '#fea766' : '#ffe0a4a8', 1.8);
    if (step === 0) {
      const strength = ease(progress);
      glow(ctx, 355, 193, 90, `rgba(255, 169, 96, ${.12 + .44 * strength})`);
      arrow(ctx, reverse ? 252 + strength * 23 : 111 - strength * 23, 202, reverse ? 0 : Math.PI, 47 + strength * 24, '#ffedbc');
      arrow(ctx, reverse ? 422 - strength * 23 : 531 + strength * 23, 202, reverse ? Math.PI : 0, 47 + strength * 24, '#ffedbc');
      label(ctx, reverse ? '역단층' : '정단층', 265, 151, 350, 179);
    }
    if (step === 1 && slip > 0) {
      glow(ctx, FOCUS_X, FOCUS_Y, 21 + 40 * Math.exp(-9 * Math.max(0, shakeTime)), '#ffb449b3');
      const angle = Math.atan2(1, FAULT_SLOPE);
      arrow(ctx, reverse ? 404 : 422, reverse ? 180 : 220, angle + (reverse ? Math.PI : 0), 43, '#ffe193');
      label(ctx, '진원', 292, 270, FOCUS_X, FOCUS_Y, '#ffda90');
    }
    if (step === 2) {
      waves(ctx, progress, FOCUS_X, FOCUS_Y, waveArea);
      origin(ctx, FOCUS_X, FOCUS_Y, reverse ? 81 : 131);
    }
    ctx.restore();
  };
}

const warm = '#ffda90';
const cool = '#a2f3da';

function rupture(step, progress) {
  if (step === 0) return 0;
  return step === 2 ? 1 : ease(clamp((progress - .26) / .12));
}

function waves(ctx, progress, x, y, ground) {
  ctx.save();
  if (ground) ctx.clip(ground);
  for (let ring = 0; ring < 4; ring++) {
    const travel = clamp((progress - ring * .14) / .77);
    if (travel === 0 || travel === 1) continue;
    ctx.globalAlpha = .84 * (1 - travel ** 2);
    const wave = circle(x, y, 9 + travel * 345);
    stroke(ctx, wave, '#ffad5a78', 10);
    stroke(ctx, wave, '#ffe4a7', 2.4);
  }
  ctx.restore();
}

function origin(ctx, x, y, surface) {
  if (surface !== undefined) {
    ctx.setLineDash([5, 6]);
    stroke(ctx, new Path2D(`M${x} ${surface} V${y}`), '#fff3cfbd', 1.6);
    ctx.setLineDash([]);
    label(ctx, '진앙', x + 46, Math.max(23, surface - 65), x, surface, cool);
  }
  glow(ctx, x, y, 24, '#ff9f46d9');
  label(ctx, '진원', x + (x < 220 ? 80 : -80), Math.min(365, y + 36), x, y, warm);
}

function terrain(ctx) {
  sky(ctx);
  rockBlock(ctx, false);
  rockBlock(ctx, true);
}

function crossSection(step, { base, x, y, surface, ground, animate }) {
  return (ctx, progress) => {
    const movement = rupture(step, progress);
    const load = step === 0 ? ease(progress) : 1;
    drawLayer(ctx, base);
    animate(ctx, load, movement);
    if (step === 2) waves(ctx, progress, x, y, ground);
    if (movement > 0) origin(ctx, x, y, step === 2 ? surface : undefined);
  };
}

function drawTransform(step) {
  const map = layer(ctx => {
    ctx.fillStyle = gradient(ctx, 0, 15, 580, 388, ['#365c5d', '#7f9c64', '#9eae6d', '#466764']);
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    for (let i = 0; i < 10; i++) {
      const d = i * 19;
      const left = new Path2D(`M-30 ${29 + d} C60 ${115 + d} 122 ${-32 + d} 206 ${48 + d} S220 ${162 + d} 132 ${211 + d} S26 ${230 + d} -30 ${249 + d}`);
      const right = new Path2D(`M655 ${-27 + d} C551 ${11 + d} 593 ${81 + d} 490 ${109 + d} S440 ${219 + d} 534 ${248 + d} S605 ${214 + d} 660 ${290 + d}`);
      for (const line of [left, right]) stroke(ctx, line, i % 3 === 0 ? '#e0dfa477' : '#d8dda446', 1.5);
    }
    grain(ctx, 540, 8000);
    const river = new Path2D('M236 -15 C211 45 303 47 291 98 S336 145 321 205 S324 284 379 329 S417 373 403 415');
    stroke(ctx, river, '#2e545d', 33);
    stroke(ctx, river, '#88c9c8', 24);
    stroke(ctx, river, '#bbe4d579', 8);
    ctx.setLineDash([6, 6]);
    stroke(ctx, new Path2D('M168 0 Q172 97 206 138 T199 255 Q178 319 253 400'), '#f3dbaaaf', 4);
    ctx.setLineDash([]);
  });
  const fault = new Path2D('M0 200 H640');
  return (ctx, progress) => {
    const amount = 27 * rupture(step, progress);
    drawLayer(ctx, map);
    ctx.drawImage(map, 0, 0, map.width, map.height / 2, amount, 0, WIDTH, HEIGHT / 2);
    ctx.drawImage(map, 0, map.height / 2, map.width, map.height / 2, -amount, HEIGHT / 2, WIDTH, HEIGHT / 2);
    stroke(ctx, fault, '#263c45', 8);
    ctx.setLineDash([10, 5]);
    stroke(ctx, fault, '#f8dba2', 2);
    ctx.setLineDash([]);
    const reach = step === 0 ? 38 + 33 * ease(progress) : 71;
    arrow(ctx, 519 + amount, 153, 0, reach, warm);
    arrow(ctx, 126 - amount, 248, Math.PI, reach, warm);
    if (step === 0) label(ctx, '주향 이동 단층', 449, 249, 403, 200);
    if (amount > 0) {
      if (step === 2) waves(ctx, progress, 320, 200);
      label(ctx, '진앙', 405, 122, 320, 200, cool);
    }
  };
}

function drawSubductionQuake(step) {
  const drawLandscape = createSubductionLandscape();
  const focusX = 373;
  const focusY = slabDepth(focusX);

  return (ctx, progress) => {
    const slip = rupture(step, progress);
    const load = step === 0 ? ease(progress) : 1;
    const locked = load * (1 - slip);
    const after = step === 2 ? progress : 0;
    const travel = 35 * slip + 24 * after;
    const tip = 463 + 39 * load + 24 * slip + 10 * after;
    const { trench, coastY, shore } = drawLandscape(ctx, { tip, travel, load, locked, slip });

    const junction = new Path2D(`M${trench} ${slabDepth(trench)}${slabEdge(trench, 401, 0)}`);
    stroke(ctx, junction, '#462935', 6);
    stroke(ctx, junction, slip > 0 ? '#ffc17c' : `rgba(255, 207, 145, ${.35 + .55 * locked})`, 2.6);
    arrow(ctx, 243, 124, 0, 54, cool);
    label(ctx, '해양판', 113, 207, 146, 161, cool);
    label(ctx, '대륙판', 528, 35, 502, 178, warm);
    label(ctx, '아래쪽 맨틀', 522, 296, 538, 246, '#ffc5a9');
    if (slip === 0) label(ctx, '붙어 있는 경계', 259, 282, focusX, focusY);
    if (step === 2) {
      const ground = new Path2D(`M0 ${slabDepth(0)}${slabEdge(0, trench, 0)} ${shore} V${HEIGHT}H0Z`);
      waves(ctx, progress, focusX, focusY, ground);
    }
    if (slip > 0) origin(ctx, focusX, focusY, step === 2 ? coastY - 9 : undefined);
  };
}

function landClip() {
  const ground = new Path2D(QUAKE_SURFACES[0]);
  ground.addPath(new Path2D(QUAKE_SURFACES[1]));
  return ground;
}

function drawBuriedFault(step, injection = false) {
  const fault = new Path2D('M417 153 Q394 203 375 242 T328 332');
  const base = layer(ctx => {
    terrain(ctx);
    if (injection) {
      fill(ctx, new Path2D('M142 104 V86 H154 V73 H174 V87 H199 V104Z'), '#e3d5b4');
      stroke(ctx, new Path2D('M173 102 V231 Q173 242 185 242 H204'), '#1b3342', 14);
      stroke(ctx, new Path2D('M173 102 V231 Q173 242 185 242 H204'), '#a8b6aa', 7);
    }
  });
  const faultMotion = Math.atan2(-89, 43);
  return crossSection(step, {
    base, ground: landClip(), x: 375, y: 242, surface: 103,
    animate(ctx, load, movement) {
      if (injection) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(205, 244, 25 + 152 * load, 13 + 34 * load, 0, 0, Math.PI * 2);
        ctx.clip();
        glow(ctx, 205, 244, 240, '#6fd3e9b8');
        for (const depth of [223, 234, 245, 258, 271]) {
          stroke(ctx, new Path2D(`M201 ${depth} q69 14 172 -1`), '#a1eaf58c', 1.7);
        }
        ctx.restore();
        arrow(ctx, 173, 117 + 105 * load, Math.PI / 2, 25, cool);
        label(ctx, '주입 관', 114, 161, 172, 168, cool);
      } else {
        glow(ctx, 376, 228, 100, `rgba(255, 169, 96, ${.13 + .41 * load})`);
        arrow(ctx, 185 + 62 * load, 203, 0, 66, warm);
        arrow(ctx, 558 - 56 * load, 203, Math.PI, 66, warm);
      }
      stroke(ctx, fault, '#392b3a', 8);
      stroke(ctx, fault, movement > 0 ? '#ffc17c' : '#e9bd8f', 2.5);
      if (movement === 0) label(ctx, '오래된 단층', 488, 293, 365, 264);
      else arrow(ctx, 414 + 10 * movement, 277 - 19 * movement, faultMotion, 31, warm);
    },
  });
}

function drawVolcanic(step) {
  const cone = new Path2D('M0 133 Q78 108 153 116 L200 95 237 71 282 29 303 38 324 28 361 66 414 97 Q474 125 640 119V400H0Z');
  const conduit = new Path2D('M306 336 C285 309 319 292 318 265 S294 228 308 205 Q331 171 321 139');
  const crack = new Path2D('M376 144 l-21 37 9 15 -20 16 6 18 -12 19');
  const base = layer(ctx => {
    sky(ctx, true);
    fill(ctx, cone, gradient(ctx, 190, 30, 435, 400, ['#696660', '#8b6d62', '#613e50', '#3d2b42']));
    ctx.save();
    ctx.clip(cone);
    for (let i = 0; i < 13; i++) {
      const y = 94 + 24 * i;
      stroke(ctx, new Path2D(`M0 ${y + 36} Q176 ${y + 30} 245 ${y - 25} T432 ${y + 33} T640 ${y + 29}`), i % 2 ? '#b3967775' : '#3a273b84', 2.5);
    }
    grain(ctx, 365, 9500);
    ctx.restore();
    fill(ctx, new Path2D('M242 66 L282 29 303 38 324 28 353 59 326 51 299 56 280 48Z'), '#c9b5a1');
    stroke(ctx, conduit, '#382b3a', 18);
    fill(ctx, new Path2D('M218 350 Q235 320 285 322 Q320 303 362 326 Q399 340 387 367 Q359 388 295 379 Q235 387 218 350Z'), '#bb514a');
    glow(ctx, 297, 348, 65, '#ffae535e');
  });
  return crossSection(step, {
    base, ground: cone, x: 344, y: 212, surface: 48,
    animate(ctx, load, movement) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 255 - 91 * load - 26 * movement, WIDTH, 280);
      ctx.clip();
      stroke(ctx, conduit, '#ed794c', 13);
      stroke(ctx, conduit, '#ffc368', 5);
      ctx.restore();
      stroke(ctx, crack, movement ? '#ffa967' : '#3e293c', movement ? 4 : 2.5);
      arrow(ctx, 282, 284 - load * 95, -Math.PI / 2, 29, warm);
      label(ctx, '마그마', 206, 312, 263, 340, warm);
    },
  });
}

function drawCollapse(step) {
  const voidShape = new Path2D('M195 269 Q212 225 248 205 Q272 184 337 202 L362 193 Q413 201 445 241 Q487 259 475 293 Q433 327 330 319 Q239 331 195 299Z');
  const debris = [
    [272, 206, 95, 'M-17 -10 L5 -19 24 -5 15 13 -6 13Z'],
    [311, 209, 81, 'M-21 -10 L6 -19 21 -3 14 13 -7 18Z'],
    [347, 212, 91, 'M-18 -14 L9 -19 23 1 8 15 -12 10Z'],
    [380, 217, 71, 'M-18 -12 L4 -17 21 0 7 12 -11 11Z'],
  ];
  const blocks = debris.map(([x, y, drop, shape]) => ({ x, y, drop, shape: new Path2D(shape) }));
  const base = layer(ctx => {
    terrain(ctx);
    fill(ctx, voidShape, gradient(ctx, 280, 199, 355, 320, ['#201f2f', '#332536', '#513847']));
    stroke(ctx, voidShape, '#cc9b7c', 2);
    fill(ctx, new Path2D('M204 302 l30 7 22 -9 25 13 28 -3 10 10 -80 4Z'), '#a98272');
    fill(ctx, new Path2D('M373 312 l21 -12 19 4 20 -16 30 7 -8 12 -54 8Z'), '#926963');
  });
  return crossSection(step, {
    base, ground: landClip(), x: 327, y: 295, surface: 110,
    animate(ctx, load, movement) {
      for (const { x, y, drop, shape } of blocks) {
        ctx.save();
        ctx.translate(x + (x - 320) * .14 * movement, y + drop * movement);
        ctx.rotate((x - 320) * .007 * movement);
        fill(ctx, shape, '#b0846e');
        stroke(ctx, shape, '#e4be95', 1.7);
        ctx.restore();
      }
      if (movement < 1) arrow(ctx, 323, 143 + 35 * load + 42 * movement, Math.PI / 2, 33, warm);
      label(ctx, '빈 공간', 479, 241, 432, 265, cool);
      if (movement === 0) label(ctx, '암석 천장', 211, 160, 287, 200);
    },
  });
}

const drawers = {
  divergent: step => drawFaultSlip(step, false),
  subduction: drawSubductionQuake,
  collision: step => drawFaultSlip(step, true),
  transform: drawTransform,
  intraplate: step => drawBuriedFault(step),
  volcanic: drawVolcanic,
  induced: step => drawBuriedFault(step, true),
  collapse: drawCollapse,
};

export function drawQuake(cause, step) {
  return drawers[cause](step);
}
