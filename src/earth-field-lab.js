import { WIDTH, HEIGHT } from './earth-geology-art.js';
import { createFieldScene } from './earth-field-scenes.js';
import { zoomableImage } from './arcade-image-viewer.js';

const waterSource = 'https://water.usgs.gov/edu/watercycle-kids-int.html';
const sedimentSource = 'https://www.usgs.gov/water-science-school/science/surface-runoff-and-water-cycle';
const rockSource = 'https://www.nps.gov/articles/000/grcatime-missing-time.htm';
export const tracksSite = 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1363804110000&pageNo=1_1_2_0';

export const fieldChapter = {
  name: '지구과학 탐구', hook: '물 실험과 공룡 발자국 탐정', icon: '∿',
  source: ['미국 지질조사국', waterSource],
  steps: [
    {
      name: '물의 순환과 지하수', title: '같은 양의 비가 내리면 물은 어디로 갈까요?',
      text: '물은 증발해 수증기가 되고, 수증기가 식으면 작은 물방울이 모여 구름이 될 수 있어요. 비가 내리면 일부는 땅에 스며들고 나머지는 지표를 따라 흘러요. 땅속 깊이 스며든 물은 흙과 암석의 빈틈을 채우는 지하수가 될 수 있어요.',
      view: '물이 증발해 구름이 된 뒤 흙길과 포장도로에 비가 내리고, 일부가 땅속으로 스며들거나 지표를 따라 흐르는 비교 모형',
      options: [['light', '조금 내리는 비'], ['strong', '많이 내리는 비']],
      source: waterSource,
    },
    {
      name: '강이 만드는 지형', title: '강의 경사를 바꾸면 모래와 자갈은 어디에 쌓일까요?',
      text: '강물은 바닥과 강가에서 떼어 낸 퇴적물을 옮겨요. 물살이 약해지면 자갈처럼 큰 알갱이가 먼저 가라앉기 쉬워요. 모래처럼 더 작은 알갱이는 더 멀리 옮겨질 수 있어요.',
      view: '상류와 하류를 잇는 강 단면. 경사에 따라 회색 자갈과 황금색 모래가 서로 다른 위치에 쌓이는 모형',
      options: [['gentle', '완만한 경사'], ['steep', '가파른 경사']],
      source: sedimentSource,
    },
    {
      name: '지층 순서 맞히기', title: '기울어진 지층과 그 위의 평평한 지층을 살펴보세요',
      text: '지층이 쌓인 뒤 땅이 움직이면 층이 기울 수 있어요. 기울어진 층이 침식되고 그 위에 새 층이 쌓이면, 두 층이 만나는 경계에 흘러간 시간의 흔적이 남아요.',
      view: '여러 기울어진 옛 지층이 물결 모양의 경계에서 잘려 있고, 그 위에 평평한 새 지층이 쌓인 단면',
      question: '이 단면은 어떤 순서로 만들어졌을까요?',
      answers: ['새 지층 쌓임 → 아래 지층이 기울어짐 → 아래 지층이 깎임', '아래 지층이 쌓여 기울어짐 → 깎임 → 새 지층 쌓임', '깎임 → 새 지층 쌓임 → 아래 지층 쌓임'],
      correct: 1,
      hint: '물결 모양의 경계에서 아래쪽 지층 줄무늬가 끊겨 있어요. 그 위의 평평한 층은 언제 쌓였을까요?',
      explanation: '아래 지층부터 생겼어요. 그 층들이 기울고 깎인 뒤, 위에 평평한 새 지층이 쌓였어요.',
      source: rockSource, sourceLabel: '미국 국립공원관리청',
    },
    {
      name: '공룡 발자국 탐정', title: '발자국에서 걸어간 방향의 단서를 찾아요',
      text: '진흙에 남은 발자국이 퇴적물에 덮이고 굳으면 오랜 시간이 지난 뒤에도 남을 수 있어요. 줄지어 남은 발자국을 보행렬이라고 해요. 보행렬을 읽을 때는 발자국이 이어지는 위치와 발가락 끝이 향한 쪽을 함께 살펴요.',
      view: '발가락 세 개가 오른쪽을 향하고, 양발의 발자국이 지그재그로 이어지는 방향 추리용 보행렬 모형',
      question: '모형의 공룡은 화면에서 어느 쪽으로 걸었을까요?',
      answers: ['왼쪽', '위쪽', '오른쪽'],
      correct: 2,
      hint: '동그랗고 넓은 뒤꿈치와 세 갈래로 뻗은 발가락을 비교해 보세요.',
      explanation: '세 갈래 발가락 끝이 모두 오른쪽을 향하고, 발자국이 왼쪽에서 오른쪽으로 이어져요.',
      source: tracksSite, sourceLabel: '국가유산청',
    },
  ],
};

export function trackPhoto(art, interactive = false) {
  const url = art('earth/goseong-tracks');
  const alt = '경남 고성 덕명리 상족암의 해안 암반 가운데에 물이 고인 둥근 공룡 발자국이 여럿 이어진 사진';
  const points = [[37, 85], [39, 69], [43, 61], [42, 55], [48, 51]];
  const guide = interactive ? '<span class="field-photo-points" aria-hidden="true" hidden>' + points.map(([left, top]) =>
    '<span style="left:' + left + '%;top:' + top + '%"></span>').join('') + '</span>' : '';
  return '<figure class="earth-figure field-photo"><div class="field-photo-frame">' + zoomableImage(url, alt) + guide + '</div>'
    + '<figcaption><strong>경남 고성 상족암 · 실제 화석 사진</strong>'
    + '<p>암반 가운데에서 물이 고인 발자국의 줄을 찾아보세요. 사진에서는 발가락 끝이 뚜렷하게 보이지 않아요. 방향을 읽는 연습은 발가락이 선명한 모형에서 해 봐요.</p>'
    + '<small class="earth-credit"><a href="https://www.famtimes.co.kr/en/news/articleView.html?idxno=705769" target="_blank" rel="noopener noreferrer">사진 한국관광공사(ⓒ한국관광콘텐츠랩)</a> · '
    + '<a href="https://www.kogl.or.kr/info/licenseType1.do" target="_blank" rel="noopener noreferrer">공공누리 제1유형</a></small>'
    + (interactive ? '<div><button type="button" class="action quiet field-photo-toggle" aria-pressed="false">사진 속 발자국 표시</button></div>' : '')
    + '</figcaption></figure>';
}

const sceneTimes = [7800, 5800, 7000, 2900];

function makeSound() {
  let context;
  return async kind => {
    try {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio) return false;
      context ??= new Audio();
      if (context.state === 'suspended') await context.resume();
      const start = context.currentTime;
      if (kind === 'water') {
        const rain = context.createBuffer(1, Math.ceil(context.sampleRate * .55), context.sampleRate);
        const samples = rain.getChannelData(0);
        for (let i = 0; i < samples.length; i++) {
          samples[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / samples.length) * (.05 + .15 * (i % 1901 < 70));
        }
        const source = context.createBufferSource();
        source.buffer = rain;
        const filter = context.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 1700;
        source.connect(filter);
        filter.connect(context.destination);
        source.start(start);
        return true;
      }
      const notes = kind === 'rock' ? [220, 294, 330] : kind === 'correct' ? [440, 554, 659] : [349, 294];
      for (const [i, frequency] of notes.entries()) {
        const at = start + i * .08;
        const tone = context.createOscillator();
        const gain = context.createGain();
        tone.type = 'sine';
        tone.frequency.value = frequency;
        gain.gain.setValueAtTime(.0001, at);
        gain.gain.exponentialRampToValueAtTime(.038, at + .025);
        gain.gain.exponentialRampToValueAtTime(.0001, at + .28);
        tone.connect(gain);
        gain.connect(context.destination);
        tone.start(at);
        tone.stop(at + .3);
      }
      return true;
    } catch {
      return false;
    }
  };
}

function readout(index, setting) {
  if (index === 0) {
    const strong = setting === 'strong';
    const rain = strong ? 20 : 10;
    const soil = strong ? 11 : 7;
    const paved = 1;
    return '<strong>양쪽에 빗방울 ' + rain + '개씩</strong><dl class="field-measures">'
      + '<div><dt>흙길</dt><dd>스며듦 ' + soil + ' · 흘러감 ' + (rain - soil) + '</dd></div>'
      + '<div><dt>포장도로</dt><dd>스며듦 ' + paved + ' · 흘러감 ' + (rain - paved) + '</dd></div></dl>'
      + '<small>숫자는 차이를 비교하기 위한 모형의 값이에요.</small>';
  }
  return '<strong>' + (setting === 'steep' ? '가파른 경사에서는 자갈과 모래가 더 멀리 이동했어요.' : '완만한 경사에서는 자갈이 비교적 가까운 곳에 쌓였어요.')
    + '</strong><small>모형에서 물의 양은 같아요. 경사를 바꿔 자갈과 모래가 멈추는 위치를 비교해 보세요.</small>';
}

export function createFieldLab() {
  let soundEnabled = false;
  const sound = makeSound();

  function render(index, photo = '') {
    const step = fieldChapter.steps[index];
    const options = step.options ? '<div class="field-controls" role="group" aria-label="' + (index === 0 ? '비의 양' : '강의 경사') + '">'
      + step.options.map(([key, label], i) => '<button type="button" class="earth-step" data-field-setting="' + key + '" aria-pressed="' + (i === 0) + '">' + label + '</button>').join('')
      + '</div>' : '';
    const question = step.question ? '<fieldset class="field-question"><legend>' + step.question + '</legend>'
      + step.answers.map((choice, i) => '<button type="button" class="action quiet" data-field-answer="' + i + '">' + choice + '</button>').join('')
      + '</fieldset>' : '';
    const comparison = index < 2 ? '<div class="field-readout" role="status"><strong>모형을 재생하며 살펴보세요.</strong></div>'
      : '<p class="field-feedback" role="status"></p>';
    return '<section class="earth-field-lab" data-field-lab="' + index + '" aria-label="' + step.name + '">'
      + '<div class="field-toolbar">' + options + '<button type="button" class="action quiet field-replay">↻ '
      + (index === 2 ? '형성 과정 재생' : index === 3 ? '모형 발자국 이어 보기' : '다시 재생') + '</button>'
      + '<button type="button" class="action quiet field-sound" aria-pressed="false">효과음 꺼짐</button></div>'
      + photo + '<figure class="earth-figure field-figure"><canvas width="' + WIDTH * 2 + '" height="' + HEIGHT * 2
      + '" role="img" aria-label="' + step.view + '"></canvas></figure>'
      + comparison + question + '</section>';
  }

  function refresh(container) {
    const panel = container.querySelector('[data-field-lab]');
    if (!panel || panel.dataset.ready) return;
    panel.dataset.ready = 'true';
    const index = Number(panel.dataset.fieldLab);
    const step = fieldChapter.steps[index];
    const canvas = panel.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(2, 2);
    const draw = createFieldScene(index);
    const read = panel.querySelector('.field-readout');
    const feedback = panel.querySelector('.field-feedback');
    const soundButton = panel.querySelector('.field-sound');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let setting = step.options?.[0][0];
    let solved = false;
    let frame = 0;
    let start = 0;

    function ring(kind) {
      if (!soundEnabled) return;
      void sound(kind).then(enabled => {
        if (!enabled) {
          soundEnabled = false;
          updateSound();
        }
      });
    }

    function updateSound() {
      soundButton.setAttribute('aria-pressed', String(soundEnabled));
      soundButton.textContent = '효과음 ' + (soundEnabled ? '켜짐' : '꺼짐');
    }

    function paint(progress) {
      draw(ctx, progress, setting, solved);
    }

    function finish() {
      if (read) read.innerHTML = readout(index, setting);
    }

    function tick(now) {
      if (!panel.isConnected || panel.closest('dialog:not([open])')) return;
      const progress = Math.min(1, (now - start) / sceneTimes[index]);
      paint(progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
      else finish();
    }

    function play(withSound) {
      cancelAnimationFrame(frame);
      if (withSound) ring(index === 0 ? 'water' : 'rock');
      if (still.matches) {
        paint(1);
        finish();
        return;
      }
      if (read) read.innerHTML = '<strong>' + (index === 0 ? '빗방울이 어디로 가는지 보고 있어요.' : '알갱이가 물살을 따라 이동해요.') + '</strong>';
      start = performance.now();
      paint(0);
      frame = requestAnimationFrame(tick);
    }

    panel.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button === soundButton) {
        soundEnabled = !soundEnabled;
        updateSound();
        ring('water');
        return;
      }
      if (button.classList.contains('field-photo-toggle')) {
        const guide = panel.querySelector('.field-photo-points');
        guide.hidden = !guide.hidden;
        button.setAttribute('aria-pressed', String(!guide.hidden));
        button.textContent = guide.hidden ? '사진 속 발자국 표시' : '발자국 표시 숨기기';
        return;
      }
      if (button.classList.contains('field-replay')) {
        if (index === 3) solved = true;
        play(true);
        return;
      }
      if (Object.hasOwn(button.dataset, 'fieldSetting')) {
        setting = button.dataset.fieldSetting;
        for (const option of panel.querySelectorAll('[data-field-setting]')) {
          option.setAttribute('aria-pressed', String(option === button));
        }
        play(true);
        return;
      }
      if (Object.hasOwn(button.dataset, 'fieldAnswer')) {
        const correct = Number(button.dataset.fieldAnswer) === step.correct;
        feedback.textContent = correct ? step.explanation : step.hint;
        feedback.dataset.correct = String(correct);
        ring(correct ? 'correct' : 'hint');
        if (correct && index === 3) {
          solved = true;
          play(false);
        }
      }
    });

    updateSound();
    if (index < 2) play(false);
    else paint(1);
  }

  return { render, refresh };
}
