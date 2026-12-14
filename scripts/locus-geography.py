"""Project only the public NSW locality and state geography from Locus."""
import argparse
import gzip
import hashlib
import json
from pathlib import Path

from shapely.geometry import shape, mapping


def read_gzip(path):
    blob = path.read_bytes()
    git_hash = hashlib.sha1(f"blob {len(blob)}\0".encode() + blob).hexdigest()
    return json.loads(gzip.decompress(blob)), git_hash


def dump(folder, name, payload):
    (folder / name).write_text(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("atlas", type=Path)
    parser.add_argument("states", type=Path)
    parser.add_argument("--output", type=Path, default=Path("public"))
    args = parser.parse_args()
    atlas, atlas_hash = read_gzip(args.atlas)
    states, states_hash = read_gzip(args.states)
    localities = []
    for row in atlas["localities"]:
        if str(row["s"]) != "1":
            continue
        postcodes = " ".join(str(code) for code in row["r"].get("POA", []))
        localities.append([str(row["c"]), row["n"], round(row["lat"], 5),
                           round(row["lon"], 5), postcodes])
    localities.sort(key=lambda row: row[0])
    assert localities and len({row[0] for row in localities}) == len(localities)

    state = next(f for f in states["features"] if str(f["properties"]["c"]) == "1")
    geometry = shape(state["geometry"]).simplify(0.0025, preserve_topology=True)
    assert geometry.is_valid
    # Keep geographically recognisable islands. Omit tiny slivers at overview scale.
    parts = [polygon for polygon in geometry.geoms if polygon.area >= 0.0002]
    from shapely.geometry import MultiPolygon
    outline = MultiPolygon(parts)
    assert outline.is_valid
    dump(args.output, "locus-nsw.json", {
        "version": 1, "asOf": atlas["meta"]["as_of"], "atlasBlob": atlas_hash,
        "localities": localities,
    })
    dump(args.output, "locus-nsw-outline.json", {
        "type": "Feature", "properties": {
            "name": "New South Wales", "stateBlob": states_hash,
            "source": "Locus / Australian Bureau of Statistics, ASGS Edition 4 (2026)",
            "licence": "CC BY 4.0",
        },
        "geometry": mapping(outline),
    })


if __name__ == "__main__":
    main()
