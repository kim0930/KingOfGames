const housePattern = ['...#...', '..###..', '.#####.', '.##.##.', '.##.##.'];
const halfTurnPattern = ['.##....', '.###...', '...#...', '...###.', '....##.'];

export const mathTopics = {
  numbers: {
    name: '수와 덧셈·뺄셈',
    title: '십의 자리와 일의 자리',
    examples: ['27 + 15 = 42'],
    explanation: '27은 10이 2개, 1이 7개인 수예요. 27에 15를 더할 때는 10을 먼저 더해 37을 만들고, 5를 더해 42를 만들 수 있어요.',
    questions: [
      { prompt: '64에서 6은 얼마를 나타낼까요?', choices: ['6', '60', '600'], answer: '60', explanation: '6은 십의 자리에 있어요. 10이 6개이므로 60을 나타내요.' },
      { prompt: '28 + 14는 얼마일까요?', choices: ['32', '42', '44'], answer: '42', explanation: '28에 10을 더하면 38, 4를 더하면 42예요.' },
      { prompt: '꽃씨가 52개 있었어요. 18개를 심으면 몇 개가 남을까요?', choices: ['34개', '36개', '44개'], answer: '34개', explanation: '52에서 10을 빼면 42, 8을 더 빼면 34개예요.' },
    ],
  },
  groups: {
    name: '곱셈·나눗셈',
    title: '같은 수씩 묶고 똑같이 나누기',
    examples: ['4 × 3 = 12', '12 ÷ 3 = 4'],
    explanation: '사과 4개씩 담은 바구니가 3개면 사과는 모두 12개예요. 사과 12개를 바구니 3개에 똑같이 나누면 한 바구니에 4개씩 들어가요.',
    questions: [
      { prompt: '접시 4개에 쿠키를 3개씩 놓았어요. 모두 몇 개일까요?', choices: ['7개', '12개', '16개'], answer: '12개', explanation: '3을 네 번 더하면 12예요. 3 × 4로도 구할 수 있어요.' },
      { prompt: '조개껍데기 20개를 친구 5명에게 똑같이 나누면 몇 개씩 받을까요?', choices: ['4개', '5개', '15개'], answer: '4개', explanation: '5명이 4개씩 받으면 모두 20개예요. 20 ÷ 5 = 4예요.' },
      { prompt: '사과 17개를 봉지에 5개씩 담고 나면 몇 개가 남을까요?', choices: ['2개', '3개', '5개'], answer: '2개', explanation: '봉지 3개에 15개를 담을 수 있어요. 17에서 15를 빼면 2개가 남아요.' },
    ],
  },
  fractions: {
    name: '분수·소수',
    title: '똑같이 나눈 것 중 몇 칸일까요?',
    examples: ['3/10 = 0.3'],
    fraction: { total: 10, filled: 3 },
    explanation: '전체를 똑같이 10칸으로 나눈 것 중 3칸은 3/10(십분의 삼)이에요. 소수로 쓰면 0.3이에요.',
    questions: [
      { prompt: '똑같이 4칸으로 나눈 그림에서 색칠한 부분을 분수로 쓰면 무엇일까요?', fraction: { total: 4, filled: 1 }, choices: ['1/3', '1/4', '3/4'], answer: '1/4', explanation: '같은 크기의 4칸 중 1칸에 색을 칠했으므로 1/4이에요.' },
      { prompt: '2/10을 소수로 쓰면 무엇일까요?', choices: ['0.02', '0.2', '2.0'], answer: '0.2', explanation: '1/10이 2개 있어요. 소수점 바로 오른쪽에 2를 써서 0.2로 나타내요.' },
      { prompt: '0.4와 0.7 중 어느 수가 더 클까요?', choices: ['0.4', '0.7', '두 수가 같아요'], answer: '0.7', explanation: '0.4는 1/10이 4개, 0.7은 1/10이 7개예요. 7개가 더 많아요.' },
    ],
  },
  shapes: {
    name: '도형',
    sections: [
      {
        name: '평면도형',
        title: '변과 꼭짓점을 찾아봐요',
        explanation: '종이에 그릴 수 있는 납작한 도형을 평면도형이라고 해요. 곧은 선으로 된 가장자리가 변이고, 두 변이 만나는 점이 꼭짓점이에요. 책의 모서리처럼 90°로 꺾인 각은 직각이에요.',
        shapes: [
          { kind: 'triangle', name: '삼각형', description: '변과 꼭짓점이 각각 3개예요.' },
          { kind: 'rectangle', name: '직사각형', description: '네 각이 모두 직각이고, 마주 보는 두 변씩 길이가 같아요.' },
          { kind: 'square', name: '정사각형', description: '네 변의 길이가 모두 같은 직사각형이에요.' },
          { kind: 'pentagon', name: '오각형', description: '변과 꼭짓점이 각각 5개예요.' },
          { kind: 'hexagon', name: '육각형', description: '변과 꼭짓점이 각각 6개예요.' },
          { kind: 'circle', name: '원', description: '둥근 선으로 둘러싸여 있고, 곧은 변과 꼭짓점이 없어요.' },
        ],
      },
      {
        name: '입체도형',
        title: '어떤 면이 있는지 살펴봐요',
        explanation: '입체도형은 상자나 공처럼 공간을 차지해요. 상자의 겉에는 평평한 면이 있고, 공의 겉은 둥글게 굽어 있어요.',
        shapes: [
          { kind: 'cube', name: '정육면체', description: '주사위처럼 크기가 같은 정사각형 면이 6개 있어요.' },
          { kind: 'cuboid', name: '직육면체', description: '신발 상자처럼 면이 6개이고, 마주 보는 면끼리 모양과 크기가 같아요.' },
          { kind: 'cylinder', name: '원기둥', description: '음료수 캔처럼 위와 아래에 크기가 같은 원 모양의 평평한 면이 있어요.' },
          { kind: 'cone', name: '원뿔', description: '고깔처럼 아래에 원 모양의 평평한 면이 있고 위는 뾰족해요.' },
          { kind: 'sphere', name: '구', description: '공처럼 모든 방향에서 둥글어요. 평평한 면이나 뾰족한 꼭짓점이 없어요.' },
        ],
      },
      {
        name: '둘레·넓이',
        title: '가장자리와 안쪽을 재어 봐요',
        rectangle: { width: 5, height: 3 },
        explanation: '둘레는 가장자리를 한 바퀴 돈 길이예요. 넓이는 도형의 안쪽이 차지하는 크기예요. 그림에는 넓이가 1 cm²인 칸이 한 줄에 5개씩 3줄 있어요.',
        examples: ['둘레 5 + 3 + 5 + 3 = 16 cm', '넓이 5 × 3 = 15 cm²'],
      },
      {
        name: '각도',
        title: '두 선이 얼마나 벌어졌을까요?',
        explanation: '문을 조금 열었을 때보다 활짝 열었을 때 각이 커져요. 두 선이 만나는 점을 꼭짓점이라고 하고, 두 선이 벌어진 정도를 각도라고 해요. 각도는 45°처럼 써요.',
        cards: [
          { name: '예각 45°', angles: [{ degrees: 45 }], description: '0°보다 크고 90°보다 작은 각이에요.' },
          { name: '직각 90°', angles: [{ degrees: 90 }], description: '책 모서리처럼 정확히 90°인 각이에요.' },
          { name: '둔각 135°', angles: [{ degrees: 135 }], description: '90°보다 크고 180°보다 작은 각이에요.' },
        ],
        questions: [
          {
            prompt: '책 모서리처럼 생긴 이 각은 몇 도일까요?',
            angles: [{ degrees: 90, description: '한 선은 위로, 다른 선은 오른쪽으로 뻗고 꼭짓점에 작은 네모가 표시돼 있어요.' }],
            choices: ['45°', '90°', '135°'], answer: '90°',
            explanation: '꼭짓점의 작은 네모는 직각을 나타내요. 직각은 90°예요.',
          },
          {
            prompt: '130°인 이 각의 이름은 무엇일까요?',
            angles: [{ degrees: 130, label: '130°', description: '두 선이 130도만큼 벌어져 있어요.' }],
            choices: ['예각', '직각', '둔각'], answer: '둔각',
            explanation: '130°는 90°보다 크고 180°보다 작아서 둔각이에요.',
          },
          {
            prompt: 'A와 B의 각도를 비교해 보세요. 어느 쪽이 더 클까요?',
            angles: [
              { degrees: 55, short: true, label: 'A', description: 'A의 두 선은 오른쪽과 비스듬한 위쪽으로 뻗고, 선이 짧아요.' },
              { degrees: 55, label: 'B', description: 'B의 두 선은 A와 같은 방향으로 뻗고, 선이 더 길어요.' },
            ],
            choices: ['A가 더 커요', 'B가 더 커요', '두 각도가 같아요'], answer: '두 각도가 같아요',
            explanation: '각도는 두 선이 얼마나 벌어졌는지 나타내요. 선을 길게 그려도 벌어진 정도가 같으면 각도는 같아요.',
          },
        ],
      },
      {
        name: '대칭',
        title: '접거나 돌려서 겹쳐 봐요',
        explanation: '도형을 선을 따라 접거나 한 점을 중심으로 돌렸을 때 처음 모양과 겹치는지 살펴봐요.',
        cards: [
          {
            name: '선대칭',
            symmetry: { rows: housePattern, mark: 'axis' },
            description: '점선을 따라 접으면 집의 왼쪽과 오른쪽이 꼭 포개져요. 이 점선을 대칭축이라고 해요.',
          },
          {
            name: '점대칭',
            symmetry: { rows: halfTurnPattern, mark: 'point' },
            description: '가운데 점을 중심으로 180°(반 바퀴) 돌리면 처음 모양과 꼭 겹쳐요. 이 점을 대칭의 중심이라고 해요.',
          },
        ],
        questions: [
          {
            prompt: '그림 속 집의 왼쪽과 오른쪽이 포개지도록 접으려면 어느 선을 따라 접어야 할까요?',
            symmetry: {
              rows: housePattern,
              description: '위에 뾰족한 지붕이 있고, 지붕 꼭대기와 문이 집의 한가운데에 있어요.',
            },
            choices: ['가운데 세로선', '가운데 가로선', '맨 왼쪽 세로선'], answer: '가운데 세로선',
            explanation: '지붕 꼭대기와 문을 지나는 가운데 세로선을 따라 접으면 양쪽 모양이 꼭 포개져요.',
          },
          {
            prompt: '점선에서 오른쪽으로 몇 번째 칸을 색칠하면 왼쪽의 색칠한 칸과 포개질까요?',
            symmetry: {
              rows: ['......', '.#....', '......'], mark: 'axis',
              description: '가운데 점선의 왼쪽과 오른쪽에 각각 세 칸씩 있어요. 가운데 줄에서 점선 왼쪽 두 번째 칸이 색칠돼 있어요.',
            },
            choices: ['첫 번째 칸', '두 번째 칸', '세 번째 칸'], answer: '두 번째 칸',
            explanation: '포개지는 칸은 같은 줄에 있고 대칭축에서 떨어진 거리가 같아요. 오른쪽에서도 두 번째 칸을 색칠해요.',
          },
          {
            prompt: '그림을 가운데 점을 중심으로 몇 도 돌리면 처음 모양과 겹칠까요?',
            symmetry: {
              rows: halfTurnPattern, mark: 'point',
              description: '가운데 점을 사이에 두고 왼쪽 위와 오른쪽 아래에 서로 반대 방향으로 꺾인 모양이 있어요.',
            },
            choices: ['45°', '90°', '180°'], answer: '180°',
            explanation: '180°는 반 바퀴예요. 반 바퀴 돌리면 왼쪽 위와 오른쪽 아래가 자리를 바꾸면서 처음 모양과 겹쳐요.',
          },
        ],
      },
    ],
    questions: [
      { prompt: '꼭짓점이 3개인 도형의 이름은 무엇일까요?', choices: ['원', '삼각형', '사각형'], answer: '삼각형', explanation: '삼각형에는 꼭짓점이 3개, 변이 3개 있어요.' },
      { prompt: '직각이 4개이고 네 변의 길이가 모두 같은 도형은 무엇일까요?', choices: ['정사각형', '정삼각형', '오각형'], answer: '정사각형', explanation: '정사각형은 네 각이 모두 직각이고 네 변의 길이도 모두 같아요.' },
      {
        prompt: '그림 속 평면도형의 이름은 무엇일까요?',
        shape: { kind: 'pentagon', description: '곧은 변 다섯 개가 이어진 닫힌 도형' },
        choices: ['삼각형', '오각형', '육각형'], answer: '오각형',
        explanation: '변이 5개인 평면도형을 오각형이라고 해요.',
      },
      {
        prompt: '곧은 변과 꼭짓점이 모두 없는 평면도형은 무엇일까요?',
        choices: ['원', '정사각형', '육각형'], answer: '원',
        explanation: '원은 둥근 선으로 둘러싸여 있어요. 곧은 변이나 변이 만나는 꼭짓점이 없어요.',
      },
      {
        prompt: '음료수 캔처럼 생긴 그림 속 입체도형은 무엇일까요?',
        shape: { kind: 'cylinder', description: '위와 아래가 같은 크기의 원이고 옆면이 굽은 도형' },
        choices: ['원기둥', '원뿔', '구'], answer: '원기둥',
        explanation: '원기둥은 위와 아래에 크기가 같은 원 모양의 면이 있어요. 원뿔은 한쪽이 뾰족해요.',
      },
      {
        prompt: '정육면체에는 정사각형 모양의 면이 몇 개 있을까요?',
        choices: ['4개', '6개', '8개'], answer: '6개',
        explanation: '앞뒤에 두 면, 왼쪽과 오른쪽에 두 면, 위아래에 두 면이 있으므로 모두 6개예요.',
      },
      { prompt: '한 변이 4 cm인 정사각형의 둘레는 몇 cm일까요?', choices: ['8 cm', '12 cm', '16 cm'], answer: '16 cm', explanation: '4 cm인 변이 네 개 있어요. 네 변의 길이를 모두 더하면 16 cm예요.' },
      {
        prompt: '가로가 4 cm이고 세로가 3 cm인 직사각형의 넓이는 얼마일까요?',
        rectangle: { width: 4, height: 3 },
        choices: ['7 cm²', '12 cm²', '14 cm²'], answer: '12 cm²',
        explanation: '한 줄에 1 cm²인 칸이 4개씩 3줄 있어요. 4 × 3 = 12이므로 넓이는 12 cm²예요.',
      },
    ],
  },
  measures: {
    name: '시간·길이',
    title: '단위를 바꿔 나타내기',
    examples: ['1시간 = 60분', '1 m = 100 cm'],
    explanation: '1시간 20분은 60분에 20분을 더한 80분이에요. 1 m 30 cm는 100 cm에 30 cm를 더한 130 cm예요.',
    questions: [
      { prompt: '1시간 10분은 모두 몇 분일까요?', choices: ['60분', '70분', '110분'], answer: '70분', explanation: '1시간은 60분이에요. 여기에 10분을 더하면 70분이에요.' },
      { prompt: '2 m는 몇 cm일까요?', choices: ['20 cm', '120 cm', '200 cm'], answer: '200 cm', explanation: '1 m는 100 cm예요. 100 cm가 두 번이면 200 cm예요.' },
      { prompt: '오전 9시 40분부터 30분 뒤는 몇 시 몇 분일까요?', choices: ['오전 9시 50분', '오전 10시 10분', '오전 10시 30분'], answer: '오전 10시 10분', explanation: '20분이 지나면 오전 10시가 돼요. 남은 10분을 더하면 오전 10시 10분이에요.' },
    ],
  },
  data: {
    name: '규칙·그래프',
    title: '막대그래프로 개수 비교하기',
    graph: [['사과', 4], ['배', 2], ['귤', 3]],
    explanation: '이 그래프에서는 칸 하나가 과일 1개를 뜻해요. 사과 막대가 4칸으로 가장 길어서 사과가 가장 많다는 것을 알 수 있어요.',
    questions: [
      { prompt: '5, 10, 15, 20 다음에 올 수는 무엇일까요?', choices: ['21', '25', '30'], answer: '25', explanation: '앞의 수에서 5씩 커져요. 20에 5를 더하면 25예요.' },
      { prompt: '그래프에서 가장 많이 모은 조개는 어떤 색일까요?', graph: [['노랑', 2], ['분홍', 5], ['하양', 3]], choices: ['노랑', '분홍', '하양'], answer: '분홍', explanation: '분홍 막대가 5칸으로 가장 길어요.' },
      { prompt: '그래프에서 빨강 꽃은 보라 꽃보다 몇 송이 더 많을까요?', graph: [['빨강', 5], ['보라', 3]], choices: ['2송이', '3송이', '8송이'], answer: '2송이', explanation: '빨강 꽃 5송이에서 보라 꽃 3송이를 빼면 2송이예요.' },
    ],
  },
};
