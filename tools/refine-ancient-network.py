"""Audit the ancient road network against GSI terrain, coastline, and later routes.

Requires NumPy, SciPy and Pillow. Run with --fetch to cache topography, or --write
to regenerate the nationwide overlay and section-level evidence from the baseline.
"""

import argparse
from concurrent.futures import ThreadPoolExecutor
import gzip
from io import BytesIO
import json
from collections import Counter
from math import pi, cos, radians
from pathlib import Path
from tempfile import NamedTemporaryFile, gettempdir
from urllib.error import HTTPError
from urllib.request import urlopen

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
Z = 10
WORLD = 256 * 2**Z
PADDING = 38  # Approx. 5 km at this zoom.
CACHE = Path(gettempdir()) / "ancient-network-dem-z10"
BASELINE = DIST / "ancient-road-network.js"
RULES = ROOT / "tools/road-data/ancient-overlap.json"
OUTPUT = DIST / "ancient-road-refined.js"
AUDIT = DIST / "ancient-road-audit.json"


def as_pixels(points):
    lon, lat = np.asarray(points).T
    return np.column_stack(((lon + 180) / 360 * WORLD,
        (1 - np.arcsinh(np.tan(np.radians(lat))) / pi) * WORLD / 2))


def as_coordinates(points):
    x, y = np.asarray(points).T
    return np.column_stack((x / WORLD * 360 - 180,
        np.degrees(np.arctan(np.sinh(pi * (1 - 2 * y / WORLD))))))


def sections():
    raw = BASELINE.read_text().split("const ancientRoadSections = [\n", 1)[1].split("];", 1)[0]
    return json.loads("[" + raw.strip().rstrip(",") + "]")


def bounds(a, b, padding):
    return (np.floor(np.minimum(a, b) - padding).astype(int),
            np.ceil(np.maximum(a, b) + padding).astype(int))


def download(tile):
    x, y = tile
    cached = CACHE / f"{x}-{y}.png"
    if cached.exists():
        return cached
    for attempt in range(3):
        try:
            with urlopen(f"https://cyberjapandata.gsi.go.jp/xyz/dem_png/{Z}/{x}/{y}.png", timeout=12) as response:
                content = response.read()
            break
        except HTTPError as error:
            if error.code == 404:
                return None
            if attempt == 2:
                raise
        except OSError:
            if attempt == 2:
                raise
    with NamedTemporaryFile(dir=CACHE, delete=False) as temp:
        temp.write(content)
    Path(temp.name).replace(cached)
    return cached


def tiles_for(first, last):
    return [(x,y) for x in range(first[0]//256, last[0]//256+1)
            for y in range(first[1]//256, last[1]//256+1)]


def fetch(rows):
    needed = set()
    for _, kind, _, _, points in rows:
        if kind in ("water", "alternative", "corridor"):
            continue
        points = as_pixels(points)
        for a,b in zip(points, points[1:]):
            needed.update(tiles_for(*bounds(a,b,PADDING)))
    print(f"Reading {len(needed)} DEM tiles", flush=True)
    CACHE.mkdir(exist_ok=True)
    ordered = sorted(needed)
    with ThreadPoolExecutor(max_workers=20) as pool:
        return dict(zip(ordered, pool.map(download, ordered)))

def old_roads():
    result = {}
    for name in ("old-roads.json", "old-roads-extra.json"):
        for road_id, title, paths, *_ in json.loads((DIST / name).read_text()):
            path_list = result.setdefault(road_id, (title, []))[1]
            path_list.extend(as_pixels(path) for path in paths if len(path) >= 2)
    return result


def coast_rings():
    with gzip.open(DIST / "coastline-japan.json.gz", "rt") as f:
        polygons = json.load(f)["land"]
    polygons += json.loads((DIST / "coastline-tokyo-bay.json").read_text())["land"]
    for polygon in polygons:
        rings = [as_pixels(ring) for ring in polygon]
        yield rings[0].min(axis=0), rings[0].max(axis=0), rings


def shoreline(first, last, rings):
    bitmap = Image.new("L", tuple(last-first+1), 0)
    draw = ImageDraw.Draw(bitmap)
    for low, high, polygon in rings:
        if np.any(high < first) or np.any(low > last):
            continue
        for index, ring in enumerate(polygon):
            draw.polygon([tuple(x) for x in ring-first], fill=0 if index else 1)
    return np.asarray(bitmap, dtype=bool)


def decode(path):
    if path is None:
        return np.full((256,256), np.nan)
    with Image.open(path) as picture:
        rgb = np.asarray(picture.convert("RGB"), dtype=np.int32)
    raw = rgb[...,0]*65536 + rgb[...,1]*256 + rgb[...,2]
    values = np.where(raw > 2**23, raw-2**24, raw).astype(float)/100
    values[raw == 2**23] = np.nan
    return values


class Terrain:
    def __init__(self, tiles):
        self.tiles = {tile:decode(path) for tile,path in tiles.items()}
        self.rings = list(coast_rings())

    def crop(self, first, last):
        height = np.full(tuple((last-first+1)[::-1]), np.nan)
        for x,y in tiles_for(first,last):
            tile_origin = np.array([x,y])*256
            low = np.maximum(first,tile_origin)
            high = np.minimum(last+1,tile_origin+256)
            a,b = low-first
            c,d = high-first
            e,f = low-tile_origin
            i,j = high-tile_origin
            height[b:d,a:c] = self.tiles[x,y][f:j,e:i]
        return height, shoreline(first,last,self.rings)

    def route(self, a, b):
        distance = np.linalg.norm(b-a)
        if distance < 1.3:
            return [a,b], "fine"
        pad = max(8, min(PADDING-2, int(distance*.42)))
        first,last = bounds(a,b,pad)
        height,land = self.crop(first,last)
        start,end = a-first,b-first
        x,y = np.meshgrid(np.arange(land.shape[1]),np.arange(land.shape[0]))
        # Bridge one raster cell across ordinary rivers and cartographic shoreline seams.
        near_land = distance_transform_edt(~land) <= 1
        local = np.isfinite(height)
        if not land.any():
            return [a,b], "unresolved"
        terrain = local & near_land
        if not terrain.any():
            return [a,b], "unresolved"
        samples = np.linspace(start,end,max(3,int(distance*2)+1))
        si = np.rint(samples).astype(int)
        direct_land = near_land[si[:,1],si[:,0]].all()
        heights = map_coordinates(height,[samples[:,1],samples[:,0]],order=1,prefilter=False)
        kilometers_per_pixel = 40075.0167*cos(radians(as_coordinates([a])[0,1]))/WORLD
        sample_distance = kilometers_per_pixel*1000*distance/(len(samples)-1)
        if direct_land and np.isfinite(heights).all() and np.quantile(abs(np.diff(heights)),.85) <= sample_distance*.13:
            return [a,b], "level"
        shore_cost = np.where(land,0,3)
        weights = gaussian_filter(local.astype(float),.85)
        heights = gaussian_filter(np.nan_to_num(height),.85)/np.maximum(weights,1e-6)
        ab = end-start
        fraction = np.clip(((x-start[0])*ab[0]+(y-start[1])*ab[1])/(ab @ ab),0,1)
        deviation = np.hypot(x-start[0]-fraction*ab[0],y-start[1]-fraction*ab[1])/pad
        ids = np.arange(x.size).reshape(x.shape)
        rows,cols,costs = [],[],[]
        for dx,dy in ((1,0),(0,1),(1,1),(-1,1)):
            left = (slice(0,y.shape[0]-dy),slice(max(-dx,0),x.shape[1]-max(dx,0)))
            right = (slice(dy,y.shape[0]),slice(max(dx,0),x.shape[1]-max(-dx,0)))
            step = np.hypot(dx,dy)
            slope = abs(heights[left]-heights[right])/(step*kilometers_per_pixel*1000)
            cost = step*(1+14*slope**2+1.9*(deviation[left]+deviation[right])/2+
                         (shore_cost[left]+shore_cost[right])/2)
            valid = terrain[left] & terrain[right]
            if dx and dy:
                valid &= terrain[left[0],right[1]] | terrain[right[0],left[1]]
            rows.append(ids[left][valid])
            cols.append(ids[right][valid])
            costs.append(cost[valid])
        graph = coo_matrix((np.concatenate(costs),(np.concatenate(rows),np.concatenate(cols))),
                           shape=(x.size,x.size)).tocsr()
        _,nearest = distance_transform_edt(~terrain,return_indices=True)

        def node(point):
            i,j = np.rint(point).astype(int)
            return int(ids[tuple(nearest[:,j,i])])

        source,target = node(start),node(end)
        if max(np.linalg.norm(np.array([x.flat[source],y.flat[source]])-start),
               np.linalg.norm(np.array([x.flat[target],y.flat[target]])-end)) > 5:
            return [a,b], "unresolved"
        distances,prior = dijkstra(graph,indices=source,directed=False,return_predecessors=True)
        if not np.isfinite(distances[target]) or distances[target] > distance*12:
            return [a,b], "level" if direct_land and distance < 2 else "unresolved"
        nodes = []
        while target != source:
            nodes.append([x.flat[target],y.flat[target]])
            target = prior[target]
        path = np.array([start,*reversed(nodes[:-1]),end])
        length = np.linalg.norm(np.diff(path,axis=0),axis=1).sum()
        if length > 2.4*distance:
            return [a,b], "unresolved"
        if len(path) > 2:
            path = simplify(path,.44)
        return path+first, "terrain" if len(path)>2 else "level"


def simplify(points,tolerance):
    if len(points)<3:
        return points
    a,b = points[0],points[-1]
    axis = b-a
    if not np.any(axis):
        return points
    factor = np.clip((points-a)@axis/(axis@axis),0,1)
    errors = np.linalg.norm(points-a-factor[:,None]*axis,axis=1)
    split = np.argmax(errors)
    if errors[split] <= tolerance:
        return points[[0,-1]]
    return np.concatenate((simplify(points[:split+1],tolerance)[:-1],
                           simplify(points[split:],tolerance)))


def measure(points):
    return np.r_[0,np.linalg.norm(np.diff(points,axis=0),axis=1).cumsum()]


def interpolate(points, length, samples):
    return np.column_stack([np.interp(samples,length,axis) for axis in points.T])


class LaterRoute:
    def __init__(self,title,points):
        self.title = title
        self.points = points
        self.distance = measure(points)
        self.stations = np.linspace(0,self.distance[-1],int(self.distance[-1]/.33)+2)
        self.tree = cKDTree(interpolate(points,self.distance,self.stations))

    def match(self,path):
        length = measure(path)
        if length[-1] < 15:
            return None
        samples = np.linspace(0,length[-1],max(12,int(length[-1]/1.0)+2))
        offsets,indices = self.tree.query(interpolate(path,length,samples))
        # Compare the middle as well as the ends. Do not snap crossing or backtracking roads.
        if np.quantile(offsets,.85)>2.0 or max(offsets[0],offsets[-1])>2.3 or max(offsets)>3:
            return None
        reference = self.stations[indices]
        delta = np.diff(reference)
        direction = np.sign(reference[-1]-reference[0])
        if not .8*length[-1]<=abs(reference[-1]-reference[0])<=1.25*length[-1]:
            return None
        if np.sum(delta*direction < -1.0) > 0 or np.max(abs(delta))>4:
            return None
        low,high = sorted([reference[0],reference[-1]])
        inside = self.points[(self.distance>low)&(self.distance<high)]
        ends = interpolate(self.points,self.distance,[low,high])
        matched = np.vstack((ends[0],inside,ends[1]))
        if direction < 0:
            matched = matched[::-1]
        return float(np.mean(offsets)), matched


def source_exclusion(name,a,b,exceptions):
    coords = as_coordinates([a,b])
    for route, box, _ in exceptions:
        if name != route:
            continue
        low,high = np.array(box).reshape(2,2)
        if np.all(coords.max(axis=0)>=low) and np.all(coords.min(axis=0)<=high):
            return True
    return False


def protected_edges(rows,rules):
    protected = set()
    local = json.loads((ROOT/"tools/road-data/ancient-terrain.json").read_text())
    local.extend([
        {"route":"東山道","year":700,"points":[[136.44708,35.35838],[136.46938,35.36249]]},
        {"route":"東海道","year":886,"points":[[136.33083,34.90805],[136.35671,34.887357]]},
    ])
    documented = {}
    for group, method in (("documentedCorridors", "documented_overlap"),
                          ("sourceCorridors", "source_alignment")):
        for corridor in rules[group]:
            matched = False
            for row,(name,_,start,_,points) in enumerate(rows):
                if (name,start)!=(corridor["route"],corridor["year"]):
                    continue
                if corridor["from"] not in points or corridor["to"] not in points:
                    continue
                first,last = points.index(corridor["from"]),points.index(corridor["to"])
                if first >= last:
                    raise ValueError(f"Reversed source corridor: {corridor}")
                documented.update({(row,i):(method,corridor) for i in range(first,last)})
                matched = True
            if not matched:
                raise ValueError(f"Source corridor missing from route geometry: {corridor}")
    for limits in local:
        for row, (name, _, year, _, points) in enumerate(rows):
            if name != limits["route"] or year != limits["year"]:
                continue
            start,end = limits["points"][0],limits["points"][-1]
            if start in points and end in points:
                protected.update((row,i) for i in range(points.index(start),points.index(end)))
    return protected,documented


def rounded(points):
    result = []
    for lon,lat in as_coordinates(points):
        point = [round(float(lon),6),round(float(lat),6)]
        if not result or point != result[-1]:
            result.append(point)
    return result


def refine(rows, terrain, rules):
    later = {road_id:[LaterRoute(title,points) for points in paths]
             for road_id,(title,paths) in old_roads().items()}
    fixed,documented = protected_edges(rows,rules)
    output, report = [], []
    for row,(name,kind,start,fade,points) in enumerate(rows):
        route_source = rules["routeSources"].get(name,{})
        if kind in ("water","alternative","corridor"):
            output.append([name,kind,start,fade,points])
            report.append({"route":name,"start":start,"from":points[0],"to":points[-1],"method":kind,**route_source})
            continue
        pixels = as_pixels(points)
        roads = [road for road_id in rules["roads"].get(name,[])
                 for road in later.get(road_id,[])]
        emitted = []
        for index,(a,b) in enumerate(zip(pixels,pixels[1:])):
            shared = None
            corridor = documented.get((row,index))
            if corridor:
                method,details = corridor
                path = [a,b]
            elif (row,index) in fixed:
                path,method = [a,b],"local_source"
            else:
                path,method = terrain.route(a,b)
            if method in ("level","terrain") and not source_exclusion(name,a,b,rules["exceptions"]):
                matches = [(match[0],road.title,match[1]) for road in roads
                           if (match:=road.match(np.asarray(path))) is not None]
                if matches:
                    _,road_name,shared = min(matches,key=lambda match:match[0])
            def emit(label,coords):
                if len(coords)<2:
                    return
                if emitted and emitted[-1][1]==label and emitted[-1][4][-1]==coords[0]:
                    emitted[-1][4].extend(coords[1:])
                else:
                    emitted.append([name,label,start,fade,coords])
            if shared is None:
                coords = rounded(path)
                coords[0],coords[-1] = points[index],points[index+1]
                label = {"unresolved":"uncertain","documented_overlap":"overlap","source_alignment":"source"}.get(method,"inferred")
                emit(label,coords)
            else:
                positions = rounded(shared)
                emit("inferred",[points[index],positions[0]] if points[index]!=positions[0] else [])
                emit("overlap",positions)
                emit("inferred",[positions[-1],points[index+1]] if positions[-1]!=points[index+1] else [])
                method = "overlap_candidate"
            evidence = {"route":name,"start":start,"from":points[index],"to":points[index+1],
                        "method":method,**route_source}
            if corridor:
                evidence.update({k:details[k] for k in ("laterRoad","source","basis") if k in details})
            if shared is not None:
                evidence["laterRoad"] = road_name
                evidence["overlap"] = [positions[0],positions[-1]]
            report.append(evidence)
        output.extend(emitted)
    return output,report


def audit_sites(output, year):
    # A geometric diagnostic only. A station compound may stand beside the
    # road, and a nearby line can belong to an unrelated route.
    names, starts, ends = [], [], []
    for name,kind,start,fade,points in output:
        if kind in ("water","corridor","uncertain") or year < start or (fade is not None and year >= fade):
            continue
        for a,b in zip(points,points[1:]):
            names.append(name)
            starts.append(a)
            ends.append(b)
    starts,ends = np.array(starts),np.array(ends)
    raw = BASELINE.read_text().split("const ancientRoadSites = [",1)[1].split("];",1)[0]
    sites = json.loads("["+raw.strip().rstrip(",")+"]")
    audit = []
    for name,point,kind,start,end in sites:
        if year < start or (end is not None and year >= end):
            continue
        scale = np.array([cos(radians(point[1])),1]) * 111195
        vector = (ends-starts)*scale
        origin = (np.array(point)-starts)*scale
        denominator = np.sum(vector*vector,axis=1)
        fraction = np.divide(np.sum(origin*vector,axis=1),denominator,
                             out=np.zeros_like(denominator),where=denominator>0)
        delta = origin-np.clip(fraction,0,1)[:,None]*vector
        distance = np.linalg.norm(delta,axis=1)
        i = int(np.argmin(distance))
        audit.append({"name":name,"kind":kind,"coordinate":point,"nearestLine":names[i],
                      "distanceMeters":round(float(distance[i]))})
    return audit


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fetch",action="store_true",help="only cache the necessary elevation tiles")
    parser.add_argument("--write",action="store_true",help="update the generated map data and evidence")
    args = parser.parse_args()
    rows = sections()
    tiles = fetch(rows)
    if args.fetch:
        return
    rules = json.loads(RULES.read_text())
    output,report = refine(rows,Terrain(tiles),rules)
    print(dict(Counter(record["method"] for record in report)))
    if args.write:
        packed = [json.dumps(row,ensure_ascii=False,separators=(",",":")) for row in output]
        OUTPUT.write_text("// Generated by tools/refine-ancient-network.py. See ancient-road-sources.md.\n"
                          +"const ancientRefinedSections = [\n  "+",\n  ".join(packed)+"\n];\n")
        sites = audit_sites(output,927)
        records = lambda rows: ",\n".join(json.dumps(row,ensure_ascii=False,separators=(",",":")) for row in rows)
        AUDIT.write_text('{"segments":[\n'+records(report)+'\n],"siteAudit":{"year":927,"sites":[\n'
                         +records(sites)+'\n]}}\n')


if __name__=="__main__":
    main()
