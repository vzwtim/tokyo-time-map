'use strict';

let roadPhotoGroups=null,roadPhotoRequest=null,roadPhotoGallery=null;
const roadPhotoPins=new Map();
let roadPhotoDetail=false;
function loadRoadPhotos(){
  if(roadPhotoGroups||roadPhotoRequest||!roadCycling)return;
  roadPhotoRequest=fetch('road-photos.json?v=6').then(response=>{
    if(!response.ok)throw Error('photos');return response.json();
  }).then(data=>{
    roadPhotoGroups=data.groups.map(group=>({...group,point:group.geo?geoXY(group.geo):null}));
    const koshu=roadPhotoGroups.filter(group=>group.road==='R003');
    const gallery=$('koshuPhotoGallery');
    gallery.onclick=()=>openRoadPhoto(koshu);
    renderRoadStopPhotos();requestDraw();
  }).catch(()=>{
    const list=$('roadPhotos');list.replaceChildren();
    if(!roadCycling)return;
    const retry=document.createElement('button');retry.type='button';retry.textContent='写真を再読み込み';retry.onclick=loadRoadPhotos;
    list.append(retry);list.hidden=false;
  }).finally(()=>{roadPhotoRequest=null;});
}
function photoEntries(groups){
  return groups.flatMap(group=>group.photos.map(photo=>({...photo,album:group.album,stop:group.stop}))).sort((a,b)=>Number(!!b.favorite)-Number(!!a.favorite)||(a.capturedAt??a.date??'').localeCompare(b.capturedAt??b.date??''));
}
function closeRoadPhoto(){
  if(!roadPhotoGallery)return;
  roadPhotoGallery=null;roadPhotoTouch=null;$('roadPhotoBackdrop').hidden=true;$('roadPhotoPlayer').hidden=true;$('roadPhotoImage').removeAttribute('src');
}
function openRoadPhoto(groups,index=0){
  const photos=photoEntries(groups);if(!photos.length)return;
  closeRoadVideo();
  roadPhotoGallery={photos,index:Math.max(0,Math.min(index,photos.length-1))};
  updateRoadPhoto();$('roadPhotoPlayer').hidden=false;$('roadPhotoBackdrop').hidden=false;
}
function updateRoadPhoto(){
  if(!roadPhotoGallery)return;
  const {photos,index}=roadPhotoGallery,photo=photos[index];
  $('roadPhotoTitle').textContent=photo.caption;
  $('roadPhotoImage').width=photo.width;$('roadPhotoImage').height=photo.height;
  $('roadPhotoImage').alt=photo.caption;$('roadPhotoImage').src=photo.source;
  $('roadPhotoMeta').textContent=(photo.date?photo.date.replaceAll('-','.')+' · ':'')+(photo.estimatedLocation?'撮影地は推定 · ':'')+(index+1)+' / '+photos.length;
  const external=$('roadPhotoExternal');
  external.hidden=!photo.album;
  if(photo.album)external.href=photo.album;
  else external.removeAttribute('href');
  $('roadPhotoPrevious').disabled=index===0;$('roadPhotoNext').disabled=index===photos.length-1;
}
function stepRoadPhoto(direction){
  if(!roadPhotoGallery)return;
  roadPhotoGallery.index=Math.max(0,Math.min(roadPhotoGallery.index+direction,roadPhotoGallery.photos.length-1));updateRoadPhoto();
}
$('roadPhotoBackdrop').onclick=closeRoadPhoto;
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
  $('koshuPhotoGallery').hidden=!roadCycling||!roadPhotoGroups;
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
function layoutRoadPhotoPins(groups,project,{width,height,bottom,occupied=[],limit=3,detail=false,visibleIds=roadPhotoPins}){
  const candidates=groups.filter(group=>group.point).map(group=>({group,point:project(group.point)})).filter(({group,point:[x,y]})=>{
    const inset=visibleIds.has(group.id)?0:14;
    return x>24+inset&&x<width-28-inset&&y>156+inset&&y<bottom-10-inset;
  })
    .sort((a,b)=>Number(visibleIds.has(b.group.id))-Number(visibleIds.has(a.group.id))||(a.point[0]-width/2)**2+(a.point[1]-height/2)**2-((b.point[0]-width/2)**2+(b.point[1]-height/2)**2));
  const pins=[],used=new Set(),intersects=(a,b)=>a[0]<b[2]+18&&a[2]>b[0]-18&&a[1]<b[3]+18&&a[3]>b[1]-18;
  for(const {group,point:[x,y]} of candidates){
    if(used.has(group.id)||pins.length>=limit)continue;
    const previous=visibleIds.get?.(group.id);
    const offsets=detail?[[16,-66],[-80,-66],[16,16],[-80,16]]:[[-24,-54]];
    if(previous?.detail===detail)offsets.unshift(previous.offset);
    const w=detail?64:48,h=detail?46:42;
    const box=offsets.map(([dx,dy])=>[x+dx,y+dy,x+dx+w,y+dy+h]).find(b=>
      b[0]>=8&&b[2]<=width-8&&b[1]>=112&&b[3]<=bottom-8&&
      !occupied.some(other=>intersects(b,other))&&!pins.some(p=>intersects(b,p.box)));
    if(!box)continue;
    const cluster=candidates.filter(c=>{
      if(used.has(c.group.id)||(c.group!==group&&visibleIds.has(c.group.id)))return false;
      const wasGrouped=previous?.groups?.includes(c.group);
      return Math.hypot(c.point[0]-x,c.point[1]-y)<(detail?30:86)+(wasGrouped?10:0);
    }).map(c=>c.group);
    for(const g of cluster)used.add(g.id);
    pins.push({id:group.id,groups:cluster,x:box[0],y:box[1],box,anchor:[x,y],offset:[box[0]-x,box[1]-y]});
  }
  return pins;
}
function renderRoadMapPhotos(project,occupied=[]){
  const holder=$('roadPhotoCards');holder.hidden=!roadCycling||mapView!=='roads';
  if(holder.hidden)return;
  if(!roadPhotoGroups){loadRoadPhotos();return;}
  const bottom=H-Math.max(48,$('roadDock').offsetHeight);
  if(typeof zoom==='number')roadPhotoDetail=roadPhotoDetail?zoom>=.155:zoom>=.205;
  const detail=roadPhotoDetail;
  const pins=layoutRoadPhotoPins(roadPhotoGroups,project,{width:W,height:H,bottom,occupied,limit:W<600?2:3,detail});
  const shown=new Set(pins.map(pin=>pin.id));
  for(const [id,card] of roadPhotoPins){
    if(shown.has(id))continue;
    card.button.remove();card.line.remove();roadPhotoPins.delete(id);
  }
  for(const pin of pins){
    const {id,groups,anchor,box}=pin;
    let card=roadPhotoPins.get(id);
    if(!card){
      const button=document.createElement('button');button.type='button';button.className='road-photo-pin';
      const image=document.createElement('img');image.alt='';image.decoding='async';
      const badge=document.createElement('span');badge.className='road-photo-badge';badge.setAttribute('aria-hidden','true');
      const line=document.createElement('span');line.className='road-photo-leader';line.setAttribute('aria-hidden','true');
      button.append(image,badge);holder.append(line,button);
      card={button,image,badge,line};roadPhotoPins.set(id,card);
      button.onclick=()=>openRoadPhoto(card.groups);
    }
    card.detail=detail;card.offset=pin.offset;
    const {button,image,badge,line}=card;
    const group=groups[0];
    const key=groups.map(g=>g.id).join('|');
    if(card.key!==key){
      const count=groups.reduce((sum,g)=>sum+g.photos.length,0);
      image.src=group.photos[0].thumb;
      badge.textContent=count>1?String(count):'';
      button.setAttribute('aria-label',group.stop+'付近の旅の写真 '+count+'枚');
      button.title=group.photos[0].caption;
      card.key=key;card.groups=groups;
    }
    button.dataset.detail=String(detail);
    button.style.transform='translate('+Math.round(pin.x)+'px,'+Math.round(pin.y)+'px)';
    line.hidden=!detail;
    if(detail){
      const [x,y]=anchor;
      const dx=Math.max(box[0],Math.min(x,box[2]))-x;
      const dy=Math.max(box[1],Math.min(y,box[3]))-y;
      line.style.width=Math.hypot(dx,dy)+'px';
      line.style.transform='translate('+x+'px,'+y+'px) rotate('+Math.atan2(dy,dx)+'rad)';
    }
  }
}
