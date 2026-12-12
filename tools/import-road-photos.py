"""Import a manually reviewed road-photo selection from the owner's album ZIP.
Usage: python tools/import-road-photos.py /path/to/album.zip --selection tools/road-data/nikko-photo-selection.json
Requires Pillow and pillow-heif. Originals and their EXIF are never published.
"""
import argparse,hashlib,io,json,math,sys
from pathlib import Path
from zipfile import ZipFile
from PIL import Image,ImageOps
import pillow_heif
pillow_heif.register_heif_opener()
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'tools/road-data'))
from geometry import project
args=argparse.ArgumentParser();args.add_argument('archive');args.add_argument('--selection',default='tools/road-data/tokaido-photo-selection.json');args=args.parse_args()
selection=json.loads((ROOT/args.selection).read_text())
slug=selection.get('slug','tokaido')
assert slug.replace('-','').isalnum() and '/' not in slug
registry=ROOT/'dist/road-photos.json'
existing=json.loads(registry.read_text()) if registry.exists() else {'version':1,'groups':[]}
road=next(r for r in json.loads((ROOT/'dist/old-roads.json').read_text()) if r[0]==selection['road'])
out=ROOT/'dist/media/roads'/slug;out.mkdir(parents=True,exist_ok=True)
def km(a,b):return math.hypot((a[0]-b[0])*90.4,(a[1]-b[1])*111.195)
def degrees(x):return float(x[0])+float(x[1])/60+float(x[2])/3600
photos=[]
with ZipFile(args.archive) as z:
 names={Path(n).name:n for n in z.namelist()}
 for picked in selection['photos']:
  raw=z.read(names[picked['file']]);assert hashlib.sha256(raw).hexdigest()==picked['sha256'],picked['file']
  image=Image.open(io.BytesIO(raw));exif=image.getexif();gps=exif.get_ifd(34853)
  geo=picked.get('geo')
  if 'geo' not in picked:
   assert gps.get(2) and gps.get(4),picked['file']
   geo=[degrees(gps[4])*(-1 if gps.get(3)=='W' else 1),degrees(gps[2])*(-1 if gps.get(1)=='S' else 1)]
  elif geo is not None:
   assert picked.get('locationEvidence'),picked['file']
  stop=None
  if geo is not None:
   nearest=min((project(geo,p) for p in road[2]),key=lambda q:q['error']);assert nearest['error']<2,picked['file']
   stop=min(road[3],key=lambda s:km(geo,s[3:5]))
   geo=[round(v,6) for v in (geo if picked.get('keepLocation') else nearest['point'])]
  timestamp=exif.get_ifd(34665).get(36867) or exif.get(306)
  date=timestamp[:10].replace(':','-') if timestamp else None
  captured=date+'T'+timestamp[11:19] if timestamp else None
  image=ImageOps.exif_transpose(image).convert('RGB')
  if crop:=picked.get('crop'):
   image=image.crop(tuple(round(value*side) for value,side in zip(crop,image.size*2)))
  view=image.copy();view.thumbnail((1280,960))
  for suffix,size,quality in [('',(1280,960),78),('-thumb',(240,180),72)]:
   target=out/(picked['id']+suffix+'.webp')
   if not target.exists():
    copy=image.copy();copy.thumbnail(size);copy.save(target,quality=quality,method=6,exif=b'')
  photos.append({'id':picked['id'],'caption':picked['caption'],'date':date,'capturedAt':captured,'hub':stop[5] if stop else None,'stop':stop[0] if stop else None,'geo':geo,**({'favorite':True} if picked.get('favorite') else {}),**({'estimatedLocation':True} if picked.get('estimatedLocation') else {}),'source':'media/roads/'+slug+'/'+picked['id']+'.webp','thumb':'media/roads/'+slug+'/'+picked['id']+'-thumb.webp','width':view.width,'height':view.height})
groups=[]
for photo in photos:
 group=next((g for g in groups if g['hub']==photo['hub'] and (photo['geo'] is None or km(g['geo'],photo['geo'])<selection.get('groupRadiusKm',1.8))),None)
 if not group:
  group={'id':photo['id'],'road':selection['road'],'hub':photo['hub'],'stop':photo['stop'],'geo':photo['geo'],'album':selection.get('album'),'photos':[]};groups.append(group)
 group['photos'].append(photo)
groups=[g for g in existing['groups'] if not g['id'].startswith(slug+'-')]+groups
registry.write_text(json.dumps({'version':2,'groups':groups},ensure_ascii=False,separators=(',',':'))+'\n')
print(json.dumps({'photos':len(photos),'groups':len(groups),'totalPhotos':sum(len(g['photos']) for g in groups),'webpBytes':sum(p.stat().st_size for p in out.glob('*.webp'))}))
