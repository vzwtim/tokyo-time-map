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
for (const file of ['ancient-road-network.js', 'ancient-road-refined.js']) {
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
