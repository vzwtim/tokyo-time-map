'use strict';

const roadHistoryStories = [
  {
    year:0, era:'先史', title:'街道の記録以前',
    text:'街道の線を入れる前の地図。人が通った道のうち、位置を示せる記録はここでは扱っていない。年代バーを進めると、記録に残る古代の道や峠が現れる。',
    sites:[]
  },
  {
    year:700, era:'古代', title:'東山道と神坂峠', center:[137.64,35.52], span:32,
    text:'古代の官道は、美濃と信濃の境で標高約1,600mの神坂峠を越えた。702年の記事に出る岐蘇山道と峠の関係には解釈があり、この記事だけで木曽谷の経路を確定できない。近世の木曽路は馬籠・妻籠へ続き、山越えの位置の違いがわかる。',
    sites:[['神坂峠',137.667,35.454],['馬籠宿（近世）',137.56604,35.52563],['妻籠宿（近世）',137.59569,35.57760]],
    route:'R002', source:'https://online.bunka.go.jp/db/heritages/detail/138354'
  },
  {
    year:771, era:'771年', title:'武蔵の官道が東海道へ', center:[139.48,35.78], span:34,
    text:'武蔵国府へ向かうため、東山道本線から南に分かれる支路が使われた。往復の不便を理由に771年、武蔵国は東海道に所属替えとなった。国分寺周辺で発掘された道路跡は、当時の支路を知る手がかりになる。',
    sites:[['東山道武蔵路跡（国分寺）',139.466,35.694],['武蔵国府跡（府中）',139.479,35.668]],
    source:'https://www.city.kokubunji.tokyo.jp/_res/projects/default_project/_page_/001/004/239/explanatory_sheet.no.8.2025.pdf.pdf#page=1'
  },
  {
    year:886, era:'886年', title:'鈴鹿峠に開かれた道', center:[136.34,34.90], span:27,
    text:'伊勢と近江をつなぐ阿須波道は、『日本三代実録』に886年の開通が記される。近世には鈴鹿峠の東側に坂下宿が置かれ、峠へ向かう旅人を支えた。開通の記録と後世の宿場の発展を、同じ山越えの周辺で追える。',
    sites:[['鈴鹿峠',136.334,34.881],['坂下宿（近世）',136.359,34.885]], route:'R001',
    source:'https://www.city.kameyama.mie.jp/docs/2021033000056/file_contents/kyokasinnseityuu.pdf#page=87'
  },
  {
    year:1192, era:'鎌倉期', title:'鎌倉へ向かう上の道', center:[139.49,35.51], span:65,
    text:'鎌倉を中心とする交通網では、町田・府中を経て上野や信濃方面へ延びる上の道が使われたとされる。武蔵国分尼寺跡付近には上道の名残とされる切通しが残る。古代の武蔵路と同じ地域を通るが、成立時期も交通の中心も異なる。',
    sites:[['鎌倉',139.55,35.32],['府中',139.48,35.67],['伝鎌倉街道（国分寺）',139.461,35.696]],
    source:'https://www.city.kokubunji.tokyo.jp/shisetsu/kouen/1005196/1004228.html'
  },
  {
    year:1602, era:'1602年', title:'木曽谷に宿場が連なる', center:[137.70,35.72], span:62,
    text:'中山道では1602年に伝馬制が導入された。木曽谷の宿場は人や荷を次の宿へ継ぐ拠点となった。古代の神坂峠と、馬籠・妻籠・木曽福島を経る近世の幹線を見比べられる。',
    sites:[['神坂峠（古代）',137.667,35.454],['馬籠宿',137.56604,35.52563],['妻籠宿',137.59569,35.57760],['福島宿',137.69,35.85]],
    route:'R002', source:'https://www.mlit.go.jp/road/michi-re/3-3.htm'
  },
  {
    year:1618, era:'1618年', title:'箱根の山上に宿ができる', center:[139.07,35.19], span:27,
    text:'東海道の伝馬制が始まったのは1601年。箱根宿は17年後に新設され、小田原宿と三島宿から住民が移された。山越えの途中に、継ぎ立てや宿泊を担う拠点が加わった。',
    sites:[['小田原宿',139.16,35.25],['箱根宿',139.02635,35.19045],['三島宿',138.91,35.12]],
    route:'R001', source:'https://www.ktr.mlit.go.jp/yokohama/tokaido/02_tokaido/04_qa/index2/a0219.htm'
  },
  {
    year:1647, era:'1647〜1867年', title:'例幣使が通った脇往還', center:[139.43,36.49], span:95,
    text:'日光への例幣使の定例派遣は1647年から1867年まで続いた。使節は中山道の倉賀野で分岐し、楡木で日光道中と合流した。1867年は使節派遣の終了年で、道の利用が止まった年とは区別する。',
    sites:[['倉賀野・分岐',139.04868,36.29635],['楡木・合流',139.75132,36.50634],['日光',139.60,36.75]],
    route:'R303', source:'https://www.city.tochigi.lg.jp/uploaded/attachment/5701.pdf#page=1'
  },
  {
    year:1806, era:'江戸後期', title:'全国の幹線と地方街道',
    text:'五街道に、奥羽・北陸・山陽・九州などの地方街道を重ねた。各線は近世の参考位置で、同じ年に同じ交通量があったことを示すものではない。',
    sites:[], source:'https://codh.rois.ac.jp/historical-gis/edo-road/'
  },
  {
    year:1883, era:'1883年', title:'碓氷峠に新道が開通', center:[138.70,36.35], span:20,
    text:'1883年に碓氷峠の新道が開通した。旧中山道が越えた坂本から軽井沢へ、新しい道路が通じた。次に鉄道が開通すると、峠を越える交通は再び変わる。',
    sites:[['坂本宿',138.71773,36.34975],['軽井沢宿',138.63421,36.35721],['横川駅',138.737,36.337]],
    route:'R002', source:'https://www.city.annaka.lg.jp/uploaded/attachment/7596.pdf#page=32'
  },
  {
    year:1884, era:'1884年', title:'大内宿から大川沿いの新道へ', center:[139.88,37.35], span:32,
    text:'会津西街道は大内峠を越えて大内宿を通った。1884年に大川沿いの新日光街道が開通すると、大内宿は幹線の往来から外れて宿駅の機能を失った。大内宿と湯野上の位置を見比べると、新旧ルートの通る谷の違いが見える。',
    sites:[['大内宿',139.8612,37.3339],['湯野上・新道側',139.895,37.303]],
    route:'R222', source:'https://www.jstage.jst.go.jp/article/tga/74/1/74_1/_pdf#page=3'
  },
  {
    year:1893, era:'1893年', title:'碓氷峠の交通が鉄道へ', center:[138.70,36.35], span:20,
    text:'1893年に信越線が全通した。安中市が公開する『碓氷郡志』は、鉄道開通後に旧道・新道の往来が減ったことを記している。横川駅と旧中山道の坂本宿を見比べると、交通の拠点が移った場所がわかる。',
    sites:[['横川駅',138.737,36.337],['坂本宿',138.71773,36.34975],['軽井沢宿',138.63421,36.35721]],
    route:'R002', source:'https://www.city.annaka.lg.jp/uploaded/attachment/7596.pdf#page=32'
  },
  ...[
    [1974,'若洲の埋立期間が終了','若洲',139.83315,35.62303],
    [1986,'中央防波堤内側の埋立期間が終了','中央防波堤内側',139.80168,35.60269],
    [2025,'現在の東京湾岸','中央防波堤外側',139.81162,35.59288]
  ].map(([year,title,label,lon,lat])=>({
    year, era:year+'年', title, center:[139.81,35.61], span:12,
    text:'東京湾の資料確認済み3区域を切り替える。他の海岸線は現在の参考形状。整備途中の輪郭は表示していない。',
    sites:[[label,lon,lat]],
    source:'https://www.kankyo.metro.tokyo.lg.jp/inquiry/faq/resource/chubou/rekishi/answer_01_04/'
  }))

];

const historyPanel = $('roadHistoryPanel');
const historyOpen = $('roadHistoryOpen');
const historySlider = $('roadHistorySlider');
const historyYear = $('roadHistoryYear');
const historyTitle = $('roadHistoryTitle');
let activeRoadHistory = null;
let historyCamera = null;

const historyRoutePhases = [
  [1602,['R001','R002']],
  [1618,['R003']],
  [1647,['R004','R005','R303']],
  [1806,['R200','R201','R400','R503','R600','R700','R701','R810','R816','R900','R901','R222','R312']]
];

function drawRoadHistoryNetwork(story, scale, roads) {
  const routes = new Set(historyRoutePhases.filter(([year])=>year<=story.year).flatMap(([,ids])=>ids));
  ctx.lineWidth = 1.4/scale;
  for (const road of roads) {
    if (!routes.has(road.id)) continue;
    const selected = story.route === road.id;
    ctx.strokeStyle = selected ? '#994b33' : '#8e796a';
    ctx.globalAlpha = selected ? 1 : .58;
    ctx.stroke(road.shape);
  }
  ctx.globalAlpha = 1;
}

function showNationalRoadHistory() {
  zoom = Math.min(W / (26*90.4), H / (22*111.195)) / 17;
  centerAtlasPoint(geoXY([137,35.5]));
}

function focusRoadHistoryStory() {
  const {center, span} = activeRoadHistory;
  if (!center) return;
  zoom = Math.min(2, Math.max(.06, Math.min(W, H) / (17 * span)));
  centerAtlasPoint(geoXY(center));
}

historySlider.max = roadHistoryStories.length - 1;

function showRoadHistory(index) {
  const entry = roadHistoryStories[index];
  historyYear.textContent = entry.era;
  historySlider.setAttribute('aria-valuetext', entry.era + ' ' + entry.title);
  if (activeRoadHistory === entry) return;
  const opening = !activeRoadHistory;
  if (opening) historyCamera = {zoom, pan:[...pan]};
  activeRoadHistory = entry;
  historyPanel.hidden = false;
  historyOpen.setAttribute('aria-expanded', 'true');
  historyTitle.textContent = entry.title;
  $('roadHistoryText').textContent = entry.text;
  const source = $('roadHistorySource');
  source.hidden = !entry.source;
  if (entry.source) source.href = entry.source;
  $('roadHistoryFocus').disabled = !entry.center;
  if (opening) showNationalRoadHistory();
  else requestDraw();
}

function closeRoadHistory() {
  if (!activeRoadHistory) return;
  activeRoadHistory = null;
  if (mapView === 'roads' && historyCamera) {
    ({zoom, pan} = historyCamera);
    wheelZoom = null;
  }
  historyCamera = null;
  historyPanel.hidden = true;
  historyOpen.setAttribute('aria-expanded', 'false');
  requestDraw();
}

historyOpen.onclick = () => {
  if (activeRoadHistory) {
    closeRoadHistory();
    return;
  }
  historySlider.value = 0;
  showRoadHistory(0);
};
$('roadQuery').addEventListener('focus', closeRoadHistory);
$('roadOrigin').addEventListener('click', closeRoadHistory);
$('roadWalk').addEventListener('click', closeRoadHistory);
$('roadHorse').addEventListener('click', closeRoadHistory);
$('roadCycling').addEventListener('click', closeRoadHistory);
$('roadHistoryFocus').onclick = focusRoadHistoryStory;
$('roadHistoryNation').onclick = showNationalRoadHistory;
historySlider.oninput = () => showRoadHistory(Number(historySlider.value));
$('roadHistoryClose').onclick = () => {closeRoadHistory(); historyOpen.focus();};

function drawRoadHistorySites(project) {
  const sites = activeRoadHistory.sites;
  for (const [label, lon, lat] of sites) {
    atlasDot(project(geoXY([lon, lat])), {label, color:'#9a4835', radius:5, priority:true});
  }
}
