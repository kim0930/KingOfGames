export const ease = t => t * t * (3 - 2 * t);
export const clamp = t => Math.max(0, Math.min(1, t));
export const mix = (from, to, t) => from + (to - from) * t;

export function paint(ctx, shape, fill, stroke, width = 1) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(shape);
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke(shape);
  }
}

export function shape(ctx, path, fill, stroke, width) {
  paint(ctx, typeof path === 'string' ? new Path2D(path) : path, fill, stroke, width);
}

export function line(ctx, points, color, width = 2) {
  const path = new Path2D();
  path.moveTo(...points[0]);
  for (const point of points.slice(1)) path.lineTo(...point);
  paint(ctx, path, null, color, width);
}

export function ellipse(ctx, x, y, rx, ry, fill, stroke, width, angle = 0) {
  const path = new Path2D();
  path.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI);
  paint(ctx, path, fill, stroke, width);
}

export function rounded(ctx, x, y, w, h, radius, fill, stroke) {
  const path = new Path2D();
  path.roundRect(x, y, w, h, radius);
  paint(ctx, path, fill, stroke);
}

export function gradient(ctx, x, y, endX, endY, ...colors) {
  const fill = ctx.createLinearGradient(x, y, endX, endY);
  colors.forEach((color, index) => fill.addColorStop(index / (colors.length - 1), color));
  return fill;
}

export function text(ctx, label, x, y, color = '#264746', size = 13, align = 'left') {
  ctx.font = '700 ' + size + 'px "Malgun Gothic", system-ui, sans-serif';
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(label, x, y);
}

export function arrow(ctx, from, to, color, width = 2) {
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const head = 7;
  line(ctx, [from, to], color, width);
  line(ctx, [
    [to[0] - head * Math.cos(angle - .52), to[1] - head * Math.sin(angle - .52)],
    to,
    [to[0] - head * Math.cos(angle + .52), to[1] - head * Math.sin(angle + .52)],
  ], color, width);
}

export function particle(ctx, x, y, r, color) {
  ellipse(ctx, x, y, r, r * .87, color, '#ffffffba', 1);
  ellipse(ctx, x - r * .22, y - r * .22, r * .22, r * .18, '#ffffff69');
}

function routePoint(points, t) {
  const progress = clamp(t) * (points.length - 1);
  const a = Math.min(Math.floor(progress), points.length - 2);
  return [mix(points[a][0], points[a + 1][0], progress - a), mix(points[a][1], points[a + 1][1], progress - a)];
}

export function follow(ctx, route, t, color, r = 5) {
  const [x, y] = routePoint(route, t);
  particle(ctx, x, y, r, color);
}

export function prepare(ctx, width, height) {
  ctx.setTransform(ctx.canvas.width / width, 0, 0, ctx.canvas.height / height, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}
