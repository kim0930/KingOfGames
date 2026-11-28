import { imagePreviewButton } from './arcade-image-viewer.js';

const planets = [
  { id: 'mercury', name: '수성', year: 88, spin: 1407.6, tilt: 0, eccentricity: 0.206, perihelionLongitude: 77.5, size: 13, note: '태양에 가장 가까워서 행성 중 가장 짧은 시간에 한 바퀴 돌아요.' },
  { id: 'venus', name: '금성', year: 224.7, spin: -5832.5, tilt: 177.4, eccentricity: 0.007, perihelionLongitude: 131.6, size: 17, note: '공전과 반대 방향으로 아주 느리게 돌아요. 태양 주위를 한 바퀴 도는 시간보다 자전 한 바퀴가 더 길어요.' },
  { id: 'earth', name: '지구', year: 365.2, spin: 23.9, tilt: 23.4, eccentricity: 0.017, perihelionLongitude: 102.9, size: 18, note: '태양을 향한 곳은 낮, 반대쪽은 밤이에요. 지구가 자전하면 우리가 서 있는 곳의 낮과 밤이 바뀌어요.' },
  { id: 'mars', name: '화성', year: 687, spin: 24.6, tilt: 25.2, eccentricity: 0.094, perihelionLongitude: -23.9, size: 14, note: '한 바퀴 자전하는 데 걸리는 시간이 지구와 비슷해요.' },
  { id: 'jupiter', name: '목성', year: 4331, spin: 9.9, tilt: 3.1, eccentricity: 0.049, perihelionLongitude: 14.7, size: 27, note: '행성 중 가장 크고, 자전도 가장 빨라요.' },
  { id: 'saturn', name: '토성', year: 10747, spin: 10.7, tilt: 26.7, eccentricity: 0.052, perihelionLongitude: 92.6, size: 34, note: '토성의 뚜렷한 고리는 주로 얼음 조각으로 이루어져 있어요.' },
  { id: 'uranus', name: '천왕성', year: 30589, spin: -17.2, tilt: 97.8, eccentricity: 0.047, perihelionLongitude: 171, size: 20, note: '자전축이 거의 옆으로 누워 있어요. 금성처럼 공전과 반대 방향으로 자전해요.' },
  { id: 'neptune', name: '해왕성', year: 60189, spin: 16.1, tilt: 28.3, eccentricity: 0.010, perihelionLongitude: 45, size: 19, note: '태양에서 가장 먼 행성이에요. 지구가 약 165번 공전하는 동안 해왕성은 한 바퀴 돌아요.' },
];

const initialPlanet = planets[2];
const number = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1 });
const asset = id => './assets/sunlit/earth/solar/' + id + '.webp';

function icon(id) {
  return '<img src="' + asset(id) + '" alt="" draggable="false">';
}

function orbitTime(planet) {
  return planet.year < 1000 ? number.format(planet.year) + '일' : number.format(planet.year / 365.25) + '년';
}

function spinTime(planet) {
  const hours = Math.abs(planet.spin);
  return hours < 48 ? number.format(hours) + '시간' : number.format(hours / 24) + '일';
}

function tracks() {
  return planets.map((planet, index) => {
    const width = 23 + 9.4 * index;
    const height = width * Math.sqrt(1 - planet.eccentricity ** 2);
    const focusOffset = (width / 2) * planet.eccentricity;
    return '<span class="solar-orbit-frame" style="--perihelion-longitude:' + planet.perihelionLongitude + 'deg">'
      + '<span class="solar-track' + (planet === initialPlanet ? ' solar-chosen' : '') + '" data-orbit="' + planet.id + '" style="--track-width:'
      + width.toFixed(3) + '%;--track-height:' + height.toFixed(3) + '%;--focus-offset:' + focusOffset.toFixed(3) + '%;--planet-size:' + planet.size + 'px">'
      + '<span class="solar-apsis solar-perihelion"></span><span class="solar-apsis solar-aphelion"></span>'
      + '<span class="solar-orbit-wheel"><span class="solar-orbit-planet">' + icon(planet.id) + '</span></span></span></span>';
  }).join('');
}

function orbitKeyframes(eccentricity) {
  // Equal time samples have equal mean-anomaly increments. Solve Kepler's equation for each sample.
  return Array.from({ length: 65 }, (_, step) => {
    const meanAnomaly = step / 64 * 2 * Math.PI;
    let anomaly = meanAnomaly;
    for (let iteration = 0; iteration < 5; iteration++) {
      anomaly -= (anomaly - eccentricity * Math.sin(anomaly) - meanAnomaly) / (1 - eccentricity * Math.cos(anomaly));
    }
    const x = (50 * Math.cos(anomaly)).toFixed(5);
    const y = (-50 * Math.sin(anomaly)).toFixed(5);
    return { transform: 'translate(' + x + '%, ' + y + '%)' };
  });
}

function startOrbits(panel, paused) {
  return planets.map((planet, index) => {
    const wheel = panel.querySelector('[data-orbit="' + planet.id + '"] .solar-orbit-wheel');
    const duration = 1000 * (5 + 4 * Math.log2(planet.year / planets[0].year + 1));
    const delay = -duration * ((index * 0.382 + 0.08) % 1);
    const motion = wheel.animate(orbitKeyframes(planet.eccentricity), { duration, delay, iterations: Infinity });
    if (paused) motion.pause();
    return motion;
  });
}

function rotation(planet) {
  const duration = 3.6 + 2.4 * Math.log10(Math.abs(planet.spin) / 9.9);
  const tilt = planet.tilt > 90 ? planet.tilt - 180 : planet.tilt;
  const reverse = planet.spin < 0;
  return '<div class="solar-spin solar-sky" role="img" aria-label="' + planet.name + '의 자전 모형. 자전축 기울기 약 '
    + number.format(planet.tilt) + '도. ' + (reverse ? '공전과 반대 방향.' : '공전과 같은 방향.') + '">'
    + '<div class="solar-spin-label"><strong>' + planet.name + '</strong><span>' + (reverse ? '↻ 공전과 반대 방향' : '↺ 공전과 같은 방향') + '</span></div>'
    + '<div class="solar-spin-globe" style="--axis-tilt:' + tilt + 'deg;--spin-duration:' + duration.toFixed(2) + 's">'
    + '<span class="solar-axis"></span><span class="solar-spin-image" style="--planet-image:url(' + asset(planet.id) + ');--spin-strip:url(' + asset(planet.id + '-spin') + ')"'
    + ' data-reverse="' + reverse + '"></span></div><span class="solar-axis-key">점선 · 자전축</span></div>'
    + '<figcaption><strong>자전 · 자기 축을 한 바퀴</strong><dl class="solar-facts">'
    + '<div><dt>공전 한 바퀴</dt><dd>약 ' + orbitTime(planet) + '</dd></div>'
    + '<div><dt>자전 한 바퀴</dt><dd>약 ' + spinTime(planet) + '</dd></div>'
    + '<div><dt>자전축 기울기</dt><dd>약 ' + number.format(planet.tilt) + '°</dd></div></dl>'
    + '<p>' + planet.note + '</p>' + imagePreviewButton(asset(planet.id), planet.name, '행성 사진 크게 보기') + '</figcaption>';
}

export function createSolarSystem(control) {
  const startsPaused = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
  let planet = initialPlanet;
  let paused = startsPaused;
  let orbitPanel = null;
  let orbitMotions = [];

  function stopOrbits() {
    for (const motion of orbitMotions) motion.cancel();
    orbitMotions = [];
    orbitPanel = null;
  }

  function reset() {
    stopOrbits();
    planet = initialPlanet;
    paused = startsPaused;
  }

  function handle(command, value) {
    if (command === 'solar-motion') paused = !paused;
    if (command === 'solar-planet') planet = planets.find(item => item.id === value) ?? planet;
  }

  function refresh(container) {
    const panel = container.querySelector('.solar-lab');
    if (panel !== orbitPanel) {
      stopOrbits();
      orbitPanel = panel;
      if (panel) orbitMotions = startOrbits(panel, paused);
    }
    if (!panel) return;
    if (panel.dataset.paused !== String(paused)) {
      panel.dataset.paused = String(paused);
      for (const motion of orbitMotions) {
        if (paused) motion.pause();
        else motion.play();
      }
      panel.querySelector('[data-action="learn-solar-motion"]').textContent = paused ? '▶ 움직이기' : '⏸ 잠깐 멈추기';
    }
    if (panel.dataset.planet === planet.id) return;
    panel.dataset.planet = planet.id;
    panel.querySelector('.solar-orbit-sky').setAttribute('aria-label', '태양을 초점으로 하는 여덟 타원 궤도. ' + planet.name + '의 근일점과 원일점 표시.');
    panel.querySelector('.solar-eccentricity').textContent = planet.name + '의 이심률 ' + planet.eccentricity.toFixed(3);
    panel.querySelector('.solar-spin-figure').innerHTML = rotation(planet);
    for (const button of panel.querySelectorAll('[data-action="learn-solar-planet"]')) {
      button.setAttribute('aria-pressed', String(button.dataset.value === planet.id));
    }
    for (const track of panel.querySelectorAll('.solar-track')) {
      track.classList.toggle('solar-chosen', track.dataset.orbit === planet.id);
    }
  }

  function render() {
    // Keep the orbit lights and their animation timelines intact when a planet is selected.
    const planetButtons = planets.map(item =>
      control(icon(item.id) + item.name, 'solar-planet', item.id, 'earth-step solar-planet-button')
        .replace('<button ', '<button aria-pressed="' + (item === initialPlanet) + '" ')
    ).join('');
    return '<section class="solar-lab" data-planet="' + initialPlanet.id + '" data-paused="' + startsPaused + '">'
      + '<div class="solar-controls"><div><h3 id="earth-heading" class="earth-active-heading" tabindex="-1">태양계의 공전과 자전</h3>'
      + '<p>행성을 골라 두 가지 움직임을 비교해 보세요.</p></div>'
      + control(startsPaused ? '▶ 움직이기' : '⏸ 잠깐 멈추기', 'solar-motion') + '</div>'
      + '<div class="earth-steps solar-planets" role="group" aria-label="태양계 행성 고르기">' + planetButtons + '</div>'
      + '<div class="earth-exhibit solar-figures"><figure class="earth-figure">'
      + '<div class="solar-orbit-sky solar-sky" role="img" aria-label="태양을 초점으로 하는 여덟 타원 궤도. 지구의 근일점과 원일점 표시.">'
      + '<span class="solar-pole-note">태양계 북쪽에서 본 모습</span><div class="solar-orbit-map">' + tracks()
      + '<span class="solar-sun">' + icon('sun') + '</span></div></div>'
      + '<figcaption><strong>공전 · 태양을 한 초점에 둔 타원</strong><p class="solar-eccentricity">지구의 이심률 0.017</p>'
      + '<ul class="solar-orbit-legend"><li class="solar-legend-near">가장 가까운 점 · 근일점</li><li class="solar-legend-far">가장 먼 점 · 원일점</li></ul>'
      + '<p>이심률이 0이면 원이에요. 값이 클수록 더 길쭉해져요. 행성은 태양 가까이에서 더 빨리 움직여요.</p>'
      + '<p class="earth-credit">궤도 간격·행성 크기·공전 시간은 보기 쉽게 조정했어요. '
      + '<a href="https://science.nasa.gov/solar-system/orbits-and-keplers-laws/" target="_blank" rel="noopener noreferrer">NASA 케플러 법칙</a> · '
      + '<a href="https://ssd.jpl.nasa.gov/planets/approx_pos.html" target="_blank" rel="noopener noreferrer">JPL 궤도 요소</a></p></figcaption>'
      + '</figure><figure class="earth-figure solar-spin-figure">' + rotation(initialPlanet) + '</figure></div></section>';
  }

  return { reset, handle, refresh, render };
}
