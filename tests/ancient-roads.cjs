const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dist = file => path.join(__dirname, '..', 'dist', file);
const strokes = [];
const context = vm.createContext({
  assert, strokes, geoXY: point => point,
  Path2D: class { constructor() { this.points = []; } },
  atlasPath: (canvas, points) => { canvas.points = points; },
  ctx: {
    save() {}, restore() {},
    setLineDash(dash) { this.dash = dash; },
    stroke(canvas) {
      strokes.push({points:canvas.points, color:this.strokeStyle, alpha:this.globalAlpha, dash:this.dash});
    }
  }
});
for (const file of ['ancient-road-network.js', 'ancient-road-refined.js', 'ancient-road-index.js']) {
  vm.runInContext(fs.readFileSync(dist(file), 'utf8'), context);
}
const history = fs.readFileSync(dist('road-history.js'), 'utf8');
vm.runInContext(history.slice(history.indexOf('const ancientSharedTraces'), history.indexOf('function drawAncientSites')), context);
vm.runInContext(`
  const byRoute = name => ancientRefinedSections.filter(section => section[0] === name);
  const show = year => {
    strokes.length = 0;
    drawAncientRoadHistory({year}, 1, null, [128, 30, 142, 41]);
  };
  const samePoint = (a,b) => a[0] === b[0] && a[1] === b[1];
  const strokeFor = section => strokes.find(stroke =>
    stroke.points.length === section[4].length && stroke.points.every((point,i) => samePoint(point,section[4][i])));
  const earlyYamaRoad = byRoute('山陽道').find(r => r[1] === 'source' && samePoint(r[4][0], [134.3238,34.84703]));
  const earlyMusashiRoad = byRoute('東山道・武蔵路').find(r => r[1] === 'source');
  show(646);
  assert.equal(strokeFor(earlyYamaRoad),undefined);
  assert.equal(strokeFor(earlyMusashiRoad),undefined);
  show(685);
  assert.equal(strokeFor(earlyYamaRoad).dash.length,2);
  assert.equal(strokeFor(earlyMusashiRoad).dash.length,2);
  assert.equal(strokeFor(byRoute('北陸道')[0]),undefined);
  show(700);
  assert.equal(strokeFor(earlyMusashiRoad).dash.length,0);
  assert.ok(strokeFor(byRoute('北陸道')[0]));

  const crossing = byRoute('東海道・浦賀渡海').find(r => r[1] === 'water');
  const musashi = byRoute('東海道・武蔵経由');
  assert.equal(crossing[3],771);
  assert.ok(musashi.every(r => r[2] === 771));
  show(757);
  assert.equal(strokeFor(crossing).dash.length,2);
  assert.equal(strokeFor(musashi[0]),undefined);
  show(771);
  assert.equal(strokeFor(crossing).alpha,.24);
  assert.ok(strokeFor(musashi[0]));

  const tosa = [
    ['南海道・伊予幡多経由',711,718],
    ['南海道・養老新道',718,797],
    ['南海道・延暦新道',797,null]
  ];
  for (const [name,start,fade] of tosa) {
    assert.ok(byRoute(name).length >= 1);
    assert.ok(byRoute(name).every(section => section[2] === start && section[3] === fade));
  }
  assert.equal(ancientRefinedSections.filter(r=>r[1]==='alternative').length,2);
  assert.equal(strokes.filter(stroke=>stroke.color==='#516b88').length,2);
  assert.ok(strokes.some(stroke=>stroke.color==='#624574'));

  let offset = 0;
  for (const [name,,start,fade,points] of ancientRoadSections) {
    let lastPoint = points[0];
    do {
      const rendered = ancientRefinedSections[offset++];
      assert.ok(rendered && rendered[0]===name && rendered[2]===start && rendered[3]===fade);
      assert.ok(samePoint(rendered[4][0],lastPoint));
      lastPoint = rendered[4].at(-1);
    } while (!samePoint(lastPoint,points.at(-1)));
  }
  assert.equal(offset,ancientRefinedSections.length);
`, context);
const evidence = JSON.parse(fs.readFileSync(dist('ancient-road-audit.json'), 'utf8')).segments;
assert.ok(evidence.some(row => row.method === 'source_alignment' && row.route === '山陰道' && row.source));
assert.ok(evidence.filter(row => row.method === 'alternative').every(row => row.source));
console.log('PASS: ancient-road connectivity, alternate routes, survey-based styling, and dated route changes.');
const audit = JSON.parse(fs.readFileSync(dist('ancient-road-audit.json'), 'utf8'));
const yama = audit.siteAudit.sites.find(site => site.name.includes('飯坂'));
assert.equal(audit.siteAudit.year,927);
assert.equal(yama.nearestLine,'山陽道');
assert.ok(yama.distanceMeters > 0 && yama.distanceMeters < 200);
assert.ok(audit.segments.some(row => row.method === 'source_alignment' && row.basis?.includes('八反坪')));
assert.ok(audit.segments.some(row => row.method === 'source_alignment' && row.basis?.includes('飯坂')));
vm.runInContext(`
  const earlyYama = ancientRoadSites.find(r => r[0].includes('八反坪'));
  const lateYama = ancientRoadSites.find(r => r[0].includes('飯坂'));
  assert.equal(earlyYama[4],lateYama[3]);
  assert.ok(!samePoint(earlyYama[1],lateYama[1]));
  assert.equal(ancientRoadSites.find(r => r[0] === '店屋駅家')[3],771);
`, context);

vm.runInContext(`
  const sourceGroupCounts = {
    畿内:[10,15], 東海道:[10,73], 東山道:[7,24], 北陸道:[7,7],
    山陰道:[5,11], 山陽道:[2,14], 南海道:[2,6], 西海道:[10,12]
  };
  assert.equal(ancientIndexRoutes.length,53);
  assert.equal(ancientIndexSites.length,162);
  for (const [group,[routes,sites]] of Object.entries(sourceGroupCounts)) {
    assert.equal(ancientIndexRoutes.filter(row => row[0] === group).length,routes);
    assert.equal(ancientIndexSites.filter(row => row[0] === group).length,sites);
    assert.ok(ancientIndexSources[group]);
  }
  for (const [,title,names] of ancientIndexRoutes) {
    for (const name of names) assert.ok(byRoute(name).length,title);
  }
  for (const [,title,names] of ancientIndexSites) {
    for (const name of names) assert.equal(ancientRoadSites.filter(site => site[0] === name).length,1,title);
  }
  for (const family of ['河曲駅家','坂本駅家','野磨駅家']) {
    const [a,b] = ancientRoadSites.filter(site => site[0].startsWith(family));
    assert.ok(!samePoint(a[1],b[1]));
  }
  const suzaku = byRoute('下ツ道')[0];
  const suzakuMarker = ancientRoadSites.find(site => site[0] === '平城京朱雀門');
  assert.ok(samePoint(suzaku[4][0],suzakuMarker[1]));
  const route = byRoute('越後出羽路')[0];
  show(927);
  assert.equal(strokeFor(route).dash.length,2);
  highlightedAncientRoutes.add('越後出羽路');
  show(927);
  assert.equal(strokeFor(route).alpha,1);
  highlightedAncientRoutes.clear();
`, context);
console.log('PASS: 53 listed roads and 162 site references resolve, with duplicate names distinguished.');

vm.runInContext(`
  const g = byRoute('越後出羽路')[0];
  strokes.length = 0;
  drawAncientRoadHistory({year:711},1,null,[128,30,142,41],{year:712,amount:.5});
  const growing = strokes.find(stroke => samePoint(stroke.points[0],g[4][0]));
  assert.ok(growing);
  assert.ok(!samePoint(growing.points.at(-1),g[4].at(-1)));
  show(712);
  assert.ok(strokeFor(g));

  const sea = byRoute('東海道・浦賀渡海').find(row => row[1] === 'water');
  show(757);
  const oldAlpha = strokeFor(sea).alpha;
  strokes.length = 0;
  drawAncientRoadHistory({year:757},1,null,[128,30,142,41],{year:771,amount:.5});
  assert.ok(strokeFor(sea).alpha < oldAlpha && strokeFor(sea).alpha > .24);
`, context);

const elements = new Map();
const callbacks = new Map();
let id = 0;
const controls = vm.createContext({
  assert, ancientRoadSites: [], geoXY: p => p,
  W: 1000, H: 720, zoom: 1, pan: [6, 11], wheelZoom: null, mapView: 'roads', warp: {base:[130,32]},
  document: {addEventListener() {}},
  requestDraw() {},
  requestAnimationFrame(callback) { callbacks.set(++id,callback); return id; },
  cancelAnimationFrame(token) { callbacks.delete(token); },
  $(name) {
    if (name === 'ancientIndexDialog') return null;
    if (!elements.has(name)) {
      elements.set(name,{
        hidden: true, title:'', attributes: {}, clips: {},
        addEventListener() {}, setAttribute(key,value) { this.attributes[key] = value; },
        querySelector(key) { return {toggleAttribute: (_,hidden) => { this.clips[key] = hidden; }}; }
      });
    }
    return elements.get(name);
  }
});
vm.runInContext(`
  function centerAtlasPoint(point) {
    wheelZoom = null;
    pan = point.map((value,axis) => -(value-warp.base[axis])*17*zoom);
  }
` + history,controls);
vm.runInContext(`
  historyOpen.onclick();
  assert.equal(activeRoadHistory,roadHistoryStories[0]);
  assert.ok(historyPrev.disabled);
  historyNext.onclick();
  assert.equal(historyFrame,1);
  assert.ok(historyTransition.amount > 0 && historyTransition.amount < 1);
  historyPrev.onclick();
  assert.equal(historyFrame,0);
  assert.equal(historyTransition,undefined);

  seekRoadHistory(5*historyFramesPerScene-1);
  const manualPan = pan.join(',');
  const manualZoom = zoom;
  historyNext.onclick();
  assert.equal(pan.join(','),manualPan);
  assert.equal(zoom,manualZoom);
  assert.equal(activeRoadHistory.year,700);
  assert.equal(historyTitle.textContent,activeRoadHistory.title);
  assert.equal(historyTransition,undefined);
  historyPrev.onclick();
  assert.equal(activeRoadHistory.year,685);
  assert.equal(historyTransition.year,700);
  assert.equal(pan.join(','),manualPan);
  assert.equal(zoom,manualZoom);

  // A local camera stays fixed under manual playback, even at a scene boundary.
  focusRoadHistoryStory();
  const localPan = pan.join(',');
  const localZoom = zoom;
  historyPlay.onclick();
  assert.ok(historyPlayback);
  assert.equal(historyPlay.title,'一時停止');
  assert.equal(historyPlay.clips['.play-icon'],true);
  playRoadHistory(100);
  assert.equal(pan.join(','),localPan);
  assert.equal(zoom,localZoom);
  playRoadHistory(180);
  assert.ok(historyFrame > 5*historyFramesPerScene-1);
  assert.notEqual(pan.join(','),localPan);
  assert.ok(zoom < localZoom);
  const paused = {pan:pan.join(','),zoom};
  historyPrev.onclick();
  assert.equal(historyPlayback,0);
  assert.equal(historyShot,null);
  assert.equal(pan.join(','),paused.pan);
  assert.equal(zoom,paused.zoom);

  historyPlay.onclick();
  for (let time=240; time<=1000 && historyFrame < 5*historyFramesPerScene; time+=40) playRoadHistory(time);
  const national = nationalRoadHistoryView();
  assert.ok(Math.abs(zoom-national.zoom) < .0001);
  assert.ok(historyShot.end === 6*historyFramesPerScene);
  const scrubPan = pan.join(',');
  const scrubZoom = zoom;
  historySlider.value = lastHistoryFrame;
  historySlider.oninput();
  assert.equal(historyPlayback,0);
  assert.equal(historyPlay.title,'最初から再生');
  assert.equal(pan.join(','),scrubPan);
  assert.equal(zoom,scrubZoom);
  assert.ok(historyNext.disabled);
  historyPlay.onclick();
  assert.equal(historyFrame,0);
  closeRoadHistory();
  assert.equal(historyPlayback,0);
  assert.equal(historyTransition,undefined);
  assert.equal(activeRoadHistory,null);
  assert.ok(historyPanel.hidden);
  assert.equal(zoom,1);
  assert.equal(pan.join(','),'6,11');
`,controls);
vm.runInContext(`
  // Use the scale of the production map for frame coverage on wide and narrow screens.
  geoXY = ([lon,lat]) => [lon*90.4,-lat*111.195];
  const cameraScenes = [ -3500, 685, 771, 1618, 1883, 2025 ];
  for (const [width,height] of [[1360,760],[390,700],[740,350]]) {
    W = width;
    H = height;
    for (const year of cameraScenes) {
      const scene = roadHistoryStories.find(item => item.year === year);
      const view = roadHistoryPlaybackView(scene);
      const scale = 17*view.zoom;
      assert.ok(width/scale >= 125 && height/scale >= 125,year);
      assert.ok(view.zoom < roadHistoryDetailView(scene).zoom,year);
      for (const [,lon,lat] of scene.sites) {
        const [x,y] = geoXY([lon,lat]);
        assert.ok(Math.abs(x-view.center[0])*scale <= width*.43+1e-6,year);
        assert.ok(Math.abs(y-view.center[1])*scale <= height*.37+1e-6,year);
      }
    }
    const overview = roadHistoryPlaybackView(roadHistoryStories.find(item => item.overview));
    assert.equal(overview.zoom,nationalRoadHistoryView().zoom);
  }
`, controls);
console.log('PASS: road growth and decline interpolate, auto playback pans and zooms, frame controls hold the view, and closing restores the map.');
