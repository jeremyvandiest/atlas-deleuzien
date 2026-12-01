#!/usr/bin/env python3
"""Export the 105 Artaud SVGs from the versioned library, without overwriting existing files."""
import argparse
import json
from pathlib import Path
import re
import hashlib
import xml.etree.ElementTree as ET

def export(source, output):
    data = json.loads(source.read_text(encoding="utf-8"))
    cards = data["cards"]
    expected = {f"AR-M{i:02d}" for i in range(1, 106)}
    if len(cards) != 105 or {card["id"] for card in cards} != expected:
        raise ValueError("Incomplete or duplicate register")
    files = []
    for card in cards:
        name = card["id"].lower() + ".svg"
        raw = card["svg"].encode("utf-8")
        root = ET.fromstring(raw)
        if root.tag != "{http://www.w3.org/2000/svg}svg":
            raise ValueError("Invalid SVG: " + name)
        ids = [e.attrib["id"] for e in root.iter() if "id" in e.attrib]
        if len(set(ids)) != len(ids):
            raise ValueError("Duplicate SVG ID: " + name)
        if any(ref not in ids for ref in re.findall(r"url\(#([^)]+)\)", card["svg"])):
            raise ValueError("Missing SVG reference: " + name)
        files.append((name, raw))
    output.mkdir(parents=True, exist_ok=True)
    for name, raw in files:
        dest = output / name
        if dest.exists() and dest.read_bytes() != raw:
            raise FileExistsError(str(dest))
    manifest_path = output / "sha256.json"
    manifest = json.dumps({name: hashlib.sha256(raw).hexdigest() for name, raw in files}, indent=2) + "\n"
    if manifest_path.exists() and manifest_path.read_text(encoding="utf-8") != manifest:
        raise FileExistsError(str(manifest_path))
    for name, raw in files:
        dest = output / name
        if not dest.exists():
            dest.write_bytes(raw)
    if not manifest_path.exists():
        manifest_path.write_text(manifest, encoding="utf-8")
    print(f"{len(files)} SVG verified and available in {output}")

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("source", type=Path)
    p.add_argument("output", type=Path)
    args = p.parse_args()
    export(args.source, args.output)
