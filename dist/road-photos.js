'use strict';

let roadPhotoGroups=null,roadPhotoRequest=null,roadPhotoGallery=null;
const roadPhotoPins=new Map();
function loadRoadPhotos(){
  if(roadPhotoGroups||roadPhotoRequest||!roadCycling)return;
  roadPhotoRequest=fetch('road-photos.json?v=2').then(response=>{
    if(!response.ok)throw Error('photos');return response.json();
  }).then(data=>{
    roadPhotoGroups=data.groups.map(group=>({...group,point:geoXY(group.geo)}));
    renderRoadStopPhotos();requestDraw();
  }).catch(()=>{
    const list=$('roadPhotos');list.replaceChildren();
    if(!roadCycling)return;
    const retry=document.createElement('button');retry.type='button';retry.textContent='写真を再読み込み';retry.onclick=loadRoadPhotos;
    list.append(retry);list.hidden=false;
  }).finally(()=>{roadPhotoRequest=null;});
}
function photoEntries(groups){
  return groups.flatMap(group=>group.photos.map(photo=>({...photo,album:group.album,stop:group.stop}))).sort((a,b)=>(a.capturedAt??a.date).localeCompare(b.capturedAt??b.date));
}
function closeRoadPhoto(){
  if(!roadPhotoGallery)return;
  roadPhotoGallery=null;$('roadPhotoPlayer').hidden=true;$('roadPhotoImage').removeAttribute('src');
}
function openRoadPhoto(groups,index=0){
  const photos=photoEntries(groups);if(!photos.length)return;
  closeRoadVideo();
  roadPhotoGallery={photos,index:Math.max(0,Math.min(index,photos.length-1))};
  updateRoadPhoto();$('roadPhotoPlayer').hidden=false;
}
function updateRoadPhoto(){
  if(!roadPhotoGallery)return;
  const {photos,index}=roadPhotoGallery,photo=photos[index];
  $('roadPhotoTitle').textContent=photo.caption;
  $('roadPhotoImage').width=photo.width;$('roadPhotoImage').height=photo.height;
  $('roadPhotoImage').alt=photo.caption;$('roadPhotoImage').src=photo.source;
  $('roadPhotoMeta').textContent=photo.date.replaceAll('-','.')+' · '+(index+1)+' / '+photos.length;
  $('roadPhotoExternal').href=photo.album;
  $('roadPhotoPrevious').disabled=index===0;$('roadPhotoNext').disabled=index===photos.length-1;
}
function stepRoadPhoto(direction){
  if(!roadPhotoGallery)return;
  roadPhotoGallery.index=Math.max(0,Math.min(roadPhotoGallery.index+direction,roadPhotoGallery.photos.length-1));updateRoadPhoto();
}
$('roadPhotoClose').onclick=closeRoadPhoto;
$('roadPhotoPrevious').onclick=()=>stepRoadPhoto(-1);
$('roadPhotoNext').onclick=()=>stepRoadPhoto(1);
document.addEventListener('keydown',event=>{
  if(!roadPhotoGallery||event.target.matches('input,textarea,select'))return;
  if(event.key==='Escape')closeRoadPhoto();
  if(event.key==='ArrowLeft'){event.preventDefault();stepRoadPhoto(-1);}
  if(event.key==='ArrowRight'){event.preventDefault();stepRoadPhoto(1);}
});
let roadPhotoTouch;
$('roadPhotoImage').addEventListener('pointerdown',event=>{roadPhotoTouch=[event.clientX,event.clientY];});
$('roadPhotoImage').addEventListener('pointerup',event=>{
  if(!roadPhotoTouch)return;
  const dx=event.clientX-roadPhotoTouch[0],dy=event.clientY-roadPhotoTouch[1];roadPhotoTouch=null;
  if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.5)stepRoadPhoto(dx<0?1:-1);
});
$('roadPhotoImage').addEventListener('pointercancel',()=>{roadPhotoTouch=null;});
function renderRoadStopPhotos(){
  const list=$('roadPhotos');list.replaceChildren();list.hidden=true;
  if(!roadCycling)return;
  if(!roadPhotoGroups){loadRoadPhotos();return;}
  const stop=roadDestination??roadStart;if(!stop)return;
  const groups=roadPhotoGroups.filter(group=>group.hub===stop.hub);
  const photos=photoEntries(groups);if(!photos.length)return;
  const button=document.createElement('button');button.type='button';button.className='road-photo-link';
  button.setAttribute('aria-label',stop.name+'付近の旅の写真 '+photos.length+'枚');
  const image=document.createElement('img');image.src=photos[0].thumb;image.alt='';image.loading='lazy';image.decoding='async';
  const label=document.createElement('span');label.textContent='写真 '+photos.length+'枚';
  button.append(image,label);button.onclick=()=>openRoadPhoto(groups);list.append(button);list.hidden=false;
}
// Videos reserve space first. Photos never displace them; nearby photos share one pin.
function layoutRoadPhotoPins(groups,project,{width,height,bottom,occupied=[],limit=3}){
  const candidates=groups.map(group=>({group,point:project(group.point)})).filter(({point:[x,y]})=>x>32&&x<width-76&&y>168&&y<bottom-16)
    .sort((a,b)=>(a.point[0]-width/2)**2+(a.point[1]-height/2)**2-((b.point[0]-width/2)**2+(b.point[1]-height/2)**2));
  const pins=[],used=new Set(),intersects=(a,b)=>a[0]<b[2]+18&&a[2]>b[0]-18&&a[1]<b[3]+18&&a[3]>b[1]-18;
  for(const {group,point:[x,y]} of candidates){
    if(used.has(group.id)||pins.length>=limit)continue;
    const box=[x-24,y-54,x+24,y-12];
    if(occupied.some(b=>intersects(box,b))||pins.some(p=>intersects(box,p.box)))continue;
    const cluster=candidates.filter(c=>!used.has(c.group.id)&&Math.hypot(c.point[0]-x,c.point[1]-y)<86).map(c=>c.group);
    for(const g of cluster)used.add(g.id);
    pins.push({id:group.id,groups:cluster,x:x-24,y:y-54,box});
  }
  return pins;
}
function renderRoadMapPhotos(project,occupied=[]){
  const holder=$('roadPhotoCards');holder.hidden=!roadCycling||mapView!=='roads';
  if(holder.hidden)return;
  if(!roadPhotoGroups){loadRoadPhotos();return;}
  const bottom=H-Math.max(48,$('roadDock').offsetHeight);
  const pins=layoutRoadPhotoPins(roadPhotoGroups,project,{width:W,height:H,bottom,occupied,limit:W<600?2:3}),shown=new Set();
  for(const pin of pins){
    shown.add(pin.id);let button=roadPhotoPins.get(pin.id);
    if(!button){
      button=document.createElement('button');button.type='button';button.className='road-photo-pin';
      const image=document.createElement('img');image.alt='';image.loading='lazy';image.decoding='async';
      const icon=document.createElement('span');icon.className='road-photo-badge';icon.setAttribute('aria-hidden','true');
      button.append(image,icon);holder.append(button);roadPhotoPins.set(pin.id,button);
    }
    const photos=photoEntries(pin.groups),group=pin.groups[0];
    if(button.firstChild.getAttribute('src')!==photos[0].thumb)button.firstChild.src=photos[0].thumb;button.lastChild.innerHTML=photos.length>1?String(photos.length):'<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" rx="1.5"/><circle cx="5.5" cy="5.5" r="1"/><path d="m3 12 3-3 2 2 3-4 2 5"/></svg>';
    button.setAttribute('aria-label',group.stop+'付近の旅の写真 '+photos.length+'枚');button.title=photos[0].caption;
    button.onclick=()=>openRoadPhoto(pin.groups);button.hidden=false;button.style.transform='translate('+Math.round(pin.x)+'px,'+Math.round(pin.y)+'px)';
  }
  for(const [id,button] of roadPhotoPins){button.hidden=!shown.has(id);if(button.hidden)button.firstChild.removeAttribute('src');}
}
