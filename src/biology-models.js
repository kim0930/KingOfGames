const scene = (label, text, ...nodes) => ({ label, text, nodes });

const comparison = (label, text, ...nodes) => ({ ...scene(label, text, ...nodes), compare: true });

const models = {
  'animal-life': {
    title: '몸의 생김새와 움직임', scenes: [
      scene('오리의 헤엄', '넓은 물갈퀴로 물을 뒤로 밀면 오리가 앞으로 움직여요.', ['🦆', '오리'], ['🌊', '물을 뒤로 밀기'], ['🦆', '앞으로 헤엄치기']),
      scene('메뚜기의 점프', '메뚜기가 굽혀 둔 뒷다리를 펴면 몸이 위로 뛰어올라요.', ['🦗', '뒷다리 굽히기'], ['🦗', '뒷다리 펴기'], ['🌿', '다른 풀잎에 닿기']),
      comparison('다리 수 비교', '날개나 몸집이 서로 달라도, 다리의 수를 세어 분류할 수 있어요.', ['🦆', '오리 · 2개'], ['🐸', '개구리 · 4개'], ['🦗', '메뚜기 · 6개']),
    ],
  },
  'plant-life': {
    title: '식물이 사는 곳 비교', scenes: [
      comparison('풀밭', '풀밭에는 좁고 긴 잎을 가진 풀도, 넓은 잎을 가진 식물도 있어요.', ['🌿', '좁고 긴 잎'], ['☘️', '넓은 잎']),
      comparison('연못', '수련 뿌리는 물 아래 흙에 닿고, 수면에 뜬 잎은 빛을 받아요.', ['🪴', '물 아래의 뿌리'], ['🍃', '물 위의 잎'], ['☀️', '햇빛']),
      comparison('건조한 곳', '선인장은 두꺼운 줄기에 물을 저장하고 작은 가시 모양의 잎이 물 손실을 줄여요.', ['🌵', '두꺼운 줄기'], ['💧', '물 저장'], ['🌵', '가시 모양의 잎']),
    ],
  },
  plants: {
    title: '조건을 바꾸어 보는 강낭콩 실험', forStep: [0, 3, 4], scenes: [
      scene('물 있음', '물이 있고 온도가 알맞으면 강낭콩 씨에서 어린 뿌리가 나와요.', ['🫘', '씨'], ['💧', '물과 알맞은 온도'], ['🌱', '싹이 남']),
      scene('물 없음', '온도가 알맞아도 물을 주지 않으면 싹이 트기 어려워요. 첫 번째 보기와 온도는 같아요.', ['🫘', '씨'], ['☀️', '알맞은 온도'], ['🫘', '싹이 나지 않음']),
      scene('낮은 온도', '찬 곳에서는 물이 있어도 싹이 트기 어려워요. 첫 번째 보기와 준 물의 양은 같아요.', ['🫘', '씨'], ['❄️', '물과 낮은 온도'], ['🫘', '싹트기 어려움']),
      scene('잎이 자람', '싹을 튼 어린 식물에 물과 빛이 알맞게 닿으면 잎이 더 자라요.', ['🌱', '어린 식물'], ['💧', '물과 햇빛'], ['🌿', '잎이 자람']),
      scene('다음 세대', '꽃이 진 뒤 열매 안의 새 씨가 여물면 강낭콩의 다음 한살이가 시작될 수 있어요.', ['🌼', '꽃'], ['🫛', '열매'], ['🫘', '새 씨']),
    ],
  },
  animals: {
    title: '개구리 한살이 모형', scenes: [
      scene('알에서 나오기', '올챙이는 물속 알에서 나와요.', ['⚪', '젤리층 속 알'], ['💧', '물속에서 자람'], ['•', '올챙이']),
      scene('다리 자라기', '뒷다리가 먼저 나오고, 앞다리가 자라면서 꼬리가 짧아져요.', ['•', '꼬리로 헤엄'], ['🌊', '뒷다리가 나옴'], ['🐸', '앞다리가 나옴']),
      scene('다음 세대', '다 자란 개구리가 물에 알을 낳으면 다음 개구리의 한살이가 시작돼요.', ['🐸', '다 자란 개구리'], ['💧', '물가'], ['⚪', '새 알']),
    ],
  },
  butterfly: {
    title: '배추흰나비 한살이 모형', scenes: [
      scene('알', '어른벌레가 낳은 알에서 애벌레가 나와요.', ['🦋', '어른벌레'], ['🍃', '잎에 알을 낳음'], ['🐛', '애벌레가 나옴']),
      scene('애벌레', '애벌레는 잎을 먹고 여러 차례 허물을 벗으며 자라요.', ['🐛', '작은 애벌레'], ['🍃', '잎을 먹고 자람'], ['🐛', '큰 애벌레']),
      scene('번데기', '번데기 안에서 몸이 크게 바뀌어요.', ['🐛', '애벌레'], ['🍂', '번데기'], ['🦋', '어른벌레가 나옴']),
      scene('어른벌레', '날개가 마르면 나비가 날 수 있어요. 나비가 알을 낳으면 한살이가 이어져요.', ['🦋', '날개가 펼쳐짐'], ['🌼', '꽃에서 꿀을 먹음'], ['🍃', '다음 세대의 알']),
    ],
  },
  diversity: {
    title: '작은 생물과 우리 생활', scenes: [
      scene('균류 · 효모', '효모가 만들어 내는 기체가 반죽 속에 갇히면 빵 반죽이 부풀어요.', ['🍄', '균류에 속하는 효모'], ['🫧', '반죽 속 기체'], ['🍞', '빵 반죽이 부풂']),
      comparison('원생생물 · 짚신벌레', '짚신벌레는 물속에서 몸 둘레의 짧은 털을 움직여 헤엄쳐요.', ['💧', '물속에 삶'], ['🔬', '현미경으로 관찰'], ['🫧', '작은 털로 헤엄']),
      scene('세균 · 유산균', '유산균은 우유를 요구르트로 만드는 데 쓰여요.', ['🥛', '우유'], ['🔬', '유산균의 작용'], ['🥣', '요구르트']),
    ],
  },
  ecosystem: {
    title: '생태계의 연결', forStep: [0, 1, 1, 2, 3], scenes: [
      comparison('햇빛과 물풀', '햇빛과 물은 비생물 요소예요. 물풀은 햇빛을 이용해 양분을 만드는 생물 요소예요.', ['☀️', '햇빛'], ['💧', '물'], ['🌿', '물풀']),
      scene('먹이사슬', '화살표는 먹이가 되는 생물에서 그 먹이를 먹는 생물 쪽으로 향해요.', ['🌿', '풀'], ['🦗', '메뚜기'], ['🐸', '개구리']),
      scene('먹이그물', '메뚜기는 개구리와 몇몇 새의 먹이가 될 수 있어요. 먹이사슬 여러 개가 이어지면 먹이그물이 돼요.', ['🌿', '풀'], ['🦗', '메뚜기'], [['🐸', '개구리'], ['🐦', '새']]),
      scene('분해', '분해자는 죽은 생물을 분해해요. 그중 일부 물질은 식물이 다시 흡수할 수 있어요.', ['🍂', '죽은 잎'], ['🍄', '균류·세균이 분해'], ['🌱', '일부 물질을 식물이 흡수']),
    ],
  },
  'plant-parts': {
    title: '식물 속 물과 양분의 길', scenes: [
      scene('뿌리의 흡수', '흙 속 물과 물에 녹은 물질은 뿌리로 들어가요.', ['💧', '흙 속의 물'], ['🪴', '뿌리로 흡수']),
      scene('줄기의 이동', '뿌리가 흡수한 물은 줄기를 지나 잎에 도착해요.', ['💧', '뿌리'], ['🌱', '줄기'], ['🍃', '잎']),
      scene('광합성', '잎은 빛 에너지로 물과 이산화 탄소를 이용해 당을 만들고 산소를 내보내요.', ['☀️', '빛·물·이산화 탄소'], ['🍃', '초록 잎에서 광합성'], ['🌱', '당·산소가 생김']),
      scene('증산', '잎의 작은 구멍인 기공을 통해 물이 수증기로 공기 중에 나가요.', ['💧', '잎 안의 물'], ['🍃', '기공을 지남'], ['☁️', '수증기로 나감']),
      scene('꽃과 씨', '꽃가루받이가 일어난 뒤 꽃에서 씨와 열매가 자랄 수 있어요.', ['🌼', '꽃가루가 암술머리에 닿음'], ['🫛', '열매가 자람'], ['🫘', '열매 안에 씨가 생김']),
    ],
  },
  body: {
    title: '몸속 기관이 함께 하는 일', scenes: [
      scene('움직임', '팔 앞쪽 근육이 수축하면 힘이 아래팔의 뼈에 전해져 팔꿈치가 굽혀져요.', ['💪', '앞쪽 근육이 수축'], ['🦴', '뼈가 당겨짐'], ['💪', '팔꿈치가 굽혀짐']),
      scene('소화', '입에서 잘게 부서진 음식은 식도와 위를 지나 작은창자로 가요.', ['🍎', '입'], ['↓', '식도'], ['◒', '위'], ['◎', '작은창자']),
      scene('호흡', '들이쉰 공기의 산소는 폐에서 혈액으로 들어가요. 이산화 탄소는 반대 방향으로 이동해요.', ['🌬️', '코·입'], ['🫁', '폐'], ['🩸', '혈액으로 산소 이동']),
      scene('순환', '폐에서 받은 산소는 혈액에 실려 심장을 지나 근육과 온몸으로 가요.', ['🫁', '폐'], ['❤️', '심장'], ['🩸', '혈관'], ['💪', '온몸의 근육']),
      scene('배설', '콩팥에서 걸러진 노폐물은 오줌에 섞여 방광으로 이동해요.', ['🩸', '혈액의 노폐물'], ['◉', '콩팥에서 걸러짐'], ['💧', '방광에 모임']),
    ],
  },
  cells: {
    title: '두 사진의 세포를 비교해요', scenes: [
      comparison('양파 표피', '양파 표피 세포는 세포벽이 뚜렷해 작은 칸들이 줄지어 보일 수 있어요.', ['▧', '세포벽'], ['◉', '안쪽의 핵']),
      comparison('볼 안쪽', '볼 안쪽의 세포는 모양이 고르지 않고 염색한 사진에서 핵이 짙게 보여요.', ['◯', '세포의 윤곽'], ['◉', '짙게 보이는 핵']),
    ],
  },
};

function diagramItem([icon, label]) {
  return '<span class="bio-model-icon" aria-hidden="true">' + icon + '</span><strong>' + label + '</strong>';
}

function motionModel(topic, index) {
  if (topic === 'plants' && index < 4) {
    return '<div class="bio-seed-lab" data-seed-stage="' + index + '" aria-hidden="true">'
      + '<span class="bio-lab-condition">' + ['💧', '☀️', '❄️', '☀️'][index] + '</span>'
      + '<div class="bio-lab-soil"></div><div class="bio-lab-bean"></div>'
      + '<div class="bio-lab-root"></div><div class="bio-lab-sprout"></div></div>';
  }
  if (topic === 'body' && index === 2) {
    return '<div class="bio-breath-lab" aria-hidden="true"><div class="bio-airway"><i></i><i></i><i></i></div>'
      + '<div class="bio-lung"></div><div class="bio-lung"></div></div>';
  }
  return '';
}

export function biologyModel(topic, step, control) {
  const { title, scenes, forStep } = models[topic];
  const selected = forStep?.[step] ?? step;
  const options = scenes.map(({ label }, index) =>
    '<input type="radio" name="bio-example" id="bio-example-' + index + '"'
    + (index === selected ? ' checked' : '') + '><label for="bio-example-' + index + '">' + label + '</label>'
  ).join('');
  const diagrams = scenes.map(({ text, nodes, compare }, index) => {
    const cards = nodes.map(node => Array.isArray(node[0])
      ? '<li><ul>' + node.map(branch => '<li>' + diagramItem(branch) + '</li>').join('') + '</ul></li>'
      : '<li>' + diagramItem(node) + '</li>').join('');
    const list = compare ? 'ul' : 'ol';
    const modelLink = topic === 'body' && index === 1 ? '소화 인체 모형 열기'
      : topic === 'plant-parts' && index === 2 ? '광합성 모형 열기' : '';
    return '<figure class="bio-diagram' + (compare ? ' bio-diagram-compare' : '') + '" data-bio-scene="' + index + '">'
      + motionModel(topic, index) + '<' + list + ' class="bio-diagram-cards">' + cards + '</' + list + '>'
      + '<figcaption>' + text + (modelLink ? ' ' + control(modelLink, 'bio-step', index, 'bio-step') : '') + '</figcaption></figure>';
  }).join('');
  return '<section class="bio-model" aria-labelledby="bio-model-heading"><header><h4 id="bio-model-heading">' + title + '</h4>'
    + '<div class="bio-play"><input type="checkbox" id="bio-play-motion"><label for="bio-play-motion">움직임 재생</label></div></header>'
    + '<fieldset class="bio-model-options"><legend class="bio-visually-hidden">모형에서 볼 과정</legend>'
    + options + '</fieldset>' + diagrams + '</section>';
}
