import { arrow, circle, clamp, ease, fill, glow, gradient, label, stroke } from './earth-geology-art.js';

export const ringSource = 'https://www.usgs.gov/media/images/ring-fire';
export const hawaiiSource = 'https://www.usgs.gov/observatories/hvo/evolution-hawaiian-volcanoes';
export const ringColor = '#ff916a';
export const hotspotColor = '#e0b6ff';

// Representative Pacific Rim volcanoes (Smithsonian Global Volcanism Program).
export const ringVolcanoes = [
  [138.73, 35.36], [123.69, 13.26], [110.45, -7.54], [175.57, -39.28],
  [-163.97, 54.76], [-122.18, 46.20], [-98.62, 19.02], [-78.44, -.68], [-71.94, -39.42],
];

// A simplified trace through examples along the Hawaiian Ridge, from Kure to Hawai‘i.
export const hawaiianRidge = [
  [-178.33, 28.42], [-177.37, 28.21], [-175.87, 27.93], [-173.97, 26.06],
  [-171.74, 25.77], [-167.99, 25.00], [-166.29, 23.75], [-164.70, 23.58],
  [-161.92, 23.06], [-159.52, 22.07], [-157.98, 21.47], [-156.34, 20.79],
  [-155.52, 19.56], [-155.27, 18.92],
];

const WIDTH = 640;
const HEIGHT = 296;
const WATERLINE = 104;
const SEABED = 176;
const HOTSPOT_X = 525;
const VOLCANO_SPACING = 108;
const START_TIME = .1;
const END_TIME = 4.32;
const DURATION = 15200;
const summaries = [
  { at: 0, preview: 0, title: '해저 화산이 자라요', text: '열점 위에서 마그마가 바다 밑으로 분출해 해저 화산이 자라요.' },
  { at: .09, preview: .18, title: '첫 화산섬이 수면 위로 나와요', text: '용암이 넓게 퍼져 굳기를 반복하면 완만한 방패 모양의 화산이 자라요. 꼭대기가 수면 위에 드러나 섬이 돼요.' },
  { at: .34, preview: .6, title: '화산섬이 하나씩 생겨 줄을 이어요', text: '먼저 생긴 섬은 태평양판과 함께 북서쪽으로 이동해요. 열점 위에서 다음 화산이 자라면서 섬들이 줄지어 늘어나요.' },
  { at: .68, preview: .79, title: '오래된 섬이 깎여 낮아져요', text: '비와 파도가 암석을 깎아 골짜기가 생겨요. 오랜 시간이 지나면서 섬이 낮아지고 바다 밑으로도 조금씩 내려앉아요.' },
  { at: .9, preview: 1, title: '가라앉은 섬은 해산이 돼요', text: '깎이고 내려앉은 섬의 꼭대기가 수면 아래로 잠기면 바다 밑 산인 해산이 돼요. 열점 위에서는 새 해저 화산이 자라요.' },
];

export function hotspotFigure(external) {
  return `<section class="earth-hotspot-lesson" data-hotspot-lesson hidden aria-labelledby="earth-hotspot-title">
    <div class="earth-summary">
      <h3 id="earth-hotspot-title" tabindex="-1">하와이 같은 화산섬은 어떻게 생길까요?</h3>
      <p>판이 북서쪽으로 움직이는 동안, 같은 자리의 열점 위에서 화산이 차례로 자라요. 아주 오랜 변화를 짧게 보여 주는 모형이에요.</p>
    </div>
    <figure class="earth-figure earth-geology">
      <canvas width="${WIDTH * 2}" height="${HEIGHT * 2}" role="img" aria-label="${summaries[0].title}. ${summaries[0].text}"></canvas>
      <figcaption>
        <div class="earth-motion">
          <button type="button" class="earth-motion-button" data-hotspot-play>과정 재생</button>
          <input type="range" class="earth-motion-slider" min="0" max="100" value="0" aria-label="화산섬이 생기는 과정">
        </div>
        <p data-hotspot-caption><strong>${summaries[0].title}</strong> · ${summaries[0].text}</p>
      </figcaption>
    </figure>
    <p class="earth-reference">자료 · ${external(hawaiiSource, '미국 지질조사국 하와이 화산의 발달')}</p>
  </section>`;
}

function buildBackground() {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * 2;
  canvas.height = HEIGHT * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  ctx.fillStyle = gradient(ctx, 0, 0, 0, WATERLINE, ['#427a9a', '#8ebcce', '#e5e5c2']);
  ctx.fillRect(0, 0, WIDTH, WATERLINE);
  fill(ctx, circle(526, 43, 18), '#fff0b8');
  fill(ctx, new Path2D('M28 71 Q67 49 104 65 Q137 44 188 64 Q216 61 246 73Z M360 51 Q392 37 420 50 Q453 40 476 55Z'), '#e7f3e792');
  ctx.fillStyle = gradient(ctx, 0, WATERLINE, 0, 206, ['#4d9cb5', '#205575']);
  ctx.fillRect(0, WATERLINE, WIDTH, HEIGHT - WATERLINE);
  stroke(ctx, new Path2D('M0 104 H640'), '#a6dbeaaa', 1.2);
  ctx.fillStyle = gradient(ctx, 0, 232, 0, HEIGHT, ['#6a4659', '#a45c58', '#5d3c55']);
  ctx.fillRect(0, 230, WIDTH, HEIGHT - 230);
  stroke(ctx, new Path2D('M0 257 Q93 246 168 262 T340 261 T507 264 T640 263 M0 275 Q101 256 225 281 T424 278 T640 285'), '#db956f59', 2);
  return canvas;
}

function volcanoAtAge(age) {
  const x = HOTSPOT_X - VOLCANO_SPACING * age;
  const growth = 15 * ease(clamp(age / .13)) + 108 * ease(clamp(age / .75));
  const erosion = ease(clamp((age - 1.25) / 2.8));
  const subsidence = 34 * ease(clamp((age - 3.06) / 1.26));
  const height = growth - 47 * erosion;
  const peak = SEABED + subsidence - height;
  const magma = ease(clamp(age / .13)) * (1 - ease(clamp((age - .71) / .27)));
  return { x, height, peak, erosion, subsidence, magma };
}

function drawShield(ctx, { x, height, peak, erosion, subsidence, magma }) {
  if (height < 2) return;
  const base = SEABED + subsidence + 3;
  const spread = 11 + height * .56;
  const shoulder = Math.min(spread * .36, 16 + 6 * erosion);
  const notch = Math.min(height * .19, 10 * erosion);
  const shield = new Path2D(`M${x - spread} ${base}
    C${x - spread * .72} ${base - 7} ${x - spread * .48} ${peak + height * .35} ${x - shoulder} ${peak + height * .08}
    Q${x - 9} ${peak - height * .035} ${x - 4} ${peak}
    L${x + 5} ${peak + notch} ${x + shoulder * .69} ${peak + height * .035}
    C${x + spread * .42} ${peak + height * .22} ${x + spread * .74} ${base - 6} ${x + spread} ${base} Z`);
  fill(ctx, shield, gradient(ctx, x - 18, peak, x + 22, base, magma < .12 ? ['#b4b974', '#7d795a', '#465369'] : ['#d2ae77', '#936f62', '#495368']));
  stroke(ctx, shield, '#203947', 2.5);
  ctx.save();
  ctx.clip(shield);
  for (const fraction of [.25, .47, .7, .89]) {
    const y = peak + height * fraction;
    stroke(ctx, new Path2D(`M${x - spread} ${y + 11} Q${x} ${y - 12} ${x + spread} ${y + 12}`), '#f5cba565', 1.7);
  }
  if (erosion > 0) {
    const furrows = new Path2D(`M${x - 9} ${peak + 3} q-8 20 -25 36 l-12 19
      M${x + 5} ${peak + notch} q3 16 18 26 l13 16 M${x + 20} ${peak + 12} q9 23 25 30`);
    ctx.globalAlpha = erosion;
    stroke(ctx, furrows, '#433c3e', 3.7);
    stroke(ctx, furrows, '#a69768', 1.1);
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = gradient(ctx, 0, WATERLINE, 0, 206, ['#29789938', '#185a7c9c']);
  ctx.fillRect(x - spread, WATERLINE, 2 * spread, HEIGHT - WATERLINE);
  ctx.restore();
}

function drawMovingPlate(ctx, distance, seabedAt) {
  const top = new Path2D();
  const plate = new Path2D();
  top.moveTo(0, seabedAt(0));
  plate.moveTo(0, seabedAt(0));
  for (let x = 8; x <= WIDTH; x += 8) {
    top.lineTo(x, seabedAt(x));
    plate.lineTo(x, seabedAt(x));
  }
  for (let x = WIDTH; x >= 0; x -= 8) plate.lineTo(x, seabedAt(x) + 56);
  plate.closePath();
  fill(ctx, plate, gradient(ctx, 0, SEABED - 1, 0, 255, ['#5a8b9b', '#376074', '#263e52']));
  stroke(ctx, plate, '#243d50', 2);
  stroke(ctx, top, '#a6d3ceac', 2);

  const spacing = 48;
  const first = Math.floor(distance / spacing);
  const texture = new Path2D();
  for (let i = first; i * spacing - distance < WIDTH + spacing; i++) {
    const x = i * spacing - distance;
    texture.moveTo(x + 3, seabedAt(x + 3) + 18);
    texture.lineTo(x - 5, seabedAt(x - 5) + 41);
    texture.moveTo(x + 12, seabedAt(x + 12) + 27);
    const end = x + (i % 3 === 0 ? 38 : 27);
    texture.lineTo(end, seabedAt(end) + 27);
    texture.moveTo(x + 18, seabedAt(x + 18) + 35);
    texture.lineTo(x + 24, seabedAt(x + 24) + 35);
  }
  stroke(ctx, texture, '#aed7dbac', 1.6);
}

function drawVent(ctx, { x, peak, height, magma }, time) {
  if (magma <= 0 || height < 2) return;
  const startY = 257;
  const bendY = 182;
  const endY = peak + 3;
  const vent = new Path2D(`M${HOTSPOT_X} ${startY} Q${HOTSPOT_X} ${bendY} ${x} ${endY}`);
  ctx.save();
  ctx.globalAlpha = magma;
  stroke(ctx, vent, '#7b4046', 7);
  stroke(ctx, vent, '#ffad6c', 3.5);
  for (let i = 0; i < 4; i++) {
    const t = (time * .92 + i * .25) % 1;
    const u = 1 - t;
    const dotX = HOTSPOT_X + (x - HOTSPOT_X) * t * t;
    const dotY = u * u * startY + 2 * u * t * bendY + t * t * endY;
    fill(ctx, circle(dotX, dotY, 2.6), '#ffe3a2');
  }
  ctx.restore();
}

function drawSection(ctx, background, progress) {
  ctx.drawImage(background, 0, 0, WIDTH, HEIGHT);
  const time = START_TIME + (END_TIME - START_TIME) * progress;
  const volcanoes = Array.from({ length: Math.floor(time) + 1 }, (_, i) => volcanoAtAge(time - i));
  const subsiding = volcanoes.filter(volcano => volcano.subsidence > 0);
  const seabedAt = x => SEABED + subsiding.reduce((depth, volcano) => depth
    + volcano.subsidence * ease(clamp(1 - Math.abs(volcano.x - x) / 105)), 0);
  for (const volcano of volcanoes) drawShield(ctx, volcano);
  drawMovingPlate(ctx, time * VOLCANO_SPACING, seabedAt);
  glow(ctx, HOTSPOT_X, 259, 58, '#ef71558f');
  const plume = new Path2D(`M${HOTSPOT_X - 42} 296 Q${HOTSPOT_X - 11} 271 ${HOTSPOT_X - 13} 247
    Q${HOTSPOT_X - 15} 232 ${HOTSPOT_X} 222 Q${HOTSPOT_X + 17} 234 ${HOTSPOT_X + 14} 247
    Q${HOTSPOT_X + 12} 270 ${HOTSPOT_X + 43} 296 Z`);
  fill(ctx, plume, gradient(ctx, HOTSPOT_X, 296, HOTSPOT_X, 222, ['#b45a69', '#fa805d', '#ffc476']));
  for (const volcano of volcanoes) drawVent(ctx, volcano, time);
  stroke(ctx, new Path2D('M13 113 q14 -2 34 0 M552 116 q31 -3 62 0 M595 129 h26'), '#a6dbeaa3', 1.2);
  arrow(ctx, 127, 214, Math.PI, 44, '#b7f1ee');
  label(ctx, '태평양판 · 북서쪽', 145, 250, 149, 214, '#b7f1ee');
  label(ctx, '맨틀 열점', 438, 256, HOTSPOT_X, 253, hotspotColor);
  label(ctx, '수면', 593, 71, 597, 104, '#b7f1ee');
  const oldest = volcanoes[0];
  const newest = volcanoes.at(-1);
  if (progress >= summaries[3].at) {
    const submerged = oldest.peak >= WATERLINE;
    label(ctx, submerged ? '해산' : '침식으로 낮아진 섬',
      Math.max(submerged ? 65 : 108, oldest.x - 36), 30, oldest.x, oldest.peak, submerged ? '#b7f1ee' : '#ffe4b3');
  }
  if (newest.height >= 8) {
    const name = newest.peak > WATERLINE ? (volcanoes.length > 1 ? '새 해저 화산' : '해저 화산') : '화산섬';
    label(ctx, name, 455, 25, newest.x, newest.peak, '#ffe4b3');
  }
}

export function refreshHotspotLesson(lesson) {
  const ctx = lesson.querySelector('canvas').getContext('2d');
  if (!ctx) return () => {};
  ctx.scale(2, 2);
  const background = buildBackground();
  const button = lesson.querySelector('[data-hotspot-play]');
  const slider = lesson.querySelector('input');
  const caption = lesson.querySelector('[data-hotspot-caption]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let progress = 0;
  let phase = -1;
  let frame = 0;

  function paint() {
    drawSection(ctx, background, progress);
    slider.value = Math.round(progress * 100);
    const next = summaries.findLastIndex(stage => progress >= stage.at);
    if (next === phase) return;
    phase = next;
    const { title, text } = summaries[phase];
    caption.firstElementChild.textContent = title;
    caption.lastChild.textContent = ' · ' + text;
    slider.setAttribute('aria-valuetext', title);
    ctx.canvas.setAttribute('aria-label', title + '. ' + text);
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    button.textContent = progress >= 1 ? '다시 재생' : '과정 재생';
  }

  button.addEventListener('click', () => {
    if (frame) { pause(); return; }
    if (reducedMotion.matches) {
      progress = summaries[(phase + 1) % summaries.length].preview;
      paint();
      pause();
      return;
    }
    if (progress >= 1) progress = 0;
    const start = performance.now() - progress * DURATION;
    button.textContent = '일시 정지';
    const tick = now => {
      if (!lesson.isConnected || lesson.hidden || lesson.closest('dialog:not([open])')) { pause(); return; }
      progress = clamp((now - start) / DURATION);
      paint();
      if (progress >= 1) pause();
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  });
  slider.addEventListener('input', () => {
    progress = Number(slider.value) / 100;
    pause();
    paint();
  });
  paint();
  return pause;
}
