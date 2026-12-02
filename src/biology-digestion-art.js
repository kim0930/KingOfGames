import { ellipse, follow, gradient, line, mix, paint, prepare, rounded, shape, text } from './biology-canvas.js';

const BODY_WIDTH = 400;
const BODY_HEIGHT = 500;

export const palette = {
  ink: '#264746', food: '#dc791f', nutrient: '#ce3e63', water: '#1489ad', stool: '#885334',
  urine: '#b37a13', saliva: '#61bfdf', acid: '#8258ae', bile: '#57934b', enzyme: '#2e9896',
};
const silhouette = 'M 179 122 C 179 115 177 109 168 103 C 156 95 149 87 150 68 C 147 60 150 55 155 49 C 158 29 168 12 189 9 C 217 4 242 18 246 42 C 250 60 246 85 232 102 C 226 111 228 122 235 130 C 244 140 264 143 288 153 C 308 161 316 177 320 207 L 329 286 L 333 334 C 333 343 320 346 316 336 L 300 281 L 285 224 C 282 219 278 220 279 228 C 278 263 275 292 279 319 C 282 346 295 383 293 420 L 289 475 Q 200 496 112 475 L 108 420 C 107 381 120 349 122 319 C 125 289 118 259 120 228 C 120 221 116 219 114 224 L 100 281 L 84 336 C 81 346 66 343 67 333 L 71 287 L 79 207 C 83 178 94 161 113 153 C 137 144 158 140 168 132 Z';
const paths = {
  mouth: 'M152 72 C159 64 182 66 187 72 Q194 81 198 96 L192 105 Q184 87 168 85 Q155 84 152 81 Z',
  esophagus: 'M193 90 C194 128 199 176 212 212 C214 217 218 221 225 223',
  stomach: 'M214 211 C219 209 223 218 230 218 C246 207 269 211 277 226 C292 253 276 276 254 281 C240 285 228 276 220 279 C210 286 204 285 198 280 L197 270 C203 266 208 263 224 265 C239 260 238 242 226 234 C218 230 213 222 214 211 Z',
  liver: 'M132 212 C139 185 167 181 188 187 C202 191 221 195 229 205 C225 218 208 223 188 230 C173 235 154 241 135 231 Q127 224 132 212 Z',
  gall: 'M175 225 C166 231 166 246 172 251 C179 257 185 248 183 242 Q182 234 180 226 Z',
  pancreas: 'M189 274 C195 265 214 268 227 263 C243 257 259 257 265 263 C268 271 250 278 233 281 C212 288 196 288 189 281 Z',
  duodenum: 'M199 275 C184 276 179 293 192 299 C199 302 207 301 203 309 C199 315 188 312 178 316',
  small: 'M178 316 C167 316 151 320 155 329 C160 340 245 318 245 331 C245 345 153 340 154 354 C156 368 252 344 248 361 C245 376 158 364 158 377 C158 391 249 372 247 386 C246 402 184 392 170 397 Q158 401 139 396',
  colon: 'M139 397 C126 399 125 388 127 379 L127 323 Q124 306 143 305 C184 301 226 306 252 304 Q271 302 271 322 L269 393 Q270 417 252 422 C234 426 219 416 210 432',
  exit: 'M210 432 C208 440 210 452 206 464 L206 479',
  rightKidney: 'M153 241 C140 233 129 243 127 256 C124 271 129 289 139 293 C150 298 156 288 154 281 C149 274 145 269 151 263 C158 256 162 246 153 241 Z',
  leftKidney: 'M242 235 C255 226 268 237 269 252 C271 267 266 284 255 289 C245 294 240 285 244 276 C251 269 251 265 245 259 C236 251 235 241 242 235 Z',
  rightUreter: 'M150 267 C157 275 157 312 173 363 Q180 392 192 423',
  leftUreter: 'M247 263 C240 277 240 319 229 361 Q222 394 211 423',
  bladder: 'M180 413 C183 402 218 402 223 414 C230 431 219 446 203 447 C186 446 176 433 180 413 Z',
  urethra: 'M203 445 L203 459 Q202 469 202 476',
};
let anatomyPaths;

const route = {
  mouth: [[156, 76], [173, 77], [181, 78], [188, 87], [194, 98]],
  esophagus: [[194, 99], [194, 117], [196, 140], [199, 164], [204, 185], [211, 207], [224, 224]],
  stomach: [[224, 224], [247, 223], [263, 235], [266, 251], [253, 269], [228, 272], [203, 275]],
  duodenum: [[204, 275], [189, 278], [185, 286], [192, 298], [203, 302], [203, 309], [177, 316]],
  small: [[175, 317], [156, 325], [173, 331], [237, 326], [244, 333], [203, 342], [155, 351], [170, 357],
    [228, 352], [247, 359], [219, 367], [174, 372], [158, 378], [194, 380], [246, 383], [228, 392], [162, 399], [139, 396]],
  colon: [[139, 395], [128, 393], [127, 368], [127, 342], [128, 315], [141, 306], [181, 304], [217, 305],
    [259, 305], [270, 319], [270, 359], [269, 391], [263, 415], [245, 423], [224, 423], [209, 436]],
  exit: [[210, 431], [209, 445], [207, 459], [206, 476], [206, 485]],
  urine: [[150, 267], [157, 282], [160, 312], [169, 347], [176, 376], [189, 411], [201, 430], [203, 449], [202, 476]],
  otherUrine: [[247, 263], [241, 279], [237, 318], [232, 349], [222, 389], [212, 419], [203, 431]],
  blood: [[238, 344], [254, 339], [281, 330], [294, 319], [305, 304], [314, 290]],
};

const styles = {
  mouth: ['#cc7181', '#9e4257'],
  stomach: ['#e89981', '#af5361'],
  liver: ['#aa6158', '#8a4f4b'],
  pancreas: ['#f5c977', '#b7854c'],
  gall: ['#9cbd75', '#678d51'],
  rightKidney: ['#ae687f', '#83465e'], leftKidney: ['#ae687f', '#83465e'],
  bladder: ['#dfac70', '#9c654c'],
};

function organ(ctx, name, active) {
  const [color, edge] = styles[name];
  const path = anatomyPaths[name];
  ctx.save();
  if (active) {
    ctx.shadowColor = '#f0a75188';
    ctx.shadowBlur = 18;
  }
  paint(ctx, path, color, edge, active ? 2.8 : 1.5);
  ctx.shadowBlur = 0;
  ctx.restore();
}

function tube(ctx, name, shades, width, active) {
  const path = anatomyPaths[name];
  paint(ctx, path, null, shades[0], width + (active ? 5 : 2));
  paint(ctx, path, null, shades[1], width);
  paint(ctx, path, null, shades[2], width * .40);
}

function makeBackdrop(ctx) {
  prepare(ctx, BODY_WIDTH, BODY_HEIGHT);
  ctx.fillStyle = gradient(ctx, 10, 20, 388, 500, '#f7fbf7', '#dceae2');
  ctx.fillRect(0, 0, BODY_WIDTH, BODY_HEIGHT);
  ctx.fillStyle = '#6b978229';
  for (let y = 14; y < BODY_HEIGHT; y += 18) {
    for (let x = 12; x < BODY_WIDTH; x += 18) ctx.fillRect(x, y, 1, 1);
  }
  ellipse(ctx, 200, 478, 131, 15, '#57705e1b');
  shape(ctx, silhouette, gradient(ctx, 106, 84, 295, 446, '#f3d1ac', '#f8e2c3', '#dbb89c'), '#b88e78', 1.55);
  ellipse(ctx, 201, 296, 85, 136, '#fff5dc8a');
  shape(ctx, 'M175 17 C193 6 224 15 238 32 C238 43 229 48 227 54 C224 63 226 74 222 83 Q245 75 246 47 Q239 20 220 14 Z',
    '#785247bb');
  shape(ctx, 'M153 54 Q162 48 173 53 M156 58 Q164 56 173 59 M152 83 Q161 86 171 86 M225 64 Q236 60 233 70 Q230 78 227 76',
    null, '#946b59', 1.4);
  ellipse(ctx, 165, 58, 2, 2, '#4a4038');
  shape(ctx, 'M126 154 Q152 160 180 157 Q199 151 218 157 Q243 160 273 154 M120 225 Q129 208 128 187 M280 225 Q270 210 273 187',
    null, '#ad826655', 1.4);
}

function digestiveOrgans(ctx, stage) {
  const selected = name => (
    (stage === 0 && name === 'mouth') || (stage === 2 && name === 'stomach') ||
    (stage === 3 && ['gall', 'pancreas'].includes(name))
  );
  tube(ctx, 'esophagus', ['#9d5451', '#d98577', '#efac98'], 9, stage === 1);
  organ(ctx, 'mouth', selected('mouth'));
  shape(ctx, 'M156 74 Q165 70 177 74 L175 78 Q168 76 159 78 Z', '#fff6e5');
  shape(ctx, 'M158 80 Q169 77 180 82', null, '#e79a9e', 2);
  organ(ctx, 'liver', false);
  organ(ctx, 'gall', selected('gall'));
  organ(ctx, 'pancreas', selected('pancreas'));
  organ(ctx, 'stomach', selected('stomach'));
  shape(ctx, 'M243 222 C261 214 278 235 270 251 C265 261 250 271 237 269', null, '#f7c1a7', 3);
  tube(ctx, 'duodenum', ['#af6b4a', '#eca472', '#ffd0a5'], 12, stage === 3);
  tube(ctx, 'small', ['#b97555', '#eeae84', '#f6c6a1'], 13, stage === 4);
  tube(ctx, 'colon', ['#89565f', '#bb7882', '#d89899'], 18, stage === 5);
  tube(ctx, 'exit', ['#89565f', '#bb7882', '#e3a7a2'], 12, stage === 6);
  const colon = route.colon;
  for (let index = 0; index < colon.length - 1; index++) {
    const [x, y] = colon[index];
    const [nx, ny] = colon[index + 1];
    const ticks = Math.max(1, Math.round(Math.hypot(nx - x, ny - y) / 12));
    const angle = Math.atan2(ny - y, nx - x) + Math.PI / 2;
    for (let tick = 0; tick < ticks; tick++) {
      const fraction = tick / ticks;
      ellipse(ctx, mix(x, nx, fraction), mix(y, ny, fraction), 7.5, 1.35, '#804a5150', null, 1, angle);
    }
  }
}

function urineOrgans(ctx) {
  shape(ctx, 'M201 197 V272 M201 252 Q174 251 150 266 M201 246 Q225 244 247 263', null, '#bf4c60', 6);
  shape(ctx, 'M207 197 V256 M207 256 Q229 251 248 256 M208 253 Q177 245 151 259', null, '#568eaf', 4);
  organ(ctx, 'rightKidney', true);
  organ(ctx, 'leftKidney', true);
  shape(ctx, 'M136 249 Q129 263 138 280 M257 243 Q266 258 257 277', null, '#df9bad', 2);
  tube(ctx, 'rightUreter', ['#a27342', '#e2bf88', '#f9e0ac'], 6, true);
  tube(ctx, 'leftUreter', ['#a27342', '#e2bf88', '#f9e0ac'], 6, true);
  tube(ctx, 'urethra', ['#a27342', '#e2bf88', '#f9e0ac'], 6, true);
  organ(ctx, 'bladder', true);
  shape(ctx, 'M185 429 Q203 423 220 429 Q217 441 202 442 Q188 442 185 429 Z', '#f8d274');
}

function leader(ctx, label, anchor, y, right, active) {
  const x = right ? 317 : 83;
  const [px, py] = anchor;
  const color = active ? '#254c43' : '#526863';
  line(ctx, [[px, py], [mix(px, x, .65), y], [x, y]], active ? '#497b65' : '#8eaaa0', active ? 1.8 : 1);
  ellipse(ctx, px, py, active ? 3.7 : 2.4, active ? 3.7 : 2.4, active ? '#2c765f' : '#698e83', '#f7fcf8', 1);
  rounded(ctx, right ? x : 6, y - 11, 77, 22, 7, active ? '#d4eddf' : '#f7fbf6e8');
  text(ctx, label, right ? 356 : 44, y, color, active ? 15 : 13, 'center');
}

function labels(ctx, stage) {
  if (stage === 7) {
    leader(ctx, '콩팥', [137, 253], 247, false, true);
    leader(ctx, '혈관', [205, 213], 212, true, true);
    leader(ctx, '요관', [229, 365], 357, true, true);
    leader(ctx, '방광', [189, 427], 419, false, true);
    leader(ctx, '요도', [202, 463], 463, true, true);
    return;
  }
  leader(ctx, '입', [157, 73], 68, false, stage === 0);
  leader(ctx, '식도', [200, 158], 147, true, stage === 1);
  if (stage === 3) {
    leader(ctx, '간·쓸개', [169, 224], 210, false, true);
    leader(ctx, '이자', [234, 274], 262, true, true);
  }
  leader(ctx, '위', [264, 231], 225, true, stage === 2);
  leader(ctx, '작은창자', [183, 351], 340, true, stage === 3 || stage === 4);
  leader(ctx, '큰창자', [126, 363], 359, false, stage === 5);
  leader(ctx, '직장·항문', [207, 461], 466, true, stage === 6);
}

const routes = [route.mouth, route.esophagus, route.stomach, route.duodenum, route.small, route.colon, route.exit, route.urine];

export function bodyPainter(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  anatomyPaths ??= Object.fromEntries(Object.entries(paths).map(([key, path]) => [key, new Path2D(path)]));
  const base = canvas.ownerDocument.createElement('canvas');
  base.width = canvas.width;
  base.height = canvas.height;
  makeBackdrop(base.getContext('2d'));
  const organs = new Map();
  return (stage, progress) => {
    if (!organs.has(stage)) {
      const layer = canvas.ownerDocument.createElement('canvas');
      layer.width = canvas.width;
      layer.height = canvas.height;
      const ink = layer.getContext('2d');
      prepare(ink, BODY_WIDTH, BODY_HEIGHT);
      ink.drawImage(base, 0, 0, BODY_WIDTH, BODY_HEIGHT);
      ink.globalAlpha = stage === 7 ? .24 : 1;
      digestiveOrgans(ink, stage);
      ink.globalAlpha = 1;
      if (stage === 7) urineOrgans(ink);
      if (stage === 4) shape(ink, 'M237 346 Q279 340 292 320 Q303 311 314 288', null, '#ae4264', 4);
      labels(ink, stage);
      organs.set(stage, layer);
    }
    prepare(ctx, BODY_WIDTH, BODY_HEIGHT);
    ctx.drawImage(organs.get(stage), 0, 0, BODY_WIDTH, BODY_HEIGHT);
    const color = stage === 7 ? palette.urine : stage >= 5 ? palette.stool : palette.food;
    follow(ctx, routes[stage], progress, color, stage === 5 ? mix(6.8, 4.7, progress) : 6.1);
    if (stage > 0 && stage < 7) follow(ctx, routes[stage], Math.max(0, progress - .12), color, 3.5);
    if (stage === 4) follow(ctx, route.blood, progress, palette.nutrient, 4.4);
    if (stage === 5) {
      follow(ctx, [[128, 357], [116, 354], [110, 341]], progress, palette.water, 3.9);
      follow(ctx, [[270, 384], [280, 380], [285, 368]], progress, palette.water, 3.9);
    }
    if (stage === 7) follow(ctx, route.otherUrine, progress, color, 4);
  };
}
