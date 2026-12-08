"""Build atlas land polygons from OSM land polygons and MLIT N03 prefecture ZIPs.

Convert the OSM shapefile to EPSG:4326 GeoJSON with ogr2ogr first.
Usage: python tools/build-coastline.py osm.geojson 12.zip 13.zip 14.zip
"""
import gzip
import json
import sys
import zipfile
from pathlib import Path

from shapely import box, make_valid, union_all
from shapely.geometry import Point, shape

OUTPUT = Path(__file__).resolve().parents[1] / 'dist'
JAPAN = box(122, 23, 154, 47)
TOKYO_BAY = box(139.55, 35.24, 140.19, 35.71)
TOKYO_SOURCE = 'https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2025.html'
DATES = 'https://www.kankyo.metro.tokyo.lg.jp/inquiry/faq/resource/chubou/rekishi/answer_01_04/'
AREAS = [
    ('wakasu', '若洲（15号地）', (139.83315, 35.62303), 1965, 1974),
    ('central-breakwater-inner', '中央防波堤内側', (139.80168, 35.60269), 1973, 1986),
    ('central-breakwater-outer', '中央防波堤外側', (139.81162, 35.59288), 1977, None),
]


def polygons(geometry):
    if geometry.is_empty:
        return
    if geometry.geom_type == 'Polygon':
        yield geometry
    else:
        for part in getattr(geometry, 'geoms', ()):
            yield from polygons(part)


def rings(geometry, tolerance, minimum_area):
    for polygon in polygons(geometry.simplify(tolerance, preserve_topology=True)):
        if polygon.area < minimum_area:
            continue
        yield [[[round(x, 5), round(y, 5)] for x, y in ring.coords]
               for ring in (polygon.exterior, *polygon.interiors)]


def save(name, data):
    content = (json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n').encode()
    if name.endswith('.gz'):
        (OUTPUT / name).write_bytes(gzip.compress(content, mtime=0))
    else:
        (OUTPUT / name).write_bytes(content)


def main(osm_path, prefectures):
    osm = json.loads(Path(osm_path).read_text())
    nationwide = []
    for feature in osm['features']:
        geometry = make_valid(shape(feature['geometry']))
        nationwide.extend(rings(geometry.intersection(JAPAN).difference(TOKYO_BAY), .00065, .000001))
    save('coastline-japan.json.gz', {'source': 'https://osmdata.openstreetmap.de/data/land-polygons.html',
                                 'license': 'ODbL', 'land': nationwide})

    local = []
    for path in prefectures:
        with zipfile.ZipFile(path) as archive:
            name = next(name for name in archive.namelist() if name.endswith('.geojson'))
            data = json.loads(archive.read(name))
        for feature in data['features']:
            geometry = shape(feature['geometry'])
            if geometry.intersects(TOKYO_BAY):
                local.extend(polygons(make_valid(geometry).intersection(TOKYO_BAY)))

    land = list(polygons(union_all(local)))
    reclamation = []
    for identifier, name, seed, start, end in AREAS:
        candidates = [part for part in land if part.covers(Point(seed))]
        if len(candidates) != 1 or candidates[0].area > .002:
            raise ValueError(f'Expected an individual island polygon for {name}')
        polygon = candidates[0]
        land.remove(polygon)
        reclamation.append(dict(id=identifier, name=name, startYear=start, endYear=end,
                                dateBasis='廃棄物埋立期間（年度）', source=DATES,
                                geometryBasis='現況の島の外形。事業区域の測量境界とは異なる。',
                                land=list(rings(polygon, .00012, 0))))

    save('coastline-tokyo-bay.json', dict(source=TOKYO_SOURCE, observedYear=2025,
                                        bounds=TOKYO_BAY.bounds, reclamation=reclamation,
                                        land=[item for part in land for item in rings(part, .00012, .00000015)]))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
