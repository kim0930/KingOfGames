import { villageBounds } from './data.js';

const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const key = ({ x, y }) => x + ',' + y;
const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const doorway = building => ({ x: building.x + .38, y: building.y + .38 });
const frames = ['walk-a', 'walk-b', 'hammer-up', 'hammer-down'];

function pathToBuilding(from, target, occupied, bounds) {
  const clip = value => Math.min(bounds.max, Math.max(bounds.min, Math.round(value)));
  const inside = ({ x, y }) => x >= bounds.min && y >= bounds.min && x <= bounds.max && y <= bounds.max;
  const start = { x: clip(from.x), y: clip(from.y) };
  const visited = new Map([[key(start), null]]);
  const queue = [start];
  for (let index = 0; index < queue.length; index++) {
    const { x, y } = queue[index];
    for (const [dx, dy] of directions) {
      const tile = { x: x + dx, y: y + dy };
      const id = key(tile);
      if (!inside(tile) || occupied.has(id) || visited.has(id)) continue;
      visited.set(id, queue[index]);
      queue.push(tile);
    }
  }
  const neighbor = directions.map(([dx, dy]) => ({ x: target.x + dx, y: target.y + dy }))
    .find(tile => visited.has(key(tile)) && !occupied.has(key(tile)));
  if (!neighbor) return [from, doorway(target)];

  const point = {
    x: target.x + (neighbor.x - target.x) * .68,
    y: target.y + (neighbor.y - target.y) * .68,
  };
  const waypoints = [point];
  let previous = visited.get(key(neighbor));
  while (previous && key(previous) !== key(start)) {
    waypoints.unshift(previous);
    previous = visited.get(key(previous));
  }
  return [from, ...waypoints];
}

export function createBuilders(layer, art, position) {
  const workers = new Map();

  function place(worker) {
    const { x, y } = worker.point;
    const point = position(x, y);
    const altitude = 43 + Math.round((x + y) * 10);
    const siteFront = worker.phase === 'working' ? 45 + (worker.target.x + worker.target.y) * 10 : 0;
    worker.element.style.left = point.left + '%';
    worker.element.style.top = point.top + '%';
    worker.element.style.zIndex = Math.max(altitude, siteFront);
  }

  function face(worker, goal) {
    const { x, y } = worker.point;
    const horizontal = goal.x - x - (goal.y - y);
    if (Math.abs(horizontal) > .01) worker.element.style.setProperty('--facing', horizontal < 0 ? -1 : 1);
  }

  function setPhase(worker, phase) {
    worker.phase = phase;
    worker.element.dataset.phase = phase;
  }

  function startTrip(worker, path, phase) {
    worker.waypoints = path.slice(1);
    const length = worker.waypoints.reduce((total, point, index) => total + distance(path[index], point), 0);
    worker.speed = Math.max(2.1, length / 3.6);
    setPhase(worker, phase);
    if (worker.waypoints[0]) face(worker, worker.waypoints[0]);
  }

  function station(worker, point) {
    worker.point = point;
    setPhase(worker, 'working');
    face(worker, worker.target);
  }

  function remove(id, worker) {
    worker.element.remove();
    workers.delete(id);
  }

  function sync(buildings, expansion, still) {
    if (!buildings) {
      for (const [id, worker] of workers) remove(id, worker);
      return;
    }
    if (!workers.size && !buildings.some(item => item.job)) return;
    const hub = buildings.find(item => item.kind === 'lodge' && item.level > 0)
      || buildings.find(item => item.kind === 'keep');
    const occupied = new Set(buildings.map(key));
    const bounds = villageBounds(expansion);
    const jobs = new Set();
    for (const target of buildings) {
      if (!target.job) continue;
      jobs.add(target.id);
      let worker = workers.get(target.id);
      const job = key(target) + ':' + target.job.end + ':' + expansion;
      if (!worker) {
        const element = document.createElement('span');
        element.className = 'builder sprite';
        element.dataset.jobId = target.id;
        element.style.setProperty('--sprite', 61);
        element.innerHTML = '<span class="builder-visual">' + frames.map(frame =>
          '<img class="builder-frame ' + frame + '" src="' + art('builder/' + frame) + '" alt="" draggable="false">'
        ).join('') + '<i class="builder-impact"></i></span>';
        worker = { element, point: doorway(hub) };
        workers.set(target.id, worker);
        layer.append(element);
      }
      worker.target = target;
      if (worker.job !== job || (still && worker.phase !== 'working')) {
        const path = pathToBuilding(worker.point, target, occupied, bounds);
        worker.job = job;
        if (still) station(worker, path.at(-1));
        else startTrip(worker, path, 'arriving');
      }
      place(worker);
    }
    for (const [id, worker] of workers) {
      if (jobs.has(id)) continue;
      if (still) remove(id, worker);
      else if (worker.phase !== 'leaving') startTrip(worker,
        pathToBuilding(worker.point, hub, occupied, bounds).concat(doorway(hub)), 'leaving');
    }
  }

  function step(delta) {
    for (const [id, worker] of workers) {
      if (worker.phase === 'working') continue;
      let remaining = delta * worker.speed;
      while (worker.waypoints.length && remaining > 0) {
        const goal = worker.waypoints[0];
        const gap = distance(worker.point, goal);
        face(worker, goal);
        if (gap <= remaining) {
          worker.point = worker.waypoints.shift();
          remaining -= gap;
        } else {
          const ratio = remaining / gap;
          worker.point = {
            x: worker.point.x + (goal.x - worker.point.x) * ratio,
            y: worker.point.y + (goal.y - worker.point.y) * ratio,
          };
          remaining = 0;
        }
      }
      if (!worker.waypoints.length) {
        if (worker.phase === 'leaving') {
          remove(id, worker);
          continue;
        }
        station(worker, worker.point);
      }
      place(worker);
    }
  }

  return { sync, step };
}
