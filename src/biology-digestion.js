import { clamp } from './biology-canvas.js';
import { bodyPainter, palette } from './biology-digestion-art.js';
import { detailPainter } from './biology-digestion-detail.js';

const stages = [
  {
    tab: '입', title: '이빨로 잘게 부수고 침과 섞어요', zoom: '씹는 입 안', duration: 5000, still: .65,
    text: '이빨이 음식 덩어리를 작은 조각으로 나눠요. 침이 조각을 적시고, 침 속 효소가 밥이나 빵의 녹말을 분해하기 시작해요. 혀는 삼키기 좋은 덩어리로 모아 목 쪽으로 밀어요.',
    legend: [['food', '음식 조각'], ['saliva', '침']],
  },
  {
    tab: '식도', title: '식도 근육이 음식을 위로 보내요', zoom: '식도에서 움직이는 음식', duration: 3700, still: .54,
    text: '삼킨 음식 뒤쪽에서 식도 근육이 차례로 조여요. 이 움직임이 파도처럼 이어져 음식을 위까지 밀어요. 이 움직임을 연동 운동이라고 해요.',
    legend: [['food', '삼킨 음식'], ['nutrient', '조이는 근육 위치']],
  },
  {
    tab: '위', title: '위산과 소화 효소가 음식과 섞여요', zoom: '위 안에서 섞이는 음식', duration: 5100, still: .62,
    text: '위벽은 위산과 소화 효소를 내보내요. 위산은 효소가 단백질을 분해하기 좋은 환경을 만들어요. 위 근육이 음식과 소화액을 섞어 걸쭉하게 만들면, 조금씩 작은창자로 보내요.',
    legend: [['food', '음식'], ['acid', '위산과 효소가 든 위액']],
  },
  {
    tab: '소장 · 소화', title: '쓸개즙과 이자액이 소화를 도와요', zoom: '작은창자에 들어오는 소화액', duration: 4900, still: .68,
    text: '간에서 만들어져 쓸개에 저장된 쓸개즙은 큰 지방 방울을 작은 방울로 나누는 데 도움을 줘요. 이자액과 작은창자의 소화 효소는 탄수화물·단백질·지방을 더 작은 성분으로 분해해요.',
    legend: [['food', '분해되는 음식'], ['bile', '쓸개즙'], ['enzyme', '이자액']],
  },
  {
    tab: '소장 · 흡수', title: '작은창자에서 양분이 몸속으로 들어가요', zoom: '작은창자 벽의 융털', duration: 5400, still: .66,
    text: '작은창자(소장) 벽의 융털은 양분을 흡수하는 면적을 넓혀요. 당과 아미노산은 혈액에 실려 몸 곳곳으로 가고, 많은 지방 성분은 림프관을 거쳐 혈액으로 들어가요. 물도 이곳에서 많이 흡수돼요.',
    legend: [['food', '창자 속 양분'], ['nutrient', '혈관으로 흡수된 양분'], ['enzyme', '림프관']],
  },
  {
    tab: '대장', title: '큰창자는 남은 물을 더 흡수해요', zoom: '큰창자 벽을 통과하는 물', duration: 4700, still: .63,
    text: '흡수되고 남은 것은 큰창자(대장)로 가요. 여기서 물과 일부 염류가 더 흡수돼요. 장내 세균은 남은 성분의 일부를 분해하고, 찌꺼기는 물이 줄어들면서 대변이 돼요.',
    legend: [['water', '다시 흡수되는 물'], ['stool', '대변이 되는 찌꺼기']],
  },
  {
    tab: '대변', title: '대변은 직장에 모였다가 몸 밖으로 나가요', zoom: '직장과 항문을 지나는 대변', duration: 4000, still: .76,
    text: '대변은 큰창자의 끝부분인 직장에 잠시 모여요. 화장실에서 대변을 볼 때 직장에 모였던 대변이 항문을 지나 몸 밖으로 나가요.',
    legend: [['stool', '대변']],
  },
  {
    tab: '소변', title: '콩팥은 혈액을 걸러 소변을 만들어요', zoom: '콩팥·요관·방광·요도', duration: 5600, still: .72,
    text: '콩팥은 혈액에서 걸러 낸 노폐물과 여분의 물로 소변을 만들어요. 소변은 두 요관을 지나 방광에 모였다가 요도로 나가요. 소변은 혈액에서 생기고, 대변은 창자에 남은 찌꺼기에서 생겨요.',
    legend: [['nutrient', '콩팥으로 가는 혈액'], ['urine', '소변']],
  },
];

function stageButton({ tab }, index) {
  return '<button type="button" class="bio-digest-step" data-digest-stage="' + index + '" aria-pressed="' + (index === 0)
    + '"><span aria-hidden="true">' + (index === 7 ? '↳' : index + 1) + '</span>' + tab + '</button>';
}

export function digestionModel() {
  const first = stages[0];
  return '<section class="bio-digestion" data-bio-digestion aria-labelledby="bio-heading">'
    + '<header class="bio-digest-heading"><h3 id="bio-heading" tabindex="-1">한입에서 배출까지</h3>'
    + '<p>기관을 골라 자세히 보거나, 음식이 지나가는 길을 처음부터 따라가 보세요.</p></header>'
    + '<div class="bio-digest-steps" role="group" aria-label="소화와 배출에서 볼 단계">' + stages.map(stageButton).join('') + '</div>'
    + '<div class="bio-digest-tools" role="group" aria-label="인체 모형 재생 제어">'
    + '<button type="button" class="bio-digest-play" data-digest-command="play" data-motion>▶ 전체 재생</button>'
    + '<button type="button" data-digest-command="replay" data-motion>이 단계 다시 보기</button>'
    + '<button type="button" data-digest-command="previous" aria-label="이전 단계" disabled>‹ 이전</button>'
    + '<button type="button" data-digest-command="next" aria-label="다음 단계">다음 ›</button></div>'
    + '<div class="bio-digest-layout"><figure class="bio-digest-body">'
    + '<figcaption>전체 인체 모형</figcaption><canvas width="800" height="1000" data-digest-body role="img" aria-label="입부터 창자와 콩팥의 위치를 표시한 전체 인체 모형">'
    + '입, 식도, 위, 작은창자, 큰창자와 콩팥의 위치를 나타낸 그림입니다.</canvas></figure>'
    + '<div class="bio-digest-panel"><section class="bio-digest-copy" aria-live="polite" aria-atomic="true">'
    + '<span class="bio-digest-status" data-digest-status>1 / 8 · 입</span><h4 data-digest-title>' + first.title + '</h4>'
    + '<p data-digest-text>' + first.text + '</p></section>'
    + '<figure class="bio-digest-detail"><figcaption data-digest-caption>' + first.zoom + '</figcaption>'
    + '<canvas width="720" height="424" data-digest-detail role="img" aria-label="' + first.zoom + '">' + first.zoom
    + '을 나타낸 그림입니다.</canvas></figure>'
    + '<ul class="bio-digest-legend" data-digest-legend aria-label="그림의 색상 표시"></ul>'
    + '<label class="bio-digest-scrub">현재 단계 재생 위치<input type="range" min="0" max="100" value="65" data-digest-scrub></label></div></div>'
    + '<div class="bio-digest-routes"><p><strong>대변이 되는 길</strong><span>큰창자 → 직장 → 항문</span></p>'
    + '<p><strong>소변이 되는 길</strong><span>혈액 → 콩팥 → 요관 → 방광 → 요도</span></p></div>'
    + '<div class="bio-digest-sources"><a href="https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works" target="_blank" rel="noopener noreferrer">소화 기관 자료</a>'
    + '<a href="https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-tract-how-it-works" target="_blank" rel="noopener noreferrer">소변 기관 자료</a></div></section>';
}

export function attachDigestion(panel) {
  const view = panel.ownerDocument.defaultView;
  const listeners = new AbortController();
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)');
  const drawBody = bodyPainter(panel.querySelector('[data-digest-body]'));
  const detailCanvas = panel.querySelector('[data-digest-detail]');
  const drawDetail = detailPainter(detailCanvas);
  const status = panel.querySelector('[data-digest-status]');
  const title = panel.querySelector('[data-digest-title]');
  const text = panel.querySelector('[data-digest-text]');
  const caption = panel.querySelector('[data-digest-caption]');
  const legend = panel.querySelector('[data-digest-legend]');
  const scrub = panel.querySelector('[data-digest-scrub]');
  const steps = [...panel.querySelectorAll('[data-digest-stage]')];
  const play = panel.querySelector('[data-digest-command="play"]');
  const previous = panel.querySelector('[data-digest-command="previous"]');
  const next = panel.querySelector('[data-digest-command="next"]');
  let stage = 0;
  let progress = stages[0].still;
  let playing = false;
  let wholeRoute = false;
  let resumable = false;
  let frame = 0;
  let previousTime;
  let paintedTime;

  function paint() {
    drawBody(stage, progress);
    drawDetail(stage, progress);
    scrub.value = String(Math.round(progress * 100));
  }

  function transport() {
    play.textContent = playing ? 'Ⅱ 일시 정지' : resumable ? '▶ 이어서 재생' : '▶ 전체 재생';
    previous.disabled = stage === 0;
    next.disabled = stage === stages.length - 1;
  }

  function setStep(index, position) {
    stage = index;
    progress = position;
    const item = stages[stage];
    status.textContent = (stage + 1) + ' / ' + stages.length + ' · ' + item.tab;
    title.textContent = item.title;
    text.textContent = item.text;
    caption.textContent = item.zoom;
    detailCanvas.setAttribute('aria-label', item.zoom);
    legend.innerHTML = item.legend.map(([color, label]) =>
      '<li><i aria-hidden="true" style="background:' + palette[color] + '"></i>' + label + '</li>'
    ).join('');
    steps.forEach((button, index) => button.setAttribute('aria-pressed', String(index === stage)));
    transport();
    paint();
  }

  function stop(resume = false) {
    view.cancelAnimationFrame(frame);
    playing = false;
    resumable = resume;
    transport();
  }

  function advance(time) {
    if (!panel.isConnected) return;
    if (reduced.matches) {
      progress = stages[stage].still;
      paint();
      stop();
      return;
    }
    if (previousTime !== undefined) progress += Math.min(time - previousTime, 100) / stages[stage].duration;
    previousTime = time;
    if (progress >= 1) {
      if (wholeRoute && stage < stages.length - 1) {
        setStep(stage + 1, 0);
      } else {
        progress = 1;
        paint();
        stop();
        return;
      }
    } else if (paintedTime === undefined || time - paintedTime >= 30) {
      paint();
      paintedTime = time;
    }
    frame = view.requestAnimationFrame(advance);
  }

  function begin() {
    playing = true;
    resumable = false;
    previousTime = undefined;
    paintedTime = undefined;
    transport();
    frame = view.requestAnimationFrame(advance);
  }

  function select(index, run) {
    if (!stages[index]) return;
    stop();
    wholeRoute = false;
    const animate = run && !reduced.matches;
    setStep(index, animate ? 0 : stages[index].still);
    if (animate) begin();
  }

  panel.addEventListener('click', event => {
    const step = event.target.closest('[data-digest-stage]');
    if (step) {
      select(Number(step.dataset.digestStage), true);
      return;
    }
    switch (event.target.closest('[data-digest-command]')?.dataset.digestCommand) {
      case 'play':
        if (reduced.matches) return;
        if (playing) {
          stop(true);
        } else {
          if (!resumable) {
            wholeRoute = true;
            setStep(0, 0);
          }
          begin();
        }
        break;
      case 'replay': select(stage, true); break;
      case 'previous': select(stage - 1, true); break;
      case 'next': select(stage + 1, true); break;
    }
  }, { signal: listeners.signal });

  scrub.addEventListener('input', () => {
    stop(true);
    progress = clamp(Number(scrub.value) / 100);
    paint();
  }, { signal: listeners.signal });

  setStep(stage, progress);
  return () => {
    view.cancelAnimationFrame(frame);
    listeners.abort();
  };
}
