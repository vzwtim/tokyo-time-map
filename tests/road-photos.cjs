'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),data=JSON.parse(fs.readFileSync(path.join(root,'dist/road-photos.json')));
const ids=new Set();
for(const group of data.groups){
 if(group.road==='R003')assert.equal(group.album,null);
 else assert.match(group.album,/^https:\/\/photos\.app\.goo\.gl\//);
 assert.ok(group.photos.length&&(group.geo===null ? group.road==='R003'&&group.hub===null : group.geo.every(Number.isFinite)));
 for(const photo of group.photos){
  assert.ok(!ids.has(photo.id));ids.add(photo.id);
  assert.ok(photo.width>0&&photo.width<=1280&&photo.height>0&&photo.height<=960);
  if(photo.id.startsWith('koshu-companion-')){assert.equal(photo.date,null);assert.equal(photo.capturedAt,null);}
  else {assert.match(photo.date,/^2024-(02|05|11)-\d\d$/);
  assert.match(photo.capturedAt,/^2024-\d\d-\d\dT\d\d:\d\d:\d\d$/);}
  for(const key of ['source','thumb']){
   assert.match(photo[key],/^media\/roads\/(tokaido|nikko|koshu)\/[\w-]+\.webp$/);
   const file=fs.readFileSync(path.join(root,'dist',photo[key]));
   assert.equal(file.toString('ascii',0,4),'RIFF');assert.equal(file.toString('ascii',8,12),'WEBP');
   assert.ok(!file.includes(Buffer.from('EXIF')),'Published photo must not contain original GPS/EXIF');
  }
 }
}
assert.equal(ids.size,168);
assert.equal([...ids].filter(id=>id.startsWith('tokaido-')&&!id.startsWith('tokaido-extra-')).length,43,'Original Tokaido selection is preserved');
const photosOnRoad=road=>data.groups.filter(g=>g.road===road).reduce((sum,g)=>sum+g.photos.length,0);
assert.equal(photosOnRoad('R001'),94);assert.equal(photosOnRoad('R005'),39);assert.equal(photosOnRoad('R003'),35);
const koshuPhotos=data.groups.filter(g=>g.road==='R003').flatMap(g=>g.photos);
assert.equal(koshuPhotos.filter(p=>p.favorite).length,12);
assert.equal(koshuPhotos.filter(p=>p.geo===null).length,0);
assert.ok(koshuPhotos.filter(p=>p.estimatedLocation).every(p=>p.geo?.every(Number.isFinite)));
const sourceRoads=JSON.parse(fs.readFileSync(path.join(root,'dist/old-roads.json')));
for(const group of data.groups){
 const road=sourceRoads.find(r=>r[0]===group.road);
 assert.ok(road&&(group.geo===null||road[3].some(s=>s[5]===group.hub)),'Photo gallery belongs to a real post on its own road');
}

class Element{
 constructor(){this.hidden=false;this.children=[];this.attributes={};this.style={};this.dataset={};this.disabled=false;this.offsetHeight=48;}
 append(...children){this.children.push(...children);} replaceChildren(...children){this.children=[...children];}
 getAttribute(k){return this.attributes[k];}setAttribute(k,v){this.attributes[k]=v;}removeAttribute(k){delete this.attributes[k];}
 remove(){}addEventListener(){}get firstChild(){return this.children[0];}get lastChild(){return this.children.at(-1);}
}
const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id);};
let requests=0,draws=0,videoCloses=0;
const context=vm.createContext({assert,console,Map,Set,fetch:async()=>{requests++;return {ok:true,json:async()=>data};},
 $:get,geoXY:x=>x,requestDraw:()=>draws++,closeRoadVideo:()=>videoCloses++,
 document:{createElement:()=>new Element(),addEventListener(){}},roadCycling:false,roadStart:null,roadDestination:null,mapView:'roads',W:390,H:790,zoom:.2});
vm.runInContext(fs.readFileSync(path.join(root,'dist/road-photos.js'),'utf8'),context);
(async()=>{
 vm.runInContext('loadRoadPhotos()',context);assert.equal(requests,0,'No album load before cycling is enabled');
 await vm.runInContext('roadCycling=true;loadRoadPhotos();roadPhotoRequest',context);
 assert.equal(requests,1);assert.equal(draws,1);
 await vm.runInContext('loadRoadPhotos();roadPhotoRequest',context);assert.equal(requests,1,'One cached metadata request');
 vm.runInContext(`
 const groups=roadPhotoGroups.slice(0,3).map((group,i)=>({...group,id:'group-'+i,point:[150+i*20,320]}));
 const none=layoutRoadPhotoPins(groups,x=>x,{width:390,height:790,bottom:742,occupied:[[95,235,215,335]]});
 assert.equal(none.length,0,'Photos cannot cover video reservations');
 const clustered=layoutRoadPhotoPins(groups,x=>x,{width:390,height:790,bottom:742});
 assert.equal(clustered.length,1);assert.equal(clustered[0].groups.length,3,'Nearby photos share one marker');
 const retained=new Map([['group-1',{detail:true,offset:[-80,-66],groups:[groups[1]]}]]);
 const stable=layoutRoadPhotoPins(groups,x=>x,{width:390,height:790,bottom:742,detail:true,visibleIds:retained});
 assert.equal(stable[0].id,'group-1','A visible photo retains priority while its anchor remains in view');
 assert.equal(stable[0].offset[0],-80,'A photo retains its side of the anchor when it still fits');
 zoom=.21;renderRoadMapPhotos(x=>x);assert.equal(roadPhotoDetail,true);
 zoom=.18;renderRoadMapPhotos(x=>x);assert.equal(roadPhotoDetail,true);
 zoom=.15;renderRoadMapPhotos(x=>x);assert.equal(roadPhotoDetail,false);
 zoom=.18;renderRoadMapPhotos(x=>x);assert.equal(roadPhotoDetail,false);
 const detail=layoutRoadPhotoPins(groups,x=>x,{width:390,height:790,bottom:742,detail:true});
 assert.equal(detail[0].box[2]-detail[0].box[0],64);
 assert.equal(detail[0].anchor[1],320);
 const scattered=groups.map((g,i)=>({...g,point:[80+i*100,210+i*160]}));
 assert.equal(layoutRoadPhotoPins(scattered,x=>x,{width:390,height:790,bottom:742,limit:2}).length,2);
 assert.equal(layoutRoadPhotoPins([{...groups[0],point:[150,760]}],x=>x,{width:390,height:790,bottom:742}).length,0,'No photo marker under bottom sheet');
 assert.equal($('koshuPhotoGallery').hidden,false);
 $('koshuPhotoGallery').onclick();
 assert.equal(roadPhotoGallery.photos.length,35);
 assert.ok(roadPhotoGallery.photos.slice(0,12).every(photo=>photo.favorite));
 closeRoadPhoto();
 const pair=roadPhotoGroups.find(g=>g.photos.length>1);
 openRoadPhoto([pair]);assert.equal(roadPhotoGallery.index,0);
 assert.equal($('roadPhotoPrevious').disabled,true);
 stepRoadPhoto(1);assert.equal(roadPhotoGallery.index,1);assert.ok($('roadPhotoImage').src.endsWith('.webp'));
 stepRoadPhoto(100);assert.equal(roadPhotoGallery.index,pair.photos.length-1);assert.equal($('roadPhotoNext').disabled,true);
 assert.equal($('roadPhotoBackdrop').hidden,false);$('roadPhotoBackdrop').onclick();assert.equal($('roadPhotoBackdrop').hidden,true);assert.equal(roadPhotoGallery,null);assert.equal($('roadPhotoPlayer').hidden,true);
 renderRoadMapPhotos(x=>x,[]);roadCycling=false;renderRoadMapPhotos(x=>x,[]);assert.equal($('roadPhotoCards').hidden,true);
 `,context);
 assert.equal(videoCloses,2);
 console.log('PASS: 168 curated photos across Tokaido, Nikko, and Koshu; metadata stripped; lazy loading; video-first reservations; clustered, limited pins; gallery navigation and cleanup.');
})().catch(error=>{console.error(error);process.exitCode=1;});
