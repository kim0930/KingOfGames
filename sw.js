const CACHE_PREFIX = 'emberhold-';
const CACHE = CACHE_PREFIX + 'sunlit-v101';
const sprites = ['terrain', 'keep', 'foundry', 'siphon', 'lodge', 'tower', 'mortar', 'cistern', 'vault', 'sentinel', 'weaver', 'beetle', 'pine',
  'hero-lumi', 'hero-miru', 'hero-naru', 'cloud-fox', 'acorn-golem'];
const heroArt = ['knight', 'mage', 'healer', 'archer', 'guardian', 'scout', 'druid', 'engineer', 'bard', 'elementalist']
  .flatMap(job => [1, 2, 3, 4].map(style => './assets/sunlit/heroes/' + job + '-' + style + '.png'));
const buildingSprites = ['keep', 'foundry', 'siphon', 'lodge', 'tower', 'mortar', 'cistern', 'vault'];
const upgrades = [2, 3, 4, 5].flatMap(level => buildingSprites.map(name => './assets/sunlit/level-' + level + '/' + name + '.webp'));
const builders = ['walk-a', 'walk-b', 'hammer-up', 'hammer-down'].map(frame => './assets/sunlit/builder/' + frame + '.webp');
const residents = ['gardener', 'caretaker', 'baker', 'rabbit', 'puppy', 'duckling'].map(name => './assets/sunlit/residents/' + name + '.webp');
const arcade = ['yard', 'apple', 'shell', 'boot', 'pinwheel', 'can', 'ball', 'star', 'kite', 'pot'].map(name => './assets/sunlit/arcade/' + name + '.webp');
const historyImages = [
  'dolmen', 'hangul', 'pyramids', 'apollo',
  'gongju', 'balhae', 'bulguksa', 'tripitaka', 'jikji', 'gyeongbokgung', 'hwaseong', 'gojong', 'provisional', 'government', 'armistice', 'april', 'cuneiform', 'terracotta',
  'augustus', 'mongol', 'timbuktu', 'gutenberg', 'steam', 'independence', 'rights-france', 'haiti', 'un-charter', 'un-rights', 'berlin', 'web', 'gaya', 'liberation', 'mohenjo', 'london-shelter',
  'cheonghaejin', 'wang-geon', 'ganghwa-treaty', 'donghak', 'annexation', 'march-first',
  'korean-refugees', 'may-memorial', 'june-memorial', 'nuri-launch', 'santa-maria', 'victoria',
  'ww1', 'nehru', 'nigeria', 'paris-agreement',
  'us-cahokia', 'us-jamestown', 'us-point-comfort', 'us-paris', 'us-constitution', 'us-rights',
  'map-us-louisiana', 'map-us-trail', 'us-sumter', 'us-emancipation', 'us-abolition', 'us-suffrage',
  'us-depression', 'us-pearl', 'map-us-inchon', 'us-civil-rights', 'us-disability', 'us-obama',
  'map-gojoseon', 'map-three-kingdoms', 'map-balhae-silla', 'map-goryeo', 'map-daedong', 'map-imjin',
  'map-korea-occupation', 'map-korean-armistice', 'map-sumer', 'map-ancient-egypt', 'map-indus', 'map-qin',
  'map-rome', 'map-mongol-expansion', 'map-mali', 'map-zheng-route', 'map-columbus-route', 'map-world-voyage',
  'map-partition-india', 'map-berlin-wall',
  'royal-goryeo-4', 'royal-goryeo-31', 'royal-joseon-8', 'royal-joseon-9', 'royal-joseon-11', 'royal-joseon-15',
  'royal-joseon-20', 'royal-joseon-21', 'royal-joseon-25', 'royal-joseon-26', 'royal-joseon-27', 'royal-joseon-1',
  'royal-joseon-19', 'royal-goryeo-21', 'royal-goryeo-2', 'royal-goryeo-3', 'royal-goryeo-5', 'royal-goryeo-6',
  'royal-goryeo-7', 'royal-goryeo-8', 'royal-goryeo-9', 'royal-goryeo-10', 'royal-goryeo-11', 'royal-goryeo-12',
  'royal-goryeo-13', 'royal-goryeo-14', 'royal-goryeo-15', 'royal-goryeo-16', 'royal-goryeo-17', 'royal-goryeo-18',
  'royal-goryeo-19', 'royal-goryeo-20', 'royal-goryeo-24', 'royal-goryeo-25', 'royal-goryeo-26', 'royal-goryeo-27',
  'royal-goryeo-28', 'royal-goryeo-29', 'royal-goryeo-32', 'royal-goryeo-33', 'royal-goryeo-34', 'royal-joseon-2',
  'royal-joseon-3', 'royal-joseon-5', 'royal-joseon-6', 'royal-joseon-7', 'royal-joseon-10', 'royal-joseon-12',
  'royal-joseon-13', 'royal-joseon-14', 'royal-joseon-16', 'royal-joseon-17', 'royal-joseon-18', 'royal-joseon-23',
  'royal-joseon-24',
].map(name => './assets/sunlit/history/' + name + '.webp');
const earth = ['fault', 'mantle-photo', 'moon', 'stromatolites', 'trilobite', 'triceratops', 'mammoth', 'pakicetus', 'ambulocetus', 'dorudon', 'humpback', 'stromatolites-photo', 'trilobite-photo', 'triceratops-photo', 'mammoth-photo', 'humpback-photo',
  'strata-delta', 'strata-rock', 'strata-fossil', 'strata-subsidence', 'strata-uplift', 'strata-erosion', 'goseong-tracks']
  .map(name => './assets/sunlit/earth/' + name + '.webp');
const biology = ['onion', 'cheek', 'bean', 'leaf', 'eggs', 'tadpole', 'frog', 'grass', 'grasshopper', 'mallard', 'bean-plant', 'butterfly', 'fungi', 'pond', 'breathing']
  .map(name => './assets/sunlit/biology/' + name + '.webp');
const planetNames = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const solar = ['sun', ...planetNames, ...planetNames.map(name => name + '-spin')]
  .map(name => './assets/sunlit/earth/solar/' + name + '.webp');
const fishing = ['dock', 'pond', 'goldfish', 'minnow', 'perch', 'carp', 'puffer', 'trout'].map(name => './assets/sunlit/fishing/' + name + '.webp');
const elementPhotos = 'h he li be b c n o f ne na mg al si p s cl ar k ca fe ni cu zn ag sn pt au hg pb'.split(' ')
  .map(symbol => './assets/elements/' + symbol + '.webp');
const shell = [
  './src/earth-geology.js', './src/earth-geology-art.js', './src/earth-strata.js', './src/earth-field-lab.js', './src/earth-field-scenes.js', './src/earth-mantle-flow.js', './src/earth-quakes.js',
  './src/earth-plate-globe.js', './src/earth-volcanoes.js', './assets/sunlit/earth/plate-globe-geometry.js',
  './src/earth-quake-events.js', './src/earth-quake-map.js', './assets/sunlit/earth/quake-map-geometry.js',
  './', './index.html', './styles.css', './manifest.webmanifest', './src/app.js', './src/data.js', './src/history.js', './src/history-data.js',
  './src/campaign.js', './src/online-rules.js', './src/online-battle.js', './src/online-panel.js', './src/adventure.js', './src/adventure-panel.js', './src/recruit-quests.js',
  './src/garrison.js', './src/defense-history.js',
  './src/facilities.js', './src/facility-panel.js', './src/pet-performance.js', './assets/sunlit/shelter.png', './assets/sunlit/practice-yard.png',
  './src/football.js', './src/football-view.js', './src/football-panel.js',
  ...['building.png', 'stadium.jpg', 'player-teal.png', 'player-orange.png', 'keeper-navy.png', 'keeper-yellow.png'].map(name => './assets/sunlit/football/' + name),
  ...['player-teal-motion.png', 'player-orange-motion.png', 'keepers-motion.png'].map(name => './assets/sunlit/football/' + name),
  './src/history-comparison.js', './src/history-maps.js', './src/history-photos.js', './src/korean-history-topics.js', './src/history-king-media.js',
  './src/history-king-quiz.js', './src/arcade-image-viewer.js', './src/daily-missions.js',
  './src/biology.js', './src/biology-data.js', './src/biology-curriculum.js', './src/biology-models.js', './src/biology-digestion.js', './src/biology-digestion-art.js', './src/biology-digestion-detail.js', './src/biology-canvas.js', './src/biology-plants.js', './src/biology-plants-art.js', ...biology, './src/hero.js', './src/hero-catalog.js', './src/hero-roster.js', './src/hero-panel.js', './src/hero-skills.js', './src/battle-effects.js', ...heroArt,
  './src/math-chapter.js', './src/math-data.js',
  './src/model.js', './src/account.js', './src/save.js', './src/roamers.js', './src/builders.js', './src/formation.js', './src/arcade.js', './src/arcade-rules.js', './src/earth-science.js', './src/solar-system.js', './src/elements.js', './src/metal-activity.js', './src/metal-reactions.js', './src/mnemonics.js', './src/element-photos.js', './src/flame-colors.js', './src/fishing.js', './src/fishing-rules.js', './src/winter-rules.js', './src/winter.js',
  './assets/sunlit/winter-hearth.webp', './assets/sunlit/icon.png', './assets/sunlit/icon-large.png', ...sprites.map(name => './assets/sunlit/' + name + '.webp'), ...upgrades, ...builders, ...residents, './assets/sunlit/arcade.webp', ...arcade, ...historyImages, ...earth, ...solar, ...fishing, ...elementPhotos,
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(shell)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(request) || (request.mode === 'navigate' ? await cache.match('./') : Response.error());
  }));
});
