# Emberhold — 햇살 군도

꽃바람 섬에서 마을을 키우고 탐험 친구와 깃발을 모으는 한국어 전략 게임입니다. PC와 모바일 브라우저에서 혼자 원정하거나, 계정으로 마을 대전과 클랜 습격전에 참여할 수 있습니다.

## GitHub Pages

[손님 모드로 플레이](https://kim0930.github.io/KingOfGames/)

진행 상황은 현재 브라우저에 자동 저장됩니다. 계정과 온라인 대전을 사용하려면 아래의 Node.js 서버를 실행하세요.

GitHub Actions는 main 브랜치가 갱신될 때 브라우저용 파일을 모아 손님 모드로 배포합니다.

## 실행

Node.js 18 이상에서 프로젝트 폴더의 터미널을 열고 실행합니다. 추가 패키지 설치는 필요 없습니다.

```sh
node serve.mjs
```

브라우저에서 [http://127.0.0.1:4173](http://127.0.0.1:4173)을 엽니다.

## 로그인과 저장

- 로그인 없이 플레이하면 같은 브라우저에 진행 상황이 자동 저장됩니다.
- 오른쪽 위 **로그인 → 계정 만들기**에서 아이디와 비밀번호를 정합니다. **이 기기에서 하던 게임 이어하기**를 선택하면 현재 손님 기록을 새 계정으로 복사합니다.
- 계정으로 플레이하면 같은 서버에 자동 저장합니다. 첫 접속에서 오프라인 캐시 설치를 마치면 연결이 끊겨도 플레이를 이어갈 수 있습니다. 인증된 계정의 오프라인 변경 사항은 브라우저에 보관했다가 다시 연결되면 전송합니다. 다른 기기가 같은 계정에 먼저 저장한 경우 서버에 저장된 진행 상황을 불러옵니다.
- 계정과 저장 데이터는 서버의 기본 `.emberhold/accounts.json`에 저장합니다. `EMBERHOLD_DATA_DIR`로 저장 위치를 바꿀 수 있습니다. 비밀번호는 솔트를 사용한 scrypt 해시로, 로그인 세션은 만료 시간이 있는 토큰으로 관리합니다.

계정을 다른 기기에서 사용하려면 이 Node 서버를 같은 주소로 제공해야 합니다. HTTPS로 배포할 때는 역방향 프록시가 동일한 사이트의 게임과 `/api/` 요청을 이 서버에 전달하도록 설정하고, 공개 주소를 `EMBERHOLD_ORIGIN`에 지정합니다. 모바일 브라우저에서 사이트를 열고 설치 또는 홈 화면 추가 메뉴를 사용합니다.

## 플레이

1. 햇살석 공방과 반짝이 정원에서 자원을 수확하고 탐험 일기에서 보상을 받습니다.
2. 건설 메뉴에서 건물을 선택한 뒤 빈 타일에 놓습니다. 건물을 눌러 위치를 바꾸거나 강화할 수 있습니다. 성을 키우면 새 건물과 친구를 만날 수 있습니다.
3. 잎사귀 정원지기, 꽃별 마법사, 무당벌레 로봇을 훈련합니다.
4. **탐험 출발 → 섬 원정**에서 9개 구역의 섬 90곳을 차례로 공략합니다. 탐험 친구와 지도 가장자리 타일을 눌러 배치하고, 각 섬의 제한 시간 안에 상대 성의 힘을 모두 줄이면 보상을 받고 다음 섬이 열립니다. 배치에 참여한 친구는 대기 명단에서 빠집니다.
5. 섬 원정 메뉴의 **방어 훈련**에서 세 차례의 연습 대열을 상대로 방어 건물의 배치를 시험할 수 있습니다.
6. 게임을 닫은 동안에도 생산, 건설, 훈련 시간이 흐릅니다. 섬 탐험과 방어 연습은 게임 화면을 보고 있는 동안 진행됩니다.

## 마을 대전과 주말 습격전

- 같은 서버에 로그인한 뒤 **탐험 출발 → 마을 대전**에서 대전 참여를 켠 플레이어의 마을을 공격할 수 있습니다. 상대가 접속하지 않은 동안에도 저장된 배치와 대전할 수 있으며, 수비 마을의 자원과 건물에는 피해가 남지 않습니다.
- **탐험 출발 → 주말 습격전**에서 클랜을 만들거나 초대 코드로 가입합니다. 한국 시간 금요일 18시부터 월요일 0시까지, 클랜원마다 3번씩 공격할 수 있습니다. 클랜원은 앞선 공격의 건물 피해를 이어받아 세 곳의 습격지를 차례로 공략합니다.

## 마을 확장과 구경

- 건물을 선택하면 정보가 열리고, 빈 땅이나 다른 화면 영역을 누르면 닫힙니다.
- 마을 이름 아래 **마을 확장**으로 10 × 10칸을 12 × 12칸, 14 × 14칸까지 넓힐 수 있습니다. 확장에는 햇살 성 레벨과 자원이 필요하고, 확장할 때마다 자원·방어·저장 건물의 종류별 배치 한도가 1개씩 늘어납니다.
- 주민과 작은 동물이 마을의 빈 칸을 걸어 다닙니다. 기기의 동작 줄이기 설정을 켜면 주민과 동물, 건물은 정지한 모습으로 표시됩니다.
- 아래 **마을 구경**에는 예시 마을 세 곳과 같은 서버에서 공개한 이웃 마을이 있습니다. 구경하는 동안에는 건물의 배치와 레벨을 볼 수 있습니다.
- 로그인한 뒤 **내 계정 → 내 마을 공개**를 선택하면 이웃이 내 마을을 볼 수 있습니다. 기본값은 비공개이며, 공개 목록에는 로그인 아이디, 자원과 저장 기록 없이 건물의 배치와 레벨만 표시됩니다.

## 확장

- `src/data.js`에서 건물과 탐험 친구의 능력치, 건설 비용, 임무와 섬 배치를 조정합니다.
- `src/model.js`에서 생산, 건설, 훈련, 전투 시뮬레이션과 보상을 관리합니다.
- `src/app.js`와 `styles.css`에서 지도 표시와 조작, 모바일 레이아웃을 수정합니다.
- `src/accounts.mjs`와 `src/account.js`에서 로그인과 저장 동기화를 관리합니다.
- `assets/sunlit/`에 새 지형, 건물 8종, 탐험 친구 3종, 소품과 앱 아이콘이 있습니다. 지형과 스프라이트 시트는 내장 ImageGen으로 생성했습니다.
- 오프라인에서 사용할 정적 자산을 바꾸면 `sw.js`의 프리캐시 목록과 캐시 버전을 갱신합니다.

## 새 아트 프롬프트

<details>
<summary>꽃바람 섬 지형</summary>

> Original child friendly springtime isometric 3D strategy game map. Landscape 3:2, fill frame. Orthographic high isometric game camera, no horizon. Center enormous EMPTY flat pale grassy diamond plateau, approximate normalized diamond corners (50%,7%) (95%,42%) (50%,84%) (4%,42%). Interior spacious, smooth yellow-green spring grass and very faint 10x10 tile grooves, no roads, buildings, characters, trees, flowers, large details or objects in the interior. The big clear diamond fills most of the canvas. Plateau edged by pale rounded sandstone in bright smiling daylight. Around and underneath the plateau: gently flowing clear turquoise waters, tiny white waterfalls, round cream sandstone ledges, colorful pink blossoming bushes, lemon and mint spring trees, cloudlike foam, little flowers and very small curved wooden bridges, decorative details only around the outer rim. Bright high-key warm sun, jade, light mint, turquoise, pale cream, apricot, pops of coral. Charming handcrafted clay and painted wooden collectible diorama, premium coherent materials, tileable-feeling grass, no dark or ominous colors, no flame or lava, no UI or text. The center diamond must have room for game pieces and match exact outlined geometry.

</details>

<details>
<summary>건물과 탐험 친구 스프라이트</summary>

> Single transparent PNG sprite atlas for an original child-friendly bright springtime isometric 3D strategy game. EXACT 12 separated silhouettes in a uniform regular 4-column × 3-row grid. Each object fully inside its own cell with broad transparent gutters and no bleeding into another cell. Landscape canvas 4:3. No text, labels, or grid lines. Orthographic high isometric angle, front-right and top visible, even soft warm daytime lighting. Bright carved wooden toy and painted clay aesthetic, pale sandstone foundations, mint-teal and apricot roofs, golden wooden fittings, mint blue crystals, pink flowers, smooth rounded forms. Aimed at young children. Faces friendly, large expressive eyes, no scary or gritty features, never metallic armor covering a face. Row 1 left to right: (1) cheerful round ivory island keep with turquoise and coral roofs and a golden sun emblem above the doorway, (2) tiny bright warm-yellow sunstone workshop with rounded dual copper ovens and an orange gemstone, (3) turquoise mint crystal garden extractor with big bright blue crystal, (4) scout lodge with teal and peach cloth roof, wooden practice targets and ivory base. Row 2: (1) tall slender ivory watchtower with teal roof and soft toy-style wooden spring launcher, (2) squat friendly teal and pink blossom seed launcher pointed upward, (3) tall round soft mint water cistern, (4) adorable warm-yellow round-doored treasure cottage. Row 3: (1) friendly round childlike adult fantasy garden guardian wearing apple-green soft hat with tiny leaf, mint tunic, leaf-shaped wooden shield and tiny padded staff, (2) friendly young adult woman with darker skin, dark fluffy hair, apricot cape, and a pink flower wand, (3) charming turquoise six-legged beetle robot companion with little round eyes and sunny yellow shell, (4) cluster of spring trees with mint leaves and coral blossom, pale rounded rocks. Real transparent clear background, soft narrow contact shadows, no logos, no franchise resemblance. Premium game-ready polished 3D, playful silhouettes.

</details>

## 건물 강화 외형

건물 8종은 레벨 1부터 레벨 5까지 외형이 달라집니다. **강화** 창에서 현재 모습과 다음 모습을 비교할 수 있고, 작업이 끝나면 마을 지도와 방어 훈련에도 새 외형이 표시됩니다. 강화 조건이 충족되지 않으면 건물 정보에서 필요한 성 레벨, 부족한 자원, 건설대 대기 시간 등을 확인할 수 있습니다.

레벨 2~5 스프라이트는 내장 ImageGen으로 만들었습니다. 게임에서 사용하는 파일은 `assets/sunlit/level-2/`부터 `assets/sunlit/level-5/`까지에 있습니다.

<details>
<summary>강화 아트 프롬프트</summary>

> Use case: stylized-concept. Create a NEW production sprite atlas of the EIGHT buildings in the provided image. Input image role: reference for identity, perspective, palette and sunny wooden toy/clay game art. Use only the first eight buildings from the reference, in the exact same order. Arrange them in EXACTLY 4 columns and 2 rows on a 3:2 landscape transparent PNG canvas. Use strict equal-size rectangular cells, eight independent cutout silhouettes centered in their own cells. Leave 20 pixels of completely empty transparent space before every cell boundary, generous gutters. No overlap, no extra objects. Row 1 left to right: round ivory castle with mint and coral roofs and golden sun emblem; dual oven yellow workshop with orange gem; mint turquoise crystal extractor with pulleys; teal and peach scout lodge with practice targets. Row 2 left to right: slender ivory watchtower with mint roof and toy launcher; squat teal and pink blossom seed launcher pointing up; round soft mint water cistern with tap; warm-yellow treasure cottage with round wooden door and chest. Same bright high-key lighting and exactly the same three-quarter isometric game angle as the reference. The front readable side is the original side. Pale ivory sandstone, turquoise, yellow, mint and apricot, rendered handcrafted smooth clay and wood, playful rounded forms, soft minimal shadows, child friendly and refined. Transparent background throughout with no alpha debris, no outlines, no text, no UI, no numerals, no labels, no dividers. This set must read as recognizable upgraded variants of the reference buildings when scaled to a small game piece. Preserve each building's primary function and color identity. No environmental platforms beyond each building's little foundation.

- 레벨 2 — Level-two upgrade treatment: each building visibly gains golden eave trim, a short widened ivory entry, a small pastel banner or pennant and two rounded planters. Add one unmistakable new architectural piece to each, such as a front porch, side bay or ornamented base. Keep a compact early-game structure.
- 레벨 3 — Level-three upgrade treatment: each building visibly grows shaped peach and mint side extensions, carved golden sun plaques, practical equipment additions and a sturdy two-tier limestone foundation. Castle has a new rear tower with a small mint dome; workshop has a new corner furnace; extractor has a double pulley and bright faceted blue crystals; lodge has a side canopy; watchtower has two balcony levels; seed launcher has two blossoms; cistern has a side aqueduct; treasure cottage has an added side vault. More substantial than simple trim, strong readable silhouettes.
- 레벨 4 — Level-four upgrade treatment: each building visibly evolves into a mid-size rounded fantasy landmark with extra pearl-white turrets or side domes, vivid teal and apricot roof accents, brightly faceted topaz or aqua details, broad carved front stairs and gilded ornament. Castle has a tall central sun tower and two wings. Buildings retain their individual functions and silhouettes. Elaborate two-tier architecture, warmer cream stones.
- 레벨 5 — Level-five final upgrade treatment: each building becomes a glorious whimsical landmark, recognizably the reference building but with its richest silhouette, sky-blue and coral glazed roofs, polished gold crest and flower motifs, pale turquoise gemstone finials, curved double staircases, decorative colorful flags and abundant pink flowers. Castle has grand central mint-blue dome with a prominent gilded sun crest and multiple round coral turrets; workshop features golden roof and three round ovens; extractor holds a large mint-blue crystal crown; scout lodge has embroidered flags and crafted arch; watchtower has ornate double terrace and flower balcony; seed launcher a wreath of three pink launch blooms; cistern an elegant fountain crown; cottage a large gilded sun-vault door and treasure annex. Compact footprint, clear silhouettes.

</details>

## 목수와 공사 현장

새 건물을 배치하거나 강화를 시작하면 목수가 탐험 친구 모임터에서 나와 공사 현장으로 이동합니다. 작업 중에는 안전 울타리가 나타나고, 목수가 망치를 들어 내려치는 동작을 반복합니다. 완료한 뒤에는 목수가 모임터로 돌아갑니다. 기기의 동작 줄이기 설정을 켜면 목수를 작업 위치에 정지한 모습으로 표시합니다.

목수의 걷기와 망치질 프레임은 내장 ImageGen으로 생성해 `assets/sunlit/builder/`에 저장했습니다. 이동과 작업 상태는 `src/builders.js`에서 관리합니다.

<details>
<summary>목수 아트 프롬프트</summary>

> Use case: stylized-concept. Create a NEW 2x2 transparent sprite sheet for the same original sunny island strategy game as the uploaded reference. The reference is for the handcrafted 3D toy style and camera angle only. Square 1024×1024 image. EXACTLY four full-body images of the identical friendly adult carpenter, one pose centered in each equal square quadrant, each fully inside its cell with generous transparent gutters on every side, no overlapping sprites. He has a cheerful friendly face, warm tan skin, short curly dark brown hair, a sunny yellow soft work cap with a small leaf emblem, peach apron with simple brown leather belt over mint turquoise work clothes, sturdy little brown shoes, and a small rounded wooden carpenter's mallet held in his right hand. Bright cute painted-clay carved wooden toy 3D aesthetic, child friendly, original professional mobile game sprite. Same consistent three-quarter high isometric angle with body facing screen right in all four frames, same character anatomy and materials, same body scale, ground and feet anchor in each cell, no props aside from the mallet. TOP LEFT: walking frame, left foot forward, carrying the small wooden mallet down diagonally. TOP RIGHT: walking frame, right foot forward at opposite step, carrying mallet down, same position and view. BOTTOM LEFT: carpenter plants feet and raises wooden mallet above his right shoulder to tap a building, elbow clearly up. BOTTOM RIGHT: carpenter bends his knees and lowers the mallet in a gentle downward tap toward the bottom-right, wooden mallet head visibly near the ground, not obstructing his face. All four sprites full body from cap or raised mallet to soles. Crisp cutout alpha silhouettes, warm key light, no background at all, no gradient backdrop, no scenery, no workbench, no text, no boxes, no guides, no labels. Keep a game-readable broad silhouette at thumbnail sizes.

</details>

## 탐험대와 주민

훈련을 마친 탐험 친구는 내 마을 가장자리의 빈 곳에 정렬합니다. 훈련이 끝나면 대열에 합류하고, 탐험에 배치한 병사는 대기 인원에서 빠집니다. 건물을 짓거나 옮겨 대기할 자리가 줄어들면 대열은 가까운 빈 자리로 옮겨 섭니다.

마을을 걷는 주민은 꽃을 돌보는 정원사, 물을 주는 마을 어르신, 빵집 주인입니다. 토끼, 강아지, 오리도 함께 돌아다닙니다. 주민과 동물은 건물과 병사 대열을 피해 이동하며, 기기의 동작 줄이기 설정을 켜면 제자리에 머뭅니다.

주민과 동물 아트는 내장 ImageGen으로 생성해 `assets/sunlit/residents/`에 저장했습니다.

<details>
<summary>주민과 동물 아트 프롬프트</summary>

> Use case: stylized-concept. Create NEW civilian residents and tiny animals for the same original sunny island strategy game as the uploaded reference. The reference is only for handcrafted 3D painted clay style, 3/4 high isometric camera and spring colors. Make a transparent production sprite sheet, exactly 3 columns × 2 rows of equal cells on a 3:2 landscape canvas. Exactly six individual full-body sprites, centered in their prescribed cells, generous transparent gutters, fully separate, no overlap. Row 1 left to right: (1) cheerful adult flower gardener, pink overalls and soft straw hat, short auburn bob, carrying a lavender flower basket, distinctive bright coral and green silhouette; (2) gentle elderly gardener with silver hair and round glasses, lavender work tunic and straw sunhat, holding a mint green watering can; (3) smiling adult brown-skinned village baker with black curls under a creme headscarf, mint apron over sky-blue clothing, carrying a small basket of round bread. Row 2: (1) tiny cute cream bunny with pink ears, a small rounded body and button nose; (2) sweet fluffy cinnamon corgi puppy with cream chest and little pale turquoise scarf; (3) tiny yellow duckling with warm orange bill and feet. All are original, benign, friendly characters for young children. Every sprite faces front-right in the same readable isometric camera angle, faces and full body visible, feet and paws anchored near the same within-cell baseline. Animals should occupy a similar share of their own cell for detail, scaled smaller in game. Premium polished soft handcrafted toy 3D render, ivory, turmeric, peach, cool mint, spring turquoise, muted pink, sunny evenly lit. Restrained contact shadow. Real transparent alpha background, no props outside character, no gradients behind them, no scenery behind, no text, no UI, no guides.

</details>

## 영웅 100명

친구 모임터의 **영웅 키우기**에서 이름이나 칭호를 검색하고 직업별로 볼 수 있습니다. 영입한 영웅을 훈련해 마법을 배우고, 그중 한 명을 출전 영웅으로 선택합니다. 새 직업의 기본 그림 40개는 내장 ImageGen으로 만든 투명 그림 네 장을 개별 스프라이트로 분리해 `assets/sunlit/heroes/`에 저장했습니다. 같은 기본 그림을 쓰는 영웅에는 게임에서 색상 변형을 적용합니다.

<details>
<summary>새 영웅 그림 제작 프롬프트</summary>

> Use case: stylized-concept. Asset type: transparent game sprite atlas for a bright children's fantasy village strategy game. Exactly ten original full-body chibi fantasy heroes arranged in a strict 5-column by 2-row equal-cell grid. Center each figure in its cell with 15% generous empty transparent padding left, right, top, bottom. Cleanly separated characters, no overlap, no visible grid, no text. Treat order as mandatory. TOP ROW left-to-right: sunflower knight with a golden rounded short sword, star mage with lilac pointed hat and floating orb, clover healer with petal crown and green staff, forest archer with green hood and wooden recurve bow, turtle guardian with a very large blue shield. BOTTOM ROW left-to-right: young fox-eared scout with saffron scarf and small compass, gentle deer-antler druid with green leaf mantle and wooden staff, auburn-haired inventor with goggles and a brass wind-up launcher, friendly bard with a curved lute and teal feathered cap, water elementalist with light cyan robes and a floating water sphere. Varied faces, medium and dark skin represented. All characters face slightly to the lower-right in an isometric three-quarter game view. Charming softly lit 3D painted miniatures with rounded shapes and colorful jewel accents, exceptionally crisp silhouettes at game size. No logo, watermark, typography, backgrounds, ground platforms, or terrain. Full-body including shoes, each cell exactly one subject. Transparent canvas.

> Use case: stylized-concept. Asset type: transparent game sprite atlas for a bright children's fantasy village strategy game. Exactly ten original full-body chibi fantasy heroes arranged in a strict 5-column by 2-row equal-cell grid. Center each figure within its own cell, with 15% empty transparent padding on all sides. Each figure distinct, no overlap, no visible grid, no text. TOP ROW left-to-right: little red-caped knight with round silver helmet, smooth sword and sun embroidery; elderly cloud wizard in navy star hat with bright wand; kindly brown-skinned healer in mint robes with white lily-topped staff; auburn ranger in apricot leather with short golden bow and curved plume; stocky jade guardian with a large leaf-shaped shield and bronze shoulderplates. BOTTOM ROW left-to-right: short purple-haired scout with mint headband, lantern and sling bag; lavender mushroom druid with cream hood and tiny petal-tipped staff; round cheerful copper robot engineer with big eyes and a spring-powered flower seed gadget; curly-haired bard with coral cape and rainbow drum; dark-skinned celestial elementalist with orange scarf, floating golden ember and midnight blue skirt. All face slightly to the lower-right in an isometric three-quarter game view. Charming softly lit 3D painted miniatures with rounded shapes and jewel colors, crisp silhouettes at small size. No frames, grid lines, text, watermark, floor, or scenery. Exactly one full-body subject per cell. Genuinely transparent canvas.

> Use case: stylized-concept. Asset type: transparent game sprite atlas for a cheerful children's fantasy strategy game. EXACT 5-column × 2-row regular grid of ten original, separate full-body chibi heroes. Equal size square cells, centrally aligned, keep each whole silhouette within its own cell with generous empty margins. TOP left to right: confident brown-skinned girl knight with a violet cape and rounded toy-like crystal sword; mischievous short teal-haired mage wearing a rose-red floppy star hat and juggling a tiny glowing moon orb; wise older male healer with silver braids, white-and-gold robe and a mint restorative bell; brown-skinned female archer with jade tunic, feather pin and small ivory longbow; shepherd-like female guardian with blue hair, cream armor and big circular rosewood shield. BOTTOM left to right: tiny rabbit-eared scout with terracotta overalls and telescope; brown-skinned flower druid with moss hat, leafy layers and curled fern staff; inventor with black bob, plum apron, brass goggles and seed launcher with rounded barrel; lavender-haired bard with sunbonnet and mint harp; yellow-cloaked lightning elementalist with brown braids and floating turquoise lightning shape. Warm softly lit 3D painted miniatures, charming readable silhouettes, isometric three-quarter view toward lower-right, same scale and rendering across cells. No text, borders, cell lines, branding, terrain, floor, colored backdrops, fake checkerboard, or other objects. Real transparent alpha.

> Use case: stylized-concept. Asset type: transparent game sprite atlas for a cheerful children's fantasy strategy game. EXACT 5-column × 2-row regular grid of ten original, separate full-body chibi heroes. Equal square cells, centrally aligned, all characters fully inside their cell with clear transparent gutters. TOP left to right: dark-skinned knight with snow-white fluffy cloak, ornate bronze armor and curved turquoise sword; cheerful wispy white-haired girl mage with a tall turquoise wizard hat and a floating coral gemstone; red-haired healer in coral and cream with a sunflower staff and a small cross satchel; short mint-haired boy archer with lavender hood, cork quiver and a cherrywood bow; round honey-bee-inspired guardian in amber armor with hexagonal honeycomb shield. BOTTOM left to right: brown-skinned girl scout with swept black curls, jade travel cape and unfolded parchment map; weathered grey-haired druid with pine-cone cape and tall branch staff with a golden seed; cheerful squat violet clockwork inventor with large spectacles, a wrench and a shoulder-mounted pinwheel launcher; older brown-skinned bard with round yellow hat, indigo scarf and a bamboo flute; white-haired wind elementalist with jade robes and a small floating swirling wind ribbon. Charming bright polished painted 3D game miniatures, lower-right-facing isometric three-quarter view, crisp collectible silhouettes, warm light. No text, lines, labels, watermark, stands, scenery, checkerboard, or colored backgrounds. Genuine transparent canvas.

</details>

## 동물 쉼터와 마법 연습장

- **건설** 메뉴에서 두 시설을 각각 한 채씩 지을 수 있습니다. 동물 쉼터에서는 무지개 보물섬을 공략한 뒤 토끼, 강아지, 오리를 맞이합니다. 동물마다 이름과 친밀도가 저장되며, 한 마리를 선택해 마을에서 함께 산책할 수 있습니다. 간식, 쓰다듬기, 함께 놀기는 활동마다 한국 시간으로 하루 한 번 친밀도를 올립니다.
- 마법 연습장에는 마법 표적 뜰과 보호와 회복 뜰이 있습니다. 목록에서 영웅 100명 중 한 명과 종류별로 다섯 명씩의 연습 친구를 골라 실전과 같은 배치와 마법 효과를 시험합니다. 연습에서는 마을 병력, 원정 보상, 영웅 경험치가 바뀌지 않습니다.
- 두 건물의 투명 그림은 내장 ImageGen으로 생성했습니다. `assets/sunlit/shelter.png`와 `assets/sunlit/practice-yard.png`를 사용합니다.

<details>
<summary>동물 쉼터와 마법 연습장 그림 프롬프트</summary>

> Use case stylized-concept. Original transparent building sprite for Emberhold, a sunny island strategy game for children. Make ONE tiny animal rescue cottage, one building on a compact round grassy stone foundation, with a cheerful warm apricot thatched roof, wooden teal stable doors, a simple sculpted paw medallion above the door, a small mint fence, pale pink flowers and a little water dish. No animal or characters. High three-quarter isometric view looking down from in front, centered at 3:4-ish mass ratio, base close to bottom, reads at 90px. Premium storybook handmade clay and soft painted wood with cream limestone, bright spring color, warm daylight and soft contact shadows on its own foundation. Entire sprite fully within canvas with 8 percent margin. Genuine alpha all around the cutout. No floor or map outside its foundation, no text or borders.

> Use case stylized-concept. Original transparent building sprite for Emberhold, a sunny island strategy game for children. Make ONE tiny open-air magical practice pavilion, with a bright turquoise pagoda canopy with a big golden star finial, cream limestone plinth, two wooden practice targets with mint and gold rings and a small floating lavender crystal tucked in the pavilion. One coherent compact square or circular foundation. Distinct magical teal/lavender/gold identity. High three-quarter isometric view from the front, looking down. Centered building with complete foundation close to bottom and 8 percent margin. Premium storybook handmade clay and soft painted wood, brightly lit spring daylight, reads at 90px. Genuine alpha around the cutout. No people, text, borders, floor or map outside the foundation.

</details>

## 축구장

- **건설** 메뉴에서 축구장을 지은 뒤 완공된 건물을 클릭합니다. 파도 팀을 조작하며 컴퓨터의 노을 팀과 90초 동안 5대5로 경기합니다.
- 방향키 또는 WASD로 이동하고, Shift로 달립니다. J는 패스, K는 슛, L은 태클 또는 선수 전환입니다. 터치 화면에서는 경기장 아래 버튼을 사용합니다.
- 축구장 건물, 경기장, 선수 그림은 내장 ImageGen으로 제작했으며 `assets/sunlit/football/`에 있습니다.

<details>
<summary>축구장·경기장·선수 그림 프롬프트</summary>

> Use case stylized-concept. A single original 3D toy soccer stadium building sprite for a cheerful pastel island village strategy game, transparent PNG. High three-quarter isometric aerial view of a miniature oval cream limestone grandstand around a clearly recognizable small green soccer pitch, little white goal nets, two teal and golden score flags, low mint tiled covered stand, coral banners, a couple of flower beds built into the round stone foundation. Handmade painted wood and clay, sunny warm even daylight, child-friendly warm cream green turquoise and golden palette. Exactly one compact structure, integrated solid base, centered with 8% transparent margin, silhouette reads at 100px. No ground outside the foundation, no people, no logos, no writing, no frame. True transparent alpha.

> Use case photorealistic-natural. Realistic original football video-game stadium gameplay background. A wide 16:9 high aerial camera, perfectly centered and almost directly overhead, aligned horizontally with the pitch, no rotation or diagonal field: both long sides of the pitch absolutely horizontal, end lines vertical, all corners visible. Frame the lush EMPTY green clean grass playing surface from about the left 11% to right 89% and from just below the top 17% to bottom 83%. Soft striped alternating mown real turf, photoreal fine grass texture and balanced lighting. Narrow dark navy original stadium seats with spectators and blurred teal trim surround the grass, more seats above and below, original modern arena under late afternoon stadium lights, subtle energetic teal-blue spill in the stands. Render NO white field markings, NO goal posts, NO players on the grass, NO text, no numbers, no logo. The vegetation must remain bright green and free of foreground objects so game markings and characters can be composited. Real sports broadcast realism.

> Use case stylized-concept. Create one transparent production sprite sheet for an original photorealistic football simulator. Exactly four FULL-BODY realistic adult soccer athletes, in a regular 2x2 grid with big transparent gutters, each image completely enclosed in its own quadrant. High overhead three-quarters sports broadcast gameplay camera looking down from the front, game-readable whole body, heads at top of each cell, feet towards bottom, all oriented toward the lower right. Top-left: teal jersey, white shorts and teal socks, right foot forward relaxed running pose. Top-right: warm orange jersey, white shorts and orange socks, left foot forward in a running pose. Bottom-left: navy goalkeeper long sleeve shirt, dark shorts, pale gloves, feet apart, alert goalkeeper stance. Bottom-right: pale yellow goalkeeper jersey, dark shorts, gloves, ready pose. Visible realistic faces and body proportions, crisp fabric folds, soft stadium lighting. Small details recognizable as sports clothing. No ball, letters, brands, individual scene backgrounds, no backdrop, no colored floor, no drop shadow outside figures, genuinely transparent alpha background. One subject per cell.

</details>

선수는 달릴 때 보폭에 맞춰 발과 팔을 번갈아 움직입니다. 패스와 슛은 디딤발을 짚고 공을 찬 다음 팔과 다리를 따라 움직입니다. 득점하면 득점 선수가 세리머니를 하고 상대 팀이 킥오프합니다.

<details>
<summary>축구 선수 동작 그림과 제작 프롬프트</summary>

내장 ImageGen으로 제작한 동작 그림은 `assets/sunlit/football/player-teal-motion.png`, `assets/sunlit/football/player-orange-motion.png`, `assets/sunlit/football/keepers-motion.png`에 있습니다.

> Use case stylized-concept. Original football player action sprite atlas. Short brown-haired adult athlete. Consistent teal short sleeve jersey, white shorts, teal socks and charcoal football boots; plain unbranded kit. Exactly twelve photoreal full-body poses of the same adult soccer player in a regular 4-column by 3-row animation atlas, one person per cell. The canvas is almost square. Strong empty transparent gutters, generous margins in every cell, each foot and hand fully inside its own cell. No contact between cells, no ball, no writing, no numbers, no borders, no pitch, no shadows outside the figures. True alpha. All poses face screen right at the same slightly elevated three-quarter sports broadcast camera; keep the player as the same person, scale, light, pose orientation, kit and proportions; natural leg, hip, shoulder, arm motion. Four columns in each row. TOP ROW: (1) balanced athletic ready stance with knees slightly flexed; (2) right lead-foot long running stride, left arm forward; (3) running pass-through with knees and arms close to the body; (4) left lead-foot long running stride, right arm forward. MIDDLE ROW: (1) short inside-foot pass backswing, plant foot forward, kick foot low; (2) inside-foot pass contact, short kick close to grass height; (3) inside-foot pass follow-through, weight forward and kicking leg softly extended; (4) powerful instep shot wind-up, planted left foot, right knee visibly bent back and arms extended for balance. BOTTOM ROW: (1) powerful instep shot contact, right leg extended forward, left foot planted; (2) high follow-through after a driving strike, kicking leg raised and torso turned; (3) goal celebration with raised fists at shoulder level and a smile; (4) goal celebration jump with both arms reaching upward and knees slightly tucked. Premium realistic football game character sprites with real cloth folds and skin, warm stadium illumination, readable silhouettes at small scale. Do not mix up the sequence or positions.

> Use case stylized-concept. Original football player action sprite atlas. Short black-curly-haired adult athlete. Consistent orange short sleeve jersey, white shorts, orange socks and charcoal football boots; plain unbranded kit. Exactly twelve photoreal full-body poses of the same adult soccer player in a regular 4-column by 3-row animation atlas, one person per cell. The canvas is almost square. Strong empty transparent gutters, generous margins in every cell, each foot and hand fully inside its own cell. No contact between cells, no ball, no writing, no numbers, no borders, no pitch, no shadows outside the figures. True alpha. All poses face screen right at the same slightly elevated three-quarter sports broadcast camera; keep the player as the same person, scale, light, pose orientation, kit and proportions; natural leg, hip, shoulder, arm motion. Four columns in each row. TOP ROW: (1) balanced athletic ready stance with knees slightly flexed; (2) right lead-foot long running stride, left arm forward; (3) running pass-through with knees and arms close to the body; (4) left lead-foot long running stride, right arm forward. MIDDLE ROW: (1) short inside-foot pass backswing, plant foot forward, kick foot low; (2) inside-foot pass contact, short kick close to grass height; (3) inside-foot pass follow-through, weight forward and kicking leg softly extended; (4) powerful instep shot wind-up, planted left foot, right knee visibly bent back and arms extended for balance. BOTTOM ROW: (1) powerful instep shot contact, right leg extended forward, left foot planted; (2) high follow-through after a driving strike, kicking leg raised and torso turned; (3) goal celebration with raised fists at shoulder level and a smile; (4) goal celebration jump with both arms reaching upward and knees slightly tucked. Premium realistic football game character sprites with real cloth folds and skin, warm stadium illumination, readable silhouettes at small scale. Do not mix up the sequence or positions.

> Use case stylized-concept. A single transparent asset sheet with two rows and three columns. Six distinct photorealistic full-body goalkeeper sprites, each in a separate equal grid cell with generous transparent margins. Original adult athletes, high three-quarter broadcast gameplay camera, facing screen right, football gloves and boots, same scale and framing, feet fully visible, visible realistic leg and arm movement. FIRST ROW all same adult player with navy long sleeve goalkeeper jersey, dark shorts, gloves: column 1 running stride left knee forward right arm forward; column 2 opposite running stride right knee forward left arm forward; column 3 strongly kicking a long kick with one leg extended, other foot planting, arms naturally spread. SECOND ROW same three poses with player in muted lemon yellow long sleeve goalkeeper jersey, dark shorts and gloves. Keep each pose independent, all limbs within the cell, transparent canvas, no ball, floor, letters, borders, logos, keeper net, no shadows outside the cutout. Realistic unbranded soccer kits.

> Use case background-extraction. Edit the provided teal athlete sprite atlas. Preserve the poses, order, 4-by-3 arrangement, jersey, character identity, source camera and every detail of the twelve cutouts. Remove the whole milky pale background and every pale shadow or halo from behind and between the athlete silhouettes. Output a genuinely transparent alpha PNG with all background and the inner gaps between arms and legs at alpha 0, matching a clean game sprite atlas. The grid must remain twelve poses, in the exact same places and scale, with no text and no visible grid. Detailed real fabric, skin and boots stay opaque.

</details>

## 배움 게임장

배움 게임장은 새 마을과 기존 마을의 빈 땅에 한 채씩 들어섭니다. 마을 지도에서 보라색 지붕의 **배움 게임장**을 누르면 아래 게임을 열 수 있습니다.

- **숨은 그림 찾기** — 목록을 보고 정원에서 물건 다섯 가지를 찾습니다.
- **틀린 그림 찾기** — 두 그림의 달라진 다섯 곳을 찾습니다. 두 그림 중 어느 쪽이든 눌러 선택할 수 있습니다.
- **구구단 기록 도전** — 2~5단, 6~9단 또는 2~9단 섞기에서 무작위 문제 열 개를 풉니다. 최고 기록은 단계별로 마을 기록에 저장됩니다.
- **그림과 낱말 짝 맞추기** — 뒤집은 카드 중 그림과 한글 낱말의 짝 네 개를 맞춥니다.
- **규칙 찾기** — 숫자와 모양에서 다음에 올 항목을 다섯 문제에 걸쳐 찾습니다.
- **원소주기율표** — 1~20번 원소를 선택해 이름, 기호, 원자 번호, 주기와 족, 생활 속 예를 살펴봅니다. 이름·기호·원자 번호를 묻는 퀴즈 여섯 문제를 풀고 답마다 해설을 볼 수 있습니다. 원소 이름과 위치는 [대한화학회 명명법](https://kchem.org/iupacname)과 [NIST 주기율표](https://www.nist.gov/system/files/documents/2024/06/25/NIST_periodictable_June24_iupac.pdf)를, 생활 속 예는 [영국 왕립화학회 주기율표](https://periodic-table.rsc.org/)와 [NASA 제임스 웹 망원경 자료](https://science.nasa.gov/asset/webb/webb-telescopes-mirror-size-and-material/)를 참고했습니다.

- **금속의 이온화 경향** — 원소주기율표 화면에서 선택할 수 있습니다. 암기 구절 ‘카카나마알아패니주납수구수은백금’을 16개 기호와 연결한 학습용 순서표입니다. 수소를 비교 기준으로 표시하며, 이온화 경향의 크기와 수소 기준을 묻는 퀴즈 다섯 문제를 제공합니다. 순서는 [신한대학교 일반화학 강의](https://contents.kocw.or.kr/KOCW/document/2015/shinhan/kimjaegun/14.pdf)와 [OpenStax 표준 전극 전위](https://openstax.org/books/chemistry-2e/pages/l-standard-electrode-half-cell-potentials)를 참고했습니다.

두 학습 화면에서 **암기 구절**을 누르면 원소 칸의 암기 글자가 강조됩니다. 다시 누르면 강조를 끌 수 있습니다. 주기율표의 ‘수헬리베붕탄질산플네나만알지팹시콜라칼카’는 1~20번에 차례로 대응합니다. 원소 칸을 고르면 구절에서 해당하는 글자가 함께 표시됩니다.

이온화 경향표 아래의 **이온 이동과 녹 모형**에서는 마그네슘·아연·철·구리·은 중 막대 금속과 용액 속 금속 이온을 고를 수 있습니다. 표의 해당 칸을 눌러서도 두 자리를 번갈아 지정합니다. 치환이 일어나면 막대에서 퍼져 나오는 이온과 표면에 붙는 금속을 보여 줍니다. **철의 녹**에서는 물과 산소, 철 이온, 붉은 갈색 녹의 형성을 순서대로 봅니다. [영국 왕립화학회 금속 치환 자료](https://edu.rsc.org/experiments/displacement-reactions-between-metals-and-their-salts/720.article) · [OpenStax 철의 부식](https://openstax.org/books/chemistry/pages/17-6-corrosion)

원소를 고르면 설명 오른쪽에 실제 표본이나 그 원소를 포함한 물질의 사진이 표시됩니다. 두 표에서 공통으로 사용하는 사진을 포함해 `assets/elements/`에 30장이 있습니다. 사진별 저작자, 원본과 라이선스는 설명 카드에 표시하며, 사진의 크기와 파일 형식을 화면에 맞게 조정했습니다.

**불꽃 색 비교**에서는 리튬·나트륨·칼륨·칼슘·구리 화합물의 불꽃 색과 마그네슘 금속이 탈 때의 흰빛을 모형으로 비교합니다. 주기율표와 이온화 경향표에서 해당 원소의 설명에 있는 버튼으로도 열 수 있습니다. [영국 왕립화학회 불꽃 색](https://edu.rsc.org/resources/flame-colours-a-demonstration/760.article) · [마그네슘 연소](https://edu.rsc.org/balanced-chemical-equations/the-change-in-mass-when-magnesium-burns/718.article)

게임장 건물, 정원 배경, 물건 아트는 내장 ImageGen으로 만들었습니다. 파일은 `assets/sunlit/arcade.webp`와 `assets/sunlit/arcade/`에 있습니다.

<details>
<summary>배움 게임장 아트 프롬프트</summary>

- hall — Use case: stylized-concept. A single original isometric village sprite of a whimsical elementary children's learning arcade pavilion for the sunny handcrafted spring toy game in the reference. Reference used only for style and view. Full isolated building ivory sandstone wall round doorway with gold wooden frame, violet and mint glazed roof, turrets with broad crayon-styled mint and golden caps, a bouncing toy star marquee, a small visible book emblem over arched entrance, two miniature flowerpots and a tiny checkered entry rug all on a compact rounded foundation. Color filled but harmonizes with pastel sage, saffron, pastel lavender and pink. Same three-quarter high isometric angle as the reference buildings, premium gently detailed carved wooden toy and clay, happy and inviting. One building only, fully within canvas, full transparency outside the sprite, no background gradients or backdrop, no big contact shadows, no character beside it, no lettering, no numerals, no logos.
- yard — Use case: stylized-concept. A new sunny practice-game scene for an original elementary learning web game, matching the reference sunny handcrafted spring toy 3D games style. Landscape 3:2 pocket spring park illustrated from a roughly 45-degree high-angle perspective. A wooden picnic table in top-center, a round soft-brown stepping stone path through bright green grass, two squared flower beds at left and right midground, a low bench top right, a cream cottage facade only in far upper-left corner, flower bushes at corners, ochre cobblestone plaza at bottom, sunny light and soft pastel color palette. Keep each of the four quadrants and center as clear as possible with broad softly lit potential object placement areas, especially grass at mid-left and mid-right and stone at bottom-center. Clean visually rich environment, smooth premium hand-painted wooden toy and clay style, isometric-like composition, detailed but uncluttered, no close-up objects crowding interior. Do not include handheld objects, loose toys, apples, boots, kite, watering can, ball, pinwheel, seashell or baskets; these go over the image interactively later. No human or animal characters, no UI or text or numbers, edge-to-edge image.
- objects — Use case: stylized-concept. A sprite atlas for an original sunny spring educational hidden objects game. Exactly NINE small recognizable objects arranged strictly in a regular 3-column × 3-row grid of equal cells centered within each cell. All separate, generous transparent gutters, no overlap. Row 1 left to right: red apple with single green leaf; cream seashell with pink stripes; little yellow rain boot. Row 2: blue-and-pink handheld pinwheel on a short wooden stick; mint blue watering can with round handle; orange and white striped toy ball. Row 3: golden star-shaped toy; small violet-and-pink kite with short tied ribbon tail; little terracotta flowerpot with one pink daisy and leaves. Same bright warm high angle three-quarter light, beautifully finished rounded hand-painted clay and carved wooden toy theme, soft contact shadows directly under cutouts, distinct silhouettes at very small size. True transparent background, no text, numbers, labels, borders, guide lines or outside scenery. All nine objects fully visible.

</details>

## 물가 낚시터

내 마을 물가의 나무 선착장 **물가 낚시터**를 누릅니다. 연못 위에서 **수련 옆**, **폭포 아래**, **연못 가운데** 중 하나를 고르면 자주 찾아오는 물고기가 달라집니다. 낚싯줄을 던져 찌에 입질이 오면 **낚아채기**, 표시가 초록 구간에 들어오면 **릴 감기**를 누릅니다. 가운데 금빛 구간을 두 번 연속 맞히면 릴을 한 번 더 감습니다. 여섯 종류의 물고기는 종류별 마릿수와 가장 큰 길이가 도감에 저장되며, 마릿수와 발견한 종류에 따라 배지를 받습니다.

선착장, 연못, 물고기 아트는 내장 ImageGen으로 만들었습니다. 파일은 `assets/sunlit/fishing/`에 있습니다.

<details>
<summary>낚시터 아트 프롬프트</summary>

- dock — Use case: stylized-concept. Single new isolated isometric small fishing pier game sprite for the original sunny child-friendly clay island strategy village in the reference image. Reference shows the game art and view angle only. A tiny warm honey wooden L-shaped dock projecting to the left and foreground, with two stylized round wood bollards, peach rope, mint-and-ivory striped toy float, one curled rod propped on a stand and little empty bucket. Narrow and distinctive silhouette visible as a game map button, matching sunny pastel clay and handcrafted toy wood, springtime mint accents, high three-quarter angle, bright even warm soft lighting. Whole dock fully inside the image. Transparent PNG outside object, no water around it, no ground platform, no backdrop, no character, no fish, no text, no labels, no UI.
- pond — Use case: stylized-concept. Brand new spring pond scene for an original child-friendly isometric fishing game in the sunny wooden toy clay style of the uploaded reference. 3:2 full landscape. A tranquil clear turquoise island pond seen from a gently elevated side angle, generous unobstructed blue-green water filling the entire center and center-left, rippling translucent water, few lily pads and pale pink water lilies along lower edges, pale limestone cliffs and a small waterfall in the distant left, lush rounded mint greenery and small pink blossoms on the banks at top. In the lower RIGHT edge only, a toy wooden fishing pier with a cute bucket, with the planked opening starting at about x72%, facing left towards the water. Natural soft day light, highly polished storybook toy 3D, sunny, peaceful, warm saturated pastel greens, cream, turquoise. Middle water y40–75% clear for an interactive bobber overlaid later, NO bobber, NO character, no fish, no fishing rods across scene, no text, no UI, no white borders. Clear composition, vivid fine material detail without busy center.
- fish — Use case: stylized-concept. Transparent production sprite sheet exactly 3 columns × 2 rows of equal cells on a 3:2 landscape canvas, six original sweet cute spring pond fish, full isolated side-three-quarter profile facing screen right in each centered cell, generous transparent gutters. Row 1 left to right: bright golden small goldfish with wide softly layered apricot tail, slim mint green minnow with pearl belly, round coral pink perch with peach bands and tiny pastel fin. Row 2 left to right: plump purple carp with golden star-shaped scale spots, little round powder-blue puffer with tiny soft nubs, long rainbow trout in lavender mint peach iridescent gradient with rounded speckled fins. Each has a small friendly eye and happy subtle expression, polished 3D painted clay wooden toy aesthetic, bright even spring-style light, rich natural smooth details readable at thumbnail, no accessories. Fish separate, no transparent debris, absolutely no water, no scenery, no backdrop, no text, no labels, no UI.

</details>


## 눈꽃 한파

마을 이름 아래 **겨울 준비**를 누르면 첫눈, 눈바람, 마지막 한파에 순서대로 도전할 수 있습니다. 온기와 쉼터 자리를 함께 채워야 시작할 수 있습니다.

- **온기**는 햇살석 연료, 화로 강화, 화로 담당 주민으로 올립니다. 연료는 눈바람 한 번에 쓰이고 화로 강화는 이후 단계에도 남습니다.
- **쉼터 자리**는 담요 꾸러미와 쉼터 담당 주민으로 늘립니다. 주민 세 명을 두 곳에 나눠 배치할 수 있습니다.
- **눈바람**이 지나면 반짝이와 별을 받습니다. 눈바람이 시작된 뒤에는 마을로 돌아가거나 앱을 닫아도 남은 시간이 흐르고, 다음 단계는 직접 시작합니다.

내장 ImageGen으로 제작한 온기 쉼터 이미지는 `assets/sunlit/winter-hearth.webp`에 있습니다.

<details>
<summary>온기 쉼터 아트 프롬프트</summary>

> Use case: stylized-concept. Create ONE original Hearth Pavilion cutout asset for a winter event in the sunny, original children's island strategy game shown in the style reference. Reference is for the game's painted wooden toy and clay finish, cream limestone and mint glaze, and high 3/4 isometric camera, no specific building should be replicated. Cozy tiny round cream stone pavilion with a carved peach-colored hearth opening and soft golden glowing coals beneath a low soft-blue snow-dusted roof, mint and linen fabric folded blankets on its wooden side bench, two small rosy potted sprigs, an elegant copper chimney, two honey colored logs as decoration, warm light spilling onto its own compact round foundation with a dusting of snow. The pavilion should feel inviting and cheerful, with readable warm orange hearth prominent in front, powder blue and mint trim, cloud-white snow caps, simple recognizable silhouette. Bright soft wintry daylight, premium handcrafted 3D painted toy render. Whole building centered, generous transparent margin on all sides. Real alpha transparency, nothing outside the cutout, no floor beyond the compact base, no dark scene or background, no people, no words, no logos, no HUD.

</details>


## 배움 게임장 지구과학

배움 게임장에서 **지구과학**을 선택하면 지진, 맨틀, 달의 위상, 지질시대 생물, 고래의 진화를 살펴볼 수 있습니다. 각 주제의 사진 아래에 사진가와 라이선스를 표시합니다. 수업 자료 링크는 주제별 화면 하단에 있습니다.

삽화와 사진은 `assets/sunlit/earth/`에 있습니다. 지질시대와 고래의 과거 모습은 ImageGen으로 그린 상상도입니다.

<details>
<summary>지구과학 삽화 제작 프롬프트</summary>

**지질시대**

> Create a 2 by 2 atlas for a sunny Korean children's village game, strictly four separate wide illustrations of equal size, edge-to-edge exact quadrants and no text, captions, border or icons. The top left is Precambrian Earth, in a shallow sunlit turquoise sea lapping against volcanic rocks, with layered rounded stromatolite microbial mounds clearly visible and no animals. Top right depicts Paleozoic Cambrian shallow seas with several clearly segmented trilobites with authentic three-lobed bodies on sandy seafloor, shafts of light. Bottom left depicts a Late Cretaceous Triceratops family with two brow horns, short nose horn, broad frill, walking with lush ferns in soft sunlight. Bottom right depicts Pleistocene woolly mammoths trekking through open cool golden steppe, with curving ivory tusks and visibly shaggy fur. Style: richly detailed polished 3D clay-like storybook game art, playful softly rounded forms, warm mint, amber and turquoise, scientific reconstruction, cinematic clear compositions and natural environments. Keep subjects centered within each quadrant; distinguish the four time periods, absolutely no writing.

**고래의 진화**

> A 2 by 2 atlas of four individual scenes for a museum game for children, equal-size exact quadrants, wide views within each quadrant, edge-to-edge, no frames, no typography. Illustrate four scientifically recognizable forms from the branching evolution of whales. Top left Eocene Pakicetus, a four-legged fox-sized early whale with long slender terrestrial legs, long natural tapering tail without flukes, narrow long snout, moving on the gravel beside a river. Top right Eocene Ambulocetus, a stocky semi-aquatic early whale with a wide crocodile-like stance, substantial webbed limbs and an elongated body, mammalian smooth brown skin with very light fur not reptile scales, partly submerged in a shallow estuary. Bottom left Eocene Dorudon, fully aquatic medium streamlined early whale, long toothed snout, fluked tail, paddle-shaped forelimbs and tiny visible vestigial external hind limbs near the lower rear body in profile, viewed underwater. Bottom right modern humpback whale fully underwater in brilliant blue seas, recognizably long white front flippers, little knobs on large head and a fluked tail. Place the distinct silhouette in the center of each panel. Richly colored detailed polished 3D soft clay storybook natural history, warm amber and sea turquoise, cinematic clarity, gentle for elementary school, absolutely no writing.

</details>
