'use strict';

const basemapTiles = new Map();
let basemapPending = 0;

function drawGeographicBasemap(project, pixelsPerKm, emphasis = .30) {
  const zoomLevel = Math.min(16, Math.round(Math.log2(360 * KM_LON * pixelsPerKm / 256)));
  if (zoomLevel < 5) return;

  const tiles = 2 ** zoomLevel;
  const [left, top] = project([0, 0]);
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
  let painted = false;
  ctx.save();
  ctx.globalAlpha = emphasis;
  ctx.globalCompositeOperation = 'multiply';
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const key = zoomLevel + '/' + x + '/' + y;
      let tile = basemapTiles.get(key);
      if (!tile && basemapPending < 8) {
        const image = new Image();
        tile = { image, ready: false };
        basemapTiles.set(key, tile);
        basemapPending++;
        image.onload = image.onerror = () => {
          tile.ready = image.naturalWidth > 0;
          basemapPending--;
          requestDraw();
        };
        image.src = 'https://cyberjapandata.gsi.go.jp/xyz/hillshademap/' + key + '.png';
      }
      if (!tile?.ready) continue;
      basemapTiles.delete(key);
      basemapTiles.set(key, tile);
      const [x0, y0] = project(geoXY([tileLon(x), tileLat(y)]));
      const [x1, y1] = project(geoXY([tileLon(x + 1), tileLat(y + 1)]));
      const snap = value => Math.round(value * dpr) / dpr;
      ctx.drawImage(tile.image, snap(x0), snap(y0), snap(x1) - snap(x0), snap(y1) - snap(y0));
      painted = true;
    }
  }
  ctx.restore();
  while (basemapTiles.size > 96) basemapTiles.delete(basemapTiles.keys().next().value);
  if (painted) $('basemapCredit').hidden = false;
}
