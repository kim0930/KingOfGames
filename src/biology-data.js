export const biologyPhotos = {
  onion: {
    caption: "양파 표피 세포의 현미경 사진", alt: "여러 각진 세포에 테두리와 짙은 점이 보이는 현미경 사진",
    credit: "loganrickert", url: "https://commons.wikimedia.org/wiki/File:Onion_Epidermis_Cells_W.M._40x_-_068.jpg",
    license: ["CC BY 2.0","https://creativecommons.org/licenses/by/2.0"],
  },
  cheek: {
    caption: "볼 안쪽 세포의 현미경 사진", alt: "푸른빛이 도는 납작한 세포 안 가운데 작은 짙은 원이 보이는 사진",
    credit: "Krishna satya 333", url: "https://commons.wikimedia.org/wiki/File:Nucleus_in_human_cheek_cell.jpg",
    license: ["CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0"],
  },
  bean: {
    caption: "콩에서 어린 식물이 되기까지", alt: "뿌리와 잎이 점차 자라는 콩의 여러 성장 단계를 왼쪽부터 나열한 사진",
    credit: "B. Domangue", url: "https://commons.wikimedia.org/wiki/File:Navy_Bean_Seed_to_Seedling_Germination.jpg",
    license: ["CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0"],
  },
  leaf: {
    caption: "빛을 받은 초록 잎과 잎맥", alt: "빛을 받은 초록 잎에 줄기처럼 가지를 뻗은 잎맥이 보이는 사진",
    credit: "Joselodos", url: "https://commons.wikimedia.org/wiki/File:Green_leaf_with_sunlight.jpg",
    license: ["CC0","https://creativecommons.org/publicdomain/zero/1.0/deed.en"],
  },
  eggs: {
    caption: "유럽 개구리(Rana temporaria)의 알", alt: "물에 잠긴 풀 사이에 어두운 알 덩어리가 모인 사진",
    credit: "Christian Fischer", url: "https://commons.wikimedia.org/wiki/File:RanaTemporariaSpawn.jpg",
    license: ["CC BY-SA 3.0","https://creativecommons.org/licenses/by-sa/3.0"],
  },
  tadpole: {
    caption: "유럽 개구리(Rana temporaria)의 올챙이", alt: "물속의 둥근 몸과 가늘고 긴 꼬리가 보이는 사진",
    credit: "Ryan Hodnett", url: "https://commons.wikimedia.org/wiki/File:European_Common_Frog_(Buttsnutefrosk)_(Rana_temporaria)_Tadpole_-_Troms%C3%B8,_Norway_2023-07-08_(02).jpg",
    license: ["CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0"],
  },
  frog: {
    caption: "다 자란 유럽 개구리 (Rana temporaria)", alt: "풀 사이에 앉아 있는 갈색 개구리의 옆모습",
    credit: "Johannes Schwanbeck from Dresden", url: "https://commons.wikimedia.org/wiki/File:Frog_Grasfrosch_(Rana_temporaria)_Common_frog.jpg",
    license: ["CC BY-SA 2.0","https://creativecommons.org/licenses/by-sa/2.0"],
  },
  grass: {
    caption: "초원의 풀잎", alt: "초원에서 자라는 가늘고 긴 초록색 풀잎 여러 장",
    credit: "LoggaWiggler", url: "https://commons.wikimedia.org/wiki/File:Grass_Blades.jpg",
    license: ["CC0","https://creativecommons.org/publicdomain/zero/1.0/deed.en"],
  },
  grasshopper: {
    caption: "풀줄기 위의 메뚜기", alt: "풀줄기에 앉아 있는 갈색 메뚜기의 옆모습",
    credit: "Samuel Scherer", url: "https://commons.wikimedia.org/wiki/File:Meadow_grasshopper.jpg",
    license: ["CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0"],
  },
};

export const biologyTopics = {
  cells: {
    name: '세포', source: ['OpenStax · 세포 구조', 'https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells'],
    steps: [
      {
        label: '식물 세포', title: '양파 속 작은 칸들', image: 'onion',
        text: '세포는 생물의 몸을 이루고 생명 활동을 하는 기본 단위예요. 양파를 현미경으로 보면 작은 칸이 줄지어 있어요. 각 칸의 바깥에는 모양을 지탱하는 세포벽이 있어요.',
        look: '사진을 확대해 네모난 칸 여러 개가 만나는 곳을 찾아보세요.',
      },
      {
        label: '동물 세포', title: '우리 입안에도 세포가 있어요', image: 'cheek',
        text: '볼 안쪽 표면도 세포로 이루어져 있어요. 사진 속 세포에서 진하게 보이는 둥근 부분은 핵이에요. 핵에는 몸의 특징과 세포의 활동에 필요한 유전 정보가 들어 있어요.',
        look: '가운데 있는 진한 핵에서 바깥쪽으로 시선을 옮겨 세포의 윤곽을 찾아보세요.',
      },
    ],
  },
  plants: {
    name: '식물',
    steps: [
      {
        label: '씨앗의 싹', title: '씨앗에서 뿌리와 잎이 나와요', image: 'bean',
        text: '콩 씨앗이 물을 흡수하고 온도와 공기 조건이 맞으면 싹이 터요. 처음 나온 어린 뿌리는 자라면서 물을 흡수해요. 그 뒤 어린 줄기와 잎이 자라요.',
        look: '사진 왼쪽의 콩부터 오른쪽의 어린 식물까지 뿌리와 잎이 어떻게 달라지는지 살펴보세요.',
        source: ['네브래스카대 · 콩의 성장 과정', 'https://passel2.unl.edu/revision/lesson/ecfd27c27b15/65631/3'],
      },
      {
        label: '잎과 광합성', title: '잎은 빛으로 양분을 만들어요', image: 'leaf',
        text: '초록 잎은 빛 에너지를 써서 물과 공기 중의 이산화 탄소로 당을 만들어요. 이 과정을 광합성이라고 해요. 이때 산소도 나와요.',
        look: '사진의 잎맥을 따라가 보세요. 잎맥은 잎으로 물이 들어오고 만들어진 당이 다른 곳으로 이동하는 통로예요.',
        source: ['OpenStax · 광합성', 'https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis'],
      },
    ],
  },
  animals: {
    name: '동물의 한살이', flow: '개구리가 자라는 순서',
    source: ['미국 자연사박물관 · 올챙이', 'https://www.amnh.org/exhibitions/frogs-a-chorus-of-colors/reproduction/tadpoles'],
    steps: [
      {
        label: '알', title: '물에서 시작하는 개구리의 한살이', image: 'eggs',
        text: '사진 속 개구리는 물에 알을 낳아요. 투명하고 말랑한 젤리층이 알을 감싸요. 알 속에서 자란 어린 개구리는 올챙이가 되어 나와요.',
        look: '둥근 젤리층 안에 있는 어두운 점들을 찾아보세요.',
      },
      {
        label: '올챙이', title: '꼬리로 헤엄치는 올챙이', image: 'tadpole',
        text: '올챙이는 꼬리를 움직여 물속을 헤엄쳐요. 자라면서 뒷다리가 먼저 나오고 그 뒤 앞다리가 나와요. 개구리 모습으로 바뀌는 동안 꼬리는 점점 짧아져요.',
        look: '둥근 몸이 어느 쪽에서 가늘고 긴 꼬리로 이어지는지 확인해 보세요.',
      },
      {
        label: '개구리', title: '다리가 자란 개구리', image: 'frog',
        text: '다 자란 개구리는 튼튼한 뒷다리로 뛰고 헤엄쳐요. 자라서 알을 낳을 때가 되면 다시 물가에 모여요.',
        look: '접혀 있는 뒷다리와 눈 뒤에 이어지는 어두운 무늬를 살펴보세요.',
      },
    ],
  },
  ecosystem: {
    name: '생태계', flow: '먹이와 에너지가 이어지는 순서',
    source: ['OpenStax · 생태계의 먹이 관계', 'https://openstax.org/books/biology-2e/pages/46-1-ecology-of-ecosystems'],
    steps: [
      {
        label: '풀', title: '풀이 만드는 양분', image: 'grass',
        text: '풀은 햇빛을 이용해 스스로 양분을 만드는 생산자예요. 초원과 물가에는 풀을 먹고 사는 여러 곤충이 있어요.',
        look: '먹이사슬의 화살표는 먹이가 되는 생물에서 그 먹이를 먹는 생물 쪽으로 향해요.',
      },
      {
        label: '메뚜기', title: '메뚜기가 풀을 먹어요', image: 'grasshopper',
        text: '풀을 먹는 메뚜기는 식물이 만든 양분으로 살아가는 소비자예요. 메뚜기는 개구리 같은 다른 동물의 먹이가 되기도 해요.',
        look: '풀 사이에 숨어 있는 메뚜기의 머리와 긴 뒷다리를 찾아보세요.',
      },
      {
        label: '개구리', title: '개구리가 곤충을 먹어요', image: 'frog',
        text: '풀에서 메뚜기로, 메뚜기에서 개구리로 먹이 관계가 이어져요. 개구리는 여러 종류의 곤충을 먹고 메뚜기도 여러 동물의 먹이가 되므로, 자연에서는 먹이사슬이 서로 얽혀 먹이그물을 이뤄요.',
        look: '풀을 먹는 곤충이 줄면 그 곤충을 먹는 동물의 먹이는 어떻게 될지 생각해 보세요.',
      },
    ],
  },
};

export const biologyQuestions = [
  { prompt: '생물의 몸을 이루는 기본 단위는 무엇일까요?', answer: '세포', choices: ['세포', '햇빛', '흙'], detail: '양파도 우리 몸도 세포로 이루어져 있어요.' },
  { prompt: '볼 안쪽 세포 사진에서 진하게 보이는 둥근 부분은 무엇일까요?', image: 'cheek', answer: '핵', choices: ['세포벽', '잎맥', '핵'], detail: '핵에는 우리 몸과 세포의 활동에 필요한 유전 정보가 들어 있어요.' },
  { prompt: '사진 속 콩에서 처음 나온 어린 뿌리는 무엇을 흡수할까요?', image: 'bean', answer: '물', choices: ['물', '햇빛', '다른 씨앗'], detail: '자란 뿌리는 흙 속에서 물을 흡수해요.' },
  { prompt: '초록 잎이 광합성을 할 때 에너지는 어디에서 얻을까요?', answer: '빛', choices: ['빛', '바람', '돌'], detail: '초록 잎은 빛 에너지를 이용해 물과 이산화 탄소로 당을 만들어요.' },
  { prompt: '사진 속 생물은 개구리의 어느 단계일까요?', image: 'tadpole', answer: '올챙이', choices: ['알', '올챙이', '다 자란 개구리'], detail: '올챙이는 꼬리로 헤엄치고 자라면서 다리가 생겨요.' },
  { prompt: '올챙이 다음에 오는 단계는 무엇일까요?', answer: '개구리', choices: ['개구리', '알', '씨앗'], detail: '올챙이의 다리가 자라고 꼬리가 짧아지며 개구리의 모습이 돼요.' },
  { prompt: '풀 → 메뚜기 → 개구리에서 풀을 먹는 생물은 무엇일까요?', answer: '메뚜기', choices: ['개구리', '메뚜기', '풀'], detail: '풀에서 메뚜기로 향하는 화살표는 풀이 메뚜기의 먹이라는 뜻이에요.' },
  { prompt: '먹이사슬 여러 개가 서로 이어진 것을 무엇이라고 할까요?', answer: '먹이그물', choices: ['먹이그물', '세포벽', '한살이'], detail: '여러 생물이 여러 종류의 먹이를 먹어서 먹이 관계가 그물처럼 이어져요.' },
];
