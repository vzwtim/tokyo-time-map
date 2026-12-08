'use strict';

const roadHistoryStories = [
  {
    year:-10000, era:'先史', title:'街道の記録以前',
    text:'街道の線を入れる前の地図。人が通った道のうち、位置を示せる記録はここでは扱っていない。年代バーを進めると、記録に残る古代の道や峠が現れる。',
    sites:[]
  },
  {
    year:-3500, era:'縄文中期ごろ', title:'道の線より先に見える、物の移動',
    center:[140.70,40.81], span:36,
    text:'三内丸山遺跡には白滝や佐渡などに由来する黒曜石が届いた。出土地と原産地は交流の証拠。途中の道筋や運搬手段には複数の可能性があるため、地図では地点を示す。',
    sites:[['三内丸山・出土地',140.697,40.812],['白滝・原産地',143.15,43.88],['佐渡・原産地域',138.37,38.05]],
    source:'https://sannaimaruyama.pref.aomori.jp/about/door/'
  },
  {
    year:613, era:'613年', title:'難波から飛鳥へ、記録に残る大道',
    center:[135.65,34.55], span:60,
    text:'『日本書紀』には難波から飛鳥に至る大道の記事がある。竹内街道・横大路に重なるとされる道筋を、七道に先行する交通として概略表示する。',
    sites:[['難波方面',135.53,34.68],['竹内峠',135.69,34.51],['飛鳥方面',135.82,34.48]],
    source:'https://japan-heritage.bunka.go.jp/ja/culturalproperties/result/3102/'
  },
  {
    year:700, era:'古代', title:'七道の駅路と東山道', center:[137.64,35.52], span:32,
    text:'七道の官道が各地を結んだ。東山道は近江から美濃・信濃・上野・下野を経て陸奥へ向かう。神坂峠と群馬県太田市の駅路遺構が道筋を知る手がかりになる。点線は確認した地域や地点を結ぶ概略。',
    sites:[['神坂峠',137.667,35.454],['太田・東山道駅路の調査地域',139.27,36.31]],
    source:'ancient-road-sources.md'
  },
  {
    year:757, era:'8世紀中ごろ', title:'五畿内と七道、駅家と国府',
    center:[135.63,34.65], span:95,
    text:'山城・大和・河内・和泉・摂津が五畿内。七道には公用の使者に馬を供給する駅家があり、各国の行政拠点には国府が置かれた。江戸の宿場とは役割も時代も異なる。',
    sites:[], source:'ancient-road-sources.md'
  },
  {
    year:771, era:'771年', title:'武蔵の官道が東海道へ', center:[139.48,35.78], span:34,
    text:'武蔵国府へ向かうため、東山道本線から南に分かれる支路が使われた。往復の不便を理由に771年、武蔵国は東海道に所属替えとなった。国分寺周辺で発掘された道路跡は、当時の支路を知る手がかりになる。',
    sites:[['東山道武蔵路跡（国分寺）',139.469342,35.697736],['武蔵国府跡（府中）',139.479,35.668]],
    source:'https://www.city.kokubunji.tokyo.jp/_res/projects/default_project/_page_/001/004/239/explanatory_sheet.no.8.2025.pdf.pdf#page=1'
  },
  {
    year:886, era:'886年', title:'鈴鹿峠に開かれた道', center:[136.34,34.90], span:27,
    text:'伊勢と近江をつなぐ阿須波道は、『日本三代実録』に886年の開通が記される。近世には鈴鹿峠の東側に坂下宿が置かれ、峠へ向かう旅人を支えた。開通の記録と後世の宿場の発展を、同じ山越えの周辺で追える。',
    sites:[['鈴鹿峠',136.334,34.881],['坂下宿（近世）',136.359,34.885]], route:'R001',
    source:'https://www.city.kameyama.mie.jp/docs/2021033000056/file_contents/kyokasinnseityuu.pdf#page=87'
  },
  {
    year:927, era:'10世紀初頭', title:'『延喜式』の駅馬・伝馬',
    center:[134.37,34.90], span:42,
    text:'『延喜式』の諸国駅伝馬条には国ごとの駅馬・伝馬の記載がある。野磨や布勢では駅家遺構の発掘もあり、文献に残る制度と施設の位置を照合できる。地図は確認済みの代表地点を示す。',
    sites:[], source:'https://www.shiga-bunkazai.jp/wp-content/uploads/site-archives/download-kiyou-19_uchida.pdf#page=2'
  },
  {
    year:950, era:'10世紀中ごろ', title:'秋田城の官衙機能が終わる',
    center:[140.08,39.75], span:40,
    text:'秋田城は出羽の政治・軍事拠点として機能した。秋田市の調査では10世紀中ごろまでとされる。以降も位置は薄く残し、出羽の交通全体が消えたとは扱わない。',
    sites:[], source:'https://www.city.akita.lg.jp/_res/projects/default_project/_page_/001/009/800/00-3_shiryoukan_panf_a4_ryoumen_202405.pdf.pdf#page=2'
  },
  {
    year:1050, era:'11世紀中ごろ', title:'多賀城が政治・軍事の拠点として終焉',
    center:[140.99,38.31], span:40,
    text:'724年に創建された多賀城は11世紀中ごろに終焉を迎えた。陸奥の国府と東北の軍事拠点があった場所は、以後も地図に薄く残る。',
    sites:[], source:'https://www.city.tagajo.miyagi.jp/bunkazai/kurashi/shisetsu/shisetsu/bunkazai/002.html'
  },
  {
    year:1192, era:'鎌倉期', title:'鎌倉へ向かう上の道', center:[139.49,35.51], span:65,
    text:'鎌倉を中心とする交通網では、町田・府中を経て上野や信濃方面へ延びる上の道が使われたとされる。武蔵国分尼寺跡付近には上道の名残とされる切通しが残る。古代の武蔵路と同じ地域を通るが、成立時期も交通の中心も異なる。',
    sites:[['鎌倉',139.55,35.32],['府中',139.48,35.67],['伝鎌倉街道（国分寺）',139.461,35.696]],
    source:'https://www.city.kokubunji.tokyo.jp/shisetsu/kouen/1005196/1004228.html'
  },
  {
    year:1300, era:'13世紀末ごろ', title:'讃岐国府の衰退',
    center:[133.90,34.31], span:38,
    text:'讃岐国府跡では発掘により、7世紀中葉の成立前段階から13世紀にかけての衰退まで確認されている。段階的な変化なので、地図では13世紀末ごろを目安に薄くする。',
    sites:[], source:'https://online.bunka.go.jp/heritages/detail/456149'
  },
  {
    year:1601, era:'1601年', title:'東海道の宿に伝馬制', center:[138.25,35.10], span:340,
    text:'幕府が東海道の宿に人馬を置き、公用の人や荷を継ぎ送る仕組みを整えた。この章で現れる線は近世東海道の参考位置。',
    sites:[['日本橋',139.775,35.684],['三条大橋',135.772,35.009]],
    route:'R001', source:'https://www.mlit.go.jp/road/michi-re/3-3.htm'
  },
  {
    year:1602, era:'1602年', title:'木曽谷に宿場が連なる', center:[137.70,35.72], span:62,
    text:'中山道では1602年に伝馬制が導入された。木曽谷の宿場は人や荷を次の宿へ継ぐ拠点となった。古代の神坂峠と、馬籠・妻籠・木曽福島を経る近世の幹線を見比べられる。',
    sites:[['神坂峠（古代）',137.667,35.454],['馬籠宿',137.56604,35.52563],['妻籠宿',137.59569,35.57760],['福島宿',137.69,35.85]],
    route:'R002', source:'https://www.mlit.go.jp/road/michi-re/3-3.htm'
  },
  {
    year:1617, era:'1617年', title:'日光への参詣が重要に', center:[139.69,36.38], span:125,
    text:'宇都宮には1602年に伝馬の負担が命じられた。1617年の東照宮造営以降、日光へ向かう道は参詣路として重要になった。',
    sites:[['宇都宮',139.88,36.56],['日光東照宮',139.60,36.76]],
    route:'R005', source:'https://www.mlit.go.jp/road/michi-re/3-3.htm'
  },
  {
    year:1618, era:'1618年', title:'箱根の山上に宿ができる', center:[139.07,35.19], span:27,
    text:'東海道の伝馬制が始まったのは1601年。箱根宿は17年後に新設され、小田原宿と三島宿から住民が移された。山越えの途中に、継ぎ立てや宿泊を担う拠点が加わった。',
    sites:[['小田原宿',139.16,35.25],['箱根宿',139.02635,35.19045],['三島宿',138.91,35.12]],
    route:'R001', source:'https://www.ktr.mlit.go.jp/yokohama/tokaido/02_tokaido/04_qa/index2/a0219.htm'
  },
  {
    year:1644, era:'1624〜1644年頃', title:'奥州道中を整備・改修', center:[139.96,36.77], span:135,
    text:'寛永年間ごろに、宇都宮から白河へ向かう奥州道中が整備・改修された。江戸から宇都宮までは日光道中と同じ道筋を通る。',
    sites:[['宇都宮・分岐',139.88,36.56],['白河',140.21,37.13]],
    route:'R004', source:'https://www.mlit.go.jp/road/michi-re/3-3.htm'
  },
  {
    year:1647, era:'1647〜1867年', title:'例幣使が通った脇往還', center:[139.43,36.49], span:95,
    text:'日光への例幣使の定例派遣は1647年から1867年まで続いた。使節は中山道の倉賀野で分岐し、楡木で日光道中と合流した。1867年は使節派遣の終了年で、道の利用が止まった年とは区別する。',
    sites:[['倉賀野・分岐',139.04868,36.29635],['楡木・合流',139.75132,36.50634],['日光',139.60,36.75]],
    route:'R303', source:'https://www.city.tochigi.lg.jp/uploaded/attachment/5701.pdf#page=1'
  },
  {
    year:1669, era:'1669年', title:'大山街道に二子・溝口の継立場', center:[139.62,35.60], span:24,
    text:'二子・溝口に継立の制度が設けられた。大山へ向かう参詣者に加え、荷物を運ぶ人も通る道だった。',
    sites:[['二子・溝口',139.61,35.60]],
    route:'R312', source:'https://www.kbz.or.jp/public/historyguide/01.php'
  },
  {
    year:1806, era:'江戸後期', title:'全国の幹線と地方街道',
    text:'五街道に、奥羽・北陸・山陽・九州などの地方街道を重ねた。各線は近世の参考位置で、同じ年に同じ交通量があったことを示すものではない。',
    sites:[], source:'https://codh.rois.ac.jp/historical-gis/edo-road/'
  },
  {
    year:1867, era:'1867年', title:'日光例幣使の定例派遣が終わる', center:[139.43,36.49], span:95,
    text:'朝廷から日光へ毎年派遣された例幣使は1867年が最後。使節の往来という役割の終わりを示し、道そのものは継続して表示する。',
    sites:[['倉賀野',139.04868,36.29635],['楡木',139.75132,36.50634]],
    route:'R303', source:'https://www.city.tochigi.lg.jp/uploaded/attachment/5701.pdf#page=1'
  },
  {
    year:1883, era:'1883〜1884年', title:'碓氷峠に新道が開通', center:[138.70,36.35], span:20,
    text:'1883年に碓氷峠の新道が開通したとする記録があり、安中市景観計画は1884年完成とする。旧中山道が越えた坂本から軽井沢へ、新しい道路が通じた。次に鉄道が開通すると、峠を越える交通は再び変わる。',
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
  [1601,['R001']],
  [1602,['R002']],
  [1617,['R005']],
  [1618,['R003']],
  [1644,['R004']],
  [1647,['R303']],
  [1669,['R312']],
  [1806,['R200','R201','R400','R503','R600','R700','R701','R810','R816','R900','R901','R222']]
];

const historyDeclines = {
  R222:{year:1884, bounds:[139.83,37.30,139.90,37.41]},
  R002:{year:1893, bounds:[138.63,36.32,138.73,36.39]}
};

// Regional reference corridors, not surveyed centerlines. See ancient-road-sources.md.
const ancientRoadCorridors = [
  ['東山道', [[135.80,34.98],[136.09,35.00],[136.47,35.35],[136.53,35.38],[136.66,35.37],[136.91,35.43],[136.95,35.40],[136.97,35.37],[137.13,35.44],[137.27,35.43],
    [137.37,35.45],[137.4785,35.4950],[137.58,35.48],[137.667,35.454],[137.70,35.451],[137.75,35.44],
    [137.82,35.52],[137.97,35.73],[137.99,35.84],[138.00,35.97],[137.96,36.12],[137.97,36.23],
    [137.98477,36.31207],[138.05586,36.30891],[138.08264,36.31059],[138.08185,36.33978],
    [138.12862,36.37000],[138.27408,36.38192],[138.42587,36.32753],[138.63,36.38],
    [138.72,36.35],[138.87,36.32],[139.04,36.36],[139.12,36.31],[139.19,36.30],[139.29269,36.31911],[139.45,36.33],
    [139.84,36.40],[140.21,37.12],[140.45,37.76],[140.82,38.18],[140.99,38.31]]],
  ['東海道', [[135.80,34.98],[136.30,34.94],[136.335,34.90],[136.3567,34.8874],[136.39,34.85],[136.56,34.87],[136.88,35.04],
    [137.40,34.77],[138.39,34.98],[138.91,35.12],[139.08,35.22],[139.43,35.33]]],
  ['北陸道', [[135.80,34.98],[136.07,35.15],[136.06,35.64],[136.20,36.07],
    [136.65,36.55],[137.15,36.72],[137.85,37.04],[138.24,37.15]]],
  ['山陰道', [[135.74,35.02],[135.56,35.02],[135.12,35.30],[134.80,35.51],
    [134.23,35.50],[133.99,35.51],[133.11,35.43]]],
  ['山陽道', [[135.74,34.32],[135.52,34.68],[135.16,34.69],[134.69,34.83],
    [133.92,34.66],[133.36,34.49],[132.46,34.39],[131.47,34.17],[130.94,33.95]]],
  ['南海道', [[135.74,34.32],[135.17,34.23],[134.55,34.07],[134.34,34.19],
    [134.05,34.29],[133.64,34.12],[133.17,33.98]]],
  ['西海道', [[130.94,33.95],[130.80,33.79],[130.53,33.51],[130.45,33.33],
    [130.63,32.83],[130.66,32.49],[130.56,31.86]]]
];

// At detailed scales, only show portions with a local trace or a documented shared corridor.
const ancientDetailTraces = [
  {name:'東山道・不破関', road:'R002', from:[136.44708,35.35838], to:[136.46938,35.36249],
    site:[136.458464,35.358999], since:700},
  {name:'東海道・鈴鹿峠（阿須波道）', road:'R001', from:[136.33083,34.90805],
    to:[136.35671,34.887357], site:[136.336,34.895], since:886},
  {name:'東山道・保福寺峠（推定）', since:700, site:[138.08264,36.31059],
    points:[[137.98477,36.31207],[138.05586,36.30891],[138.08264,36.31059],
      [138.08185,36.33978],[138.12862,36.37000],[138.27408,36.38192]]},
  {name:'東山道駅路・太田の遺構表示', since:700, site:[139.29269,36.31911], fadedFrom:757},
  {name:'東山道武蔵路・国分寺の発掘区', since:700, site:[139.469342,35.697736], fadedFrom:771}
];

const ancientSharedPaths = new WeakMap();
function ancientTracePath(trace, roads) {
  if (trace.points) return trace.points.map(geoXY);
  if (!trace.road || !roads) return null;
  const road = roads.find(item=>item.id===trace.road);
  if (!road) return null;
  let cache = ancientSharedPaths.get(road);
  if (!cache) {
    cache = new Map();
    ancientSharedPaths.set(road,cache);
  }
  if (!cache.has(trace)) {
    const a=geoXY(trace.from), b=geoXY(trace.to);
    for (const path of road.paths) {
      const i=path.findIndex(([x,y])=>x===a[0] && y===a[1]);
      const j=path.findIndex(([x,y])=>x===b[0] && y===b[1]);
      if (i>=0 && j>=0) {
        cache.set(trace,path.slice(Math.min(i,j),Math.max(i,j)+1));
        break;
      }
    }
    if (!cache.has(trace)) cache.set(trace,null);
  }
  return cache.get(trace);
}

function drawAncientDetailTraces(year, scale, roads) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const trace of ancientDetailTraces) {
    if (year < trace.since) continue;
    const points = ancientTracePath(trace,roads);
    if (!points) continue;
    ctx.beginPath();
    atlasPath(ctx,points);
    ctx.lineWidth = 2.6/scale;
    ctx.strokeStyle = '#235d74';
    ctx.globalAlpha = year >= 1192 ? .37 : .95;
    ctx.setLineDash(trace.road ? [] : [5/scale,3/scale]);
    ctx.stroke();
  }
  ctx.restore();
}

function drawAncientDetailSites(project, year) {
  for (const trace of ancientDetailTraces) {
    if (year < trace.since) continue;
    ctx.save();
    ctx.globalAlpha = year >= (trace.fadedFrom ?? 1192) ? .42 : .95;
    atlasDot(project(geoXY(trace.site)),{label:trace.name,color:'#235d74',radius:3.2});
    ctx.restore();
  }
}

// Dates are display thresholds for documented phases, not exact founding years.
const ancientGovernmentSites = [
  ['平城京',135.795,34.692,'都',710,784],
  ['平安京',135.742,35.016,'都',794],
  ['近江国庁跡',135.92,34.96,'国府',710],
  ['美濃国府跡',136.53,35.38,'国府',710],
  ['伊勢国府跡（広瀬町）',136.48,34.89,'国府',710],
  ['武蔵国府跡',139.479,35.668,'国府',710],
  ['越中国府推定地',137.055,36.79,'国府候補',710],
  ['伯耆国庁跡',133.787,35.42,'国府',710],
  ['讃岐国府跡',133.90,34.31,'国府',710,1300],
  ['肥前国庁跡',130.29,33.32,'国府',710],
  ['大宰府跡',130.515,33.511,'広域官衙',700],
  ['多賀城跡（陸奥国府）',140.99,38.31,'広域官衙',724,1050],
  ['秋田城跡',140.08,39.75,'広域官衙',733,950],
  ['野磨駅家跡',134.35,34.90,'駅家',700],
  ['布勢駅家跡',134.55,34.85,'駅家',700],
  ['不破関跡',136.46,35.36,'関',700],
  ['鈴鹿関跡',136.39,34.85,'関',700]
];

const kinaiProvinceLabels = [
  ['山城',135.77,35.03],['大和',135.84,34.59],['河内',135.62,34.60],
  ['和泉',135.44,34.47],['摂津',135.46,34.79]
];

function drawAncientGovernmentSites(year, project) {
  if (year < 700) return;
  const colors = {都:'#812f50',国府:'#82415e',国府候補:'#9e7184',広域官衙:'#82415e',駅家:'#206f62',関:'#935617'};
  for (const [name,lon,lat,kind,start,end] of ancientGovernmentSites) {
    if (year < start) continue;
    const faded = end !== undefined && year >= end;
    ctx.save();
    ctx.globalAlpha = faded ? .30 : year >= 1601 ? .45 : .95;
    atlasDot(project(geoXY([lon,lat])), {
      label:zoom >= .13 || (year < 1601 && (kind === '広域官衙' || faded && year === end)) ? name : null,
      color:colors[kind],radius:kind==='駅家' ? 3.1 : 4.2
    });
    ctx.restore();
  }
  if (year >= 757 && year < 1601 && zoom >= .13) {
    for (const [name,lon,lat] of kinaiProvinceLabels) {
      atlasDot(project(geoXY([lon,lat])),{label:name+'（畿内）',color:'#726394',radius:2.4});
    }
  }
}

function drawAncientRoadHistory(story, scale, roads) {
  if (story.year < 613) return;
  if (story.year < 700) {
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = '#235d74';
    ctx.lineWidth = 2.5/scale;
    ctx.setLineDash([6/scale,4/scale]);
    atlasPath(ctx,[[135.53,34.68],[135.51,34.57],[135.69,34.51],[135.80,34.51],[135.82,34.48]].map(geoXY));
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (scale >= 3) {
    drawAncientDetailTraces(story.year,scale,roads);
    return;
  }
  ctx.save();
  ctx.lineCap = 'round';
  ctx.setLineDash([6/scale,4/scale]);
  const historicalReference = story.year >= 1192;
  for (const [name, points] of ancientRoadCorridors) {
    const highlighted = !historicalReference && name === '東山道';
    ctx.strokeStyle = highlighted ? '#235d74' : '#66828d';
    ctx.lineWidth = (highlighted ? 2.6 : 1.4)/scale;
    ctx.globalAlpha = highlighted ? 1 : historicalReference ? .16 : .65;
    ctx.beginPath();
    atlasPath(ctx,points.map(geoXY));
    ctx.stroke();
  }
  // The geometry is a schematic connection; the 771 change is administrative.
  ctx.strokeStyle = story.year < 771 ? '#235d74' : '#857680';
  ctx.globalAlpha = historicalReference ? .14 : story.year < 771 ? .9 : .45;
  ctx.lineWidth = 1.8/scale;
  ctx.beginPath();
  atlasPath(ctx,[[139.14,36.26],[139.24,36.14],[139.48,35.79],[139.466,35.694],[139.479,35.668]].map(geoXY));
  ctx.stroke();
  ctx.restore();
}

const ancientRoadToggle = $('ancientRoadToggle');
ancientRoadToggle.onclick = () => {
  const visible = ancientRoadToggle.getAttribute('aria-pressed') === 'true';
  ancientRoadToggle.setAttribute('aria-pressed', String(!visible));
  requestDraw();
};

function ancientRoadOverlayVisible() {
  return ancientRoadToggle.getAttribute('aria-pressed') === 'true';
}

function drawAncientRoadOverviewLabels(project) {
  for (const [name, points] of ancientRoadCorridors) {
    const center = points[Math.floor(points.length/2)];
    atlasDot(project(geoXY(center)),{label:name,color:'#235d74',radius:2.3});
  }
}

function drawRoadHistoryNetwork(story, scale, roads, viewport) {
  const routes = new Set(historyRoutePhases.filter(([year])=>year<=story.year).flatMap(([,ids])=>ids));
  const introduced = new Set(historyRoutePhases.find(([year])=>year===story.year)?.[1]);
  for (const road of roads) {
    if (!routes.has(road.id)) continue;
    const selected = story.route === road.id || introduced.has(road.id);
    const decline = historyDeclines[road.id];
    const style = () => {
      ctx.strokeStyle = selected ? '#994b33' : '#8e796a';
      ctx.lineWidth = (selected ? 2.2 : 1.4)/scale;
      ctx.globalAlpha = selected ? 1 : .58;
      ctx.stroke(road.shape);
    };
    if (!decline || story.year < decline.year) {
      style();
      continue;
    }
    const [west,south,east,north] = decline.bounds;
    const [left,top] = geoXY([west,north]);
    const [right,bottom] = geoXY([east,south]);
    const affected = new Path2D();
    affected.rect(left,top,right-left,bottom-top);
    const other = new Path2D();
    other.rect(Math.min(viewport[0],left),Math.min(viewport[1],top),
      Math.max(viewport[2],right)-Math.min(viewport[0],left),
      Math.max(viewport[3],bottom)-Math.min(viewport[1],top));
    other.addPath(affected);
    ctx.save();
    ctx.clip(other,'evenodd');
    style();
    ctx.restore();
    ctx.save();
    ctx.clip(affected);
    ctx.strokeStyle = '#78695e';
    ctx.globalAlpha = .85;
    ctx.lineWidth = 1.65/scale;
    ctx.setLineDash([3/scale,3/scale]);
    ctx.stroke(road.shape);
    ctx.restore();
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
  if (activeRoadHistory.year >= 700 && activeRoadHistory.year < 1192) {
    atlasDot(project(geoXY([138.25,36.42])), {
      label:'東山道', color:'#235d74', radius:3.5, priority:true
    });
  }
  drawAncientGovernmentSites(activeRoadHistory.year, project);
  if (zoom >= 3/17) drawAncientDetailSites(project,activeRoadHistory.year);
  const sites = activeRoadHistory.sites;
  for (const [label, lon, lat] of sites) {
    atlasDot(project(geoXY([lon, lat])), {label, color:'#9a4835', radius:5, priority:true});
  }
}
