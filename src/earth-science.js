import { createSolarSystem } from './solar-system.js';
import { imagePreviewButton, zoomableImage } from './arcade-image-viewer.js';

const photos = {
  fault: ['샌안드레아스 단층을 하늘에서 찍은 사진', '계곡을 가로지르는 긴 경계선을 찾아보세요.', 'Aerial-SanAndreas-CarrizoPlain.jpg', 'John Wiley', 'by/3.0'],
  'mantle-photo': ['화산암에 담겨 올라온 초록색 맨틀 암석 조각', '회색 화산암 한가운데 맨틀에서 온 감람암이 보여요.', 'Peridotite mantle xenolith in vesicular phonotephrite (Peridot Mesa Flow, Middle Pleistocene, 580 ka; Peridot Mesa, San Carlos Volcanic Field, Arizona) 4 (15427563898).jpg', 'James St. John', 'by/2.0'],
  moon: ['보름달의 실제 표면 사진', '', 'FullMoon2010.jpg', 'Gregory H. Revera', 'by-sa/3.0'],
  'stromatolites-photo': ['호주 해멀린 풀의 현대 스트로마톨라이트', '지금도 얕은 바다에서 미생물이 만든 돌무더기 모양의 구조를 만날 수 있어요.', 'MK-08233 Hamelin Pool Stromatolites.jpg', 'Martin Kraft', 'by-sa/3.0'],
  'trilobite-photo': ['마스트리흐트 자연사 박물관의 삼엽충 화석', '화석에서 머리와 마디가 많은 몸통을 찾아보세요.', 'Elrathia kingi.jpg', 'Ghedoghedo', 'by-sa/3.0'],
  'triceratops-photo': ['필드 자연사 박물관의 트리케라톱스 머리뼈', '눈 위의 뿔 두 개와 목을 둘러싼 넓은 뼈를 찾아보세요.', 'Triceratops skull FMNH.jpg', 'Evolutionnumber9', 'by-sa/4.0'],
  'mammoth-photo': ['스미스소니언 자연사 박물관의 털매머드 골격 전시', '뼈만 남아도 크게 휘어진 엄니를 알아볼 수 있어요.', 'Woolly mammoth Smithsonian National Museum of Natural History.jpg', 'Domenico Convertini', 'by-sa/2.0'],
  'humpback-photo': ['물속에서 헤엄치는 혹등고래', '앞지느러미가 길게 뻗은 모습을 관찰해 보세요.', 'Megaptera novaeangliae underwater NOAA.jpg', 'R. Wicklund / NOAA', ''],
};

const chapters = {
  quake: {
    name: '지진',
    hook: '땅이 흔들리는 순간',
    icon: '〰',
    source: ['미국 지질조사국', 'https://www.usgs.gov/faqs/what-earthquake-and-what-causes-them-happen'],
    steps: [
      { name: '힘이 쌓여요', title: '암석이 버티면서 힘이 쌓여요', text: '단층은 암석이 어긋날 수 있는 틈이에요. 양쪽 암석이 움직이려고 해도 마찰로 버티면 암석이 조금씩 휘어요.', view: '땅속 단층의 양쪽 암석이 서로 밀며 버티는 모습' },
      { name: '단층이 움직여요', title: '단층에서 암석이 갑자기 미끄러져요', text: '암석이 마찰을 이기고 미끄러지면 쌓여 있던 에너지가 풀려요. 미끄러지기 시작한 땅속 지점이 진원이에요.', view: '암석이 갑자기 미끄러져 어긋나고, 단층 위 주황색 점에 진원이 생기는 모습' },
      { name: '파동이 퍼져요', title: '지진파가 사방으로 퍼져요', text: '진원에서 시작된 흔들림이 땅속과 지표로 퍼져요. 진원 바로 위에 있는 지표의 지점이 진앙이에요.', view: '진원에서 파동이 퍼지고, 진원 바로 위 지표에 진앙이 표시된 모습' },
    ],
  },
  mantle: {
    name: '맨틀의 활동',
    hook: '지구 속 느린 움직임',
    icon: '◈',
    source: ['미국 지질조사국', 'https://pubs.usgs.gov/gip/dynamic/inside.html'],
    steps: [
      { name: '지구 속', title: '지각과 핵 사이에 두꺼운 맨틀이 있어요', text: '맨틀은 대부분 고체 암석이에요. 아주 긴 시간이 지나면 맨틀 암석도 모양이 변하고 매우 천천히 움직여요.', view: '얇은 지각, 두꺼운 맨틀, 중심 방향의 핵이 위아래로 표시된 단면' },
      { name: '맨틀의 흐름', title: '온도 차이로 암석이 천천히 움직여요', text: '주변보다 따뜻하고 밀도가 작은 암석은 위로, 차갑고 밀도가 큰 암석은 아래로 움직일 수 있어요. 화살표는 그 움직임을 단순하게 나타내요.', view: '맨틀의 따뜻한 부분에 위쪽 화살표, 차가운 부분에 아래쪽 화살표가 나타난 단면' },
      { name: '판의 이동', title: '판도 조금씩 움직여요', text: '판은 지각과 맨틀의 가장 윗부분이 함께 움직이는 조각이에요. 차갑고 무거운 해양판이 아래로 가라앉으며 판을 끌어당기는 것도 이동에 영향을 줘요.', view: '얇은 해양판이 다른 판 아래의 맨틀 쪽으로 내려가는 단면' },
    ],
  },
  solar: {
    name: '태양계',
    hook: '행성의 공전과 자전',
    icon: '☀',
    source: ['NASA 행성 자료표', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html'],
  },
  moon: {
    name: '달의 위상',
    hook: '매일 달라 보이는 달',
    icon: '☾',
    source: ['NASA 달의 위상', 'https://science.nasa.gov/moon/moon-phases/'],
    steps: [
      { name: '삭(새달)', text: '달이 태양 쪽에 있어요. 지구에서 보는 면은 대부분 어두워 달이 거의 보이지 않아요.' },
      { name: '초승달', text: '오른쪽 가장자리에 가느다란 빛이 보여요. 보이는 밝은 부분이 점점 넓어져요.' },
      { name: '상현달', text: '오른쪽 절반이 밝게 보여요. 새달에서 보름달로 가는 중이에요.' },
      { name: '차오르는 달', text: '밝은 부분이 절반을 넘었어요. 보름달에 가까워지고 있어요.' },
      { name: '보름달', text: '지구에서 보는 면이 거의 모두 밝아요. 달의 얼룩과 둥근 충돌 자국을 찾아보세요.' },
      { name: '기우는 달', text: '오른쪽부터 어두운 부분이 넓어져요. 아직 밝은 부분이 절반보다 커요.' },
      { name: '하현달', text: '왼쪽 절반이 밝게 보여요. 다시 새달에 가까워지고 있어요.' },
      { name: '그믐달', text: '왼쪽 가장자리에 가느다란 빛만 보여요. 다음은 다시 새달이에요.' },
    ],
  },
  eras: {
    name: '지질시대 생물',
    hook: '화석 속 시간 여행',
    image: 'triceratops',
    source: ['미국 국립공원관리청', 'https://www.nps.gov/subjects/geology/time-scale.htm'],
    steps: [
      { name: '선캄브리아 시대', title: '얕은 바다의 작은 생명', text: '아주 오래전에는 미생물이 지구에 살았어요. 얕은 바다에서 미생물과 퇴적물이 켜켜이 쌓여 스트로마톨라이트를 만들기도 했어요.', image: 'stromatolites', view: '얕은 바닷물에 층층이 자란 스트로마톨라이트 상상도' },
      { name: '고생대', title: '바닷속의 삼엽충', text: '고생대에는 바다에서 여러 동물 무리가 다양해졌어요. 바닥을 기어 다녔던 삼엽충은 이 시대를 대표하는 화석 중 하나예요.', image: 'trilobite', view: '햇빛이 비치는 고생대 바닷바닥을 기어가는 여러 삼엽충의 상상도' },
      { name: '중생대', title: '뿔 달린 트리케라톱스', text: '중생대에는 여러 종류의 공룡이 살았어요. 트리케라톱스는 중생대 끝 무렵에 살았던, 뿔 세 개를 가진 식물 먹는 공룡이에요.', image: 'triceratops', view: '양치식물 사이를 걷는 트리케라톱스 무리의 상상도' },
      { name: '신생대', title: '추운 초원의 털매머드', text: '신생대에는 다양한 포유류와 새가 번성했어요. 신생대의 훨씬 뒤쪽인 빙하기에는 털매머드가 추운 초원을 돌아다녔어요.', image: 'mammoth', view: '눈이 드문드문 쌓인 초원을 걷는 털매머드 무리의 상상도' },
    ],
  },
  evolution: {
    name: '진화 과정',
    hook: '고래의 오래된 친척들',
    image: 'humpback',
    source: ['스미스소니언 자연사 박물관', 'https://naturalhistory.si.edu/education/teaching-resources/paleontology/whale-evolution'],
    steps: [
      { name: '파키케투스', title: '물가를 네 다리로 걸었어요', text: '파키케투스의 다리는 땅을 걷기에 알맞았어요. 두개골의 귀 주변 뼈에는 고래의 친척이라는 단서가 남아 있어요.', image: 'pakicetus', view: '긴 네 다리를 가진 파키케투스가 자갈이 깔린 강가를 걷는 상상도' },
      { name: '암불로케투스', title: '물과 땅을 오갔어요', text: '암불로케투스에게는 힘센 다리와 큰 발이 있었어요. 물에서 헤엄칠 때도 발을 썼을 것으로 보여요.', image: 'ambulocetus', view: '암불로케투스가 큰 발을 뻗은 채 얕은 물에 몸을 담그고 있는 상상도' },
      { name: '도로돈', title: '바다에서 살았어요', text: '도로돈의 앞다리는 지느러미처럼 생겼고 뒷다리는 작았어요. 몸 뒤쪽의 꼬리로 헤엄쳤을 것으로 보여요.', image: 'dorudon', view: '도로돈이 바닷속에서 꼬리를 뻗고 헤엄치는 상상도' },
      { name: '혹등고래', title: '오늘날 바다를 누비는 고래', text: '혹등고래는 긴 앞지느러미로 방향을 조절해요. 힘센 꼬리지느러미를 위아래로 움직여 헤엄쳐요.', image: 'humpback', view: '혹등고래가 하얀 앞지느러미를 뻗고 푸른 바다에서 헤엄치는 삽화' },
    ],
  },
};

const MOON_TICKS = 120;
const MOON_CYCLE_DAYS = 29.5;
const TICKS_PER_PHASE = MOON_TICKS / chapters.moon.steps.length;

const videos = {
  solar: {
    title: '태양과 행성의 자전',
    description: 'NASA가 관측 자료로 만든 영상이에요. 행성마다 자전축이 기울어진 방향을 살펴보세요.',
    file: 'solar-tilt.mp4',
    type: 'video/mp4',
    poster: 'solar/sun',
    credit: 'NASA 과학 시각화 스튜디오 · Amy Moran',
    source: 'https://svs.gsfc.nasa.gov/30710/',
  },
  moon: {
    title: '달의 한 달',
    description: '약 한 달에 걸친 달의 위상 변화를 한눈에 볼 수 있는 NASA 애니메이션이에요.',
    file: 'moon-cycle.mp4',
    type: 'video/mp4',
    poster: 'moon',
    credit: 'NASA 과학 시각화 스튜디오 · Ernie Wright',
    source: 'https://svs.gsfc.nasa.gov/4310/',
  },
  evolution: {
    title: '물속의 혹등고래',
    description: '통가 바다에서 촬영한 어린 혹등고래예요. 삽화 속 고래들과 지느러미를 비교해 보세요.',
    file: 'humpback-video.webm',
    type: 'video/webm',
    poster: 'humpback-photo',
    credit: 'Sylke Rohrlach',
    source: 'https://commons.wikimedia.org/wiki/File:Buckelwal.webm',
    license: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
};

function moonState(tick) {
  const angle = tick / MOON_TICKS * 2 * Math.PI;
  const cosine = Math.cos(angle);
  const index = Math.round(tick / TICKS_PER_PHASE) % chapters.moon.steps.length;
  const phase = chapters.moon.steps[index];
  const title = phase.name + (tick % TICKS_PER_PHASE ? ' 무렵' : '');
  const days = (tick / MOON_TICKS * MOON_CYCLE_DAYS).toFixed(1);
  const lit = Math.round((1 - cosine) * 50);
  const label = days + '일 · 밝은 면 ' + lit + '%';
  const observerLocation = tick % (MOON_TICKS / 2) === MOON_TICKS / 4
    ? '낮과 밤의 경계'
    : cosine > 0 ? '낮 쪽' : '밤 쪽';
  return {
    index, title, label, description: phase.text,
    lightSide: tick <= MOON_TICKS / 2 ? 'right' : 'left',
    curveTone: cosine > 0 ? 'dark' : 'light',
    curveWidth: (Math.abs(cosine) * 50).toFixed(3) + '%',
    orbitAngle: -(tick / MOON_TICKS) * 360 + 'deg',
    observerLocation,
  };
}

function moonDiscStyle(state) {
  return '--curve-width:' + state.curveWidth;
}

function orbitStyle(state) {
  return '--orbit-angle:' + state.orbitAngle;
}

function orbitLabel(state) {
  return '지구 북쪽에서 본 달의 공전 모형. 지구의 오른쪽은 낮, 왼쪽은 밤이에요. 관찰자는 '
    + state.observerLocation + '에서 달을 바라봐요.';
}

function external(href, label) {
  return '<a href="' + href + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
}

function photoCredit(key) {
  const [, , file, creator, license] = photos[key];
  const original = external('https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file.replaceAll(' ', '_')), creator);
  const terms = license ? external('https://creativecommons.org/licenses/' + license + '/', 'CC ' + license.replace('/', ' ').toUpperCase()) : '퍼블릭 도메인';
  return '<small class="earth-credit">사진 ' + original + ' · ' + terms + ' · 크기 및 형식 조정</small>';
}

function quakeScene(index, description) {
  return '<div class="earth-diagram earth-quake" data-step="' + index + '" role="img" aria-label="' + description + '">'
    + '<span class="earth-land earth-land-left"></span><span class="earth-land earth-land-right"></span>'
    + '<span class="earth-fault-label">단층</span><span class="earth-force earth-force-left">→</span><span class="earth-force earth-force-right">←</span>'
    + '<span class="earth-epicenter">진앙</span><span class="earth-focus">진원</span>'
    + '<span class="earth-ripple"></span><span class="earth-ripple earth-ripple-later"></span></div>';
}

function mantleScene(index, description) {
  return '<div class="earth-diagram earth-mantle" data-step="' + index + '" role="img" aria-label="' + description + '">'
    + '<span class="earth-crust">지각</span><span class="earth-mantle-layer">맨틀</span><span class="earth-core">핵 방향</span>'
    + '<span class="earth-heat">↑<small>따뜻한 암석</small></span><span class="earth-cool">↓<small>차가운 암석</small></span>'
    + '<span class="earth-slab"></span><span class="earth-slab-label">가라앉는 해양판 ↘</span></div>';
}

export function createEarthScience(art, control) {
  const solar = createSolarSystem(control);
  let chapter = 'quake';
  let selected = {};
  let moonTick = 0;

  function reset() {
    chapter = 'quake';
    selected = {};
    moonTick = 0;
    solar.reset();
  }

  function handle(command, value) {
    if (command === 'earth-chapter' && Object.hasOwn(chapters, value)) chapter = value;
    if (chapter === 'solar') {
      solar.handle(command, value);
      return;
    }
    if (command === 'earth-step') {
      const index = Number(value);
      if (value === '' || !Number.isInteger(index) || !chapters[chapter].steps[index]) return;
      if (chapter === 'moon') moonTick = index * TICKS_PER_PHASE;
      else selected[chapter] = index;
    }
  }

  function refreshMoon(container) {
    if (chapter !== 'moon') return;
    const panel = container.querySelector('.earth-study[data-moon-tick]');
    if (!panel || Number(panel.dataset.moonTick) === moonTick) return;

    const state = moonState(moonTick);
    const slider = panel.querySelector('#earth-moon-slider');
    const sky = panel.querySelector('.earth-moon-sky');
    const disc = sky.querySelector('.earth-moon-disc');
    slider.value = moonTick;
    slider.setAttribute('aria-valuetext', state.title + ', ' + state.label);
    sky.setAttribute('aria-label', '북반구 기준 ' + state.title + '의 밝은 부분');
    disc.dataset.lightSide = state.lightSide;
    disc.dataset.curveTone = state.curveTone;
    disc.style.cssText = moonDiscStyle(state);
    panel.querySelector('.earth-orbit').style.cssText = orbitStyle(state);
    panel.querySelector('.earth-orbit-sky').setAttribute('aria-label', orbitLabel(state));
    panel.querySelector('.earth-observer-location').textContent = state.observerLocation;
    panel.querySelector('#earth-moon-reading').textContent = state.label;
    panel.querySelector('.earth-active-heading').textContent = state.title;
    panel.querySelector('.earth-summary p').textContent = state.description;
    for (const button of panel.querySelectorAll('.earth-step')) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.value) === state.index));
    }
    panel.dataset.moonTick = moonTick;
  }

  function refresh(container) {
    solar.refresh(container);
    refreshMoon(container);
  }

  function setMoonTick(value, container) {
    if (chapter !== 'moon' || !Number.isInteger(value) || value < 0 || value > MOON_TICKS) return;
    moonTick = value;
    refreshMoon(container);
  }

  function image(key, alt = '') {
    return '<img src="' + art('earth/' + key) + '" alt="' + alt + '" draggable="false">';
  }

  function button(label, action, value, style, active) {
    return control(label, action, value, style).replace('<button ', '<button aria-pressed="' + active + '" ');
  }

  function photo(key, title = '사진 속 단서') {
    const [alt, note] = photos[key];
    return '<figure class="earth-figure earth-photo">' + zoomableImage(art('earth/' + key), alt)
      + '<figcaption><strong>' + title + '</strong><p>' + note + '</p>' + photoCredit(key) + '</figcaption></figure>';
  }

  function moonDisc(state) {
    return '<span class="earth-moon-disc" data-light-side="' + state.lightSide + '" data-curve-tone="' + state.curveTone
      + '" style="' + moonDiscStyle(state) + '" aria-hidden="true">' + image('moon')
      + '<span class="earth-moon-side">' + image('moon') + '</span><span class="earth-moon-curve">' + image('moon') + '</span></span>';
  }

  function moonSlider() {
    const initial = moonState(0);
    return '<div class="earth-moon-control"><div class="earth-moon-control-head"><label for="earth-moon-slider">달의 위상 슬라이더</label>'
      + '<output id="earth-moon-reading" for="earth-moon-slider" aria-hidden="true">' + initial.label + '</output></div>'
      + '<input id="earth-moon-slider" type="range" min="0" max="' + MOON_TICKS + '" step="1" value="0" aria-valuetext="' + initial.title + ', ' + initial.label + '">'
      + '<div class="earth-moon-ticks" aria-hidden="true"><span>삭 · 0일</span><span>보름 · 약 14.8일</span><span>다시 삭 · 29.5일</span></div></div>';
  }

  function moonScene() {
    const initial = moonState(0);
    return '<figure class="earth-figure"><div class="earth-moon-sky" role="img" aria-label="북반구 기준 ' + initial.title + '의 밝은 부분">'
      + moonDisc(initial) + '</div>'
      + '<figcaption>북반구에서 본 달 모형 · 보름달 사진으로 밝은 부분을 표시했어요.'
      + '<div>' + imagePreviewButton(art('earth/moon'), photos.moon[0], '보름달 사진 크게 보기') + '</div>'
      + photoCredit('moon') + '</figcaption></figure>'
      + '<figure class="earth-figure"><div class="earth-orbit-sky" role="img" aria-label="' + orbitLabel(initial) + '">'
      + '<div class="earth-sunlight" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>'
      + '<div class="earth-orbit" style="' + orbitStyle(initial) + '"><span class="earth-orbit-path"></span>'
      + '<span class="earth-orbit-center"><span>지구</span></span>'
      + '<span class="earth-orbit-sight"><span class="earth-orbit-observer earth-observer-icon"></span><span class="earth-orbit-dot"></span></span></div>'
      + '<span class="earth-sun">☀<small>태양빛 ←</small></span></div><figcaption><strong>지구 주변을 도는 달</strong>'
      + '<ul class="earth-orbit-legend"><li><span class="earth-observer-icon" aria-hidden="true"></span>관찰자 · <span class="earth-observer-location">' + initial.observerLocation + '</span></li>'
      + '<li><span class="earth-day-key" aria-hidden="true"></span>낮</li><li><span class="earth-night-key" aria-hidden="true"></span>밤</li></ul>'
      + '<p>분홍색 점선은 관찰자가 달을 바라보는 방향이에요. 달을 볼 수 있는 지구 위의 위치를 예로 들었어요.</p>'
      + '<p>태양빛을 받는 오른쪽은 낮, 그늘이 진 왼쪽은 밤이에요.</p></figcaption></figure>';
  }

  function video() {
    const clip = videos[chapter];
    if (!clip) return '';
    const credit = external(clip.source, clip.credit)
      + (clip.license ? ' · ' + external(clip.license, 'CC BY-SA 4.0') : '');
    return '<details class="earth-video"><summary>영상 보기 · ' + clip.title + '</summary><div class="earth-video-content">'
      + '<video controls playsinline preload="none" poster="' + art('earth/' + clip.poster) + '" aria-label="' + clip.title + '">'
      + '<source src="./assets/sunlit/earth/' + clip.file + '" type="' + clip.type + '">이 브라우저에서 영상을 재생하려면 원본 링크를 이용해 주세요.</video>'
      + '<p>' + clip.description + '</p><small class="earth-credit">영상 ' + credit + '</small></div></details>';
  }

  function scene(step, index) {
    if (chapter === 'moon') return moonScene();
    if (chapter === 'quake' || chapter === 'mantle') {
      const model = chapter === 'quake' ? quakeScene(index, step.view) : mantleScene(index, step.view);
      return '<figure class="earth-figure">' + model + '<figcaption>움직임을 단순하게 나타낸 모형</figcaption></figure>'
        + photo(chapter === 'quake' ? 'fault' : 'mantle-photo');
    }
    return '<figure class="earth-figure earth-illustration">' + zoomableImage(art('earth/' + step.image), step.view)
      + '<figcaption>' + (step.image === 'humpback' ? '관찰 삽화' : '화석과 지질 자료를 바탕으로 상상한 장면') + '</figcaption></figure>'
      + photo(chapter === 'evolution' ? 'humpback-photo' : step.image + '-photo', chapter === 'evolution' ? '오늘날 고래와 비교해요' : '사진 속 단서');
  }

  function render() {
    const active = chapters[chapter];
    const navigation = '<nav class="earth-topics" aria-label="지구과학 주제">' + Object.entries(chapters).map(([key, topic]) =>
      button((topic.image ? image(topic.image) : '<span class="earth-topic-icon earth-topic-' + key + '" aria-hidden="true">' + topic.icon + '</span>')
        + '<span><strong>' + topic.name + '</strong><small>' + topic.hook + '</small></span>', 'earth-chapter', key, 'earth-topic', chapter === key)
    ).join('') + '</nav>';
    const reference = '<p class="earth-reference">더 알아보기 · ' + external(active.source[1], active.source[0]) + '</p>';
    if (chapter === 'solar') {
      return {
        title: '지구과학',
        body: '<div class="earth-study">' + navigation + solar.render() + video() + reference + '</div>',
        footer: '',
      };
    }
    const moon = chapter === 'moon';
    // Keep the Moon markup stable so village updates preserve the slider and video player.
    const index = moon ? 0 : selected[chapter] ?? 0;
    const step = active.steps[index];
    const steps = '<div class="earth-steps" role="group" aria-label="' + active.name + ' 살펴보기">' + active.steps.map((item, i) =>
      button((moon ? moonDisc(moonState(i * TICKS_PER_PHASE)) : '') + item.name,
        'earth-step', i, 'earth-step', index === i)
    ).join('') + '</div>';
    const evolutionNote = chapter === 'evolution'
      ? '<p class="earth-context">진화는 여러 세대에 걸쳐 생물 무리의 특징이 달라지는 과정이에요. 여러 갈래로 나뉜 고래의 친척을 시대순으로 만나 보세요.</p>' : '';
    return {
      title: '지구과학',
      body: '<div class="earth-study"' + (moon ? ' data-moon-tick="0"' : '') + '>' + navigation + evolutionNote + steps
        + (moon ? moonSlider() : '') + '<div class="earth-exhibit">' + scene(step, index)
        + '</div><section class="earth-summary" aria-labelledby="earth-heading"><h3 class="earth-active-heading" id="earth-heading" tabindex="-1">'
        + (step.title ?? step.name) + '</h3><p>' + step.text + '</p></section>'
        + video() + reference + '</div>',
      footer: '',
    };
  }

  return { reset, render, handle, refresh, setMoonTick };
}
