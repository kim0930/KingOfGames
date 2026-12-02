import { plantPainter } from './biology-plants-art.js';

const growthSource = ['미국 메릴랜드대 · 씨가 싹트는 조건', 'https://extension.umd.edu/resource/poor-germination-vegetable-seeds'];
const lightSource = ['미국 미네소타대 · 식물의 빛과 성장', 'https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/lighting-for-indoor-plants'];
const photosynthesisSource = ['OpenStax · 광합성', 'https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis'];

const water = ['water', '비교 화분의 물', [['yes', '물 있음'], ['no', '물 없음']]];
const temperature = ['temperature', '비교 화분의 온도', [['mild', '알맞은 온도'], ['cold', '낮은 온도']]];
const seedlingLight = ['light', '비교 화분의 빛', [['bright', '빛 있음'], ['dark', '빛 없음']]];
const leafLight = ['light', '잎이 받는 빛', [['bright', '빛 있음'], ['dark', '빛 없음']]];

const setup = {
  sprout: {
    title: '어떤 조건에서 씨가 싹틀까요?', still: .75, duration: 5100, controls: [water, temperature], defaults: { water: 'no' },
    instruction: '기준 화분에는 물을 주고 알맞은 온도를 유지해요. 비교 화분에서 물이나 온도를 하나씩 바꿔 보세요.',
    alt: '두 강낭콩 씨를 비교하는 단면 모형. 씨가 물을 흡수해 부풀고 어린 뿌리와 새싹이 나오는 모습을 보여 줍니다.',
    note: '씨 속에 저장된 양분으로 어린 뿌리와 싹이 자라기 시작해요. 강낭콩 씨는 싹틀 때 산소도 필요해요. 그림은 자라는 순서를 나타낸 모형이에요.',
    source: growthSource,
  },
  grow: {
    title: '싹이 난 뒤에는 무엇이 필요할까요?', still: .78, duration: 5200, controls: [water, seedlingLight], defaults: { light: 'dark' },
    instruction: '기준 화분에는 물과 빛이 있어요. 비교 화분에서 빛이나 물을 하나씩 바꾸고 잎 색과 줄기 모양을 비교해 보세요.',
    alt: '두 강낭콩 화분의 뿌리와 어린 줄기, 잎이 자라는 모형. 물과 빛이 부족할 때의 변화를 비교합니다.',
    note: '잎이 펼쳐지면 광합성으로 양분을 만들 수 있어요. 식물은 그 양분과 뿌리에서 얻은 물, 무기 양분을 이용해 자라요.',
    source: lightSource,
  },
  photosynthesis: {
    title: '잎은 빛을 받아 양분을 만들어요', still: .52, duration: 5200, controls: [leafLight], defaults: {},
    instruction: '빛을 켜고 끄면서 화살표가 어떻게 달라지는지 보세요. 물과 이산화 탄소가 들어오는 길, 당과 산소가 나가는 길을 따라가 보세요.',
    alt: '잎의 광합성 모형. 빛 에너지를 받아 물과 이산화 탄소를 이용해 당을 만들고 산소를 내보냅니다.',
    note: '엽록소는 빛 에너지를 흡수해요. 물은 뿌리에서 올라오고, 이산화 탄소와 산소는 잎의 작은 구멍인 기공을 통해 오가요. 잎에서 만든 당은 자라는 곳에 쓰이거나 녹말 등의 형태로 저장될 수 있어요. 식물은 낮과 밤에 모두 호흡해요.',
    source: photosynthesisSource,
  },
};

const seasons = [
  {
    title: '나무가 계절의 변화를 알아차려요', still: .65, duration: 4600,
    instruction: '밝은 시간 막대의 길이와 나무의 잎을 함께 살펴보세요.',
    alt: '나무와 하루 중 밝은 시간의 모형. 가을이 되면서 낮 시간이 줄어듭니다.',
    note: '낮이 짧아지고 기온이 낮아지는 변화는 많은 낙엽나무가 겨울을 준비하는 신호예요.',
  },
  {
    title: '초록색 뒤에 숨어 있던 색이 보여요', still: .74, duration: 4900,
    instruction: '잎의 색과 세 색소 막대가 어떻게 달라지는지 비교해 보세요.',
    alt: '단풍이 드는 나무와 색소 막대. 초록 엽록소가 줄고 노랑과 주황색이 드러나며 일부 잎에 붉은 색소가 생깁니다.',
    note: '노랑·주황 색소는 초록 잎에도 있어요. 가을에 초록색 엽록소가 줄어들면 그 색이 드러나요. 단풍나무처럼 일부 나무는 이때 붉은 색소인 안토시아닌도 만들어요. 막대는 변화를 나타내는 모형이에요.',
  },
  {
    title: '잎자루 밑에 떨켜와 보호층이 생겨요', still: .64, duration: 4700,
    instruction: '확대 그림에서 양분이 가지로 들어가는 방향과 잎자루가 약해지는 자리를 찾아보세요.',
    alt: '잎자루와 가지가 만나는 곳의 단면. 양분이 가지로 이동하고 떨켜와 보호층이 발달합니다.',
    note: '잎에 있던 양분의 일부를 가지, 줄기, 뿌리로 옮겨 저장해요. 잎자루 밑의 떨켜는 세포 사이가 벌어지기 쉬운 부분이고, 가지 쪽에는 상처를 막아 주는 보호층이 생겨요.',
  },
  {
    title: '잎은 떨어지고 가지는 겨울을 나요', still: .70, duration: 4900,
    instruction: '떨켜에서 잎이 떨어진 뒤에도 가지에 무엇이 남는지 보세요.',
    alt: '단풍이 바람에 흔들려 떨어지는 나무와 잎자루가 떨어진 자리에 남은 보호층을 보여 주는 모형.',
    note: '떨켜가 약해지면 잎은 자기 무게나 바람으로 떨어져요. 잎이 줄어들면 겨울에 잎을 통해 잃는 물도 줄어요. 땅에 쌓인 낙엽은 작은 생물의 보금자리가 되고, 분해되면 일부 물질이 흙으로 돌아가요.',
  },
];

function selectControl([key, label, options], defaults) {
  const choices = options.map(([value, name]) =>
    '<option value="' + value + '"' + (value === defaults[key] ? ' selected' : '') + '>' + name + '</option>'
  ).join('');
  return '<label>' + label + '<select data-plant-condition="' + key + '">' + choices + '</select></label>';
}

export function plantModel(mode, phase) {
  const scene = mode === 'autumn' ? seasons[phase] : setup[mode];
  const controls = scene.controls?.map(control => selectControl(control, scene.defaults)).join('') ?? '';
  return '<section class="bio-plant-model" data-bio-plants="' + mode + '" data-plant-phase="' + phase + '" aria-labelledby="bio-heading">'
    + '<header><h3 id="bio-heading" tabindex="-1">' + scene.title + '</h3><p>' + scene.instruction + '</p></header>'
    + (controls ? '<div class="bio-plant-conditions" role="group" aria-label="관찰 조건">' + controls + '</div>' : '')
    + '<div class="bio-plant-player"><button type="button" class="bio-plant-play" data-plant-play>▶ 이 장면 재생</button>'
    + '<label>관찰 위치<input type="range" min="0" max="100" data-plant-scrub value="' + Math.round(scene.still * 100) + '"></label></div>'
    + '<canvas width="1240" height="650" data-plant-canvas role="img" aria-label="' + scene.alt + '">' + scene.alt + '</canvas>'
    + (controls ? '<p class="bio-plant-outcome" data-plant-outcome role="status"></p>' : '')
    + '<p class="bio-plant-note">' + scene.note + '</p>'
    + (scene.source ? '<a class="bio-plant-source" href="' + scene.source[1] + '" target="_blank" rel="noopener noreferrer">' + scene.source[0] + '</a>' : '')
    + '</section>';
}

function observation(mode, conditions) {
  if (mode === 'photosynthesis') {
    return conditions.light === 'bright'
      ? '빛 있음 · 잎이 물과 이산화 탄소를 써서 당을 만들고 산소를 내보내요.'
      : '빛 없음 · 이 모형의 광합성은 멈춰요. 식물의 호흡은 계속돼요.';
  }
  if (mode === 'sprout') {
    if (conditions.water === 'no') return '물 없음 · 비교 화분의 씨는 물을 흡수할 수 없어 싹트지 않아요.';
    if (conditions.temperature === 'cold') return '낮은 온도 · 같은 시간 동안 비교 화분의 씨는 더 천천히 싹터요.';
    return '같은 조건 · 두 씨 모두 물을 흡수해 부풀고 어린 뿌리가 먼저 나와요.';
  }
  if (conditions.water === 'no' && conditions.light === 'dark') {
    return '물과 빛이 모두 없음 · 이번에는 두 조건이 함께 달라졌어요. 하나씩 바꾸면 어떤 조건이 잎에 영향을 주는지 알 수 있어요.';
  }
  if (conditions.water === 'no') return '물 없음 · 비교 화분은 잎이 처지고 성장이 느려져요.';
  if (conditions.light === 'dark') return '빛 없음 · 비교 화분의 싹은 한동안 씨에 남은 양분으로 자라지만, 잎이 옅어지고 계속 잘 자라기 어려워요.';
  return '같은 조건 · 두 화분 모두 뿌리가 뻗고 초록 잎이 자라요.';
}

export function attachPlantModel(panel) {
  const view = panel.ownerDocument.defaultView;
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const { bioPlants: mode, plantPhase } = panel.dataset;
  const phase = Number(plantPhase);
  const scene = mode === 'autumn' ? seasons[phase] : setup[mode];
  const draw = plantPainter(panel.querySelector('[data-plant-canvas]'), mode, phase);
  const play = panel.querySelector('[data-plant-play]');
  const scrub = panel.querySelector('[data-plant-scrub]');
  const choices = [...panel.querySelectorAll('[data-plant-condition]')];
  const outcome = panel.querySelector('[data-plant-outcome]');
  let position = scene.still;
  let frame;
  let time;
  let lastPaint;
  let active = false;
  let paused = false;
  let conditions;

  function paint() {
    draw(position, conditions);
    const percent = Math.round(position * 100);
    scrub.value = String(percent);
  }

  function stop(canResume = false) {
    view.cancelAnimationFrame(frame);
    active = false;
    paused = canResume;
    play.textContent = canResume ? '▶ 이어서 재생' : '▶ 이 장면 재생';
  }

  function updateConditions() {
    conditions = Object.fromEntries(choices.map(select => [select.dataset.plantCondition, select.value]));
    if (outcome) outcome.textContent = observation(mode, conditions);
    paint();
  }

  function animate(now) {
    if (!panel.isConnected) return;
    if (reduced.matches) {
      position = scene.still;
      paint();
      stop();
      return;
    }
    if (time !== undefined) position = Math.min(1, position + Math.min(now - time, 100) / scene.duration);
    time = now;
    if (lastPaint === undefined || now - lastPaint >= 30 || position === 1) {
      paint();
      lastPaint = now;
    }
    if (position < 1) frame = view.requestAnimationFrame(animate);
    else stop();
  }

  play.addEventListener('click', () => {
    if (reduced.matches) return;
    if (active) {
      stop(true);
      return;
    }
    if (!paused || position === 1) {
      position = 0;
      paint();
    }
    active = true;
    time = undefined;
    lastPaint = undefined;
    play.textContent = 'Ⅱ 일시 정지';
    frame = view.requestAnimationFrame(animate);
  }, { signal: listeners.signal });
  scrub.addEventListener('input', () => {
    stop(true);
    position = Number(scrub.value) / 100;
    paint();
  }, { signal: listeners.signal });
  for (const choice of choices) choice.addEventListener('change', updateConditions, { signal: listeners.signal });
  updateConditions();

  return () => {
    view.cancelAnimationFrame(frame);
    listeners.abort();
  };
}
