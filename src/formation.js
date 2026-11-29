import { UNITS, villageBounds } from './data.js';
import { HEROES } from './hero.js';

const key = ({ x, y }) => x + ',' + y;
const cellOf = ({ x, y }) => ({ x: Math.round(x), y: Math.round(y) });

function rankOffsets(count) {
  const columns = Math.min(count, count <= 12 ? 4 : count <= 20 ? 5 : 6);
  const rows = Math.ceil(count / columns);
  return Array.from({ length: count }, (_, index) => {
    const row = Math.floor(index / columns);
    const rowCount = Math.min(columns, count - row * columns);
    const across = ((index % columns) - (rowCount - 1) / 2) * .29;
    const depth = (row - (rows - 1) / 2) * .31;
    return { x: depth + across, y: depth - across };
  });
}

export function arrangeTroops(buildings, troops, expansion, limit, heroes = []) {
  const occupiers = new Set(buildings.map(key));
  const { min, max, size } = villageBounds(expansion);
  const open = ({ x, y }) => x >= min && y >= min && x <= max && y <= max && !occupiers.has(key({ x, y }));
  const kinds = [];
  let total = 0;
  for (const kind of Object.keys(UNITS)) {
    const count = troops[kind] ?? 0;
    total += count;
    for (let i = 0; i < count && kinds.length < limit; i++) kinds.push(kind);
  }
  kinds.push(...heroes.map(hero => hero.id));
  if (!kinds.length) return { total, soldiers: [], reserved: [] };

  const preferred = { x: max - 1.45, y: min + (size - 1) * .51 };
  const distance = spot => Math.hypot(spot.x - preferred.x, spot.y - preferred.y);
  const anchors = [];
  const empty = [];
  for (let y = min; y <= max; y++) {
    for (let x = min; x <= max; x++) {
      if (!open({ x, y })) continue;
      empty.push({ x, y });
      for (const dy of [0, .5]) {
        for (const dx of [0, .5]) {
          if (x + dx <= max && y + dy <= max) anchors.push({ x: x + dx, y: y + dy });
        }
      }
    }
  }
  anchors.sort((a, b) => distance(a) - distance(b));
  const offsets = rankOffsets(kinds.length);
  let positions = [];
  for (const anchor of anchors) {
    const points = offsets.map(offset => ({ x: anchor.x + offset.x, y: anchor.y + offset.y }));
    if (points.every(point => open(cellOf(point)))) {
      positions = points;
      break;
    }
  }
  if (!positions.length) {
    positions = empty.sort((a, b) => distance(a) - distance(b)).flatMap(({ x, y }) =>
      [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
    ).slice(0, kinds.length);
  }
  const soldiers = positions.map((point, index) => ({ ...point, kind: kinds[index] }));
  const reserved = [...new Map(positions.map(point => {
    const cell = cellOf(point);
    return [key(cell), cell];
  })).values()];
  return { total, soldiers, reserved };
}

export function createFormation(layer, art, position) {
  let signature;
  let reserved = [];

  function clear() {
    if (signature === undefined) return;
    layer.replaceChildren();
    signature = undefined;
    reserved = [];
  }

  function sync(buildings, troops, expansion, limit, heroes = []) {
    const layout = expansion + ':' + limit + ':' + heroes.map(hero => hero.id + '=' + hero.level).join(',')
      + ':' + Object.values(troops).join(',') + ':' + buildings.map(key).join(';');
    if (layout === signature) return reserved;
    signature = layout;
    const formation = arrangeTroops(buildings, troops, expansion, limit, heroes);
    reserved = formation.reserved;
    layer.innerHTML = formation.soldiers.map(soldier => {
      const point = position(soldier.x, soldier.y);
      const hero = heroes.find(item => item.id === soldier.kind);
      const definition = hero ? HEROES[hero.id] : UNITS[soldier.kind];
      const size = hero ? 52 : soldier.kind === 'beetle' || soldier.kind === 'golem' ? 38 : 34;
      const style = 'left:' + point.left + '%;top:' + point.top + '%;--sprite:' + size + ';z-index:' + (42 + Math.round((soldier.x + soldier.y) * 10));
      const image = '<img src="' + art(definition.art) + '" data-hero-palette="' + (definition.palette ?? '') + '" alt="" draggable="false">';
      if (hero) return '<button class="formation-hero sprite" type="button" data-action="open-hero" data-value="' + hero.id
        + '" aria-label="영웅 ' + definition.name + ', 레벨 ' + hero.level + '" style="' + style + '">' + image
        + '<span aria-hidden="true">' + definition.name + ' ' + hero.level + '</span></button>';
      return '<span class="formation-soldier sprite" data-unit="' + soldier.kind + '" style="' + style + '">' + image + '</span>';
    }).join('');
    if (formation.total && formation.soldiers.length) {
      const across = formation.soldiers.reduce((sum, soldier) => sum + soldier.x - soldier.y, 0) / formation.soldiers.length;
      const depth = Math.max(...formation.soldiers.map(soldier => soldier.x + soldier.y)) + .49;
      const point = position((depth + across) / 2, (depth - across) / 2);
      const label = document.createElement('span');
      label.className = 'formation-label';
      label.style.left = point.left + '%';
      label.style.top = point.top + '%';
      label.textContent = '탐험대 ' + formation.total + '명';
      layer.append(label);
    }
    return reserved;
  }

  return { clear, sync };
}
