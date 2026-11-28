import { villageBounds } from './data.js';
import { SHELTER_ANIMALS } from './facilities.js';
import { petTrickProps, startPetPerformance } from './pet-performance.js';

const cast = [
  { name: 'gardener', x: 2, y: 6, size: 40, speed: .73 },
  { name: 'caretaker', x: 7, y: 3, size: 39, speed: .59 },
  { name: 'baker', x: 4, y: 8, size: 41, speed: .76 },
  { name: 'rabbit', x: 1, y: 4, size: 27, speed: .94, animal: true },
  { name: 'puppy', x: 6, y: 7, size: 32, speed: 1.02, animal: true },
  { name: 'duckling', x: 3, y: 9, size: 25, speed: .61, animal: true },
];
const neighbors = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const key = (x, y) => x + ',' + y;
const between = (x, min, max) => x >= min && x <= max;

export function createRoamers(layer, art, position, status) {
  let layout;
  let residents = [];
  let occupied = new Set();
  let bounds;
  let performance;

  function open(x, y) {
    return between(x, bounds.min, bounds.max) && between(y, bounds.min, bounds.max) && !occupied.has(key(x, y));
  }

  function place(resident, x, y) {
    const point = position(x, y);
    resident.element.style.left = point.left + '%';
    resident.element.style.top = point.top + '%';
    resident.element.style.setProperty('--roamer-depth', 43 + Math.round((x + y) * 10));
  }

  function stopPerformance() {
    if (!performance) return;
    const { resident, stage, caption, timer } = performance;
    clearTimeout(timer);
    startPetPerformance(stage, null);
    caption.hidden = true;
    resident.element.classList.remove('performing');
    resident.element.classList.toggle('walking', Boolean(resident.destination));
    status.textContent = '';
    performance = undefined;
  }

  function performTrick(kind, trick) {
    const resident = residents.find(item => item.unit.nickname && item.unit.name === kind);
    if (!resident || resident.element.disabled) return false;
    stopPerformance();
    const stage = resident.element.querySelector('.village-pet-performance');
    const caption = resident.element.querySelector('.shelter-pet-trick');
    resident.element.classList.remove('walking');
    resident.element.classList.add('performing');
    caption.hidden = false;
    caption.textContent = trick.name;
    status.textContent = resident.unit.nickname + ' · ' + trick.description;
    startPetPerformance(stage, trick);
    performance = { resident, stage, caption, timer: setTimeout(stopPerformance, 1700) };
    return true;
  }

  function setPetInteractive(interactive) {
    if (!interactive) stopPerformance();
    const button = layer.querySelector('.shelter-pet');
    if (button) button.disabled = !interactive;
  }

  function setLayout(buildings, expansion, reserved, pet) {
    const tiles = [...buildings, ...reserved].map(({ x, y }) => key(x, y));
    const favorite = pet ? { ...SHELTER_ANIMALS[pet.kind], name: pet.kind, animal: true, nickname: pet.name } : null;
    const signature = expansion + ':' + tiles.join(';') + ':' + (pet ? pet.kind + ':' + pet.name : '');
    if (layout === signature) return;
    stopPerformance();
    layout = signature;
    occupied = new Set(tiles);
    bounds = villageBounds(expansion);
    const openTiles = [];
    for (let y = bounds.min; y <= bounds.max; y++) {
      for (let x = bounds.min; x <= bounds.max; x++) {
        if (open(x, y)) openTiles.push({ x, y });
      }
    }
    const animals = favorite ? [...cast.slice(0, 3), favorite, ...cast.slice(3)] : cast;
    residents = animals.slice(0, openTiles.length).map((unit, index) => {
      const previous = residents.find(prior => prior.unit.name === unit.name && prior.unit.nickname === unit.nickname);
      const preferred = previous?.tile ?? unit;
      const distance = point => Math.abs(point.x - preferred.x) + Math.abs(point.y - preferred.y);
      const chosen = openTiles.reduce((nearest, point) => distance(point) < distance(nearest) ? point : nearest);
      openTiles.splice(openTiles.indexOf(chosen), 1);
      if (previous && chosen.x === previous.tile.x && chosen.y === previous.tile.y
        && (!previous.destination || open(previous.destination.x, previous.destination.y))) {
        const goal = previous.destination ?? previous.tile;
        place(previous, chosen.x + (goal.x - chosen.x) * previous.progress, chosen.y + (goal.y - chosen.y) * previous.progress);
        return previous;
      }
      const element = previous?.element ?? document.createElement(unit.nickname ? 'button' : 'span');
      if (!previous) {
        element.className = 'roamer sprite ' + (unit.animal ? 'village-animal' : 'villager');
        element.dataset.resident = unit.name;
        element.style.setProperty('--sprite', unit.size);
        const sprite = '<img src="' + art('residents/' + unit.name) + '" alt="" draggable="false"';
        if (unit.nickname) {
          element.type = 'button';
          element.dataset.action = 'village-pet-trick';
          element.dataset.value = unit.name;
          element.setAttribute('aria-label', unit.nickname + '의 재주 보기');
          element.classList.add('shelter-pet');
          element.innerHTML = '<span class="pet-performance village-pet-performance" aria-hidden="true">' + sprite
            + ' class="pet-play-animal">' + petTrickProps(unit.name, art) + '</span><span class="shelter-pet-trick" aria-hidden="true" hidden></span>';
          const name = document.createElement('span');
          name.className = 'shelter-pet-name';
          name.textContent = unit.nickname;
          element.append(name);
        } else {
          element.setAttribute('aria-hidden', 'true');
          element.innerHTML = sprite + '>';
        }
      }
      const resident = { unit, element, tile: chosen, wait: .2 + index * .37, progress: 0 };
      element.classList.remove('walking');
      place(resident, chosen.x, chosen.y);
      return resident;
    });
    layer.replaceChildren(...residents.map(resident => resident.element));
  }

  function step(delta) {
    for (const resident of residents) {
      if (resident === performance?.resident) continue;
      if (resident.wait > 0) {
        resident.wait -= delta;
        continue;
      }
      if (!resident.destination) {
        const { x, y } = resident.tile;
        const blocked = new Set(residents.filter(other => other !== resident).flatMap(other =>
          [other.tile, other.destination].filter(Boolean).map(point => key(point.x, point.y))));
        const available = neighbors.map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
          .filter(point => open(point.x, point.y) && !blocked.has(key(point.x, point.y)));
        const forwards = available.filter(point => point.x !== resident.last?.x || point.y !== resident.last?.y);
        const choices = forwards.length ? forwards : available;
        if (!choices.length) {
          resident.wait = .45;
          continue;
        }
        resident.destination = choices[Math.floor(Math.random() * choices.length)];
        resident.progress = 0;
        const { x: tx, y: ty } = resident.destination;
        resident.element.style.setProperty('--facing', tx - x < ty - y ? -1 : 1);
        resident.element.classList.add('walking');
      }

      resident.progress = Math.min(1, resident.progress + delta * resident.unit.speed);
      const { tile, destination, progress } = resident;
      place(resident, tile.x + (destination.x - tile.x) * progress, tile.y + (destination.y - tile.y) * progress);
      if (progress === 1) {
        resident.last = tile;
        resident.tile = destination;
        resident.destination = null;
        resident.wait = Math.random() < .34 ? .25 + Math.random() * .55 : 0;
        if (resident.wait) resident.element.classList.remove('walking');
      }
    }
  }

  return { setLayout, step, performTrick, setPetInteractive };
}
