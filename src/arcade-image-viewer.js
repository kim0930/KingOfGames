const zoomLevels = [.5, .75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
const fitLevel = zoomLevels.indexOf(1);
const imagePadding = 12;

function attribute(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

function previewControl(src, description, className, label, content) {
  return '<button class="' + className + '" type="button" data-arcade-image="' + attribute(src)
    + '" data-image-description="' + attribute(description) + '" aria-haspopup="dialog" aria-label="'
    + attribute(label + ' · ' + description) + '">' + content + '</button>';
}

export function zoomableImage(src, alt, lazy = false) {
  const image = '<img src="' + attribute(src) + '" alt="' + attribute(alt) + '" draggable="false"'
    + (lazy ? ' loading="lazy"' : '') + '>';
  return previewControl(src, alt, 'arcade-image-trigger', '크게 보기', image);
}

export function imagePreviewButton(src, description, label = '크게 보기') {
  return previewControl(src, description, 'arcade-image-link', label, label);
}

export function attachArcadeImageViewer(arcade, viewer) {
  const title = viewer.querySelector('h2');
  const viewport = viewer.querySelector('.arcade-image-viewport');
  const image = viewer.querySelector('img');
  const message = viewer.querySelector('.arcade-image-message');
  const levelLabel = viewer.querySelector('output');
  const zoomIn = viewer.querySelector('[data-image-zoom="in"]');
  const zoomOut = viewer.querySelector('[data-image-zoom="out"]');
  const fit = viewer.querySelector('[data-image-zoom="fit"]');
  const close = viewer.querySelector('.arcade-image-close');
  let trigger = null;
  let level = fitLevel;
  let drag = null;
  let lastWheelTime = -Infinity;

  function updateControls() {
    const loaded = !image.hidden;
    const focused = document.activeElement;
    zoomOut.disabled = !loaded || level === 0;
    zoomIn.disabled = !loaded || level === zoomLevels.length - 1;
    fit.disabled = !loaded;
    levelLabel.textContent = loaded ? Math.round(zoomLevels[level] * 100) + '%' : '';
    viewport.classList.toggle('is-zoomed', loaded && level > fitLevel);
    if (loaded && (focused === zoomOut || focused === zoomIn) && focused.disabled) {
      viewport.focus({ preventScroll: true });
    }
  }

  function setZoom(next, point) {
    if (image.hidden) return;
    level = Math.max(0, Math.min(zoomLevels.length - 1, next));
    const pane = viewport.getBoundingClientRect();
    const x = point?.clientX ?? pane.left + viewport.clientWidth / 2;
    const y = point?.clientY ?? pane.top + viewport.clientHeight / 2;
    const before = image.getBoundingClientRect();
    const anchorX = before.width ? (x - before.left) / before.width : .5;
    const anchorY = before.height ? (y - before.top) / before.height : .5;
    const ratio = Math.min(
      (viewport.offsetWidth - imagePadding * 2) / image.naturalWidth,
      (viewport.offsetHeight - imagePadding * 2) / image.naturalHeight,
    ) * zoomLevels[level];
    image.style.width = Math.max(1, Math.floor(image.naturalWidth * ratio)) + 'px';
    image.style.height = Math.max(1, Math.floor(image.naturalHeight * ratio)) + 'px';
    const after = image.getBoundingClientRect();
    viewport.scrollLeft += after.left + anchorX * after.width - x;
    viewport.scrollTop += after.top + anchorY * after.height - y;
    updateControls();
  }

  function showImage() {
    if (!viewer.open || !image.hidden || !image.naturalWidth) return;
    message.hidden = true;
    image.hidden = false;
    setZoom(fitLevel);
  }

  function open(button) {
    if (viewer.open) return;
    trigger = button;
    level = fitLevel;
    lastWheelTime = -Infinity;
    const description = button.dataset.imageDescription;
    title.textContent = description;
    image.alt = description;
    image.hidden = true;
    message.textContent = '사진을 불러오는 중이에요.';
    message.hidden = false;
    updateControls();
    viewer.showModal();
    close.focus();
    viewport.scrollTo(0, 0);
    image.src = button.dataset.arcadeImage;
    if (image.complete) showImage();
  }

  arcade.addEventListener('click', event => {
    const button = event.target.closest('button[data-arcade-image]');
    if (arcade.dataset.kind === 'arcade' && button) open(button);
  });
  image.addEventListener('load', showImage);
  image.addEventListener('error', () => {
    if (viewer.open) message.textContent = '사진을 불러오지 못했어요.';
  });
  zoomIn.addEventListener('click', () => setZoom(level + 1));
  zoomOut.addEventListener('click', () => setZoom(level - 1));
  fit.addEventListener('click', () => setZoom(fitLevel));
  const resize = new ResizeObserver(() => {
    if (viewer.open && !image.hidden) setZoom(level);
  });
  resize.observe(viewport);
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    if (viewer.open) return;
    image.removeAttribute('src');
    image.removeAttribute('style');
    if (arcade.open && trigger?.isConnected) trigger.focus({ preventScroll: true });
    trigger = null;
  });
  viewer.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === '+' || event.key === '=') setZoom(level + 1);
    else if (event.key === '-') setZoom(level - 1);
    else if (event.key === '0') setZoom(fitLevel);
    else return;
    event.preventDefault();
  });
  viewport.addEventListener('wheel', event => {
    if (image.hidden || event.deltaY === 0) return;
    event.preventDefault();
    if (event.timeStamp - lastWheelTime < 75) return;
    lastWheelTime = event.timeStamp;
    setZoom(level - Math.sign(event.deltaY), event);
  }, { passive: false });
  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    if (viewport.scrollWidth <= viewport.clientWidth && viewport.scrollHeight <= viewport.clientHeight) return;
    drag = { x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
    viewport.setPointerCapture(event.pointerId);
    viewport.classList.add('is-dragging');
  });
  viewport.addEventListener('pointermove', event => {
    if (drag && viewport.hasPointerCapture(event.pointerId)) {
      viewport.scrollTo(drag.left + drag.x - event.clientX, drag.top + drag.y - event.clientY);
    }
  });
  viewport.addEventListener('lostpointercapture', () => {
    drag = null;
    viewport.classList.remove('is-dragging');
  });

  return () => {
    if (viewer.open) viewer.close();
  };
}
