'use strict';

const mapOptions = $('mapOptions');
const atlasNavChoices = [...document.querySelectorAll('[data-atlas-nav]')];
const atlasViews = new Set(atlasNavChoices.map(choice => choice.dataset.atlasNav));
let cameraShift = [0, 0];
let geographicPaths;
let coastlinePaths, coastlineRequest;

function loadAtlasCoastline() {
  if (coastlineRequest) return;
  coastlineRequest = Promise.all([
    fetch('coastline-japan.json.gz').then(response => {
      if (!response.ok || !response.body) throw new Error('National coastline unavailable');
      return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
    }),
    fetch('coastline-tokyo-bay.json').then(response => {
      if (!response.ok) throw new Error('Tokyo Bay coastline unavailable');
      return response.json();
    }),
  ]).then(([japan, tokyoBay]) => {
    const pathFor = polygons => {
      const path = new Path2D();
      for (const polygon of polygons) {
        for (const ring of polygon) atlasPath(path, ring.map(geoXY), true);
      }
      return path;
    };
    const base = pathFor([...japan.land, ...tokyoBay.land]);
    const reclaimed = tokyoBay.reclamation.map(area => ({...area, path: pathFor(area.land)}));
    coastlinePaths = {base, reclaimed, modern: coastAtYear(base, reclaimed)};
    requestDraw();
  }).catch(error => console.warn('Could not load detailed coastline', error));
}

function coastAtYear(base, reclaimed, year = Infinity) {
  const land = new Path2D(base);
  for (const area of reclaimed) {
    // For completed projects, include the full modern footprint at the end
    // of the documented period. In-progress projects need a dated outline.
    if (year === Infinity || (area.endYear !== null && year >= area.endYear)) land.addPath(area.path);
  }
  return land;
}
let atlasHits = [], atlasLabels = [];

for (const dialog of [mapOptions, $('rentHourlyDialog')]) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}
$('mapSettingsOpen').onclick = () => mapOptions.showModal();
$('aboutBtn').addEventListener('click', closeMapMenu, {capture:true});

function retainAtlasCamera(from, to) {
  const camera = currentPan();
  wheelZoom = null;
  overviewMode = null;
  animation = null;
  quickTap = null;
  if (from === 'rail') {
    let nearest;
    let nearestDistance = Infinity;
    const scale = 17 * zoom;
    for (const id of stationIndex) {
      const point = points[id];
      const gap = (point.target[0] + camera[0] / scale) ** 2 + (point.target[1] + camera[1] / scale) ** 2;
      if (gap < nearestDistance) { nearest = point; nearestDistance = gap; }
    }
    cameraShift = nearest ? nearest.target.map((value, axis) => value - (nearest.geo[axis] - warp.base[axis])) : [0, 0];
  }
  const direction = from === 'rail' ? 1 : to === 'rail' ? -1 : 0;
  pan = camera.map((value, axis) => value + direction * cameraShift[axis] * 17 * zoom);
}

function renderAtlasView(view, moveFocus = false) {
  if(view==='rail'&&!railModelReady)updateModel(false);
  if (view !== mapView) {
    if (mapView === 'roads' && typeof closeRoadHistory === 'function') closeRoadHistory();
    finishActiveSheetMotion();
    retainAtlasCamera(mapView, view);
  }
  if (!$('stationPlanner').hidden) closePlanner();
  mapView = view;
  if(view!=='roads'&&typeof closeRoadVideo==='function'){closeRoadVideo();$('roadVideoCards').hidden=true;}
  $('railView').dataset.view = view;
  $('rentDock').hidden = view !== 'rail';
  $('roadDock').hidden = view !== 'roads';
  $('roadTools').hidden = view !== 'roads';
  $('stationSearch').hidden = view !== 'rail';
  $('mapViewTools').hidden = view !== 'rail';
  $('tip').hidden = true;

  if (view === 'living' || view === 'meeting') openPlanner(view);
  if (view === 'roads') loadOldRoads();
  for (const choice of atlasNavChoices) choice.setAttribute('aria-pressed', choice.dataset.atlasNav === view);
  document.title = view === 'rail' ? '時間地図' : view === 'roads' ? '旧街道宿場地図' : $('plannerTitle').textContent;
  requestDraw();
  if (moveFocus) atlasNavChoices.find(choice => choice.dataset.atlasNav === view)?.focus({preventScroll:true});
}

function readAtlasView() {
  const view = location.hash.slice(1);
  return atlasViews.has(view) ? view : 'rail';
}
for (const choice of atlasNavChoices) choice.onclick = () => {
  const view = choice.dataset.atlasNav;
  if (view === mapView) return;
  history.pushState(null, '', view === 'rail' ? location.pathname + location.search : '#' + view);
  renderAtlasView(view);
};
window.addEventListener('hashchange', () => renderAtlasView(readAtlasView(), true));
window.addEventListener('DOMContentLoaded', () => {
  renderAtlasView(readAtlasView());
  requestAnimationFrame(() => { $('initialLoading').hidden = true; });
});

function atlasPath(path, coords, close = false) {
  if (!coords.length) return;
  path.moveTo(...coords[0]);
  for (let i = 1; i < coords.length; i++) path.lineTo(...coords[i]);
  if (close) path.closePath();
}
function getGeographicPaths(includeTracks=true) {
  const coordinates=ids=>ids.map(id=>points[id].geo);
  if(!geographicPaths){
    const land=new Path2D(),water=new Path2D(),green=new Path2D();
    for(const ids of regionCoast)atlasPath(land,coordinates(ids),true);
    for(const river of rivers)atlasPath(water,coordinates(river.ids));
    for(const park of parks)atlasPath(green,coordinates(park.ids),true);
    geographicPaths={land,water,green};
  }
  if(includeTracks&&!geographicPaths.tracks){
    const tracks=new Path2D();
    for(const ids of linePaths)if(ids)atlasPath(tracks,coordinates(ids));
    for(const {line,from,to} of regionalPaths)if(!LINES[line].bullet){
      tracks.moveTo(...points[stationIndex[from]].geo);tracks.lineTo(...points[stationIndex[to]].geo);
    }
    geographicPaths.tracks=tracks;
  }
  return geographicPaths;
}
function drawAtlasOverlay() {
  const scale = 17 * zoom;
  const dx = W / 2 + pan[0] - warp.base[0] * scale;
  const dy = H / 2 + pan[1] - warp.base[1] * scale;
  const bounds = [(-dx-24)/scale,(-dy-24)/scale,(W-dx+24)/scale,(H-dy+24)/scale];
  const project = ([x,y]) => [x * scale + dx, y * scale + dy];
  const geographic=getGeographicPaths(mapView!=='roads');
  if (typeof DecompressionStream === 'function') loadAtlasCoastline();
  const {water, green}=geographic;
  const historic = mapView === 'roads';
  const story = historic && typeof activeRoadHistory !== 'undefined' && activeRoadHistory;
  if (story && coastlinePaths && coastlinePaths.year !== story.year) {
    coastlinePaths.year = story.year;
    coastlinePaths.historical = story.year >= 2025 ? coastlinePaths.modern
      : coastAtYear(coastlinePaths.base, coastlinePaths.reclaimed, story.year);
  }
  const land = (story ? coastlinePaths?.historical : coastlinePaths?.modern) ?? geographic.land;
  atlasHits = [];
  atlasLabels = [];
  ctx.fillStyle = historic ? '#d4e2e4' : '#e6eeef';ctx.fillRect(0,0,W,H);
  ctx.save();
  ctx.transform(scale,0,0,scale,dx,dy);
  ctx.fillStyle = '#fffefa';ctx.fill(land,'evenodd');
  if (!coastlinePaths) {
    ctx.lineWidth = .9/scale;ctx.strokeStyle = '#aabfb6';ctx.stroke(land);
  }
  const pixelTransform = ctx.getTransform();
  ctx.clip(land,'evenodd');
  ctx.fillStyle = '#dce3d4';ctx.fill(green);
  ctx.lineWidth = 1.35/scale;ctx.strokeStyle = '#c6dcd6';ctx.stroke(water);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  if(typeof drawGeographicBasemap==='function')drawGeographicBasemap(project,scale,historic ? .21 : .17);
  ctx.restore();
  ctx.save();
  ctx.setTransform(pixelTransform);
  if (historic && coastlinePaths && (scale >= 2 || story)) {
    ctx.fillStyle = '#e6e0d3';
    for (const area of coastlinePaths.reclaimed) {
      if (!story || story.year >= 2025 || (area.endYear !== null && story.year >= area.endYear)) {
        ctx.fill(area.path,'evenodd');
      }
    }
  }
  if (historic) {
    if (story) {
      if (typeof oldRoadData !== 'undefined' && oldRoadData) drawRoadHistoryNetwork(story,scale,oldRoadData,bounds);
      drawAncientRoadHistory(story,scale,oldRoadData);
    } else {
      if (typeof drawRoadLines==='function') drawRoadLines(bounds,scale);
      if (ancientRoadOverlayVisible()) drawAncientRoadHistory({year:927},scale,oldRoadData);
    }
  }
  else {
    ctx.lineWidth = .85/scale;ctx.strokeStyle = mapView === 'meeting' ? '#b59545' : '#72a28a';ctx.globalAlpha = .55;ctx.stroke(geographic.tracks);
  }
  ctx.restore();
  if (mapView === 'roads') {
    if (story) {
      $('roadVideoCards').hidden=true;
      drawRoadHistorySites(project);
    } else if(typeof drawRoadStops==='function'){
      drawRoadStops(bounds,project);
      if (ancientRoadOverlayVisible()) {
        if (zoom >= 3/17) drawAncientDetailSites(project,927);
        if (zoom >= .13) drawAncientGovernmentSites(927,project);
        else drawAncientRoadOverviewLabels(project);
      }
      renderRoadMapVideos(project);
    }
  } else drawPlannerMap(project,bounds);
  $('coastlineCredit').hidden = !coastlinePaths;
  if (typeof drawDeviceLocation === 'function') {
    drawDeviceLocation(([x,y]) => project([x+warp.base[0], y+warp.base[1]]));
  }
}
function atlasDot(point, {label, color, radius, priority=false, subtle=false, rank, action}) {
  const [x,y] = point;
  if (!visible(point,12)) return;
  ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);
  ctx.fillStyle = priority || subtle ? color : '#fbf9ef';ctx.fill();
  if(!subtle){
    ctx.lineWidth = priority ? 1.8 : 1.15;ctx.strokeStyle = priority ? '#fbf9ef' : color;ctx.stroke();
  }
  if(rank!==undefined){
    ctx.font='650 10px system-ui,sans-serif';
    ctx.fillStyle='#fff';
    ctx.fillText(String(rank),x-ctx.measureText(String(rank)).width/2,y+3.5);
  }
  if (action) atlasHits.push({x,y,pick:action});
  if (!label || x<0 || y<(mapView==='roads'?105:23) || y>H-45) return;
  ctx.font = (priority?'650 12':'11')+'px system-ui,sans-serif';
  const width = ctx.measureText(label).width;
  let left = x+width+10>W ? x-width-8 : x+8;
  let baseline=y-7;
  let box = [left-2,baseline-14,left+width+2,baseline+2];
  if(rank!==undefined){
    const offsets=[[13,-10],[13,5],[13,21],[-width-13,-10],[-width-13,5],[-width-13,21],[-width/2,-25],[-width/2,35]];
    const placement=offsets.map(([dx,dy])=>{
      const bounds=[x+dx-2,y+dy-14,x+dx+width+2,y+dy+2];
      const overlaps=atlasLabels.filter(b=>bounds[0]<b[2]&&bounds[2]>b[0]&&bounds[1]<b[3]&&bounds[3]>b[1]).length;
      const clipped=bounds[0]<2||bounds[2]>W-2||bounds[1]<23||bounds[3]>H-45;
      return {dx,dy,bounds,cost:overlaps+Number(clipped)*100};
    }).sort((a,b)=>a.cost-b.cost)[0];
    left=x+placement.dx;baseline=y+placement.dy;box=placement.bounds;
    if(placement.dy===35||placement.dy===-25){
      ctx.beginPath();ctx.moveTo(x,y+(placement.dy>0?radius:-radius));
      ctx.lineTo(x,baseline+(placement.dy>0?-14:3));
      ctx.lineWidth=1;ctx.strokeStyle=color;ctx.stroke();
    }
  }
  if (!priority && atlasLabels.some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1])) return;
  ctx.lineJoin = 'round';ctx.lineWidth = mapView==='roads' ? 4 : 3;ctx.strokeStyle = '#fffefa';
  ctx.strokeText(label,left,baseline);ctx.fillStyle = mapView==='roads' ? '#231e19' : '#30483e';ctx.fillText(label,left,baseline);
  atlasLabels.push(box);
  if(action)atlasHits.at(-1).box=box;
}
function hitAtlasOverlay(x,y) {
  let pick=null,best=14;
  for (const item of atlasHits) {
    const distance=Math.hypot(item.x-x,item.y-y);
    if(distance<best){best=distance;pick=item.pick;}
  }
  if(pick)return pick;
  return atlasHits.findLast(({box})=>box&&x>=box[0]&&x<=box[2]&&y>=box[1]&&y<=box[3])?.pick;
}
function centerAtlasPoint(point) {
  wheelZoom = null;
  pan = point.map((value, i) => -(value - warp.base[i]) * 17 * zoom);
  requestDraw();
}
function resetAtlasCamera() {
  if (mapView==='roads' && focusSelectedRoad()) return;
  if (mapView!=='roads' && focusPlannerResults()) return;
  wheelZoom = null;
  pan = [0,0];
  requestDraw();
}
