"""Refine selected historical corridors offline using GSI DEM10B and documented anchors.

Requires NumPy and SciPy. Run without --write to compare the current and generated
alignments. Downloaded elevation tiles are cached outside the repository.
"""

import argparse
from concurrent.futures import ThreadPoolExecutor
import json
from math import asinh, atan, cos, degrees, pi, radians, sinh, tan
from pathlib import Path
from tempfile import NamedTemporaryFile, gettempdir
from urllib.request import urlopen

import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra

ROOT = Path(__file__).resolve().parents[1]
TILES_PER_SIDE = 2**14
WORLD_PIXELS = 256 * TILES_PER_SIDE
STEP = 4  # GSI tiles are sampled at roughly 8 m in these corridors.
CACHE = Path(gettempdir()) / "ancient-roads-gsi-dem10b"
ANCHORS = ROOT / "tools/road-data/ancient-terrain.json"
NETWORK = ROOT / "dist/ancient-road-network.js"


def pixel(point):
    lon, lat = point
    return np.array([(lon + 180) / 360 * WORLD_PIXELS,
                     (1 - asinh(tan(radians(lat))) / pi) * WORLD_PIXELS / 2])


def coordinates(point):
    x, y = point
    return [round(x / WORLD_PIXELS * 360 - 180, 5),
            round(degrees(atan(sinh(pi * (1 - 2 * y / WORLD_PIXELS)))), 5)]


def read_tile(tile):
    x, y = tile
    path = CACHE / f"{x}-{y}.txt"
    if not path.exists():
        url = f"https://cyberjapandata.gsi.go.jp/xyz/dem/14/{x}/{y}.txt"
        for attempt in range(3):
            try:
                with urlopen(url, timeout=12) as response:
                    content = response.read()
                with NamedTemporaryFile(dir=CACHE, delete=False) as temporary:
                    temporary.write(content)
                Path(temporary.name).replace(path)
                break
            except OSError:
                if attempt == 2:
                    raise
    height = np.genfromtxt(path, delimiter=",", missing_values="e")
    if height.shape != (256, 256):
        raise ValueError(f"Unexpected elevation tile dimensions: {path}")
    return x, y, height


class Terrain:
    def __init__(self, points, margin):
        bounds = np.array([pixel(point) for point in points])
        first = np.floor((bounds.min(axis=0) - margin) / 256).astype(int)
        last = np.floor((bounds.max(axis=0) + margin) / 256).astype(int)
        tiles = [(x, y) for x in range(first[0], last[0] + 1)
                 for y in range(first[1], last[1] + 1)]
        self.origin = first * 256
        self.meters_per_pixel = 40075016.7 * cos(radians(np.mean([p[1] for p in points]))) / WORLD_PIXELS
        height = np.full(tuple((last - first + 1)[::-1] * 256), np.nan)
        with ThreadPoolExecutor(max_workers=8) as pool:
            for x, y, values in pool.map(read_tile, tiles):
                a, b = (np.array([x, y]) - first) * 256
                height[b:b+256, a:a+256] = values
        valid = np.isfinite(height)
        weights = gaussian_filter(valid.astype(float), 1.65)
        mean = gaussian_filter(np.nan_to_num(height), 1.65)
        self.height = np.where(valid, mean / np.maximum(weights, 1e-6), np.nan)

    def trace(self, start, end, radius):
        a, b = np.array([pixel(p) - self.origin for p in (start, end)])
        limit = radius / self.meters_per_pixel
        first = (np.floor((np.minimum(a, b) - limit) / STEP) * STEP).astype(int)
        last = (np.ceil((np.maximum(a, b) + limit) / STEP) * STEP).astype(int)
        xs, ys = [np.arange(lo, hi + 1, STEP) for lo, hi in zip(first, last)]
        x, y = np.meshgrid(xs, ys)
        z = self.height[y, x]
        ab = b - a
        ratio = np.clip(((x - a[0]) * ab[0] + (y - a[1]) * ab[1]) / (ab @ ab), 0, 1)
        offset = np.hypot(x - a[0] - ratio * ab[0], y - a[1] - ratio * ab[1]) / limit
        ids = np.arange(x.size).reshape(x.shape)
        rows, cols, costs = [], [], []
        for dx, dy in [(1,0), (0,1), (1,1), (-1,1), (2,1), (1,2), (-2,1), (-1,2)]:
            left = (slice(max(-dy, 0), y.shape[0] - max(dy, 0)),
                    slice(max(-dx, 0), x.shape[1] - max(dx, 0)))
            right = (slice(max(dy, 0), y.shape[0] - max(-dy, 0)),
                     slice(max(dx, 0), x.shape[1] - max(-dx, 0)))
            walk = STEP * np.hypot(dx, dy) * self.meters_per_pixel
            # Sample the link midpoint to avoid jumping over narrow DEM gaps and cliffs.
            middle = map_coordinates(self.height,
                [(y[left]+y[right])/2, (x[left]+x[right])/2], order=1, prefilter=False)
            slope = 2 * np.maximum(abs(z[left]-middle), abs(middle-z[right])) / walk
            deviation = (offset[left] + offset[right]) / 2
            cost = walk * (1 + 10*slope**2 + 1.7*deviation**2)
            mask = np.isfinite(cost) & (offset[left] <= 1) & (offset[right] <= 1)
            rows.append(ids[left][mask])
            cols.append(ids[right][mask])
            costs.append(cost[mask])
        graph = coo_matrix((np.concatenate(costs), (np.concatenate(rows), np.concatenate(cols))),
                           shape=(x.size, x.size)).tocsr()

        def index(p):
            i, j = np.rint((p - first) / STEP).astype(int)
            return int(ids[j, i])

        source, target = index(a), index(b)
        distance, previous = dijkstra(graph, indices=source, directed=False, return_predecessors=True)
        if not np.isfinite(distance[target]):
            raise ValueError(f"No route with complete terrain coverage: {start} to {end}")
        nodes = []
        while target != source:
            nodes.append([x.flat[target], y.flat[target]])
            target = previous[target]
        curve = np.array([a, *reversed(nodes[1:]), b])
        # Output a small static polyline while keeping the exact control points.
        path = [coordinates(p + self.origin) for p in simplify(curve, 1.55)]
        return [start, *path[1:-1], end]

    def stats(self, points):
        vertices = np.array([pixel(point) - self.origin for point in points])
        distances = np.hypot(*(np.diff(vertices, axis=0).T)) * self.meters_per_pixel
        lengths = np.r_[0, distances.cumsum()]
        samples = np.linspace(0, lengths[-1], int(lengths[-1] / 40) + 2)
        x, y = [np.interp(samples, lengths, axis) for axis in vertices.T]
        elevation = map_coordinates(self.height, [y,x], order=1, prefilter=False)
        grades = abs(np.diff(elevation) / np.diff(samples))
        return (round(float(lengths[-1]) / 1000, 2), round(float(np.nanpercentile(grades, 90)) * 100, 1),
                round(np.nansum(abs(np.diff(elevation)))))


def simplify(points, tolerance):
    if len(points) < 3:
        return points
    start, end = points[0], points[-1]
    axis = end - start
    projected = np.clip(((points - start) @ axis) / (axis @ axis), 0, 1)
    errors = np.linalg.norm(points - start - projected[:, None] * axis, axis=1)
    split = np.argmax(errors)
    if errors[split] <= tolerance:
        return points[[0, -1]]
    return np.concatenate((simplify(points[:split+1], tolerance)[:-1],
                           simplify(points[split:], tolerance)))


def apply_corrections(sections, configs):
    for config in configs:
        name, start_year = config["route"], config["year"]
        points = next(row[4] for row in sections if row[0] == name and row[2] == start_year)
        start, end = config["points"][0], config["points"][-1]
        first, last = points.index(start), points.index(end)
        prior = points[first:last+1]
        anchors = config["points"]
        radius = config["radius"]
        terrain = Terrain(prior + anchors, margin=int(radius / 7) + STEP * 2)
        trace = [anchors[0]]
        for a, b in zip(anchors, anchors[1:]):
            trace.extend(terrain.trace(a,b,radius)[1:])
        print(config["name"], "(km, slope p90 %, relief m)", terrain.stats(prior), "->", terrain.stats(trace))
        points[first:last+1] = trace


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="update the route vertices")
    arguments = parser.parse_args()
    CACHE.mkdir(exist_ok=True)
    source = NETWORK.read_text()
    heading, rest = source.split("const ancientRoadSections = [\n", 1)
    rows, ending = rest.split("];", 1)
    original_rows = rows.splitlines(keepends=True)
    original_sections = [json.loads(row.strip().rstrip(",")) for row in original_rows]
    sections = [json.loads(row.strip().rstrip(",")) for row in original_rows]
    apply_corrections(sections, json.loads(ANCHORS.read_text()))
    if arguments.write:
        updated_rows = []
        for original_row, original, section in zip(original_rows, original_sections, sections):
            if original == section:
                updated_rows.append(original_row)
            else:
                updated_rows.append("  " + json.dumps(section, ensure_ascii=False, separators=(",", ":")) + ",\n")
        NETWORK.write_text(heading + "const ancientRoadSections = [\n" + "".join(updated_rows) + "];" + ending)



if __name__ == "__main__":
    main()
