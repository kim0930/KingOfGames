import { arrow, clamp, ease, ellipse, follow, gradient, line, mix, particle, prepare, rounded, shape, text } from './biology-canvas.js';
import { palette } from './biology-digestion-art.js';

const WIDTH = 360;
const HEIGHT = 212;
const pinkWall = '#cf8587';
const flesh = '#f1b8ac';
const lumen = '#fff3dc';

function plate(ctx, label, x, y, w, color = palette.ink) {
  rounded(ctx, x, y - 10, w, 20, 6, '#fffdf1f2');
  text(ctx, label, x + w / 2, y, color, 12, 'center');
}

function drop(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 8, size / 8);
  shape(ctx, 'M0 -8 C-1 -4 -6 0 -6 3 C-6 9 6 9 6 3 C6 0 1 -4 0 -8 Z', color, '#ffffffb2');
  ctx.restore();
}

function mouth(ctx, p) {
  const shutting = Math.pow(Math.sin(p * Math.PI * 4), 2) * (1 - clamp((p - .75) / .25));
  const lowerY = 123 - 24 * shutting;
  shape(ctx, 'M15 63 C57 39 93 40 140 44 C199 45 276 58 330 54 L344 164 C302 156 264 162 221 173 L98 171 C58 168 34 156 15 144 Z',
    '#f4cfb6', '#c18778', 2);
  const cavity = new Path2D();
  cavity.moveTo(34, 94);
  cavity.bezierCurveTo(59, 58, 125, 53, 207, 70);
  cavity.bezierCurveTo(247, 79, 282, 87, 317, 121);
  cavity.bezierCurveTo(267, 126, 207, lowerY + 24, 163, lowerY + 34);
  cavity.bezierCurveTo(96, lowerY + 36, 52, lowerY + 19, 34, 94);
  shape(ctx, cavity, '#843f58', '#aa6373', 3);
  ellipse(ctx, 147, lowerY + 19, 91, 12, '#d6818d');
  shape(ctx, 'M258 54 C266 39 287 36 303 48 C317 60 303 70 288 70 C274 71 254 68 258 54 Z', '#ed9fa8', '#bd697c');
  line(ctx, [[279, 64], [260, 81], [238, 85]], '#7eaec1', 3);
  for (let i = 0; i < 6; i++) {
    const x = 57 + i * 23;
    const bend = Math.abs(i - 2.4) * 1.4;
    rounded(ctx, x, 68 + bend, 20, 24, 5, '#fff9e8', '#debca7');
    rounded(ctx, x + 3, lowerY - bend, 20, 21, 5, '#fff9e8', '#debca7');
  }

  const broken = clamp((p - .19) / .55);
  if (p < .28) {
    ctx.save();
    ctx.globalAlpha = 1 - clamp((p - .16) / .12);
    rounded(ctx, 149, 100 - 10 * shutting, 30, 20 - 5 * shutting, 4, '#e0a359', '#f6d099');
    ctx.restore();
  }
  if (p >= .18) {
    for (let i = 0; i < 9; i++) {
      const gathered = ease(clamp((p - .74) / .26));
      const x = mix(164 + Math.cos(i * 2.17) * broken * 31, 263 + (i % 3) * 4, gathered);
      const y = mix(106 - 8 * shutting + Math.sin(i * 2.11) * broken * 12, 118 + (i % 4) * 2, gathered);
      particle(ctx, x, y, mix(7, 3, broken), i % 3 ? '#ecad5d' : '#bc722d');
    }
  }
  for (let i = 0; i < 4; i++) {
    const t = clamp((p - .13 - i * .12) / .32);
    if (t > 0 && t < 1) drop(ctx, mix(240, 175 + i * 11, t), mix(83, 110, ease(t)), 5, palette.saliva);
  }
  plate(ctx, '이빨', 48, 30, 49);
  arrow(ctx, [73, 45], [84, 69], '#9d695d');
  plate(ctx, '침샘 → 침', 238, 26, 89, '#256581');
  plate(ctx, '씹을수록 작은 조각', 36, 193, 131, '#8b541d');
  plate(ctx, '혀가 뒤로 밀어요', 222, 193, 111, '#8c4761');
}

function esophagus(ctx, progress) {
  const p = ease(progress);
  const y = mix(48, 171, p);
  const center = s => 183 + 10 * Math.sin((s - 29) / 53);
  const path = new Path2D();
  const inward = s => 25 - 15 * Math.exp(-((s - Math.max(30, y - 25)) ** 2) / 130);
  path.moveTo(center(27) - inward(27), 27);
  for (let s = 29; s <= 180; s += 2) path.lineTo(center(s) - inward(s), s);
  for (let s = 180; s >= 27; s -= 2) path.lineTo(center(s) + inward(s), s);
  path.closePath();
  ctx.save();
  ctx.lineWidth = 1.5;
  shape(ctx, path, lumen, pinkWall, 11);
  shape(ctx, path, null, '#e6a59e', 5);
  for (let s = 36; s <= 169; s += 12) {
    line(ctx, [[center(s) - inward(s) - 3, s + 3], [center(s) - inward(s) + 3, s]], '#a34d61', 2);
    line(ctx, [[center(s) + inward(s) + 3, s + 3], [center(s) + inward(s) - 3, s]], '#a34d61', 2);
  }
  ctx.restore();
  ellipse(ctx, center(y), y, 11, 14, '#d28a47', '#fff0cc', 1.4);
  for (let i = 0; i < 4; i++) particle(ctx, center(y) - 4 + (i % 2) * 7, y - 5 + Math.floor(i / 2) * 9, 3, '#e7a559');
  const wave = Math.max(32, y - 25);
  arrow(ctx, [center(wave) - 47, wave], [center(wave) - 14, wave], '#a94b68', 2.3);
  arrow(ctx, [center(wave) + 47, wave], [center(wave) + 14, wave], '#a94b68', 2.3);
  plate(ctx, '근육이 조여요', 11, wave, 96, '#9a4661');
  arrow(ctx, [287, 66], [287, 149], palette.food, 2.7);
  plate(ctx, '위 쪽으로', 264, 170, 74, '#865025');
}

const stomachWall = 'M164 21 C166 39 162 52 180 56 C202 33 261 40 277 74 C304 136 231 187 167 174 C140 169 118 155 96 171 L90 151 C105 137 124 136 140 142 C171 153 201 146 207 123 C214 97 174 93 157 74 C145 57 152 43 142 23 Z';
const stomachInside = 'M159 33 C156 59 167 80 188 85 C210 90 229 108 221 130 C208 163 166 163 138 152 Q116 145 100 158 Q113 151 135 164 C184 190 261 151 271 106 C284 49 221 38 178 66 Q160 61 159 33 Z';

function stomach(ctx, p) {
  shape(ctx, stomachWall, gradient(ctx, 124, 57, 249, 173, '#f1b995', '#dd8c88'), '#ad6071', 3);
  const inside = new Path2D(stomachInside);
  ctx.save();
  ctx.clip(inside);
  ctx.fillStyle = lumen;
  ctx.fillRect(85, 28, 213, 152);
  const fluid = new Path2D();
  fluid.moveTo(100, 132);
  for (let x = 100; x <= 284; x += 4) {
    fluid.lineTo(x, 131 - 19 * p + Math.sin(x / 17 + p * 20) * (4 + 5 * p));
  }
  fluid.lineTo(284, 185);
  fluid.lineTo(100, 185);
  fluid.closePath();
  shape(ctx, fluid, gradient(ctx, 126, 110, 256, 159, '#dcb083', '#bc778c'));
  for (let i = 0; i < 13; i++) {
    const phase = (i / 13 + p * .61) * Math.PI * 2;
    const x = 212 + Math.cos(phase) * (34 + (i % 3) * 7);
    const y = 120 + Math.sin(phase) * 23 + (i % 4 - 1) * 4;
    particle(ctx, x, y, mix(7, 2.2, p) * (i % 2 ? 1 : .75), i % 3 ? '#db8b38' : '#f4c278');
  }
  for (let i = 0; i < 5; i++) {
    const t = (p * 1.7 + i / 5) % 1;
    drop(ctx, 204 + i * 14 + 6 * t, 55 + 53 * t, 5, palette.acid);
  }
  ctx.restore();
  shape(ctx, inside, null, '#b86b79', 2);
  shape(ctx, 'M265 62 Q295 105 268 140 M197 180 Q162 183 145 177', null, '#a3455d', 2);
  arrow(ctx, [280, 129], [267, 142], '#a3455d', 1.8);
  arrow(ctx, [156, 181], [145, 177], '#a3455d', 1.8);
  plate(ctx, '위산·소화 효소', 232, 29, 112, '#6a4384');
  arrow(ctx, [251, 41], [244, 61], palette.acid, 1.7);
  plate(ctx, '위 근육이 섞어요', 17, 86, 113, '#9a4661');
  plate(ctx, '걸쭉해진 음식', 106, 198, 123, '#8b541d');
}

function intestinalDigestion(ctx, p) {
  const channel = 'M21 126 C75 106 118 125 178 123 C217 123 257 98 335 116 L335 182 C266 170 228 188 175 189 C103 193 65 175 21 190 Z';
  shape(ctx, channel, '#fff0d6', '#d38b77', 3);
  shape(ctx, 'M41 42 C60 27 89 28 121 43 C137 49 153 48 160 60 C155 70 125 77 104 77 C81 77 61 83 44 71 Z',
    '#a9645b', '#894e4a', 2);
  shape(ctx, 'M109 72 Q118 67 121 75 Q125 88 114 92 Q104 91 109 72 Z', '#7baa62', '#568440', 2);
  shape(ctx, 'M198 58 C221 36 256 41 277 46 Q303 39 322 53 C323 66 296 72 268 76 C235 78 213 84 198 78 Z',
    '#edbe77', '#bc9356', 2);
  const bile = [[115, 89], [115, 103], [130, 115], [139, 130], [150, 147]];
  const juice = [[251, 68], [231, 78], [216, 89], [198, 113], [183, 145]];
  line(ctx, bile, '#8ba86d', 4);
  line(ctx, juice, '#72a9a0', 4);
  follow(ctx, bile, (p * 1.4) % 1, palette.bile, 5);
  follow(ctx, juice, (p * 1.4 + .33) % 1, palette.enzyme, 5);
  const broken = ease(clamp((p - .22) / .72));
  for (let i = 0; i < 10; i++) {
    let x = mix(58 + i * 3, 225 + (i % 5) * 19, broken);
    const y = mix(153 + Math.cos(i) * 4, 140 + Math.sin(i * 1.7) * 18, broken);
    if (i < 2) x += p * 11;
    particle(ctx, x, y, mix(i % 2 ? 9 : 7, 3.3, broken), i % 3 ? palette.food : '#cc9436');
  }
  plate(ctx, '간·쓸개', 42, 19, 75);
  plate(ctx, '이자', 227, 22, 56);
  plate(ctx, '쓸개즙', 40, 104, 68, '#4c7546');
  plate(ctx, '이자액', 234, 92, 72, '#276d65');
  arrow(ctx, [144, 199], [208, 199], '#a66026');
  plate(ctx, '작은창자', 263, 197, 80);
}

function absorption(ctx, p) {
  const start = 35;
  shape(ctx, 'M23 59 Q176 29 337 58 L337 164 Q195 191 23 165 Z', '#fff1d7', '#dfaa90', 2);
  for (let i = 0; i < 6; i++) {
    const x = start + i * 48;
    ctx.save();
    ctx.translate(x, 0);
    shape(ctx, 'M0 166 Q14 138 16 111 Q17 80 25 76 Q34 75 36 103 Q38 134 51 167 Z',
      gradient(ctx, 7, 84, 44, 154, '#f3bca7', '#e49391'), '#c57680', 1.8);
    shape(ctx, 'M17 168 Q16 140 22 115 L25 88 Q30 89 30 113 Q32 143 38 165', null, '#ba4a6c', 2.5);
    shape(ctx, 'M26 160 Q24 133 27 102', null, '#669c77', 2);
    ctx.restore();
  }
  shape(ctx, 'M25 170 Q165 178 332 166', null, '#bc496c', 7);
  shape(ctx, 'M31 179 Q164 189 328 177', null, '#72a184', 4);
  for (let i = 0; i < 8; i++) {
    const x = 57 + (i % 6) * 48;
    const t = clamp((p - i * .055) / .58);
    const y = mix(47 + i % 3 * 7, 169, ease(t));
    particle(ctx, x + Math.max(0, p - .57 - i * .045) * 37, y, 4.2, t > .30 ? palette.nutrient : palette.food);
  }
  const t = clamp((p - .24) / .66);
  follow(ctx, [[220, 50], [202, 74], [204, 118], [205, 153], [209, 180], [240, 177]], t, '#418764', 3.7);
  plate(ctx, '작게 분해된 양분', 14, 24, 121, '#8b541d');
  plate(ctx, '융털', 279, 44, 60, '#9b4b62');
  arrow(ctx, [310, 57], [299, 83], '#a84f67', 1.7);
  plate(ctx, '양분 → 혈액', 20, 199, 105, '#a53c62');
  plate(ctx, '지방 일부 → 림프', 205, 198, 140, '#397359');
}

function colon(ctx, p) {
  shape(ctx, 'M21 74 Q101 54 175 68 Q242 80 338 62 L338 148 Q263 163 192 150 Q102 136 21 156 Z',
    gradient(ctx, 10, 60, 340, 161, '#efbab0', '#dc9290'), '#b26b78', 2);
  shape(ctx, 'M22 94 Q101 78 175 88 Q249 99 338 83 L338 127 Q259 140 192 131 Q101 116 22 137 Z', '#fce6ca');
  for (let i = 0; i < 9; i++) {
    const x = 42 + i * 33;
    line(ctx, [[x, 77 + (i % 3) * 2], [x + 5, 88]], '#bf788e', 2);
    line(ctx, [[x, 143 - (i % 3) * 2], [x - 3, 133]], '#bf788e', 2);
  }
  const x = mix(51, 285, ease(p));
  const color = p < .5 ? '#af7552' : palette.stool;
  for (let i = 0; i < 7; i++) {
    const spread = mix(22, 12, p);
    ellipse(ctx, x + Math.cos(i * 2.4) * spread, 108 + Math.sin(i * 2.24) * spread * .56,
      mix(9, 6, p), mix(8, 5, p), color);
  }
  shape(ctx, 'M31 43 Q169 27 326 43', null, '#3f839d', 6);
  for (let i = 0; i < 5; i++) {
    const t = clamp((p - i * .09) / .45);
    if (t <= 0) continue;
    const from = Math.min(313, x - 4 + i * 12);
    drop(ctx, from, mix(104, 42, ease(t)), 5, palette.water);
  }
  plate(ctx, '물 → 혈액', 246, 20, 92, '#226a86');
  plate(ctx, '남은 찌꺼기', 23, 184, 105, '#895333');
  arrow(ctx, [133, 184], [214, 184], '#955c39', 2);
  plate(ctx, '단단해진 대변', 224, 184, 118, '#895333');
}

function defecation(ctx, p) {
  shape(ctx, 'M29 44 C153 39 210 55 213 94 C217 118 196 126 195 152 L193 170 L159 170 L158 152 C155 127 153 116 158 98 C161 80 125 75 33 77 Z',
    '#e4a4a1', '#af6f82', 3);
  shape(ctx, 'M33 53 C123 48 194 59 197 94 C202 118 182 129 182 151 L181 171 L172 170 L172 148 C169 129 168 113 171 96 C176 72 120 64 33 67 Z',
    '#fbe3cf');
  ellipse(ctx, 176, 163, 22, 5.5, null, '#aa536a', 2.2);
  const route = [[50, 60], [97, 60], [141, 65], [172, 76], [184, 97], [179, 119], [175, 145], [175, 170], [175, 190]];
  follow(ctx, route, ease(p), palette.stool, 9);
  follow(ctx, route, Math.max(0, ease(p) - .047), '#a66f4a', 6);
  plate(ctx, '큰창자', 26, 26, 67);
  plate(ctx, '직장에 잠시 저장', 220, 115, 127, '#8d4b61');
  arrow(ctx, [223, 117], [196, 126], '#90556d', 1.9);
  plate(ctx, '항문을 지나 몸 밖으로', 211, 179, 141, '#8b541d');
  arrow(ctx, [177, 173], [177, 199], '#a76134', 2.2);
}

function urination(ctx, p) {
  const kidney = 'M112 37 C78 27 66 54 72 78 C75 102 91 117 105 103 C118 92 104 83 113 76 C129 64 129 49 112 37 Z';
  shape(ctx, 'M51 63 H96 M50 68 H100 M311 63 H264 M311 68 H260', null, '#bd5675', 4);
  shape(ctx, kidney, '#b9758f', '#96566e', 2.5);
  ctx.save();
  ctx.translate(360, 0);
  ctx.scale(-1, 1);
  shape(ctx, kidney, '#b9758f', '#96566e', 2.5);
  ctx.restore();
  const left = [[100, 68], [111, 83], [127, 104], [134, 125], [146, 150], [171, 162]];
  const right = left.map(([x, y]) => [360 - x, y]);
  for (const route of [left, right]) {
    line(ctx, route, '#b58254', 9);
    line(ctx, route, '#f6d898', 5);
    if (p < .30) follow(ctx, [[route === left ? 45 : 315, 65], [route === left ? 82 : 278, 66], route[0]], p / .30, palette.nutrient, 4.7);
    if (p >= .30) follow(ctx, route, clamp((p - .30) / .47), palette.urine, 5);
  }
  shape(ctx, 'M150 145 Q181 129 210 145 Q217 169 202 184 Q181 196 160 184 Q146 168 150 145 Z', '#e4b180', '#a96f53', 2.5);
  if (p > .55) {
    shape(ctx, 'M155 162 Q176 158 205 158 Q203 184 180 186 Q161 183 155 162 Z', '#f4cd6d');
  }
  line(ctx, [[180, 188], [180, 207]], '#b68151', 6);
  if (p > .82) drop(ctx, 180, mix(187, 207, clamp((p - .82) / .18)), 6, palette.urine);
  plate(ctx, '혈액 → 콩팥', 17, 24, 110, '#a33f65');
  plate(ctx, '요관', 244, 120, 62, '#8f6319');
  arrow(ctx, [248, 133], [226, 130], '#a8772f', 1.6);
  plate(ctx, '방광', 70, 173, 65, '#936718');
  plate(ctx, '요도를 지나 배출', 218, 194, 125, '#936718');
}

const scenes = [mouth, esophagus, stomach, intestinalDigestion, absorption, colon, defecation, urination];

export function detailPainter(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  return (stage, progress) => {
    prepare(ctx, WIDTH, HEIGHT);
    ctx.fillStyle = gradient(ctx, 16, 16, WIDTH, HEIGHT, '#fff9e8', '#f6e9dd');
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = '#ae7c5920';
    for (let y = 13; y < HEIGHT; y += 17) {
      for (let x = 12; x < WIDTH; x += 17) ctx.fillRect(x, y, 1, 1);
    }
    scenes[stage](ctx, progress);
  };
}
