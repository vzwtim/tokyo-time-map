'use strict';

const basemapTiles = new Map();
let basemapPending = 0;
let basemapCamera = '';
let basemapIdle = false;
let basemapIdleTimer;

function drawGeographicBasemap(project, pixelsPerKm, emphasis = .17) {
  const [left, top] = project([0, 0]);
  const camera = [left, top, pixelsPerKm, W, H].join(':');
  if (camera !== basemapCamera) {
    basemapCamera = camera;
    basemapIdle = false;
    clearTimeout(basemapIdleTimer);
    basemapIdleTimer = setTimeout(() => {
      basemapIdle = true;
      requestDraw();
    }, 220);
  }
  const nativeZoom = Math.floor(Math.log2(360 * KM_LON * pixelsPerKm / 256));
  const zoomLevel = Math.max(5, Math.min(basemapIdle ? 11 : 9, nativeZoom));
  const tiles = 2 ** zoomLevel;
  const lonAt = x => 139.7 + (x - left) / (pixelsPerKm * KM_LON);
  const latAt = y => 35.69 - (y - top) / (pixelsPerKm * KM_LAT);
  const tileX = lon => (lon + 180) / 360 * tiles;
  const tileY = lat => {
    const radians = Math.max(-85, Math.min(85, lat)) * Math.PI / 180;
    return (1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2 * tiles;
  };
  const tileLon = x => x / tiles * 360 - 180;
  const tileLat = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / tiles))) * 180 / Math.PI;

  const minX = Math.floor(tileX(Math.max(122, lonAt(0))));
  const maxX = Math.floor(tileX(Math.min(154, lonAt(W))));
  const minY = Math.floor(tileY(Math.min(47, latAt(0))));
  const maxY = Math.floor(tileY(Math.max(20, latAt(H))));
  const snap = value => Math.round(value * dpr) / dpr;
  const drawnKeys = new Set();
  function drawTile(level, x, y, tile, cropX = 0, cropY = 0, divisions = 1) {
    drawnKeys.add(tile.key);
    basemapTiles.delete(tile.key);
    basemapTiles.set(tile.key, tile);
    const unit = 2 ** (zoomLevel - level);
    const [left] = project(geoXY([tileLon(x * unit), tileLat(y * unit)]));
    const [right] = project(geoXY([tileLon((x + 1) * unit), tileLat(y * unit)]));
    const size = tile.image.naturalWidth / divisions;
    // Reproject coarse Mercator tiles in latitude strips instead of stretching
    // the entire tile linearly between its top and bottom.
    const strips = level <= 7 ? 4 : 1;
    let top = snap(project(geoXY([0,tileLat(y * unit)]))[1]);
    for (let row=0;row<strips;row++) {
      const bottom = snap(project(geoXY([0,tileLat((y+(row+1)/strips)*unit)]))[1]);
      if (bottom > top) ctx.drawImage(tile.image, cropX*size, (cropY+row/strips)*size,
        size,size/strips,snap(left),top,snap(right)-snap(left),bottom-top);
      top = bottom;
    }
    painted = true;
  }
  function cachedTile(level, x, y) {
    const tile = basemapTiles.get(level + '/' + x + '/' + y);
    return tile?.ready ? tile : null;
  }
  function drawFallback(x, y) {
    for (let level = zoomLevel - 1; level >= 5; level--) {
      const divisions = 2 ** (zoomLevel - level);
      const tile = cachedTile(level, Math.floor(x / divisions), Math.floor(y / divisions));
      if (tile) {
        drawTile(zoomLevel, x, y, tile, x % divisions, y % divisions, divisions);
        return;
      }
    }
    // When zooming out, reuse the finer tiles in their own geographic bounds.
    const level = zoomLevel + 1;
    for (let row = y * 2; row < y * 2 + 2; row++) {
      for (let col = x * 2; col < x * 2 + 2; col++) {
        const tile = cachedTile(level, col, row);
        if (tile) drawTile(level, col, row, tile);
      }
    }
  }

  let painted = false;
  ctx.save();
  ctx.globalAlpha = emphasis;
  ctx.globalCompositeOperation = 'multiply';
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const key = zoomLevel + '/' + x + '/' + y;
      let tile = basemapTiles.get(key);
      if (!tile && basemapPending < 4) {
        const image = new Image();
        tile = { key, image, ready: false, pending: true };
        basemapTiles.set(key, tile);
        basemapPending++;
        image.onload = image.onerror = () => {
          tile.pending = false;
          tile.ready = image.naturalWidth > 0;
          basemapPending--;
          requestDraw();
        };
        image.src = 'https://cyberjapandata.gsi.go.jp/xyz/hillshademap/' + key + '.png';
      }
      if (tile?.ready) drawTile(zoomLevel, x, y, tile);
      else drawFallback(x, y);
    }
  }
  ctx.restore();
  for (const [key, tile] of basemapTiles) {
    if (basemapTiles.size <= 96) break;
    if (tile.pending || drawnKeys.has(key)) continue;
    basemapTiles.delete(key);
  }
  if (painted) $('basemapCredit').hidden = false;
}
