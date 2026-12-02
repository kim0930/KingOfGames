import { arrow, clamp, ease, ellipse, follow, gradient, line, mix, particle, prepare, rounded, shape, text } from './biology-canvas.js';

const WIDTH = 620;
const HEIGHT = 325;
const ink = '#294b43';
const colors = { water: '#2383af', sun: '#b8741b', carbon: '#8763ab', oxygen: '#218477', sugar: '#b66c40', nutrient: '#deb768' };
const leafPath = 'M0 0 C15 -27 44 -24 62 -34 C55 -10 41 10 15 8 Q6 7 0 0 Z';
const maplePath = 'M0 12 L-13 14 L-9 5 L-28 -4 L-21 -10 L-31 -22 L-15 -20 L-15 -31 L-5 -20 L3 -42 L12 -22 L21 -29 L21 -18 L34 -19 L25 -6 L32 -1 L14 7 L12 15 L5 12 L2 23 L-2 23 Z';

function drawLeaf(ctx, x, y, scale, angle, color, maple = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  if (maple) {
    shape(ctx, maplePath, color, '#6643236b', 1);
    shape(ctx, 'M1 20 L3 -29 M2 8 L-18 -14 M4 7 L25 -12', null, '#fff6c676', 1.15);
  } else {
    shape(ctx, leafPath, color, '#36674b99', 1.2);
    shape(ctx, 'M0 0 Q26 -4 51 -25 M14 -3 L14 -16 M27 -8 L41 -7 M35 -14 L39 -23', null, '#eef5bf9e', 1.25);
  }
  ctx.restore();
}

function tag(ctx, label, x, y, width, color = ink, background = '#fffcf1') {
  rounded(ctx, x, y - 15, width, 30, 8, background);
  text(ctx, label, x + width / 2, y, color, 18, 'center');
}

function sun(ctx, x, y, radius, color = '#ffda79') {
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    const ray = distance => [x + Math.cos(angle) * distance, y + Math.sin(angle) * distance];
    line(ctx, [ray(radius + 5), ray(radius + 11)], '#e5ac57', 2.5);
  }
  ellipse(ctx, x, y, radius, radius, color, '#eaaa52', 1.5);
}

function rootSystem(ctx, x, y, size) {
  if (size < 2) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 59, size / 59);
  shape(ctx, 'M0 0 C-5 12 8 22 4 32 Q0 43 10 56 M2 16 Q-18 20 -26 32 M3 28 Q24 32 28 44 M2 37 Q-14 45 -16 53 M-13 23 Q-15 27 -22 29 M14 31 Q17 28 22 28',
    null, '#f6daa5', 2.9);
  ctx.restore();
}

function seed(ctx, x, y, scale, split) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shape(ctx, 'M-17 2 C-20 -12 -2 -15 10 -9 C28 2 8 18 -1 10 C-7 3 -9 14 -14 8 Z',
    gradient(ctx, -16, -10, 13, 10, '#c76b48', '#8d4934'), '#643724', 1.4);
  shape(ctx, split ? 'M-2 -5 Q-8 0 -1 6 L4 9' : 'M-4 -1 Q3 0 5 5', null, '#f7c18d', 2.4);
  ctx.restore();
}

function growthPot(ctx, x, canvasState) {
  const { progress: p, wet, ready, light, sprouting } = canvasState;
  const center = x + 140;
  const soil = 212;
  const top = 51;
  rounded(ctx, x, 47, 280, 261, 14,
    gradient(ctx, x, top, x + 248, 303, light ? '#edf7e6' : '#dce4e3', light ? '#fff4d6' : '#a8bec5'), '#aacbb6');
  if (!light) {
    ellipse(ctx, x + 47, 85, 18, 18, '#faf0c8');
    ellipse(ctx, x + 55, 79, 15, 15, '#dbe4e1');
  } else {
    sun(ctx, x + 48, 85, 17);
  }
  if (sprouting && !ready) {
    tag(ctx, '낮은 온도', x + 153, 76, 109, '#346678', '#eaf4f6');
  }
  const pot = new Path2D('M-91 0 H91 L77 72 Q75 81 67 81 H-67 Q-76 81 -77 72 Z');
  ctx.save();
  ctx.translate(center, soil);
  shape(ctx, pot, gradient(ctx, -91, 0, 80, 72, '#bf8261', '#f0b78a', '#aa6b53'), '#985f4d', 2);
  ctx.clip(pot);
  rounded(ctx, -84, 6, 168, 69, 5, wet ? '#89634b' : '#b88a61');
  for (let i = 0; i < 50; i++) {
    const sx = (i * 37 % 162) - 80;
    const sy = 9 + (i * 23 % 64);
    ellipse(ctx, sx, sy, 1.5 + i % 3, 1.1 + i % 2, i % 3 === 0 ? '#f2c79488' : '#523f365a');
  }
  if (wet) {
    for (let i = 0; i < 4; i++) particle(ctx, -64 + i * 42, 18 + ((p * 38 + i * 12) % 42), 3.4, colors.water);
  }
  ctx.restore();
  shape(ctx, 'M' + (center - 91) + ' ' + soil + ' h182', null, wet ? '#775841' : '#a07750', 3);

  const root = sprouting ? clamp((p - .22) / .64) * (wet ? ready ? 1 : .28 : 0) : .25 + p * (wet ? .62 : .04);
  rootSystem(ctx, center + 2, soil + 17, root * 52);
  if (sprouting) {
    seed(ctx, center, soil + 14, .88 + (wet ? p * .42 : 0), root > .16);
  }
  const shoot = sprouting ? wet && ready ? ease(clamp((p - .49) / .51)) : 0 : .24 + (wet ? light ? .76 : .46 : .24) * ease(p);
  if (shoot > .025) {
    const wilt = !sprouting && !wet ? ease(p) : 0;
    const pale = !sprouting && !light ? p : 0;
    const height = shoot * (sprouting ? 105 : 139);
    const bend = 8 + 41 * wilt - 8 * pale;
    const topX = center + bend;
    const topY = soil - height + 38 * wilt;
    const stalk = pale > .35 ? '#9caa57' : '#4a8252';
    shape(ctx, 'M' + center + ' ' + (soil + 12) + ' Q' + (center - 7) + ' ' + (soil - height * .62) + ' ' + topX + ' ' + topY,
      null, stalk, sprouting ? 4.9 : 5.8);
    const green = pale > .37 ? '#c1bf72' : wilt > .58 ? '#769062' : '#69a568';
    const scale = Math.max(.13, shoot * (.69 - .34 * pale - .15 * wilt));
    drawLeaf(ctx, topX, topY + 4, scale, -.34 + 1.3 * wilt, green);
    drawLeaf(ctx, topX, topY + 5, scale * .87, 3.38 - .90 * wilt, pale > .37 ? '#d7cf88' : '#4e9660');
    if (!sprouting && shoot > .49 && pale < .35 && wilt < .4) {
      drawLeaf(ctx, topX - 8, topY + height * .43, scale * .83, 3.23, '#709a55');
      drawLeaf(ctx, topX - 8, topY + height * .44, scale * .62, -.03, '#86b36c');
    }
  }
}

function growth(ctx, mode, p, condition) {
  const sprouting = mode === 'sprout';
  const modeState = { progress: p, wet: true, ready: true, light: true, sprouting };
  growthPot(ctx, 22, modeState);
  growthPot(ctx, 318, {
    ...modeState, wet: condition.water === 'yes',
    ready: condition.temperature !== 'cold', light: condition.light !== 'dark',
  });
  tag(ctx, '기준 화분', 103, 23, 118);
  tag(ctx, '비교 화분', 399, 23, 118);
}

const photoRoutes = [
  { name: 'carbon', points: [[55, 162], [120, 162], [182, 162], [235, 181], [310, 186]] },
  { name: 'water', points: [[122, 256], [172, 256], [210, 247], [244, 203], [287, 178], [320, 159]] },
  { name: 'oxygen', points: [[355, 153], [310, 186], [397, 142], [445, 110], [490, 102], [555, 102]] },
  { name: 'sugar', points: [[387, 145], [430, 165], [482, 215], [536, 232], [575, 232]] },
];

function photosynthesis(ctx, p, light) {
  ctx.fillStyle = gradient(ctx, 0, 12, 600, 315, light ? '#eef7df' : '#526c80', light ? '#fcf5d8' : '#9cabb2');
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  if (light) {
    sun(ctx, 273, 61, 24);
    for (const end of [[304, 96], [331, 121], [358, 118]]) {
      arrow(ctx, [285, 76], end, '#e1ad49', 2.2);
    }
  } else {
    ellipse(ctx, 273, 59, 23, 23, '#fff1c5');
    ellipse(ctx, 284, 50, 20, 20, '#718694');
  }
  drawLeaf(ctx, 214, 215, 3.13, -.07, light ? '#68a06c' : '#4b7765');
  shape(ctx, 'M190 233 Q214 211 232 207', null, '#467a5a', 6);
  const stoma = [310, 186];
  ellipse(ctx, stoma[0] - 6, stoma[1], 9, 12, '#afd395', '#3d7757', 1, -.26);
  ellipse(ctx, stoma[0] + 6, stoma[1], 9, 12, '#afd395', '#3d7757', 1, .26);
  ellipse(ctx, stoma[0], stoma[1], light ? 3.1 : 1.6, 8.3, '#3a664e');
  line(ctx, [[310, 200], [319, 233], [354, 233]], '#2e6558', 1.8);
  tag(ctx, '기공', 354, 233, 59, '#315b51');
  for (let i = 0; i < photoRoutes.length; i++) {
    const { name, points } = photoRoutes[i];
    const color = light ? colors[name] : '#d6dfd867';
    ctx.save();
    ctx.setLineDash(light ? [] : [5, 5]);
    line(ctx, points, color, 2.7);
    ctx.restore();
    arrow(ctx, points.at(-2), points.at(-1), color, 2.7);
    if (light) {
      for (let d = 0; d < 3; d++) follow(ctx, points, (p * 1.15 + d / 3 + i * .12) % 1, colors[name], 4.5);
    }
  }
  tag(ctx, light ? '빛 에너지' : '빛 없음', 126, 36, 110, colors.sun);
  tag(ctx, '공기의 이산화 탄소', 13, 128, 179, colors.carbon);
  tag(ctx, '뿌리에서 온 물', 15, 277, 152, colors.water);
  tag(ctx, '산소 → 공기', 458, 64, 130, colors.oxygen);
  tag(ctx, '당 → 줄기·뿌리', 447, 271, 150, colors.sugar);
}

const branch = 'M170 270 C163 220 167 174 157 135 C144 114 123 91 85 76 Q125 81 153 107 Q154 81 141 57 Q169 85 171 129 C190 112 211 99 247 79 Q232 100 208 112 Q181 129 178 150 Q180 191 183 213 C192 181 222 161 270 148 Q252 163 227 177 Q200 193 190 222 L197 269 Z';
const fallColors = ['#da9b3e', '#cb7740', '#c95748', '#eac056', '#b75e3c'];

function blendColor(from, to, p) {
  const start = Number.parseInt(from.slice(1), 16);
  const end = Number.parseInt(to.slice(1), 16);
  return 'rgb(' + [16, 8, 0].map(shift => Math.round(mix((start >> shift) & 255, (end >> shift) & 255, p))).join(',') + ')';
}

const canopy = Array.from({ length: 89 }, (_, i) => {
  const angle = i * 2.4;
  const ring = Math.sqrt((i + 1) / 89);
  return {
    x: 170 + Math.cos(angle) * 128 * ring,
    y: 125 + Math.sin(angle) * 89 * ring,
    turn: Math.sin(i * .96) * 1.95,
    size: .32 + (i * 7 % 13) / 40,
    hue: i % fallColors.length,
  };
});

function branchJoint(ctx, phase, p) {
  const region = phase === 2;
  const detach = phase === 3 ? ease(clamp((p - .22) / .68)) : 0;
  const joint = phase === 2 ? ease(p) : 1;
  shape(ctx, 'M365 129 Q398 147 438 152 L438 190 Q393 191 365 220 Z',
    gradient(ctx, 371, 144, 438, 197, '#aa7552', '#dfb381', '#8d624d'), '#865539', 1.7);
  const end = 443 + detach * 42;
  const tilt = detach * 53;
  shape(ctx, 'M' + end + ' ' + (155 + tilt) + ' Q' + (end + 37) + ' ' + (158 + tilt) + ' ' + (end + 77) + ' ' + (137 + tilt)
    + ' L' + (end + 81) + ' ' + (151 + tilt) + ' Q' + (end + 40) + ' ' + (171 + tilt) + ' ' + end + ' ' + (185 + tilt) + ' Z', '#e4b47c', '#9d6a41', 1.6);
  drawLeaf(ctx, end + 75, 145 + tilt, .78, 1.31 + 1.5 * detach, '#d77f40', true);
  line(ctx, [[374, 178], [413, 172], [436, 173]], '#ead4a0', 2);
  line(ctx, [[end + 2, 172 + tilt], [end + 32, 164 + tilt], [end + 65, 151 + tilt]], '#f6db9d', 2);
  if (joint > .05) {
    line(ctx, [[438, 155], [438, 186]], '#844b3b', 2 + joint * 5);
    if (detach < .08) {
      ctx.save();
      ctx.setLineDash([3, 4]);
      line(ctx, [[444, 153], [444, 187]], '#913d39', 2.2 + joint);
      ctx.restore();
    }
  }
  if (region && p < .88) {
    for (let i = 0; i < 4; i++) follow(ctx, [[515, 151], [478, 165], [438, 172], [408, 173], [379, 180]], (p * .82 + i / 4) % 1, colors.nutrient, 4);
  }
  if (region) {
    arrow(ctx, [470, 109], [445, 155], '#91453c', 2);
    tag(ctx, '떨켜', 451, 92, 65, '#87423d');
    tag(ctx, '양분이 가지로 이동', 367, 263, 224, '#895724');
  } else {
    arrow(ctx, [459, 109], [437, 153], '#86503e', 2);
    tag(ctx, '남은 보호층', 409, 89, 132, '#854a35');
    tag(ctx, '잎자루가 떨어짐', 380, 275, 213, '#905335');
  }
}

function autumn(ctx, phase, p) {
  let shade = phase >= 2 ? 1 : phase === 1 ? ease(p) : p * .15;
  const drop = phase === 3 ? ease(p) : 0;
  ctx.fillStyle = gradient(ctx, 0, 0, 619, 324, '#e8f5e5', '#f6ead3');
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  shape(ctx, 'M0 250 Q95 215 201 258 Q279 212 346 236 L346 325 H0 Z', '#d9d5a6');
  shape(ctx, 'M0 273 Q83 259 142 270 Q249 258 345 275 V325 H0 Z', '#c4bd87');
  ellipse(ctx, 173, 274, 61, 8, '#80694834');
  shape(ctx, branch, gradient(ctx, 137, 124, 207, 270, '#8f664d', '#bd9264', '#73553f'), '#795338', 1.7);
  shape(ctx, 'M174 259 Q169 213 174 161 Q172 138 161 119 M181 253 Q182 234 181 216', null, '#e8b2788f', 2.5);

  for (let i = 0; i < canopy.length; i++) {
    const leaf = canopy[i];
    const leavesOnBranch = phase !== 3 || drop < (i * 29 % 93) / 116 + .15;
    const from = ['#7eb176', '#5f975e', '#80a761'][i % 3];
    const color = blendColor(from, fallColors[leaf.hue], shade);
    if (leavesOnBranch) drawLeaf(ctx, leaf.x, leaf.y, leaf.size, leaf.turn, color, true);
    else if (i % 4 === 0) {
      const fallen = clamp((drop - (i * 29 % 93) / 120) * 1.55);
      const x = leaf.x + 24 * Math.sin(fallen * 4 + i);
      const y = mix(leaf.y, 280 + (i % 3) * 6, fallen);
      drawLeaf(ctx, x, y, leaf.size * .91, leaf.turn + fallen * 5.5, color, true);
    }
  }

  rounded(ctx, 352, 14, 252, 295, 13, '#fff8e8e8', '#d6bf9c');
  if (phase < 2) {
    if (phase === 0) {
      tag(ctx, '하루 중 밝은 시간', 369, 44, 217);
      shape(ctx, 'M377 161 Q478 38 582 161', null, '#dcc086', 2);
      line(ctx, [[377, 161], [582, 161]], '#b7a07c', 2);
      const x = mix(438, 528, p);
      const height = 110 - 28 * p + 12 * Math.sin(p * Math.PI);
      sun(ctx, x, height, 20);
      const brightWidth = mix(164, 94, p);
      rounded(ctx, 379, 198, 198, 19, 8, '#607083');
      rounded(ctx, 379 + (198 - brightWidth) / 2, 198, brightWidth, 19, 8, '#f1bb5d');
      tag(ctx, '낮이 짧아지고 서늘해짐', 365, 263, 226, '#7f572d');
    } else {
      drawLeaf(ctx, 477, 126, 1.54, .08, blendColor('#7fac61', '#d9944f', shade), true);
      tag(ctx, '잎 속 색소', 397, 36, 169);
      const bars = [
        ['엽록소', '#5b9b65', mix(98, 16, shade)],
        ['노랑·주황', '#d8a43f', 73],
        ['붉은 색소', '#b65a51', mix(6, 67, shade)],
      ];
      bars.forEach(([label, color, width], index) => {
        const y = 183 + 36 * index;
        text(ctx, label, 368, y, ink, 17);
        rounded(ctx, 482, y - 7, 102, 14, 5, '#eddfc6');
        rounded(ctx, 482, y - 7, width, 14, 5, color);
      });
    }
  } else {
    tag(ctx, '가지와 잎자루 확대', 366, 45, 225);
    branchJoint(ctx, phase, p);
  }
}

export function plantPainter(canvas, mode, phase) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  return (progress, conditions) => {
    prepare(ctx, WIDTH, HEIGHT);
    ctx.fillStyle = '#e6f1e6';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    if (mode === 'autumn') autumn(ctx, phase, progress);
    else if (mode === 'photosynthesis') photosynthesis(ctx, progress, conditions.light === 'bright');
    else growth(ctx, mode, progress, conditions);
  };
}
