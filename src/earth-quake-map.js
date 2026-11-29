import { worldLand, quakeGeometry, koreaLand } from '../assets/sunlit/earth/quake-map-geometry.js';
import { quakeEvents, koreanQuakeEvents, koreanQuakeMap } from './earth-quake-events.js';
import { WIDTH, HEIGHT, arrow, circle, fill, gradient, stroke } from './earth-geology-art.js';

const markerColor = '#ffb882';
const pohangColor = '#89e7f3';
const boundaryColor = '#fff1a6';
const motionColor = '#b1f5df';
const geographySource = 'https://www.naturalearthdata.com/about/terms-of-use/';

function coordinate(value, positive, negative) {
  return Math.abs(value).toFixed(3) + '°' + (value < 0 ? negative : positive);
}

function coordinates([lon, lat]) {
  return coordinate(lat, 'N', 'S') + ' · ' + coordinate(lon, 'E', 'W');
}

function dateLabel(date) {
  const [year, month, day] = date.split('-').map(Number);
  return `<time datetime="${date}">${year}년 ${month}월 ${day}일</time>`;
}

function eventSources(event, external) {
  return event.references.map(([name, href]) => external(href, name)).join(' · ');
}

export function quakeMapCard(cause, external) {
  const event = quakeEvents[cause];
  const coords = coordinates(event.epicenter);
  const marker = event.marker ?? '진앙';
  const plateLegend = event.boundary ? '<span class="earth-map-plate">' + event.boundary.name + ' (개략)</span>'
    + '<span class="earth-map-vector">판의 이동 방향</span>' : '';
  const mapCredits = external(geographySource, 'Natural Earth')
    + (event.boundary ? ' · ' + external('https://github.com/fraxen/tectonicplates', 'PB2002 · Bird, Nordpil, csterling')
      + ' (' + external('https://opendatacommons.org/licenses/by/1-0/', 'ODC-BY 1.0') + ')' : '');
  return `<section class="earth-quake-record" aria-labelledby="earth-quake-record-title">
    <header class="earth-quake-record-head">
      <span>실제 사례</span>
      <h3 id="earth-quake-record-title" tabindex="-1">${event.name}</h3>
      <p>${dateLabel(event.date)}<small> (현지)</small> · 규모 <strong>${event.magnitude}</strong></p>
    </header>
    <figure class="earth-quake-map">
      <canvas data-quake-map="${cause}" width="${WIDTH * 2}" height="${HEIGHT * 2}" role="img"
        aria-label="${event.location}의 ${marker}을 표시한 지도. ${coords}.${event.boundary ? ' ' + event.boundary.name + '와 판의 이동 방향이 표시돼요.' : ''}"></canvas>
      <figcaption class="earth-map-legend"><span class="earth-map-event">${marker} · ${coords}</span>${plateLegend}</figcaption>
    </figure>
    <div class="earth-quake-record-details">
      <p><strong>어디서</strong> ${event.location}</p>
      <p><strong>왜</strong> ${event.cause}</p>
      <p class="earth-credit">${eventSources(event, external)}</p>
      <p class="earth-credit">지도 ${mapCredits}</p>
    </div>
  </section>`;
}

export function koreanQuakeComparison(external, control) {
  const project = mapProjection(koreanQuakeMap);
  const [[x1, y1], [x2, y2]] = koreanQuakeEvents.map(event => project(...event.epicenter));
  const distance = Math.round(Math.hypot(x2 - x1, y2 - y1) * 111.2 * koreanQuakeMap.width / WIDTH);
  const entries = koreanQuakeEvents.map(event => `
    <article class="earth-quake-record earth-korea-event" data-quake-model="${event.model}">
      <header class="earth-quake-record-head">
        <span>${event.type}</span>
        <h4>${event.name}</h4>
        <p>${dateLabel(event.date)} · 규모 <strong>${event.magnitude}</strong> · 깊이 ${event.depth}</p>
      </header>
      <div class="earth-quake-record-details">
        <p><strong>어디서</strong> ${event.location}</p>
        <p><strong>왜</strong> ${event.cause}</p>
        <p class="earth-credit">${eventSources(event, external)}</p>
        ${control(event.model === 'intraplate' ? '판 내부 지진 모형 보기' : '촉발 지진 모형 보기',
          'earth-quake-cause', event.model, 'earth-step earth-korea-model')}
      </div>
    </article>`).join('');
  const alt = koreanQuakeEvents.map(event => event.mapLabel + ' ' + coordinates(event.epicenter)).join('. ');
  return `<section class="earth-korea-compare" aria-labelledby="earth-korea-heading">
    <h3 id="earth-korea-heading" tabindex="-1">경주·포항 지진 비교</h3>
    <div class="earth-korea-exhibit">
      <div class="earth-figure">
        <figure class="earth-quake-map">
          <canvas data-quake-map="korea" width="${WIDTH * 2}" height="${HEIGHT * 2}" role="img"
            aria-label="경북 동해안 지도. ${alt}. 포항 진앙은 경주 진앙의 북동쪽에 있어요."></canvas>
          <figcaption class="earth-map-legend">
            <span class="earth-map-event">경주 진앙</span><span class="earth-map-event earth-map-pohang">포항 진앙</span>
            <span class="earth-map-distance">직선거리 약 ${distance}km</span>
          </figcaption>
        </figure>
        <p class="earth-credit earth-korea-credit">진앙 자료 기상청 · 지도 ${external(geographySource, 'Natural Earth')}</p>
      </div>
      <div class="earth-geology-notes">${entries}</div>
    </div>
  </section>`;
}

function mapProjection(event) {
  const [lon, lat] = event.center;
  const scale = WIDTH / event.width;
  const longitudeScale = scale * Math.cos(lat * Math.PI / 180);
  return (x, y) => [WIDTH / 2 + (x - lon) * longitudeScale, HEIGHT / 2 - (y - lat) * scale];
}

function mapText(ctx, text, x, y, size = 23, color = '#eff4de') {
  ctx.font = '700 ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const padding = ctx.measureText(text).width / 2 + 9;
  const position = Math.max(padding, Math.min(WIDTH - padding, x));
  ctx.strokeStyle = '#182d31';
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.strokeText(text, position, y);
  ctx.fillStyle = color;
  ctx.fillText(text, position, y);
}

function graticule(ctx, project, event) {
  const [lon, lat] = event.center;
  const step = [0.25, 0.5, 1, 2, 5].find(interval => interval >= event.width / 7);
  const grid = new Path2D();
  for (let value = step * Math.floor((lon - event.width) / step); value < lon + event.width; value += step) {
    const [x] = project(value, lat);
    grid.moveTo(x, 0);
    grid.lineTo(x, HEIGHT);
  }
  for (let value = step * Math.floor((lat - event.width) / step); value < lat + event.width; value += step) {
    const [, y] = project(lon, value);
    grid.moveTo(0, y);
    grid.lineTo(WIDTH, y);
  }
  stroke(ctx, grid, '#16343e26', 1);
}

function worldInset(ctx, [lon, lat]) {
  const x = WIDTH - 183;
  const y = 12;
  const frame = new Path2D();
  frame.roundRect(x, y, 170, 86, 8);
  fill(ctx, frame, '#18343c');
  stroke(ctx, frame, '#f2f0da91', 1.5);
  ctx.save();
  ctx.clip(frame);
  ctx.translate(x + 5, y + 6);
  ctx.scale(160 / 360, 74 / 152);
  fill(ctx, new Path2D(worldLand), '#a9beb0');
  fill(ctx, circle(lon + 180, 84 - lat, 10), '#2b3234');
  fill(ctx, circle(lon + 180, 84 - lat, 6), markerColor);
  ctx.restore();
}

function scaleAndNorth(ctx, event) {
  const km = [10, 25, 50, 100, 200].find(distance => distance * WIDTH / (111.2 * event.width) >= 58);
  const bar = km * WIDTH / (111.2 * event.width);
  const y = HEIGHT - 19;
  const scale = new Path2D(`M18 ${y - 6} V${y} H${18 + bar} V${y - 6}`);
  stroke(ctx, scale, '#193136', 5);
  stroke(ctx, scale, '#ecf2dc', 2);
  mapText(ctx, km + ' km', 18 + bar / 2, y - 17, 19);
  arrow(ctx, 29, 39, -Math.PI / 2, 20, '#eff4de');
  mapText(ctx, 'N', 29, 20, 17);
}

function drawMarker(ctx, event, project, diamond) {
  const [x, y] = project(...event.epicenter);
  const [dx, dy] = event.markerOffset ?? [56, -43];
  const color = diamond ? pohangColor : markerColor;
  const pin = radius => diamond
    ? new Path2D(`M${x} ${y - radius} l${radius} ${radius} -${radius} ${radius} -${radius} -${radius} Z`)
    : circle(x, y, radius);
  stroke(ctx, new Path2D(`M${x} ${y} l${dx * .77} ${dy * .77}`), '#293d42', 3);
  fill(ctx, pin(13), '#293d42');
  stroke(ctx, pin(11), color, 2.5);
  fill(ctx, pin(5.5), color);
  mapText(ctx, event.mapLabel ?? event.marker ?? '진앙', x + dx, y + dy, 25, diamond ? '#b7f4ff' : '#ffd4af');
}

function drawMap(ctx, event, geometry, markers = [event]) {
  const project = mapProjection(event);
  ctx.fillStyle = gradient(ctx, 10, 0, WIDTH, HEIGHT, ['#74a9b6', '#408092', '#2a627b']);
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const land = new Path2D(geometry.land);
  fill(ctx, land, gradient(ctx, 30, 0, WIDTH, HEIGHT, ['#d3d6b0', '#b1c39e', '#91ae8c']));
  stroke(ctx, land, '#345a58', 1.6);
  fill(ctx, new Path2D(geometry.lakes), '#78a4a6');
  stroke(ctx, new Path2D(geometry.rivers), '#4c8290a6', 1.7);
  graticule(ctx, project, event);
  ctx.setLineDash([5, 4]);
  stroke(ctx, new Path2D(geometry.borders), '#315451b5', 2.2);
  if (event.boundary) {
    const boundary = new Path2D(geometry.boundary);
    ctx.setLineDash([]);
    stroke(ctx, boundary, '#4b3b42', 6);
    ctx.setLineDash([9, 6]);
    stroke(ctx, boundary, boundaryColor, 3);
  }
  ctx.setLineDash([]);
  for (const [fromLon, fromLat, toLon, toLat] of event.arrows ?? []) {
    const [x1, y1] = project(fromLon, fromLat);
    const [x2, y2] = project(toLon, toLat);
    arrow(ctx, x2, y2, Math.atan2(y2 - y1, x2 - x1), Math.hypot(x2 - x1, y2 - y1), motionColor);
  }
  for (const [name, lon, lat, dx, dy] of event.places) {
    const [x, y] = project(lon, lat);
    if (dx !== undefined) {
      stroke(ctx, new Path2D(`M${x} ${y} l${dx * .65} ${dy * .62}`), '#2b4a4b', 2);
      fill(ctx, circle(x, y, 3.7), '#213638');
    }
    mapText(ctx, name, x + (dx ?? 0), y + (dy ?? 0), dx === undefined ? 23 : 21);
  }
  if (markers.length === 2) {
    const [[x1, y1], [x2, y2]] = markers.map(marker => project(...marker.epicenter));
    const distance = new Path2D(`M${x1} ${y1} L${x2} ${y2}`);
    ctx.setLineDash([7, 6]);
    stroke(ctx, distance, '#2d4c52', 3);
    ctx.setLineDash([]);
  }
  markers.forEach((marker, index) => drawMarker(ctx, marker, project, index === 1));
  worldInset(ctx, event.epicenter ?? event.center);
  scaleAndNorth(ctx, event);
}

export function refreshQuakeMap(container) {
  const canvas = container.querySelector('[data-quake-map]');
  if (!canvas || canvas.dataset.ready) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const cause = canvas.dataset.quakeMap;
  ctx.scale(2, 2);
  if (cause === 'korea') {
    drawMap(ctx, koreanQuakeMap, { land: koreaLand, lakes: '', rivers: '', borders: '' }, koreanQuakeEvents);
  } else {
    drawMap(ctx, quakeEvents[cause], quakeGeometry[cause]);
  }
  canvas.dataset.ready = 'true';
  container.querySelector('.earth-quake-map-jump')?.addEventListener('click', () => {
    const title = container.querySelector('#earth-quake-record-title');
    title.focus({ preventScroll: true });
    title.scrollIntoView({ block: 'start' });
  });
}
