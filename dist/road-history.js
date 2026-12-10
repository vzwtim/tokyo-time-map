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
    year:646, era:'646年の記録', title:'駅馬・伝馬が史料に現れる',
    center:[135.65,34.55], span:70,
    text:'『日本書紀』の改新の詔には駅馬と伝馬が記される。詔の記述には後の制度が反映されたという見方もある。この時点の全国の路線は特定できない。',
    sites:[], source:'https://www.pref.kagoshima.jp/ab23/reimeikan/siroyu/documents/6757_20230504160658-1.pdf#page=2'
  },
  {
    year:685, era:'7世紀後半', title:'各地で駅路の整備が進む',
    center:[134.32349,34.84677], span:24,
    text:'天智・天武期ごろに本格的な整備が進んだ。播磨の初期野磨駅家は7世紀後半にさかのぼる。武蔵路の整備は7世紀後半から8世紀前半とされる。地図では両地域の発掘調査で位置を絞れる区間と地点を示す。',
    sites:[['初期野磨駅家跡・八反坪',134.32349,34.84677],['東山道武蔵路跡・国分寺',139.469342,35.697736]],
    source:'ancient-road-sources.md'
  },
  {
    year:700, era:'7世紀末〜8世紀初頭', title:'整備が進む七道の駅路網', overview:true,
    center:[137.64,35.52], span:32,
    text:'七道の幹線・支路の概観。区間ごとに整備された時期は異なり、開通時期を絞れない区間も多い。地図は整備期の広がりをまとめて示す。東山道では神坂峠や太田の駅路遺構が道筋を知る手がかりになる。',
    sites:[['神坂峠',137.63194,35.47194],['太田・東山道駅路の調査地域',139.27,36.31]],
    source:'ancient-road-sources.md'
  },
  {
    year:711, era:'711年ごろ', title:'土佐へは伊予・幡多を経由', center:[133.13,33.61], span:245,
    text:'土佐へは讃岐から伊予に入り、宇和島方面と幡多を経由したとされる。点線は経由方面の目安。個々の陸路・水路は未確定。',
    sites:[], source:'https://sitereports.nabunken.go.jp/10535'
  },
  {
    year:712, era:'712年', title:'越後から出羽国が分かれる',
    center:[139.42,38.22], span:160,
    text:'708年に越後国に置かれた出羽郡を母体として、712年に出羽国が成立した。地図はこの段階で越後と出羽の連絡を点線で示す。道筋と開通年は推定を含む。',
    sites:[], source:'https://archaeology.jp/info/conventions/1097'
  },
  {
    year:718, era:'718年', title:'阿波から土佐へ、養老新道', center:[134.12,33.75], span:175,
    text:'伊予回りの長い経路に代わり、阿波から太平洋側を経て土佐に入る官道が開かれた。地点を結ぶ線は推定。',
    sites:[], source:'https://sitereports.nabunken.go.jp/10535'
  },
  {
    year:724, era:'724年', title:'多賀城が築かれる',
    center:[140.9889,38.3069], span:65,
    text:'陸奥国府が置かれた多賀城の創建。東山道が向かう陸奥の拠点として表示する。724年は多賀城の創建年。',
    sites:[['多賀城・陸奥国府',140.9889,38.3069]],
    source:'https://www.city.tagajo.miyagi.jp/bunkazai/kurashi/shisetsu/shisetsu/bunkazai/002.html'
  },
  {
    year:757, era:'8世紀中ごろ', title:'五畿内と七道、駅家と国府',
    center:[135.63,34.65], span:95,
    text:'山城・大和・河内・和泉・摂津が五畿内。七道には公用の使者に馬を供給する駅家があり、各国の行政拠点には国府が置かれた。江戸の宿場とは役割も時代も異なる。',
    sites:[], source:'ancient-road-sources.md'
  },
  {
    year:771, era:'771年', title:'武蔵の官道が東海道へ', center:[139.75,35.55], span:155,
    text:'東海道は相模から走水で海を渡り、上総へ通じていた。771年に武蔵国が東海道へ移り、相模から武蔵・下総を経由する道筋が主要経路になった。渡海地点と陸路の詳細は推定。',
    sites:[['東山道武蔵路跡（国分寺）',139.469342,35.697736],['武蔵国府跡（府中）',139.479,35.668]],
    source:'https://www.pref.kanagawa.jp/documents/95200/hp-r5-isekiten-zuroku.pdf#page=18'
  },
  {
    year:794, era:'794年', title:'平安京への遷都', center:[135.75,34.94], span:75,
    text:'都が平安京に移る。羅城門から伸びる山陰道・山陽道・東山道の京都側を描き分け、平城京側の接続は薄く残す。',
    sites:[], source:'ancient-road-sources.md'
  },
  {
    year:797, era:'796〜797年', title:'四国山地を越える延暦新道', center:[133.62,33.80], span:92,
    text:'伊予の大岡駅から山背駅・笹ヶ峰を越えて土佐国府へ向かう北山越えが整えられた。796年に開通とする資料と797年の駅制改定を挙げる資料があり、地図は797年を切り替えの目安とした。',
    sites:[], source:'https://i-manabi.jp/system/regionals/regionals/ecode:1/3/view/542'
  },
  {
    year:803, era:'803年', title:'陸奥の駅路を志波城へ', center:[140.98,39.03], span:135,
    text:'志波城が築かれた時期に合わせ、多賀城の北から北上川流域を通る推定経路を表示。志波城はその後、徳丹城へ移された。',
    sites:[], source:'ancient-road-sources.md'
  },
  {
    year:886, era:'886年', title:'鈴鹿峠に開かれた道', center:[136.34,34.90], span:27,
    text:'伊賀から加太越えを経る道に加え、伊勢と近江をつなぐ阿須波道が開かれた。阿須波道は、『日本三代実録』に886年の開通が記される。近世には鈴鹿峠の東側に坂下宿が置かれ、峠へ向かう旅人を支えた。開通の記録と後世の宿場の発展を、同じ山越えの周辺で追える。',
    sites:[['鈴鹿峠',136.334,34.881],['坂下宿（近世）',136.359,34.885]], route:'R001',
    source:'https://www.city.kameyama.mie.jp/docs/2021033000056/file_contents/kyokasinnseityuu.pdf#page=87'
  },
  {
    year:927, era:'10世紀初頭', title:'『延喜式』の駅馬・伝馬',
    center:[134.37,34.90], span:42,
    text:'『延喜式』の諸国駅伝馬条には国ごとの駅馬・伝馬の記載がある。野磨や布勢では駅家遺構の発掘もあり、文献に残る制度と施設の位置を照合できる。駅家の候補地も小さな点で示す。',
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
    sites:[['神坂峠（古代）',137.63194,35.47194],['馬籠宿',137.56604,35.52563],['妻籠宿',137.59569,35.57760],['福島宿',137.69,35.85]],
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
const historyFramesPerScene = 12;
const historySceneDuration = 2200;
const lastHistoryFrame = (roadHistoryStories.length - 1) * historyFramesPerScene;
const historyPlay = $('roadHistoryPlay');
const historyPrev = $('roadHistoryPrev');
const historyNext = $('roadHistoryNext');
let historyFrame = 0;
let historyTransition;
let historyPlayback = 0;
let historyPlaybackTime;
let historyShot;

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

// Substrings of the existing historic road geometry, where the continuity is documented.
const ancientSharedTraces = [
  {name:'東山道', road:'R002', from:[136.44708,35.35838], to:[136.46938,35.36249]},
  {name:'東海道', road:'R001', from:[136.33083,34.90805], to:[136.35671,34.887357]}
];

const ancientSharedPaths = new WeakMap();
function ancientTracePath(trace, roads) {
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

const ancientRoadLabels = [
  ['東海道',[137.733,34.73]], ['東山道',[138.018,36.26]], ['北陸道',[136.347,36.21]],
  ['山陰道',[133.665,35.53]], ['山陽道',[133.411,34.63]], ['南海道',[133.77,34.18]],
  ['西海道',[130.592,32.72]]
];
const kinaiProvinceLabels = [
  ['山城',[135.77,35.03]], ['大和',[135.84,34.59]], ['河内',[135.62,34.60]],
  ['和泉',[135.44,34.47]], ['摂津',[135.46,34.79]]
];
const projectedAncientSites = ancientRoadSites.map(([name,location,kind,start,end]) =>
  ({name,point:geoXY(location),kind,start,end}));
const ancientNetworkCache = new WeakMap();
const ancientSectionColors = {overlap:'#24675e',source:'#624574',alternative:'#516b88'};
let ancientReferencePaths;
let highlightedAncientRoutes = new Set();
let highlightedAncientSites = new Set();

function historyProgress(year, transition, threshold) {
  if (year >= threshold) return 1;
  return transition && transition.year >= threshold ? transition.amount : 0;
}

function historyPathMetrics(points) {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i-1] + Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  }
  return {points,lengths,length:lengths.at(-1)};
}

function appendHistoryPath(path, {points,lengths,length}, limit) {
  if (limit <= 0 || points.length < 2) return;
  if (limit >= length) {
    atlasPath(path, points);
    return;
  }
  let end = 1;
  while (lengths[end] < limit) end++;
  const from = points[end-1], to = points[end];
  const part = (limit-lengths[end-1])/(lengths[end]-lengths[end-1]);
  atlasPath(path,[...points.slice(0,end),from.map((value,axis) => value+(to[axis]-value)*part)]);
}

function createAncientNetworkPaths(roads) {
  const routeLengths = new Map();
  return ancientRefinedSections.map(([name,kind,start,fade,coordinates]) => {
    const trace = ancientSharedTraces.find(item => item.name === name &&
      [item.from,item.to].every(([lon,lat]) => coordinates.some(([x,y]) => x === lon && y === lat)));
    const points = coordinates.map(geoXY);
    const shared = trace && ancientTracePath(trace,roads);
    if (shared) {
      const first = coordinates.findIndex(([x,y]) => x === trace.from[0] && y === trace.from[1]);
      const last = coordinates.findIndex(([x,y]) => x === trace.to[0] && y === trace.to[1]);
      const forward = shared[0][0] === points[first][0] && shared[0][1] === points[first][1];
      points.splice(first,last-first+1,...(forward ? shared : [...shared].reverse()));
    }
    const path = new Path2D();
    atlasPath(path,points);
    const sharedPath = shared ? new Path2D() : null;
    if (sharedPath) atlasPath(sharedPath,shared);
    const xs = points.map(point => point[0]);
    const ys = points.map(point => point[1]);
    const earlyEvidence = kind === 'source' && (
      name === '東山道・武蔵路' ||
      (name === '山陽道' && coordinates.some(([lon,lat]) => lon === 134.3238 && lat === 34.84703))
    );
    const metrics = historyPathMetrics(points);
    const key = name + ':' + start;
    if (!routeLengths.has(key)) routeLengths.set(key,{total:0});
    const reveal = routeLengths.get(key);
    const offset = reveal.total;
    reveal.total += metrics.length;
    return {
      name,path,sharedPath,kind,start,fade,earlyEvidence,metrics,reveal,offset,branch:name.includes('・'),
      width:name.startsWith('山陽道') ? 1.55 : 1.2,
      bounds:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]
    };
  });
}

function getAncientNetworkPaths(roads) {
  if (!roads) return ancientReferencePaths ??= createAncientNetworkPaths(null);
  if (!ancientNetworkCache.has(roads)) ancientNetworkCache.set(roads,createAncientNetworkPaths(roads));
  return ancientNetworkCache.get(roads);
}

function drawAncientRoadHistory(story, scale, roads, viewport, transition) {
  if (story.year < 613 && (!transition || transition.year < 613)) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const network = getAncientNetworkPaths(roads);
  const sections = highlightedAncientRoutes.size ? [
    ...network.filter(section => !highlightedAncientRoutes.has(section.name)),
    ...network.filter(section => highlightedAncientRoutes.has(section.name))
  ] : network;
  for (const section of sections) {
    const highlighted = highlightedAncientRoutes.has(section.name);
    const early = story.year < section.start && section.earlyEvidence;
    const appeared = highlighted ? 1 : historyProgress(story.year,transition,early ? 685 : section.start);
    if (appeared <= 0) continue;
    const [left,top,right,bottom] = section.bounds;
    if (right < viewport[0] || left > viewport[2] || bottom < viewport[1] || top > viewport[3]) continue;
    const faded = historyProgress(story.year,transition,section.fade ?? 1192);
    const water = section.kind === 'water';
    const uncertain = section.kind === 'uncertain' || section.kind === 'corridor' || section.kind === 'alternative';
    const source = section.kind === 'source';
    ctx.strokeStyle = highlighted ? '#143b64' : (ancientSectionColors[section.kind] ?? '#385c70');
    ctx.lineWidth = (highlighted ? 2.5 : source ? 1.65 : section.branch ? 1 : section.width)/scale;
    const styleAlpha = early ? .58 : water || uncertain ? .55 : source ? .93 : section.branch ? .64 : .82;
    const confirmed = early ? historyProgress(story.year,transition,section.start) : 0;
    ctx.globalAlpha = highlighted ? 1 : styleAlpha+(.24-styleAlpha)*faded + confirmed*.35;
    ctx.setLineDash(water ? [2/scale,3/scale] : uncertain || (early && confirmed < .8) ? [4/scale,4/scale] : []);
    const limit = early ? section.metrics.length*appeared : section.reveal.total*appeared-section.offset;
    if (appeared < 1 && limit <= 0) continue;
    if (appeared === 1 || limit >= section.metrics.length) {
      ctx.stroke(section.path);
      if (section.sharedPath) {
        ctx.strokeStyle = '#24675e';
        ctx.lineWidth = 1.65/scale;
        ctx.globalAlpha = 1-.64*faded;
        ctx.stroke(section.sharedPath);
      }
    } else {
      const stroke = new Path2D();
      appendHistoryPath(stroke,section.metrics,limit);
      ctx.stroke(stroke);
    }
  }
  ctx.restore();
}

function drawAncientSites(year, project, transition) {
  const networkVisible = historyProgress(year,transition,700);
  if (!networkVisible) return;
  ctx.save();
  if (zoom < .13) {
    ctx.globalAlpha = networkVisible*(.88-.41*historyProgress(year,transition,1192));
    for (const [name,location] of ancientRoadLabels) {
      atlasDot(project(geoXY(location)),{label:name,color:'#385c70',radius:1.6,subtle:true});
    }
  }
  const colors = {国府:'#72566d',候補:'#63757d',史跡:'#3c6461',案内:'#786e83',地点:'#63757d'};
  const sites = highlightedAncientSites.size ? [
    ...projectedAncientSites.filter(site => !highlightedAncientSites.has(site.name)),
    ...projectedAncientSites.filter(site => highlightedAncientSites.has(site.name))
  ] : projectedAncientSites;
  for (const site of sites) {
    const highlighted = highlightedAncientSites.has(site.name);
    const appeared = activeRoadHistory ? historyProgress(year,transition,site.start) : 1;
    if (appeared <= 0) continue;
    if (!activeRoadHistory && year < site.start && zoom < .13 && !highlighted) continue;
    const point = project(site.point);
    if (!visible(point,12)) continue;
    const named = zoom >= (site.kind === '候補' ? .29 : .14);
    const alpha = site.kind === '候補' ? .72 : .83;
    const faded = historyProgress(year,transition,site.end ?? 1192);
    ctx.globalAlpha = networkVisible*appeared*(alpha+(.48-alpha)*faded);
    const qualifier = site.kind === '候補' ? '（推定）' : site.kind === '案内' ? '（現代の目印）' : '';
    const label = named || highlighted ? site.name + qualifier : null;
    if (highlighted) ctx.globalAlpha = 1;
    atlasDot(point,{label,color:highlighted ? '#154472' : colors[site.kind],
      radius:highlighted ? 4 : site.kind === '候補' ? 1.35 : 1.9,
      subtle:!highlighted,priority:highlighted});
  }
  if (year >= 757 && year < 1601 && zoom >= .13) {
    ctx.globalAlpha = .68;
    for (const [name,location] of kinaiProvinceLabels) {
      atlasDot(project(geoXY(location)),{label:name+'（畿内）',color:'#726394',radius:1.4,subtle:true});
    }
  }
  ctx.restore();
}

const ancientRoadToggle = $('ancientRoadToggle');
ancientRoadToggle.onclick = () => {
  const visible = ancientRoadToggle.getAttribute('aria-pressed') === 'true';
  ancientRoadToggle.setAttribute('aria-pressed', String(!visible));
  if (visible) clearAncientIndexFocus();
  requestDraw();
};

function ancientRoadOverlayVisible() {
  return ancientRoadToggle.getAttribute('aria-pressed') === 'true';
}

const ancientIndexDialog = $('ancientIndexDialog');
const ancientIndexGroup = $('ancientIndexGroup');
const ancientIndexRoute = $('ancientIndexRoute');
const ancientIndexSite = $('ancientIndexSite');
const ancientIndexFocus = $('ancientIndexFocus');

function clearAncientIndexFocus() {
  highlightedAncientRoutes.clear();
  highlightedAncientSites.clear();
}

if (ancientIndexDialog) {
  for (const group of Object.keys(ancientIndexSources)) {
    ancientIndexGroup.add(new Option(group, group));
  }
  const populate = (select, rows, placeholder) => {
    select.replaceChildren(new Option(placeholder, ''));
    for (const [index,[group,name]] of rows.entries()) {
      if (group === ancientIndexGroup.value) select.add(new Option(name, String(index)));
    }
  };
  ancientIndexGroup.onchange = () => {
    populate(ancientIndexRoute, ancientIndexRoutes, '街道を選ぶ');
    populate(ancientIndexSite, ancientIndexSites, '地点を選ぶ');
    $('ancientIndexSource').href = ancientIndexSources[ancientIndexGroup.value];
    ancientIndexFocus.disabled = true;
  };
  ancientIndexRoute.onchange = () => {
    ancientIndexSite.value = '';
    ancientIndexFocus.disabled = !ancientIndexRoute.value;
  };
  ancientIndexSite.onchange = () => {
    ancientIndexRoute.value = '';
    ancientIndexFocus.disabled = !ancientIndexSite.value;
  };
  $('ancientIndexOpen').onclick = () => ancientIndexDialog.showModal();
  ancientIndexFocus.onclick = () => {
    closeRoadHistory();
    clearAncientIndexFocus();
    ancientRoadToggle.setAttribute('aria-pressed', 'true');
    const site = ancientIndexSite.value;
    const route = ancientIndexRoute.value;
    if (!site && !route) return;
    if (site) highlightedAncientSites = new Set(ancientIndexSites[Number(site)][2]);
    else highlightedAncientRoutes = new Set(ancientIndexRoutes[Number(route)][2]);
    const coordinates = site
      ? ancientRoadSites.filter(([name]) => highlightedAncientSites.has(name)).map(([,point]) => point)
      : ancientRefinedSections.filter(([name]) => highlightedAncientRoutes.has(name)).flatMap(section => section[4]);
    const projected = coordinates.map(geoXY);
    const xs = projected.map(([x]) => x);
    const ys = projected.map(([,y]) => y);
    const left = Math.min(...xs), right = Math.max(...xs);
    const top = Math.min(...ys), bottom = Math.max(...ys);
    const width = Math.max(1, W - 72);
    const height = Math.max(1, H - 190);
    zoom = Math.min(site ? 1.6 : .85, width / (17 * Math.max(1, right-left)),
      height / (17 * Math.max(1, bottom-top)));
    centerAtlasPoint([(left+right)/2,(top+bottom)/2]);
    ancientIndexDialog.close();
  };
  ancientIndexGroup.onchange();
}

const roadHistoryStarts = new Map(historyRoutePhases.flatMap(([year,ids]) => ids.map(id => [id,year])));
const historyRoadMetrics = new WeakMap();

function historyRoadStroke(road, progress) {
  if (progress === 1) {
    ctx.stroke(road.shape);
    return;
  }
  if (!historyRoadMetrics.has(road)) historyRoadMetrics.set(road,road.paths.map(historyPathMetrics));
  const pieces = historyRoadMetrics.get(road);
  let remaining = progress*pieces.reduce((sum,piece) => sum+piece.length,0);
  const stroke = new Path2D();
  for (const piece of pieces) {
    appendHistoryPath(stroke,piece,remaining);
    remaining -= piece.length;
    if (remaining <= 0) break;
  }
  ctx.stroke(stroke);
}

function drawRoadHistoryNetwork(story, scale, roads, viewport, transition) {
  for (const road of roads) {
    const start = roadHistoryStarts.get(road.id);
    const appeared = historyProgress(story.year,transition,start);
    if (!appeared) continue;
    const highlighted = entry => Number(entry.route === road.id || entry.year === start);
    const selected = highlighted(story)*(1-(transition?.amount ?? 0)) +
      (transition ? highlighted(transition)*transition.amount : 0);
    const decline = historyDeclines[road.id];
    const faded = decline ? historyProgress(story.year,transition,decline.year) : 0;
    const style = (opacity = 1) => {
      ctx.strokeStyle = selected >= .5 ? '#994b33' : '#8e796a';
      ctx.lineWidth = (1.4+.8*selected)/scale;
      ctx.globalAlpha = opacity*(.58+.42*selected);
      historyRoadStroke(road,appeared);
    };
    if (!faded) {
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
    if (faded < 1) style(1-faded);
    ctx.strokeStyle = '#78695e';
    ctx.globalAlpha = .46*faded;
    ctx.lineWidth = 1.65/scale;
    ctx.setLineDash([3/scale,3/scale]);
    ctx.stroke(road.shape);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function nationalRoadHistoryView() {
  return {
    center:geoXY([137,35.5]),
    zoom:Math.min(W / (26*90.4), H / (22*111.195)) / 17
  };
}

function roadHistoryDetailView({center,span}) {
  return {
    center:geoXY(center),
    zoom:Math.min(2, Math.max(.06, Math.min(W, H) / (17 * span)))
  };
}

function roadHistoryPlaybackView(scene) {
  if (!scene.center || scene.overview) return nationalRoadHistoryView();

  const [x,y] = geoXY(scene.center);
  const radius = Math.max(125, scene.span*1.12)/2;
  let west = x-radius, east = x+radius, north = y-radius, south = y+radius;
  for (const [,lon,lat] of scene.sites) {
    const [siteX,siteY] = geoXY([lon,lat]);
    west = Math.min(west,siteX);
    east = Math.max(east,siteX);
    north = Math.min(north,siteY);
    south = Math.max(south,siteY);
  }
  return {
    center:[(west+east)/2,(north+south)/2],
    zoom:Math.min(W*.86/(east-west), H*.74/(south-north))/17
  };
}

function applyRoadHistoryView(view) {
  zoom = view.zoom;
  centerAtlasPoint(view.center);
}

function showNationalRoadHistory() {
  applyRoadHistoryView(nationalRoadHistoryView());
}

function focusRoadHistoryStory() {
  if (activeRoadHistory.center) applyRoadHistoryView(roadHistoryDetailView(activeRoadHistory));
}

function startRoadHistoryShot(frame) {
  const index = Math.floor(frame/historyFramesPerScene)+1;
  const scene = roadHistoryStories[index];
  if (!scene) return null;
  const center = pan.map((shift,axis) => warp.base[axis]-shift/(17*zoom));
  const target = roadHistoryPlaybackView(scene);
  const distance = Math.hypot(target.center[0]-center[0],target.center[1]-center[1]);
  const pullback = .48*Math.min(1,distance*17*Math.min(zoom,target.zoom)/Math.min(W,H));
  return {frame,end:index*historyFramesPerScene,center,zoom,target,pullback};
}

function moveRoadHistoryCamera(frame) {
  if (!historyShot) return;
  if (frame >= historyShot.end) {
    applyRoadHistoryView(historyShot.target);
    historyShot = startRoadHistoryShot(historyShot.end);
    if (!historyShot) return;
  }
  const {frame:start,end,center,zoom:fromZoom,target,pullback} = historyShot;
  const time = Math.min(1,(frame-start)/((end-start)*.9));
  const eased = time*time*(3-2*time);
  applyRoadHistoryView({
    center:center.map((value,axis) => value+(target.center[axis]-value)*eased),
    zoom:fromZoom*(target.zoom/fromZoom)**eased*(1-4*pullback*eased*(1-eased))
  });
}

historySlider.max = lastHistoryFrame;

function syncHistoryPlayback() {
  const playing = Boolean(historyPlayback);
  const label = playing ? '一時停止' : historyFrame === lastHistoryFrame ? '最初から再生' : '再生';
  if (historyPlay.title !== label) {
    historyPlay.title = label;
    historyPlay.setAttribute('aria-label',label);
    historyPlay.querySelector('.play-icon').toggleAttribute('hidden',playing);
    historyPlay.querySelector('.pause-icon').toggleAttribute('hidden',!playing);
  }
}

function seekRoadHistory(position) {
  historyFrame = Math.max(0,Math.min(lastHistoryFrame,position));
  const index = Math.floor(historyFrame/historyFramesPerScene);
  const entry = roadHistoryStories[index];
  const fraction = historyFrame/historyFramesPerScene-index;
  const next = roadHistoryStories[index+1];
  // Smooth out movement between the dated scenes. The slider and buttons use
  // playback frames, not interpolated calendar dates.
  historyTransition = next && fraction > 0 ? {
    year:next.year, route:next.route, sites:next.sites, amount:fraction*fraction*(3-2*fraction)
  } : undefined;
  historySlider.value = Math.round(historyFrame);
  historyPrev.disabled = historyFrame === 0;
  historyNext.disabled = historyFrame === lastHistoryFrame;
  syncHistoryPlayback();
  if (activeRoadHistory === entry) {
    requestDraw();
    return;
  }
  const opening = !activeRoadHistory;
  if (opening) {
    clearAncientIndexFocus();
    historyCamera = {zoom, pan:[...pan]};
  }
  activeRoadHistory = entry;
  historyPanel.hidden = false;
  historyOpen.setAttribute('aria-expanded', 'true');
  historyYear.textContent = entry.era;
  historyTitle.textContent = entry.title;
  historySlider.setAttribute('aria-valuetext', entry.era + ' ' + entry.title);
  $('roadHistoryText').textContent = entry.text;
  const source = $('roadHistorySource');
  source.hidden = !entry.source;
  if (entry.source) source.href = entry.source;
  $('roadHistoryFocus').disabled = !entry.center;
  if (opening) showNationalRoadHistory();
  else requestDraw();
}

function pauseRoadHistory() {
  if (historyPlayback) cancelAnimationFrame(historyPlayback);
  historyPlayback = 0;
  historyPlaybackTime = undefined;
  historyShot = null;
  syncHistoryPlayback();
}

function playRoadHistory(time) {
  const elapsed = historyPlaybackTime === undefined ? 0 : Math.min(80,time-historyPlaybackTime);
  historyPlaybackTime = time;
  seekRoadHistory(historyFrame+elapsed*historyFramesPerScene/historySceneDuration);
  moveRoadHistoryCamera(historyFrame);
  if (historyFrame < lastHistoryFrame) historyPlayback = requestAnimationFrame(playRoadHistory);
  else pauseRoadHistory();
}

function stepRoadHistory(direction) {
  pauseRoadHistory();
  wheelZoom = null;
  const frame = direction > 0 ? Math.floor(historyFrame) : Math.ceil(historyFrame);
  seekRoadHistory(frame+direction);
}

historyPlay.onclick = () => {
  if (historyPlayback) {
    pauseRoadHistory();
    return;
  }
  if (historyFrame === lastHistoryFrame) seekRoadHistory(0);
  wheelZoom = null;
  historyShot = startRoadHistoryShot(historyFrame);
  historyPlayback = requestAnimationFrame(playRoadHistory);
  syncHistoryPlayback();
};
historyPrev.onclick = () => stepRoadHistory(-1);
historyNext.onclick = () => stepRoadHistory(1);

function closeRoadHistory() {
  if (!activeRoadHistory) return;
  pauseRoadHistory();
  activeRoadHistory = null;
  historyTransition = undefined;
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
  seekRoadHistory(0);
};
$('roadQuery').addEventListener('focus', closeRoadHistory);
$('roadOrigin').addEventListener('click', closeRoadHistory);
$('roadWalk').addEventListener('click', closeRoadHistory);
$('roadHorse').addEventListener('click', closeRoadHistory);
$('roadCycling').addEventListener('click', closeRoadHistory);
$('roadHistoryFocus').onclick = () => {
  pauseRoadHistory();
  focusRoadHistoryStory();
};
$('roadHistoryNation').onclick = () => {
  pauseRoadHistory();
  showNationalRoadHistory();
};
function pauseRoadHistoryForCamera() {
  if (historyPlayback) pauseRoadHistory();
}
$('map').addEventListener('pointerdown',pauseRoadHistoryForCamera);
$('map').addEventListener('wheel',pauseRoadHistoryForCamera,{passive:true});
for (const id of ['zoomIn','zoomOut','reset','locateMe']) {
  $(id).addEventListener('click',pauseRoadHistoryForCamera);
}
historySlider.addEventListener('pointerdown',pauseRoadHistory);
historySlider.oninput = () => {
  pauseRoadHistory();
  wheelZoom = null;
  seekRoadHistory(Number(historySlider.value));
};
document.addEventListener('visibilitychange',() => {
  if (document.hidden && historyPlayback) pauseRoadHistory();
});
$('roadHistoryClose').onclick = () => {closeRoadHistory(); historyOpen.focus();};

function drawRoadHistorySites(project) {
  const {year,sites} = activeRoadHistory;
  drawAncientSites(year,project,historyTransition);
  const amount = historyTransition?.amount ?? 0;
  ctx.save();
  const draw = (locations, alpha) => {
    if (alpha <= 0) return;
    ctx.globalAlpha = alpha;
    for (const [label, lon, lat] of locations) {
      atlasDot(project(geoXY([lon, lat])), {label, color:'#9a4835', radius:5, priority:true});
    }
  };
  draw(sites,1-amount);
  if (amount) draw(historyTransition.sites,amount);
  ctx.restore();
}
