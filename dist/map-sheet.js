'use strict';

let finishActiveSheetMotion = () => {};

function bindMapSheet(sheet, handle, body, onChange) {
  const owner = sheet.parentElement;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  let level = 0, drag = null, ignoreClick = false, motion = null;

  function heights() {
    const available = owner.clientHeight;
    const tall = Math.max(47, Math.min(650, available * .76, available - 165));
    return [47, Math.min(tall, Math.max(47, Math.min(260, available * .35))), tall];
  }

  function drawHeight(height) {
    owner.style.setProperty('--drag-sheet-height', height + 'px');
  }

  function stopMotion() {
    if (motion !== null) cancelAnimationFrame(motion);
    motion = null;
    owner.style.removeProperty('--drag-sheet-height');
  }

  function setLevel(next) {
    if (motion !== null || drag) {
      stopMotion();
      finishActiveSheetMotion = () => {};
    }
    drag = null;
    level = next;
    sheet.dataset.sheetLevel = level;
    body.hidden = level === 0;
    handle.setAttribute('aria-expanded', level > 0);
    handle.style.cursor = level === 2 ? 's-resize' : 'n-resize';
    onChange(level);
  }

  function settle(next, height, velocity, destination) {
    finishActiveSheetMotion = () => {
      stopMotion();
      setLevel(next);
      finishActiveSheetMotion = () => {};
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(destination-height)<1) {
      finishActiveSheetMotion();
      return;
    }
    const duration = 290, distance = destination - height;
    const slope = clamp(velocity * duration / distance, 0, 2.7);
    const start = performance.now();
    const tick = now => {
      const t = clamp((now - start) / duration, 0, 1);
      if (t === 1) { finishActiveSheetMotion(); return; }
      const progress = t * (slope + t * (3 - 2*slope + t * (slope - 2)));
      drawHeight(height + distance * progress);
      motion = requestAnimationFrame(tick);
    };
    motion = requestAnimationFrame(tick);
  }

  handle.onclick = () => { if (!ignoreClick) setLevel(level ? 0 : 1); };
  handle.onkeydown = event => {
    const direction = {ArrowUp: 1, ArrowDown: -1}[event.key];
    if (!direction) return;
    event.preventDefault();
    setLevel(clamp(level + direction, 0, 2));
  };
  handle.addEventListener('pointerdown', event => {
    if (event.button !== 0 || drag) return;
    const height = sheet.offsetHeight;
    if (motion !== null) {
      stopMotion();
      drawHeight(height);
    }
    ignoreClick = false;
    drag = {id:event.pointerId, y:event.clientY, start:height, height, moved:false,
      samples:[[event.timeStamp, event.clientY]], sizes:heights()};
    finishActiveSheetMotion = () => {
      stopMotion();
      setLevel(level);
      finishActiveSheetMotion = () => {};
    };
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const delta = drag.y - event.clientY;
    if (!drag.moved && Math.abs(delta) < 6) return;
    drag.moved = true;
    body.hidden = false;
    drag.samples.push([event.timeStamp, event.clientY]);
    drag.samples = drag.samples.filter(([time]) => event.timeStamp - time <= 100);
    drag.height = clamp(drag.start + delta, drag.sizes[0], drag.sizes[2]);
    drawHeight(drag.height);
  });
  function finishDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const {moved, height, sizes, samples} = drag;
    drag = null;
    if (!moved || event.type !== 'pointerup') { finishActiveSheetMotion(); return; }
    ignoreClick = true;
    setTimeout(() => { ignoreClick = false; }, 0);
    const recent = samples.find(([time]) => event.timeStamp - time <= 100);
    const elapsed = recent ? event.timeStamp - recent[0] : 0;
    const velocity = elapsed >= 8 ? clamp((recent[1] - event.clientY) / elapsed, -2.5, 2.5) : 0;
    const projected = height + velocity * 155;
    const target = sizes.reduce((nearest, size, index) =>
      Math.abs(size - projected) < Math.abs(sizes[nearest] - projected) ? index : nearest, level);
    settle(target, height, velocity, sizes[target]);
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) handle.addEventListener(event, finishDrag);
  return setLevel;
}

let sheetLevel = 0;
const setSheetLevel = bindMapSheet($('rentDock'), $('sheetHandle'), $('sheetBody'), level => {
  sheetLevel = level;
  updateSheetSummary();
  requestDraw();
});
function updateSheetSummary() {
  const sheet = $('rentDock'), sheetBody = $('sheetBody');
  const stationDetails = !$('destinationCard').hidden && !(layerMode && rentPanelActive);
  const title = stationDetails ? STATIONS[origin].name + ' → ' + $('destName').textContent
    : $('placesTitle').textContent;
  const duration = $('destTime').textContent;
  const meta = stationDetails ? (duration === '—' ? '経路なし' : '約' + duration + '分 · ' + routeChangeLabel(selected))
    : $('suggestionMeta').textContent;
  $('sheetTitle').textContent = title;
  $('sheetMeta').textContent = meta;
  const content = stationDetails ? 'station' : 'explore';
  if (sheet.dataset.content !== content) sheetBody.scrollTop = 0;
  sheet.dataset.content = content;
}

setSheetLevel(0);
