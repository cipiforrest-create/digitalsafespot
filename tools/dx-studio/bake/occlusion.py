"""python3 occlusion.py <work dir> <product id>  Needs `pip install bpy numpy`.
Casts rays from every vertex in four opening stages and writes ../light/<id>.bin."""
import sys
from math import cos, sin, sqrt
from pathlib import Path

import bpy  # noqa: F401  (makes Blender's mathutils importable)
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

work, k = Path(sys.argv[1]), sys.argv[2]
RAYS, GLASS = 56, 28
reach = .62 if k in '57' else .42
dirs = [(cos(i * 2.4) * sqrt(1 - (i + .5) / RAYS), sin(i * 2.4) * sqrt(1 - (i + .5) / RAYS), sqrt((i + .5) / RAYS)) for i in range(RAYS)]
index = np.fromfile(work / f'{k}.i', '<u4').reshape(-1, 3).astype('int32')
baked = b''
for stage in range(4):
    v = np.fromfile(work / f'{k}-{stage}.v', '<f4').reshape(-1, 11)
    tri = index.copy()
    a, b, c = v[:, :3][tri.T]
    face = np.cross(b - a, c - a)
    back = np.sum(face * v[tri[:, 0], 3:6], axis=1) < 0
    tri[back] = tri[back, ::-1]
    # Slivers and the clear crystal do not shade anything.
    tri = tri[np.linalg.norm(face, axis=1) > 1e-10]
    tri = tri[v[tri[:, 0], 9] != GLASS]
    tree = BVHTree.FromPolygons(v[:, :3].tolist(), tri.tolist(), all_triangles=True)
    seen, values = {}, bytearray()
    for row in v:
        key = row[:6].tobytes()
        if key not in seen:
            n = Vector(row[3:6])
            u = n.orthogonal().normalized()
            w = n.cross(u)
            p = Vector(row[:3]) + n * .003
            shade = 0
            for x, y, z in dirs:
                hit = tree.ray_cast(p, u * x + w * y + n * z, reach)[3]
                if hit is not None:
                    shade += (1 - hit / reach) ** .7
            seen[key] = round(255 - 228 * shade / RAYS)
        values.append(seen[key])
    baked += bytes(values)
(Path(__file__).resolve().parent.parent / 'light' / f'{k}.bin').write_bytes(baked)
print(k, len(baked), 'bytes')
