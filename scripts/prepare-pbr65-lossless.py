#!/usr/bin/env python3
"""Generate non-destructive, pixel-exact WebP candidates for approved PBR65 PNGs.
Run from repository root with Pillow (WebP support). No runtime manifest changes.
"""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image, features

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "src/games/andromedas-edge/art"
MANIFEST = ART.parent / "pbr65-assets.mjs"

def git_blob(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()

def candidate(src, dst, row):
    data = src.read_bytes()
    if git_blob(data) != row["bakeBlob"]:
        raise ValueError(f"approved source hash mismatch: {src.name}")
    with Image.open(src) as im:
        rgba = im.convert("RGBA")
        if rgba.size != (row["width"], row["height"]):
            raise ValueError(f"source size mismatch: {src.name}")
        # Preserve hidden RGB below zero alpha as well as all visible pixels.
        # exact=True requires a Pillow build with lossless WebP support.
        options = {"lossless": True, "quality": 100, "method": 6, "exact": True}
        for key in ("icc_profile", "exif", "xmp"):
            if im.info.get(key):
                options[key] = im.info[key]
        rgba.save(dst, format="WEBP", **options)
        with Image.open(dst) as out:
            if out.size != rgba.size or out.convert("RGBA").tobytes() != rgba.tobytes():
                dst.unlink(missing_ok=True)
                raise ValueError(f"RGBA mismatch: {src.name}")
            if out.info.get("icc_profile") != im.info.get("icc_profile"):
                dst.unlink(missing_ok=True)
                raise ValueError(f"ICC mismatch: {src.name}")
    encoded = dst.read_bytes()
    if len(encoded) >= len(data):
        dst.unlink(missing_ok=True)
        return {"asset": row["asset"], "sourceBytes": len(data), "candidateBytes": len(encoded), "accepted": False, "reason": "no encoded size improvement"}
    return {"asset": row["asset"], "sourceFile": src.name, "sourceBlob": row["bakeBlob"],
            "candidateFile": dst.name, "candidateBlob": git_blob(encoded), "sourceBytes": len(data),
            "candidateBytes": len(encoded), "width": row["width"], "height": row["height"],
            "rgbaExact": True, "accepted": True}

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--out", required=True, type=Path, help="empty candidate directory outside approved art")
    args = p.parse_args()
    out = args.out.resolve()
    if out == ART.resolve() or ART.resolve() in out.parents:
        p.error("candidate directory must not be inside approved art")
    if out.exists() and any(out.iterdir()):
        p.error("candidate directory must be empty")
    out.mkdir(parents=True, exist_ok=True)
    if not features.check("webp"):
        raise RuntimeError("Pillow lacks WebP support")
    raw = MANIFEST.read_text(encoding="utf-8")
    start = raw.index("Object.freeze(") + len("Object.freeze(")
    rows, _ = json.JSONDecoder().raw_decode(raw[start:].lstrip())
    if len(rows) != 19 or len({r["asset"] for r in rows}) != 19:
        raise ValueError("expected 19 distinct approved assets")
    report = []
    for row in rows:
        src = ART / row["file"]
        dst = out / (src.stem + ".webp")
        report.append(candidate(src, dst, row))
    total = sum(r["sourceBytes"] for r in report)
    selected = sum(r["candidateBytes"] if r["accepted"] else r["sourceBytes"] for r in report)
    summary = {"sourceBytes": total, "selectedBytes": selected, "savedBytes": total-selected,
               "runtimeConnected": False, "items": report}
    (out / "report.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({k:v for k,v in summary.items() if k != "items"}, indent=2))

if __name__ == "__main__":
    main()
