import { WIDTH, HEIGHT, clamp } from './earth-geology-art.js';

const columns = 296;
const rows = 132;
const frames = 288;

function lattice(x, y) {
  const n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  return (Math.imul(n ^ (n >>> 13), 1274126177) >>> 0) / 4294967296;
}

function noise(x, y) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  let u = x - i;
  let v = y - j;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  const top = lattice(i, j) * (1 - u) + lattice(i + 1, j) * u;
  const bottom = lattice(i, j + 1) * (1 - u) + lattice(i + 1, j + 1) * u;
  return top * (1 - v) + bottom * v;
}

function rockGrain(x, y) {
  const warp = noise(19 + x * .052, y * .061);
  const coarse = noise(x * .034, y * .061);
  const bands = noise(x * .047 + warp, y * .16 + 1.75 * warp);
  const crystals = noise(97 + x * .53, 47 + y * .65);
  const seams = Math.max(0, .11 - Math.abs(bands - .46));
  return 128 + 58 * (coarse - .5) + 42 * (bands - .5) + 42 * (crystals - .5) - 112 * seams;
}

export function createMantleFlow({ top, ridge, ridgeBend, west, east, westDip, eastDip }) {
  const surface = document.createElement('canvas');
  surface.width = columns;
  surface.height = rows;
  const texture = surface.getContext('2d');
  const image = texture.createImageData(columns, rows);
  const rock = new Uint8ClampedArray(columns * rows);
  const warmth = new Float32Array(columns * rows);
  const distance = new Float32Array(columns * rows);
  const beyondRoll = new Float32Array(columns * rows);
  const widths = [west - ridge, east - ridge];
  const dips = [westDip, eastDip];
  const ridgeAt = depth => ridge + 4 * ridgeBend * depth * (1 - depth);
  let previousFrame = -1;

  for (let row = 0; row < rows; row++) {
    const depth = row / (rows - 1);
    const center = ridgeAt(depth);
    for (let column = 0; column < columns; column++) {
      const i = row * columns + column;
      const x = column * WIDTH / (columns - 1);
      const side = Number(x >= center);
      const width = widths[side] + depth * dips[side] + ridge - center;
      const along = (x - center) / width;
      distance[i] = clamp(along);
      beyondRoll[i] = width * (along - distance[i]);
      rock[i] = rockGrain(column, row);
      const updraft = Math.exp(-(((x - center) / 73) ** 2));
      const downwelling = Math.exp(-(((x - center - width) / 53) ** 2));
      warmth[i] = clamp(.30 + .42 * depth + .37 * updraft - .36 * downwelling);
    }
  }

  function render(time) {
    const stride = 1.30 * time / 5;
    for (let row = 0; row < rows; row++) {
      const depth = row / (rows - 1);
      const ridgeColumn = ridgeAt(depth) * (columns - 1) / WIDTH;
      for (let column = 0; column < columns; column++) {
        const i = row * columns + column;
        const side = Number(column >= ridgeColumn);
        let along = distance[i];
        let deep = depth;
        // Trace the material backward through a circulation whose flow stays tangent to its edges.
        for (let step = 0; step < 5; step++) {
          const midAlong = along - 2 * stride * along * (1 - along) * (1 - 2 * deep);
          const midDeep = deep + 2 * stride * deep * (1 - deep) * (1 - 2 * along);
          along -= 4 * stride * midAlong * (1 - midAlong) * (1 - 2 * midDeep);
          deep += 4 * stride * midDeep * (1 - midDeep) * (1 - 2 * midAlong);
        }
        const center = ridgeAt(deep);
        const fromX = center + along * (widths[side] + deep * dips[side] + ridge - center) + beyondRoll[i];
        const sampleX = clamp(fromX / WIDTH) * (columns - 1);
        const sampleY = clamp(deep) * (rows - 1);
        const x = Math.min(columns - 2, Math.floor(sampleX));
        const y = Math.min(rows - 2, Math.floor(sampleY));
        const u = sampleX - x;
        const v = sampleY - y;
        const source = y * columns + x;
        const upper = rock[source] * (1 - u) + rock[source + 1] * u;
        const lower = rock[source + columns] * (1 - u) + rock[source + columns + 1] * u;
        const mineral = upper * (1 - v) + lower * v - 128;
        const heat = warmth[i] * .79 + warmth[source] * .21;
        const light = mineral * (.88 + .38 * heat);
        const pixel = i * 4;
        image.data[pixel] = 64 + 134 * heat + light;
        image.data[pixel + 1] = 75 + 48 * heat + light * .86;
        image.data[pixel + 2] = 91 - 26 * heat + light * .73;
        image.data[pixel + 3] = 255;
      }
    }
    texture.putImageData(image, 0, 0);
  }

  return (ctx, progress) => {
    const frame = Math.round(progress * frames);
    if (frame !== previousFrame) {
      render(frame / frames);
      previousFrame = frame;
    }
    ctx.drawImage(surface, 0, top, WIDTH, HEIGHT - top);
  };
}
