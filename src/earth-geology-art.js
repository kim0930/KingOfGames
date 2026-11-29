export const WIDTH = 640;
export const HEIGHT = 400;
export const TAU = Math.PI * 2;
export const clamp = t => Math.max(0, Math.min(1, t));
export const ease = t => t * t * (3 - 2 * t);

export function fill(ctx, path, color) {
  ctx.fillStyle = color;
  ctx.fill(path);
}

export function stroke(ctx, path, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke(path);
}

export function gradient(ctx, x0, y0, x1, y1, colors) {
  const paint = ctx.createLinearGradient(x0, y0, x1, y1);
  colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color));
  return paint;
}

export function glow(ctx, x, y, radius, color) {
  const paint = ctx.createRadialGradient(x, y, 0, x, y, radius);
  paint.addColorStop(0, color);
  paint.addColorStop(1, 'transparent');
  fill(ctx, circle(x, y, radius), paint);
}

export function circle(x, y, radius) {
  const path = new Path2D();
  path.arc(x, y, radius, 0, TAU);
  return path;
}

export function grain(ctx, seed, count, top = 0) {
  // The fixed seed keeps the rock texture attached to each moving block.
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const x = random() * WIDTH;
    const y = top + random() * (HEIGHT - top);
    const length = 1 + random() ** 3 * 16;
    ctx.fillStyle = i % 2 ? '#210e1e33' : '#fff3b827';
    ctx.fillRect(x, y, length, 1 + random() * 1.4);
  }
}

export function mantleRock(ctx) {
  ctx.fillStyle = gradient(ctx, 90, 117, 460, HEIGHT, ['#633f51', '#864451', '#9e4b50', '#562f46']);
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  glow(ctx, 315, HEIGHT, 265, '#f580426e');
  glow(ctx, 25, 140, 182, '#2056769e');
  glow(ctx, 630, 145, 172, '#372b547f');
  for (let i = 0; i < 14; i++) {
    const y = 163 + i * 16;
    const contour = new Path2D(`M-20 ${y - 21} C72 ${y + 44} 161 ${y - 24} 239 ${y + 2} S378 ${y + 35} 476 ${y - 1} S584 ${y + 20} 669 ${y - 15}`);
    stroke(ctx, contour, i % 3 === 0 ? '#e2916e33' : '#4d2b453c', i % 3 === 0 ? 2 : 3);
  }
  grain(ctx, 468, 11700, 105);
}

export function layer(paint) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * 2;
  canvas.height = HEIGHT * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  paint(ctx);
  return canvas;
}

export function drawLayer(ctx, image, x = 0, y = 0) {
  ctx.drawImage(image, x, y, WIDTH, HEIGHT);
}

export function arrow(ctx, x, y, angle, length, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineCap = ctx.lineJoin = 'round';
  stroke(ctx, new Path2D(`M${-length} 0 H0 M-9 -7 L0 0 L-9 7`), '#122731bf', 6);
  stroke(ctx, new Path2D(`M${-length} 0 H0 M-9 -7 L0 0 L-9 7`), color, 3);
  ctx.restore();
}

export function label(ctx, text, x, y, pointX, pointY, color = '#fff1cb') {
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 22;
  const edgeX = Math.min(x + w / 2 - 5, Math.max(x - w / 2 + 5, pointX));
  const edgeY = pointY > y ? y + 15 : y - 15;
  const line = new Path2D(`M${edgeX} ${edgeY} L${pointX} ${pointY}`);
  stroke(ctx, line, '#14232cd9', 3.5);
  stroke(ctx, line, color, 1.4);
  fill(ctx, circle(pointX, pointY, 4), color);
  const box = new Path2D();
  box.roundRect(x - w / 2, y - 16, w, 32, 8);
  fill(ctx, box, '#172a35');
  stroke(ctx, box, color, 1.25);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function sky(ctx, coastal = false) {
  ctx.fillStyle = gradient(ctx, 0, 0, 0, 145, ['#43748b', '#b7d8cf', '#f8dfad']);
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  glow(ctx, 104, 32, 130, '#fff7ba63');
  fill(ctx, circle(104, 32, 17), '#fff0bb');
  fill(ctx, new Path2D('M0 67 Q53 34 87 60 Q118 39 165 55 Q190 49 225 62 Q173 69 0 76Z'), '#e2efdc56');
  fill(ctx, new Path2D('M395 40 Q437 22 464 31 Q503 15 551 34 Q605 21 640 40Z'), '#eaf5e34b');
  if (coastal) return;
  fill(ctx, new Path2D('M0 94 L58 57 93 75 145 34 184 62 218 53 291 101 351 75 407 93 502 44 552 67 585 56 640 95V150H0Z'), '#709299');
  fill(ctx, new Path2D('M104 66 L145 34 184 62 157 51 148 60 134 50Z M472 60 L502 44 530 56 502 52 494 56Z'), '#e5ebd8');
  fill(ctx, new Path2D('M0 107 L38 91 92 103 156 79 230 91 275 72 350 105 428 84 477 91 545 76 640 107V145H0Z'), '#547d78');
}

export function tree(ctx, x, y, h, color) {
  fill(ctx, new Path2D(`M${x - 1} ${y} h3 v${-h / 3} h-3 Z`), '#4c3d2a');
  const top = y - h;
  const size = h * .23;
  fill(ctx, new Path2D(`M${x} ${top} l${size * .8} ${h * .44} h${-size * .4} l${size * .6} ${h * .38} h${-2 * size} l${size * .6} ${-h * .38} h${-size * .4}Z`), color);
}

export function slabDepth(x) {
  const bend = Math.max(0, x - 252);
  return 145 + .99 * (bend - 57 * (1 - Math.exp(-bend / 57)));
}

export function slabEdge(start, end, depth, profile = slabDepth) {
  const sections = Math.ceil(Math.abs(end - start) / 10);
  let edge = '';
  for (let i = 1; i <= sections; i++) {
    const x = start + (end - start) * i / sections;
    edge += ` L${x} ${profile(x) + depth}`;
  }
  return edge;
}

const slabColors = ['#397d94', '#58a3ad', '#468998', '#62a9af'];

export function drawOceanicPlate(ctx, { tip, travel, load = 0, start = -65, profile = slabDepth, ridge = false }) {
  const band = (from, to, top, bottom, taper = 0) => new Path2D(`M${from} ${profile(from) + top}${slabEdge(from, to, top, profile)}
    L${to - taper} ${profile(to - taper) + bottom}${slabEdge(to - taper, from, bottom, profile)}Z`);
  const slab = band(start, tip, 0, 38, 15);
  fill(ctx, slab, '#254a65');
  ctx.save();
  ctx.clip(slab);
  fill(ctx, band(start, tip, 0, 28), '#3b8498');
  // These bands are part of the plate material. They travel into the bend
  // while the trench remains near the same place.
  const spacing = 46;
  const shifted = x => {
    const distanceToMargin = (x - 347) / 95;
    const nearLockedMargin = Math.exp(-distanceToMargin * distanceToMargin);
    return x + 70 * load * (1 - .81 * nearLockedMargin) + travel;
  };
  for (let i = Math.floor((start - travel) / spacing) - 2; i * spacing < tip; i++) {
    const x = shifted(i * spacing);
    const end = shifted((i + 1) * spacing);
    if (x >= tip || end <= start || end <= 0) continue;
    fill(ctx, band(x, end - 1, 7, 29), slabColors[(i % slabColors.length + slabColors.length) % slabColors.length]);
    const facet = x + (end - x) * .56;
    stroke(ctx, new Path2D(`M${x + 13} ${profile(x + 13) + 8} L${x + 5} ${profile(x + 5) + 27}`), '#234b628f', 2);
    stroke(ctx, new Path2D(`M${facet} ${profile(facet) + 15} l11 2 -5 6 -9 -2Z`), '#a9e0d482', 1.6);
  }
  const crust = ridge ? gradient(ctx, start, 0, start + 117, 0, ['#f3bc83', '#9cc7b7', '#a7d1c6']) : '#a7d1c6';
  fill(ctx, band(start, tip, 0, 6), crust);
  ctx.restore();
  stroke(ctx, slab, '#223c54', 2.5);
}

export function drawContinentalPlate(ctx, { surface, baseY, underside, crustY, texture, offsetX = 0, offsetY = 0 }) {
  const edge = `M644 ${baseY} ${underside}`;
  const plate = new Path2D(`${surface} H644 V${baseY} ${underside} Z`);
  fill(ctx, plate, gradient(ctx, 0, crustY, 0, baseY + 28, ['#81958b', '#59736d', '#455c59']));

  ctx.save();
  ctx.clip(plate);
  const crustBase = new Path2D(`M290 ${crustY + 26} C392 ${crustY + 5} 428 ${crustY + 13} 479 ${crustY + 6}
    S573 ${crustY - 9} 644 ${crustY}`);
  const crust = new Path2D(crustBase);
  crust.lineTo(644, 45);
  crust.lineTo(290, 45);
  crust.closePath();
  fill(ctx, crust, gradient(ctx, 0, 65, 0, crustY + 28, ['#849e62', '#c4ac72', '#a78358']));
  stroke(ctx, crustBase, '#45534a', 2.5);
  stroke(ctx, new Path2D(`M327 ${crustY + 45} Q420 ${crustY + 29} 480 ${crustY + 29} T648 ${crustY + 22}`), '#d1d2a069', 2);
  stroke(ctx, new Path2D(`M364 ${crustY + 65} Q455 ${crustY + 51} 520 ${crustY + 49} T648 ${crustY + 46}`), '#2c483f7a', 2.5);
  drawLayer(ctx, texture, offsetX, offsetY);
  ctx.restore();

  stroke(ctx, plate, '#243634', 3.5);
  stroke(ctx, new Path2D(edge), '#202d33', 5.5);
  stroke(ctx, new Path2D(edge), '#d6ddba', 1.6);
  stroke(ctx, new Path2D(surface), '#d1c18b', 2.1);
}

export function createSubductionLandscape() {
  const base = layer(ctx => {
    sky(ctx, true);
    ctx.save();
    ctx.clip(new Path2D(`M0 104 H${WIDTH} V${HEIGHT}H0Z`));
    mantleRock(ctx);
    ctx.restore();
  });
  const upperTexture = layer(ctx => grain(ctx, 678, 4800, 60));

  return (ctx, { tip, travel, load = 0, locked = 0, slip = 0 }) => {
    const trench = 310 + 13 * locked - 14 * slip;
    const coastX = 351 + 13 * locked - 17 * slip;
    const coastY = 106 + 15 * locked - 12 * slip;
    const hill = 83 - 23 * locked + 5 * slip;
    const shore = `L${coastX} ${coastY} Q${coastX + 26} ${coastY - 13} 418 ${hill + 13}
      L458 ${hill - 7} 491 ${hill + 6} 542 69 574 92 Q611 78 640 92`;
    const plateNose = 410;
    const baseY = 220 + 4 * locked - 5 * slip;
    const water = new Path2D(`M0 104 H${coastX} V${Math.max(104, coastY)}
      L${trench} ${slabDepth(trench)}${slabEdge(trench, 0, 0)}Z`);

    drawLayer(ctx, base);
    fill(ctx, water, gradient(ctx, 0, 104, 0, 178, ['#7bbcc3', '#558ea2', '#2a5e7b']));
    stroke(ctx, new Path2D('M25 118 q48 -6 94 0 m32 8 q51 4 82 -2 m25 -11 q32 -5 69 0 M30 130 h53'), '#e0f3df7d', 1.75);
    drawOceanicPlate(ctx, { tip, load, travel });
    drawContinentalPlate(ctx, {
      surface: `M${trench} ${slabDepth(trench)} ${shore}`,
      baseY,
      underside: `C558 ${baseY + 3} 471 ${baseY - 8} ${plateNose} ${slabDepth(plateNose)}${slabEdge(plateNose, trench, 0)}`,
      crustY: 149 + 3 * locked - 5 * slip,
      texture: upperTexture,
      offsetX: -12 * slip,
      offsetY: -14 * locked,
    });
    tree(ctx, 458, hill - 7, 22, '#42634c');
    tree(ctx, 491, hill + 6, 16, '#4b694b');
    tree(ctx, 542, 69, 24, '#42634c');
    tree(ctx, 574, 92, 19, '#4b694b');

    return { trench, coastY, shore };
  };
}
