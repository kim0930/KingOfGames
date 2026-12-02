import { WIDTH, HEIGHT, TAU, clamp, ease, fill, stroke, gradient, circle, grain, layer, drawLayer, arrow, label } from './earth-geology-art.js';

const canyon = 'https://www.nps.gov/grca/learn/nature/grca-geology.htm';
const fossil = 'https://www.nps.gov/subjects/fossils/how-fossils-form.htm';
const subsidence = 'https://www.usgs.gov/media/images/land-subsidence-san-joaquin-valley';
const delta = 'https://science.nasa.gov/earth/wax-lake-delta-restoration-louisiana/';
const sandstone = 'https://www.nps.gov/articles/000/grcatime-layered-paleozoic-rock.htm';

export const strataChapter = {
  name: '지층과 화석',
  hook: '쌓이고 굳은 땅의 기록',
  image: 'strata-rock',
  source: ['미국 국립공원관리청', canyon],
  steps: [
    {
      name: '퇴적', title: '모래와 진흙이 물 밑에 쌓여요',
      text: '강물은 바위에서 떨어져 나온 모래와 진흙을 운반해요. 물살이 느려지면 알갱이가 가라앉아 퇴적돼요. 들어오는 퇴적물의 종류가 달라지면 서로 다른 층이 생겨요.',
      view: '강물이 호수로 들어오고 크기와 색이 다른 퇴적물이 바닥에서부터 차례대로 쌓이는 단면',
      photo: 'strata-delta', photoTitle: '왁스호 삼각주 · 위성 사진',
      source: delta, sourceLabel: 'NASA',
      note: '물속의 알갱이가 바닥에 내려앉고, 이전에 쌓인 층 위로 새 층이 덮이는 모습을 보세요.',
    },
    {
      name: '굳어짐', title: '눌리고 서로 붙어 퇴적암이 돼요',
      text: '위에 쌓인 퇴적물의 무게로 아래층이 눌려 알갱이 사이가 좁아져요(다짐). 물에 녹았던 광물이 틈을 메우며 알갱이를 붙이기도 해요(교결). 이렇게 굳은 층은 뒤집히지 않았다면 아래쪽이 대체로 먼저 만들어졌어요.',
      view: '쌓인 퇴적층이 눌려 얇아지고, 확대된 알갱이 틈에 밝은 광물이 자라 알갱이들을 잇는 단면',
      photo: 'strata-rock', photoTitle: '그랜드캐니언 · 수파이 지층',
      source: 'https://www.nps.gov/subjects/geology/sedimentary.htm',
      note: '위에서 누를 때 층의 두께와 확대 그림 속 알갱이 사이가 어떻게 변하는지 비교해 보세요.',
    },
    {
      name: '화석 형성', title: '묻힌 생물의 몸이나 자국이 남아요',
      text: '생물이 죽은 뒤 고운 퇴적물에 빨리 덮이면 분해되거나 흩어지는 속도가 느려질 수 있어요. 대부분은 사라지지만, 때로 뼈나 껍데기가 남거나 광물이 스며들고 몸자국이 찍혀 화석이 돼요. 발자국처럼 활동의 흔적도 화석으로 남을 수 있어요.',
      view: '호수 바닥으로 가라앉은 물고기가 고운 퇴적물에 덮이고, 지층 속에 물고기 모양이 화석으로 남는 시간 압축 모형',
      photo: 'strata-fossil', photoTitle: '그린리버층 · 물고기 화석',
      source: fossil,
      note: '가라앉기 → 퇴적물에 묻히기 → 지층에 흔적 남기 순서로 보세요. 여러 화석 형성 방식 중 한 가지 예예요.',
    },
    {
      name: '침강', title: '땅이 내려가 퇴적물이 쌓일 자리가 생겨요',
      text: '지표가 낮아지는 현상을 침강이라고 해요. 지각 운동으로 분지의 바닥이 천천히 낮아지면 퇴적물이 더 쌓일 공간이 생겨요. 지하수를 많이 빼내 땅속 퇴적층이 눌리면 지표가 낮아질 수도 있어요.',
      view: '가운데 분지가 내려가 기존 지층이 함께 낮아지고, 생긴 공간을 물과 퇴적물이 채우는 단면',
      photo: 'strata-subsidence', photoTitle: '미국 샌와킨 밸리 · 지반 침하',
      source: 'https://www.usgs.gov/mission-areas/water-resources/science/land-subsidence', sourceLabel: '미국 지질조사국',
      note: '점선은 내려가기 전의 지표 높이예요. 모형은 분지의 침강을, 사진은 지하수 이용에 따른 침하를 보여 줘요.',
    },
    {
      name: '융기', title: '바다에서 만들어진 지층도 높아질 수 있어요',
      text: '땅이 주변의 지면이나 바다에 비해 높아지는 현상을 융기라고 해요. 지각 운동으로 지층 여러 겹이 함께 올라갈 수 있어요. 그랜드캐니언의 높은 절벽 꼭대기에는 얕은 바다에서 쌓인 석회암이 있어요.',
      view: '처음 지표 높이를 표시한 점선 위로 가운데 지층 전체가 높아지는 단면',
      photo: 'strata-uplift', photoTitle: '콜로라도고원 · 그랜드캐니언 절벽',
      note: '점선과 같은 높이였던 지층이, 서로 쌓인 순서를 유지하며 함께 위로 이동하는 모습을 보세요.',
    },
    {
      name: '침식', title: '강이 땅을 깎으면 지층이 드러나요',
      text: '암석이 제자리에서 부서지는 것은 풍화예요. 강물이 부서진 조각을 떼어 내고 옮기면서 땅을 깎는 것은 침식이에요. 골짜기가 깊어지면 여러 지층이 나란히 드러나고, 옮겨진 조각은 물살이 느린 곳에서 다시 쌓일 수 있어요.',
      view: '강이 지층을 아래로 깎아 골짜기가 깊어지고 골짜기 양쪽에 여러 색의 지층이 드러나는 단면',
      photo: 'strata-erosion', photoTitle: '그랜드캐니언 · 강이 깎은 협곡',
      note: '골짜기는 깊어지지만 양쪽의 같은 지층은 같은 높이에서 이어져요.',
    },
  ],
};

export const strataPhotos = {
  'strata-delta': ['미국 루이지애나의 강줄기와 왁스호 삼각주를 담은 랜드샛 위성 영상',
    '아래쪽 하구에서 강줄기가 여러 갈래로 퍼져요. 물길 사이의 땅은 강이 운반한 퇴적물이 쌓인 곳이에요. 관측 자료의 색을 강조한 영상이에요.',
    null, 'USGS Landsat · NASA', '', delta],
  'strata-rock': ['붉은 사암과 실트암이 층층이 드러난 그랜드캐니언의 수파이 지층',
    '붉은색과 갈색 띠가 켜켜이 이어져요. 모래와 더 작은 알갱이가 쌓인 흔적을 서로 다른 층에서 찾아보세요.',
    null, 'NPS / Kristen M. Caldon', '', sandstone],
  'strata-fossil': ['밝은 돌 표면에 척추와 지느러미가 어둡게 남은 물고기 화석 여러 개',
    '미국 와이오밍의 옛 호수에서 살았던 물고기예요. 돌 위에서 몸통의 윤곽과 뻗은 지느러미를 찾아보세요.',
    null, '미국 국립공원관리청', '', 'https://www.nps.gov/fobu/planyourvisit/visitorcenterexhibits.htm'],
  'strata-subsidence': ['전봇대의 높은 곳에 1925년과 1955년 지면 높이가 표시된 사진',
    '전봇대의 1925년 표지와 사람이 서 있는 1977년 지면을 비교해 보세요. 이곳은 지하수를 많이 퍼 올린 뒤 약 9 m 낮아졌어요.',
    null, 'USGS / Richard Ireland', '', subsidence],
  'strata-uplift': ['그랜드캐니언의 높고 평평한 절벽 위쪽에 드러난 밝은 암석층',
    '절벽 꼭대기의 밝은 석회암은 얕은 바다에 쌓였던 층이에요. 여러 지층이 콜로라도고원과 함께 높아졌어요.',
    null, 'NPS / Michael Quinn', '', 'https://www.nps.gov/grca/learn/nature/geologicformations.htm'],
  'strata-erosion': ['그랜드캐니언의 깊은 골짜기와 층층이 드러난 붉은 절벽',
    '골짜기 양옆의 절벽에서 여러 층이 보이나요? 콜로라도강과 그 지류가 고원을 오랜 시간 깎으면서 드러난 단면이에요.',
    null, '미국 국립공원관리청', '', 'https://www.nps.gov/articles/grand-canyon-national-park-northern-arizona.htm'],
};

export const strataMotion = [6500, 6500, 9000, 6900, 6800, 7600].map((duration, index) => ({
  duration, still: .96, note: strataChapter.steps[index].note,
}));

const cream = '#f8dfa9';
const blue = '#b3eced';
const rockColors = ['#b39769', '#95634b', '#cf9f64', '#7c615a', '#b8815d', '#725c59'];
const wetColors = ['#aa8b6b', '#d2ae77', '#9f795c', '#b59769'];

function section(top, bottom) {
  const path = new Path2D();
  path.moveTo(0, top(0));
  for (let x = 8; x <= WIDTH; x += 8) path.lineTo(x, top(x));
  for (let x = WIDTH; x >= 0; x -= 8) path.lineTo(x, bottom(x));
  path.closePath();
  return path;
}

function line(profile) {
  const path = new Path2D();
  path.moveTo(0, profile(0));
  for (let x = 8; x <= WIDTH; x += 8) path.lineTo(x, profile(x));
  return path;
}

function backdrop(ctx, lake) {
  ctx.fillStyle = gradient(ctx, 0, 0, 0, 225, ['#568498', '#c2ded9', '#e4d8ab']);
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  fill(ctx, new Path2D('M0 106 Q47 74 88 89 Q136 48 178 81 Q222 85 255 105 Q330 93 374 92 Q408 73 453 92 Q506 63 552 86 Q600 67 640 96V185H0Z'), '#67928a');
  fill(ctx, new Path2D('M0 114 Q63 101 122 116 Q201 121 244 108 Q338 101 394 120 Q497 94 558 113 Q600 96 640 116V203H0Z'), '#809a72');
  if (!lake) return;
  ctx.fillStyle = gradient(ctx, 0, 108, 0, 315, ['#519aa5', '#397b8e', '#285b73']);
  ctx.fillRect(0, 114, WIDTH, HEIGHT - 114);
  stroke(ctx, new Path2D('M90 117 Q178 110 259 117 T481 116 T640 115 M194 131 q43 -7 86 -2 m164 18 q37 -6 81 -1'), '#d1eee286', 2);
}

function speckle(ctx, clip, texture) {
  ctx.save();
  ctx.clip(clip);
  drawLayer(ctx, texture);
  ctx.restore();
}

function lakeThickness(x) {
  return ease(clamp((x - 87) / 86)) * (1 - .28 * clamp((x - 268) / 372));
}

function lakeFloor(x) {
  return 170 + 119 * ease(clamp((x - 34) / 170)) + 7 * Math.sin(x / 76);
}

function lakeBeds(ctx, p, fish, texture) {
  const floor = lakeFloor;
  const soil = section(floor, () => HEIGHT);
  fill(ctx, soil, gradient(ctx, 0, 180, 0, HEIGHT, ['#8f906a', '#806450', '#584954']));
  const count = fish ? 3 : 4;
  let below = floor;
  for (let i = 0; i < count; i++) {
    const full = fish ? ease(clamp((p - .32) * 2.3 - i * .35)) : ease(clamp(p * 4.1 - i));
    const prior = below;
    const ceiling = x => prior(x) - full * ((fish ? 23 : 21) + 2 * Math.sin(x / 89 + i)) * lakeThickness(x);
    if (full > 0) {
      fill(ctx, section(ceiling, prior), wetColors[i]);
      stroke(ctx, line(ceiling), '#54463e94', 1.55);
    }
    below = ceiling;
  }
  if (fish) {
    for (let i = 0; i < 2; i++) {
      const boundary = x => floor(x) + 11 + 16 * i;
      stroke(ctx, line(boundary), i ? '#63524a' : '#aa8869', 2.5);
    }
  }
  speckle(ctx, section(below, () => HEIGHT), texture);
  stroke(ctx, new Path2D('M0 170 Q41 166 91 207'), '#b5bd83', 3);
  return below;
}

function fallingSediment(ctx, progress, bed) {
  ctx.save();
  ctx.clip(section(() => 118, bed));
  for (let i = 0; i < 57; i++) {
    const turn = (i * .617 + progress * 1.85) % 1;
    const reach = 167 + i * 9.5;
    const x = 98 + (reach - 98) * (1 - (1 - turn) ** 2);
    const top = 129 + i % 5 * 4;
    const y = top + (bed(x) - top) * turn ** 1.3;
    fill(ctx, circle(x, y, 1.2 + i % 4 * .48), i % 3 ? '#eacb926c' : '#e1c67eb4');
  }
  ctx.restore();
}

function drawFish(ctx, progress) {
  const x = 335 + 96 * ease(clamp(progress * 2.9));
  const landing = ease(clamp(progress / .32));
  const y = 152 + (lakeFloor(x) - 160) * landing;
  const preserve = ease(clamp((progress - .64) / .22));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(.14 * (1 - landing));
  const body = new Path2D('M-41 0 Q-32-16-8-16 Q13-15 34-4 L47-12 44 1 47 12 34 4 Q8 15-14 14 Q-34 12-41 0Z');
  ctx.globalAlpha = 1 - .82 * preserve;
  fill(ctx, body, gradient(ctx, 0, -17, 0, 16, ['#9eb6a1', '#78968f', '#475a54']));
  stroke(ctx, body, '#3c555050', 1.5);
  fill(ctx, circle(-29, -2, 2.7), '#283a3d');
  ctx.globalAlpha = preserve;
  fill(ctx, body, '#765632');
  stroke(ctx, body, '#efd5a168', 1.4);
  const skeleton = new Path2D('M-34 1 Q-1 2 39 0 M-31 0 Q-23-7-20-1 Q-24 5-31 0 M36 0 l8-7 m-8 7 l8 7');
  for (let x = -16; x <= 21; x += 6) {
    skeleton.moveTo(x, 1);
    skeleton.quadraticCurveTo(x + 7, -5, x + 4, -11 + Math.abs(x) * .2);
    skeleton.moveTo(x, 1);
    skeleton.quadraticCurveTo(x + 5, 6, x + 4, 10 - Math.abs(x) * .13);
  }
  stroke(ctx, skeleton, '#ecd29e', 2);
  ctx.restore();
}

function lakeScene(ctx, progress, fish, background, texture) {
  drawLayer(ctx, background);
  const bed = lakeBeds(ctx, progress, fish, texture);
  if (fish) {
    drawFish(ctx, progress);
    if (progress > .36 && progress < .70) {
      ctx.save();
      ctx.clip(section(bed, lakeFloor));
      ctx.globalAlpha = .73 * (1 - ease(clamp((progress - .57) / .13)));
      fill(ctx, section(bed, lakeFloor), wetColors[2]);
      ctx.restore();
    }
    const phase = progress < .32 ? '바닥에 가라앉아요' : progress < .68 ? '퇴적물에 묻혀요' : '지층에 남은 화석';
    label(ctx, phase, 404, progress < .32 ? 93 : 190, progress < .32 ? 350 : 431, progress < .32 ? 161 : lakeFloor(431) - 8, cream);
    return;
  }
  fallingSediment(ctx, progress, bed);
  arrow(ctx, 217, 135, .16, 48, blue);
  label(ctx, '강이 실어 온 알갱이', 231, 55, 242, 143, blue);
  label(ctx, '쌓이는 퇴적층', 470, 331, 454, bed(454) + 8, cream);
}

function compaction(ctx, p, texture) {
  ctx.fillStyle = gradient(ctx, 0, 0, WIDTH, HEIGHT, ['#254455', '#33565a', '#213344']);
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const squeeze = ease(clamp(p / .69));
  const cement = ease(clamp((p - .44) / .52));
  const thickness = 44 - 17 * squeeze;
  const boundary = (x, i) => 342 - (i + 1) * thickness + (7 - 3 * squeeze) * Math.sin(x / 52 + i);
  ctx.save();
  const box = new Path2D('M35 57 H355 V355 H35Z');
  ctx.clip(box);
  for (let i = 3; i >= 0; i--) {
    const edge = x => boundary(x, i);
    const low = x => edge(x) + thickness + 1;
    fill(ctx, section(edge, low), wetColors[i]);
    stroke(ctx, line(edge), '#594937d9', 2);
  }
  speckle(ctx, section(x => boundary(x, 3), x => boundary(x, 0) + thickness), texture);
  ctx.restore();
  for (const x of [96, 194, 294]) arrow(ctx, x, 340 - 4 * thickness - 16, Math.PI / 2, 46, cream);
  label(ctx, '위에서 누르는 힘', 194, 66, 194, 339 - 4 * thickness - 33, cream);

  const detail = new Path2D('M383 113 H608 V335 H383Z');
  fill(ctx, detail, '#22323a');
  stroke(ctx, detail, '#e8d5a088', 2);
  ctx.save();
  ctx.clip(detail);
  for (let i = 0; i < 20; i++) {
    const x = 402 + i % 5 * 43 + 4 * Math.sin(i * 6);
    const y = 136 + Math.floor(i / 5) * (51 - 10 * squeeze) + 4 * Math.cos(i * 3);
    if (cement > 0) fill(ctx, circle(x, y, 17 + 12 * cement), '#d4b986');
    const pebble = new Path2D();
    for (let corner = 0; corner <= 8; corner++) {
      const angle = corner / 8 * TAU;
      const radius = 16 + 3 * Math.cos(5 * angle + i);
      const a = [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
      if (!corner) pebble.moveTo(...a); else pebble.lineTo(...a);
    }
    fill(ctx, pebble, i % 3 === 1 ? '#ae7456' : '#bea06a');
    stroke(ctx, pebble, '#503f39', 1.2);
  }
  ctx.restore();
  label(ctx, p < .44 ? '알갱이 사이가 좁아져요' : '광물이 틈을 메워요', 482, 369, 508, 216, cream);
}

const plain = x => 160 + 6 * Math.sin(x / 61) + 3 * Math.sin(x / 22);
const broad = x => Math.exp(-(((x - 332) / 174) ** 4));
const valley = (x, width) => Math.exp(-(((x - 322) / width) ** 2));

function landScene(ctx, progress, stage, background, texture) {
  drawLayer(ctx, background);
  const p = ease(progress);
  const sinking = stage === 3;
  const rising = stage === 4;
  const formation = x => plain(x) + (sinking ? 90 * p : rising ? -72 * p : -59) * broad(x);
  const surface = x => formation(x) + (stage === 5 ? 164 * p * valley(x, 51 + 46 * p) : 0);
  const land = section(surface, () => HEIGHT);
  ctx.save();
  ctx.clip(land);
  fill(ctx, land, rockColors[0]);
  for (let i = 0; i < rockColors.length; i++) {
    const edge = x => formation(x) + 2 * Math.sin(x / 103 + i) + i * 36;
    fill(ctx, section(edge, () => HEIGHT), rockColors[i]);
    if (i) stroke(ctx, line(edge), i % 2 ? '#503e3b9c' : '#e3c39599', 2);
  }
  speckle(ctx, land, texture);
  ctx.restore();
  stroke(ctx, line(surface), '#625a447f', 2.8);
  if (sinking) {
    const waterline = 171;
    const basinTop = x => Math.min(surface(x), waterline);
    fill(ctx, section(basinTop, surface), gradient(ctx, 0, 171, 0, 267, ['#79a6a6', '#325f74']));
    const lakebed = x => surface(x) - Math.max(0, surface(x) - waterline) * .27 * p;
    fill(ctx, section(lakebed, surface), '#d6b77e');
    stroke(ctx, line(lakebed), '#ad9a8070', 1.1);
    arrow(ctx, 326, 235, Math.PI / 2, 39, blue);
    label(ctx, '분지 바닥이 내려가요', 317, 64, 332, surface(332), blue);
  } else if (rising) {
    arrow(ctx, 326, 139, -Math.PI / 2, 42, cream);
    label(ctx, '지층이 함께 올라가요', 328, 41, 332, surface(332), cream);
  } else {
    const y = surface(322) - 10;
    const stream = x => surface(x) - 10 * Math.exp(-(((x - 322) / 23) ** 4));
    fill(ctx, section(stream, surface), gradient(ctx, 0, y, 0, y + 12, ['#a5d4ce', '#426d80']));
    label(ctx, '강이 땅을 깎아요', 325, 45, 322, y + 4, blue);
    label(ctx, '드러난 지층', 497, 297, 401, surface(401) + 5, cream);
  }
  if (sinking || rising) {
    ctx.setLineDash([6, 5]);
    stroke(ctx, line(plain), '#f3e4bcce', 1.55);
    ctx.setLineDash([]);
  }
}

export function drawStrataScene(stage) {
  const background = layer(ctx => backdrop(ctx, stage === 0 || stage === 2));
  const texture = layer(ctx => grain(ctx, 724, 8500, 112));
  return (ctx, progress) => {
    if (stage === 1) compaction(ctx, progress, texture);
    else if (stage === 0 || stage === 2) lakeScene(ctx, progress, stage === 2, background, texture);
    else landScene(ctx, progress, stage, background, texture);
  };
}
