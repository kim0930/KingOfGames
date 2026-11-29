import { landRings, pacificSubduction, plateBoundaries, plateMotions } from '../assets/sunlit/earth/plate-globe-geometry.js';
import { circle, fill, gradient, label, stroke } from './earth-geology-art.js';
import { hawaiianRidge, hawaiiSource, hotspotColor, refreshHotspotLesson, ringColor, ringSource, ringVolcanoes } from './earth-volcanoes.js';

const WIDTH = 500;
const HEIGHT = 400;
const RADIUS = 183;
const X = WIDTH / 2;
const Y = HEIGHT / 2;
const RAD = Math.PI / 180;
const ZOOM_LEVELS = [1, 1.25, 1.5, 2, 2.5, 3];
const ATLAS_WIDTH = 2160;
const ATLAS_HEIGHT = 1080;

const views = [
  ['아시아·태평양', 145, 26, '일본 해구에서 태평양판이 오호츠크판 쪽으로 향해 그 아래로 들어가요.'],
  ['아메리카', -98, -6, '남아메리카 서쪽에서 나스카판이 남아메리카판 아래로 들어가요.'],
  ['대서양·아프리카', -17, 4, '대서양 한가운데의 해령을 사이에 두고 남아메리카판과 아프리카판이 서로 멀어져요.'],
  ['인도양·남극', 86, -39, '인도양 남동쪽의 해령에서 오스트레일리아판과 남극판이 서로 멀어져요. 지구본을 북쪽으로 돌리면 인도판이 유라시아판에 가까워지는 것도 볼 수 있어요.'],
];

const volcanoViews = {
  ring: {
    name: '불의 고리', center: [-154, 1], zoom: 0,
    text: '태평양 가장자리에는 지진과 화산이 많은 띠가 있어요. 주홍색 선은 그중 판이 다른 판 아래로 들어가는 주요 구간이고, 삼각형은 대표 화산이에요.',
  },
  hawaii: {
    name: '하와이 열점', center: [-164, 22], zoom: 4,
    text: '하와이는 태평양판 가운데에 있어요. 판이 열점 위를 북서쪽으로 지나면서 화산섬과 해산이 줄지어 생겼어요. 하와이섬에서 북서쪽으로 갈수록 대체로 더 오래됐어요.',
  },
};

const plateNames = [
  ['태평양판', -159, 10], ['북아메리카판', -99, 49], ['남아메리카판', -51, -23],
  ['유라시아판', 76, 54], ['아프리카판', 13, 9], ['남극판', 52, -77],
  ['오스트레일리아판', 124, -28], ['인도판', 78, 14], ['나스카판', -101, -19],
  ['필리핀해판', 132, 18], ['소말리아판', 53, -8], ['아라비아판', 49, 24], ['오호츠크판', 151, 52],
];

function direction(lon, lat) {
  lon *= RAD;
  lat *= RAD;
  return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
}

function motionVectors() {
  const offset = 2.7 * RAD;
  return plateMotions.flatMap(([lon, lat, heading, motion]) => {
    const point = direction(lon / 10, lat / 10);
    const east = direction(lon / 10 + 90, 0);
    const north = direction(lon / 10, lat / 10 + 90);
    const tangent = heading => north.map((value, i) =>
      Math.cos(heading * RAD) * value + Math.sin(heading * RAD) * east[i]);
    const left = tangent(heading - 90);
    const velocity = tangent(motion);
    // PB2002 gives the motion of the left plate relative to the right plate.
    // The arrow on the other side shows the reciprocal direction.
    return [1, -1].map(side => {
      const position = point.map((value, i) => value * Math.cos(offset) + side * left[i] * Math.sin(offset));
      const ahead = position.map((value, i) => value + side * velocity[i] * RAD);
      return [position, ahead];
    });
  });
}

function createLandAtlas() {
  const atlas = document.createElement('canvas');
  atlas.width = ATLAS_WIDTH;
  atlas.height = ATLAS_HEIGHT;
  const ctx = atlas.getContext('2d', { willReadFrequently: true });
  const path = new Path2D();
  const x = lon => (lon + 1800) * ATLAS_WIDTH / 3600;
  const y = lat => (900 - lat) * ATLAS_HEIGHT / 1800;
  for (const ring of landRings) {
    path.moveTo(x(ring[0]), y(ring[1]));
    for (let i = 2; i < ring.length; i += 2) path.lineTo(x(ring[i]), y(ring[i + 1]));
    path.closePath();
  }
  ctx.fill(path, 'evenodd');
  return ctx.getImageData(0, 0, ATLAS_WIDTH, ATLAS_HEIGHT).data;
}

let landAtlas;

function createSurface() {
  landAtlas ??= createLandAtlas();
  const surface = document.createElement('canvas');
  surface.width = WIDTH;
  surface.height = HEIGHT;
  const ctx = surface.getContext('2d');
  const pixels = ctx.createImageData(WIDTH, HEIGHT);
  const depth = new Float32Array(WIDTH * HEIGHT);
  const brightness = new Float32Array(depth.length);
  const xs = new Float32Array(WIDTH);
  const ys = new Float32Array(HEIGHT);
  let radius = 0;

  function resize(nextRadius) {
    radius = nextRadius;
    for (let x = 0; x < WIDTH; x++) xs[x] = (x + .5 - X) / radius;
    for (let y = 0; y < HEIGHT; y++) ys[y] = (y + .5 - Y) / radius;
    depth.fill(0);
    pixels.data.fill(0);
    for (let y = 0; y < HEIGHT; y++) {
      for (let x = 0; x < WIDTH; x++) {
        const d = xs[x] ** 2 + ys[y] ** 2;
        if (d >= 1) continue;
        const i = y * WIDTH + x;
        depth[i] = Math.sqrt(1 - d);
        brightness[i] = .75 + depth[i] * .25 - xs[x] * .07 - ys[y] * .13;
        pixels.data[i * 4 + 3] = Math.min(255, 255 * radius * (1 - Math.sqrt(d)));
      }
    }
  }

  return (lon, cosLat, sinLat, nextRadius) => {
    if (nextRadius !== radius) resize(nextRadius);
    for (let y = 0; y < HEIGHT; y++) {
      for (let x = 0; x < WIDTH; x++) {
        const i = y * WIDTH + x;
        if (!depth[i]) continue;
        const latitude = Math.asin(Math.max(-1, Math.min(1, depth[i] * sinLat - ys[y] * cosLat)));
        const longitude = lon + Math.atan2(xs[x], depth[i] * cosLat + ys[y] * sinLat);
        const u = Math.floor((longitude / (2 * Math.PI) + 1.5) * ATLAS_WIDTH) % ATLAS_WIDTH;
        const v = Math.min(ATLAS_HEIGHT - 1, Math.floor((.5 - latitude / Math.PI) * ATLAS_HEIGHT));
        const land = landAtlas[(v * ATLAS_WIDTH + u) * 4 + 3] / 255;
        const light = brightness[i];
        const pixel = i * 4;
        pixels.data[pixel] = (34 + land * 123) * light;
        pixels.data[pixel + 1] = (104 + land * 86) * light;
        pixels.data[pixel + 2] = (130 + land * 15) * light;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    return surface;
  };
}

function drawMotionArrows(ctx, vectors, project) {
  const marks = [];
  const path = new Path2D();
  for (const [position, ahead] of vectors) {
    const [x, y, depth] = project(position);
    if (depth < .2 || x < 9 || x > WIDTH - 9 || y < 9 || y > HEIGHT - 9) continue;
    if (marks.some(mark => (x - mark.x) ** 2 + (y - mark.y) ** 2 < 12 ** 2)) continue;
    const [px, py] = project(ahead);
    const distance = Math.hypot(px - x, py - y);
    if (distance < .5) continue;
    const dx = (px - x) / distance;
    const dy = (py - y) / distance;
    const sx = x - dx * 4.5;
    const sy = y - dy * 4.5;
    const ex = x + dx * 4.5;
    const ey = y + dy * 4.5;
    path.moveTo(sx, sy);
    path.lineTo(ex, ey);
    path.moveTo(ex - dx * 3.5 - dy * 2.5, ey - dy * 3.5 + dx * 2.5);
    path.lineTo(ex, ey);
    path.lineTo(ex - dx * 3.5 + dy * 2.5, ey - dy * 3.5 - dx * 2.5);
    marks.push({ x, y, sx, sy, dx, dy });
  }
  stroke(ctx, path, '#0d2f3be0', 3.5);
  stroke(ctx, path, '#b7fff0', 1.5);
  return marks;
}

function gridLines() {
  const parallels = [-60, -30, 0, 30, 60].map(lat => Array.from({ length: 73 }, (_, i) => direction(i * 5, lat)));
  const meridians = Array.from({ length: 12 }, (_, i) => Array.from({ length: 37 }, (_, j) => direction(i * 30, j * 5 - 90)));
  return [...parallels, ...meridians];
}

function projectedLines(lines, project) {
  const path = new Path2D();
  for (const line of lines) {
    let [x, y, z] = project(line[0]);
    if (z >= 0) path.moveTo(x, y);
    for (let i = 1; i < line.length; i++) {
      const [nx, ny, nz] = project(line[i]);
      if ((z < 0) !== (nz < 0)) {
        const t = z / (z - nz);
        const edgeX = x + (nx - x) * t;
        const edgeY = y + (ny - y) * t;
        if (z < 0) path.moveTo(edgeX, edgeY);
        else path.lineTo(edgeX, edgeY);
      }
      if (nz >= 0) path.lineTo(nx, ny);
      x = nx;
      y = ny;
      z = nz;
    }
  }
  return path;
}

function globeLines(lines) {
  return lines.map(line => Array.from({ length: line.length / 2 }, (_, i) =>
    direction(line[i * 2] / 10, line[i * 2 + 1] / 10)));
}

function drawVolcanoTriangle(ctx, x, y) {
  const marker = new Path2D(`M${x - 6} ${y + 5} L${x - 1} ${y - 6} H${x + 2} L${x + 7} ${y + 5}Z`);
  fill(ctx, marker, ringColor);
  stroke(ctx, marker, '#532d30', 1.8);
  stroke(ctx, new Path2D(`M${x - 2} ${y - 2} l2 -1 2 1`), '#fff1cb', 1.3);
}

function drawHawaiianRidge(ctx, points, project) {
  const line = projectedLines([points], project);
  ctx.save();
  ctx.setLineDash([3.5, 4.5]);
  stroke(ctx, line, '#35274fe0', 5);
  stroke(ctx, line, hotspotColor, 2.3);
  ctx.restore();
  for (const index of [1, 4, 7, 9, 10, 11]) {
    const [x, y, z] = project(points[index]);
    if (z <= 0) continue;
    fill(ctx, circle(x, y, 2.6), '#d1a8ee');
  }
  const [x, y, z] = project(points.at(-1));
  if (z < .04) return;
  const diamond = new Path2D(`M${x} ${y - 5} l4.6 5 -4.6 5 -4.6 -5 Z`);
  fill(ctx, circle(x, y, 7.5), '#bb75f565');
  fill(ctx, diamond, '#ead6ff');
  stroke(ctx, diamond, '#6642a3', 2);
}

function volcanoLabels(ctx, ridge, project, focus) {
  const [x, y, z] = project(ridge.at(-1));
  if (z > .12 && x > 9 && x < WIDTH - 9 && y > 10 && y < HEIGHT - 10) {
    const labelX = x + (focus === 'ring' ? -57 : 24);
    label(ctx, '하와이 열점', Math.min(WIDTH - 73, Math.max(73, labelX)),
      y < 93 ? y + 43 : y - 42, x, y, hotspotColor);
  }
  if (focus !== 'hawaii') return;
  for (const [name, index, dy] of [['미드웨이', 1, -41], ['카우아이', 9, 45]]) {
    const [x, y, z] = project(ridge[index]);
    if (z <= .2 || x < 50 || x > WIDTH - 50 || y < 60 || y > HEIGHT - 60) continue;
    label(ctx, name, x, y + dy, x, y, '#ddc5f2');
  }
}

function globeRenderer(ctx) {
  const ground = createSurface();
  const grid = gridLines();
  const boundaries = globeLines(plateBoundaries);
  const rim = globeLines(pacificSubduction);
  const volcanoes = ringVolcanoes.map(([lon, lat]) => direction(lon, lat));
  const ridge = hawaiianRidge.map(([lon, lat]) => direction(lon, lat));
  const names = plateNames.map(([name, lon, lat]) => [name, direction(lon, lat)]);
  const vectors = motionVectors();
  const background = document.createElement('canvas');
  background.width = WIDTH * 2;
  background.height = HEIGHT * 2;
  const base = background.getContext('2d');
  base.scale(2, 2);
  const backdrop = gradient(base, 60, 0, 450, HEIGHT, ['#1e4055', '#122531', '#11222c']);
  let arrows = [];

  function orient(lon, lat, zoom, focus) {
    const radius = RADIUS * zoom;
    const sinLon = Math.sin(lon * RAD);
    const cosLon = Math.cos(lon * RAD);
    const sinLat = Math.sin(lat * RAD);
    const cosLat = Math.cos(lat * RAD);
    const project = ([x, y, z]) => {
      const forward = x * cosLon + y * sinLon;
      return [X + radius * (y * cosLon - x * sinLon), Y + radius * (forward * sinLat - z * cosLat),
        forward * cosLat + z * sinLat];
    };

    base.fillStyle = backdrop;
    base.fillRect(0, 0, WIDTH, HEIGHT);
    const atmosphere = base.createRadialGradient(X, Y, radius - 10, X, Y, radius + 32);
    atmosphere.addColorStop(0, '#72d4df55');
    atmosphere.addColorStop(1, '#72d4df00');
    fill(base, circle(X, Y, radius + 32), atmosphere);
    base.drawImage(ground(lon * RAD, cosLat, sinLat, radius), 0, 0);
    base.save();
    const sphere = circle(X, Y, radius);
    base.clip(sphere);
    stroke(base, projectedLines(grid, project), '#effff322', 1);
    base.lineCap = base.lineJoin = 'round';
    const edges = projectedLines(boundaries, project);
    stroke(base, edges, '#173844c7', 3.9);
    stroke(base, edges, '#ffce82', 1.45);
    const ring = projectedLines(rim, project);
    stroke(base, ring, focus === 'ring' ? '#ff74585e' : '#ff745834', focus === 'ring' ? 9 : 6);
    stroke(base, ring, '#724042', 4.4);
    stroke(base, ring, ringColor, focus === 'ring' ? 2.8 : 2.15);
    arrows = drawMotionArrows(base, vectors, project);
    for (const position of volcanoes) {
      const [x, y, z] = project(position);
      if (z > .1) drawVolcanoTriangle(base, x, y);
    }
    drawHawaiianRidge(base, ridge, project);
    base.font = '700 17px system-ui, sans-serif';
    base.textAlign = 'center';
    base.textBaseline = 'middle';
    const occupied = [];
    for (const [name, position] of names) {
      const [px, py, z] = project(position);
      if (z < .37) continue;
      const width = base.measureText(name).width;
      const limit = radius - Math.hypot(width / 2 + 4, 12);
      const factor = Math.min(1, limit / Math.hypot(px - X, py - Y));
      const x = X + (px - X) * factor;
      const y = Y + (py - Y) * factor;
      if (x - width / 2 < 6 || x + width / 2 > WIDTH - 6 || y < 12 || y > HEIGHT - 12) continue;
      if (occupied.some(label => Math.abs(label.y - y) < 18 && Math.abs(label.x - x) < (label.width + width) / 2 + 5)) continue;
      occupied.push({ x, y, width });
      base.strokeStyle = '#152e36';
      base.lineWidth = 4;
      base.strokeText(name, x, y);
      base.fillStyle = '#fff9df';
      base.fillText(name, x, y);
    }
    base.restore();
    stroke(base, sphere, '#b5f1eaad', 1.6);
    volcanoLabels(base, ridge, project, focus);
  }

  function paint(phase) {
    ctx.drawImage(background, 0, 0, WIDTH, HEIGHT);
    if (phase === undefined) return;
    const highlights = new Path2D();
    arrows.forEach(({ sx, sy, dx, dy }, i) => {
      const travel = ((phase + i * .173) % 1) * 9;
      const x = sx + dx * travel;
      const y = sy + dy * travel;
      highlights.moveTo(x + 1.15, y);
      highlights.arc(x, y, 1.15, 0, 2 * Math.PI);
    });
    fill(ctx, highlights, '#ffffffde');
  }

  return { orient, paint };
}

export function plateGlobeFigure() {
  return `<figure class="earth-figure earth-geology earth-plate-globe" data-plate-globe>
    <div class="earth-plate-volcanoes" role="group" aria-label="화산대와 열점 찾아가기">
      <button type="button" data-plate-focus="ring" aria-pressed="false"><span class="earth-plate-ring-symbol" aria-hidden="true"></span>불의 고리</button>
      <button type="button" data-plate-focus="hawaii" aria-pressed="false"><span class="earth-plate-hotspot-symbol" aria-hidden="true"></span>하와이 열점</button>
    </div>
    <div class="earth-plate-viewport">
      <canvas width="${WIDTH * 2}" height="${HEIGHT * 2}" tabindex="0" role="img"
        aria-label="판 경계, 이동 방향, 불의 고리와 하와이 열점을 보여 주는 회전 지구본" aria-describedby="earth-plate-hint"></canvas>
      <div class="earth-plate-zoom" role="group" aria-label="지구본 크기">
        <button type="button" data-plate-zoom="-1" aria-label="지구본 축소" disabled>−</button>
        <button type="button" data-plate-zoom="0" aria-label="지구본 원래 크기 (100%)" title="원래 크기로 돌아가기">100%</button>
        <button type="button" data-plate-zoom="1" aria-label="지구본 확대">+</button>
      </div>
    </div>
    <figcaption>
      <div class="earth-plate-key">
        <span class="earth-plate-edge-key">판의 경계</span>
        <span class="earth-plate-arrow-key">상대 이동 방향</span>
        <span class="earth-plate-ring-key">불의 고리 · 주요 섭입 구간</span>
        <span class="earth-plate-hotspot-key">하와이 열점 · 섬과 해산</span>
      </div>
      <div class="earth-motion">
        <button type="button" class="earth-motion-button" data-plate-play>화살표 재생</button>
        <p id="earth-plate-hint">드래그나 방향키로 돌리고, 휠이나 +·−로 확대해 보세요.</p>
      </div>
    </figcaption>
  </figure>`;
}

export function plateGlobeControls(external) {
  return `<section class="earth-summary earth-plate-controls" aria-labelledby="earth-plate-views">
    <h3 id="earth-plate-views">지역 살펴보기</h3>
    <div class="earth-plate-views">${views.map(([name], i) =>
      `<button type="button" class="earth-step" data-plate-view="${i}" aria-pressed="${i === 0}">${name}</button>`).join('')}</div>
    <p data-plate-example aria-live="polite">${views[0][3]}</p>
    <button type="button" class="earth-step earth-hotspot-jump" data-hotspot-jump hidden>화산섬이 생기는 과정 ↓</button>
    <div class="earth-credit" data-plate-volcano-reference="ring" hidden>${external(ringSource, '미국 지질조사국 불의 고리 지도')}
      · ${external('https://volcano.si.edu/', '스미스소니언 화산 자료')}</div>
    <div class="earth-credit" data-plate-volcano-reference="hawaii" hidden>${external(hawaiiSource, '미국 지질조사국 하와이 화산의 발달')}</div>
    <p class="earth-credit">지도 ${external('https://www.naturalearthdata.com/about/terms-of-use/', 'Natural Earth')}
      · ${external('https://github.com/fraxen/tectonicplates', 'PB2002 (Bird, Nordpil, csterling)')}
      · ${external('https://opendatacommons.org/licenses/by/1-0/', 'ODC-BY 1.0')}</p>
  </section>`;
}

export function refreshPlateGlobe(container) {
  const figure = container.querySelector('[data-plate-globe]');
  if (!figure || figure.dataset.ready) return;
  const canvas = figure.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  figure.dataset.ready = 'true';
  ctx.scale(2, 2);
  const globe = globeRenderer(ctx);
  const play = figure.querySelector('[data-plate-play]');
  const [zoomOut, zoomReset, zoomIn] = figure.querySelectorAll('[data-plate-zoom]');
  const regions = container.querySelectorAll('[data-plate-view]');
  const description = container.querySelector('[data-plate-example]');
  const focusButtons = figure.querySelectorAll('[data-plate-focus]');
  const references = container.querySelectorAll('[data-plate-volcano-reference]');
  const lesson = container.querySelector('[data-hotspot-lesson]');
  const lessonJump = container.querySelector('[data-hotspot-jump]');
  let focus = '';
  let pauseLesson;
  let [, lon, lat] = views[0];
  let selectedRegion = regions[0];
  let running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let repaint = true;
  let frame = 0;
  let drag = null;
  let zoomIndex = 0;
  let wheelDelta = 0;
  let lastWheel = -Infinity;

  function requestPaint() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function paint(time) {
    frame = 0;
    if (!figure.isConnected || figure.closest('dialog:not([open])')) return;
    if (repaint) {
      globe.orient(lon, lat, ZOOM_LEVELS[zoomIndex], focus);
      repaint = false;
    }
    globe.paint(running ? (time % 1600) / 1600 : undefined);
    if (running) requestPaint();
  }

  function rotate(nextLon, nextLat) {
    lon = ((nextLon + 180) % 360 + 360) % 360 - 180;
    lat = Math.max(-90, Math.min(90, nextLat));
    repaint = true;
    requestPaint();
  }

  function syncPlay() {
    play.textContent = running ? '화살표 일시 정지' : '화살표 재생';
    requestPaint();
  }

  function setZoom(level) {
    const next = Math.max(0, Math.min(ZOOM_LEVELS.length - 1, level));
    if (next === zoomIndex) return;
    zoomIndex = next;
    const percent = ZOOM_LEVELS[zoomIndex] * 100 + '%';
    zoomReset.textContent = percent;
    zoomReset.setAttribute('aria-label', '지구본 원래 크기 (현재 ' + percent + ')');
    zoomOut.disabled = zoomIndex === 0;
    zoomIn.disabled = zoomIndex === ZOOM_LEVELS.length - 1;
    repaint = true;
    requestPaint();
  }

  function changeZoom(step) {
    setZoom(step === 0 ? 0 : zoomIndex + step);
  }

  function setFocus(kind) {
    focus = kind;
    for (const button of focusButtons) button.setAttribute('aria-pressed', String(button.dataset.plateFocus === kind));
    for (const reference of references) reference.hidden = reference.dataset.plateVolcanoReference !== kind;
    lesson.hidden = lessonJump.hidden = kind !== 'hawaii';
    if (lesson.hidden) pauseLesson?.();
    else pauseLesson ??= refreshHotspotLesson(lesson);
  }

  function clearRegion() {
    if (!selectedRegion) return;
    selectedRegion.setAttribute('aria-pressed', 'false');
    selectedRegion = null;
    description.textContent = '지역을 고르면 그곳의 판이 어떻게 움직이는지 볼 수 있어요.';
  }

  for (const region of regions) {
    region.addEventListener('click', () => {
      const [, nextLon, nextLat, note] = views[Number(region.dataset.plateView)];
      if (focus) setZoom(0);
      setFocus('');
      rotate(nextLon, nextLat);
      for (const other of regions) other.setAttribute('aria-pressed', String(other === region));
      selectedRegion = region;
      description.textContent = note;
    });
  }
  for (const button of focusButtons) {
    button.addEventListener('click', () => {
      const { plateFocus } = button.dataset;
      const { center, zoom, name, text } = volcanoViews[plateFocus];
      clearRegion();
      setFocus(plateFocus);
      setZoom(zoom);
      rotate(...center);
      description.textContent = name + ' · ' + text;
    });
  }
  lessonJump.addEventListener('click', () => {
    const heading = lesson.querySelector('h3');
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: 'start' });
  });
  play.addEventListener('click', () => {
    running = !running;
    syncPlay();
  });

  for (const button of [zoomOut, zoomReset, zoomIn]) {
    button.addEventListener('click', () => changeZoom(Number(button.dataset.plateZoom)));
  }
  canvas.addEventListener('wheel', event => {
    if (!event.deltaY) return;
    event.preventDefault();
    const delta = event.deltaY * (event.deltaMode === 0 ? 1 : event.deltaMode === 1 ? 16 : HEIGHT);
    if (event.timeStamp - lastWheel > 180 || Math.sign(wheelDelta) !== Math.sign(delta)) wheelDelta = 0;
    lastWheel = event.timeStamp;
    wheelDelta += delta;
    if (Math.abs(wheelDelta) < 38) return;
    changeZoom(-Math.sign(wheelDelta));
    wheelDelta = 0;
  }, { passive: false });

  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!drag || !event.isPrimary) return;
    clearRegion();
    const scale = 210 / (canvas.clientHeight * ZOOM_LEVELS[zoomIndex]);
    rotate(lon - (event.clientX - drag.x) * scale, lat + (event.clientY - drag.y) * scale);
    drag.x = event.clientX;
    drag.y = event.clientY;
  });
  canvas.addEventListener('lostpointercapture', () => { drag = null; });

  const steps = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, 15], ArrowDown: [0, -15] };
  const zoomKeys = { '+': 1, '=': 1, '-': -1, '0': 0 };
  canvas.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (Object.hasOwn(zoomKeys, event.key)) {
      event.preventDefault();
      changeZoom(zoomKeys[event.key]);
      return;
    }
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    clearRegion();
    const zoom = ZOOM_LEVELS[zoomIndex];
    rotate(lon + step[0] / zoom, lat + step[1] / zoom);
  });
  syncPlay();
}
