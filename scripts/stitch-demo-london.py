#!/usr/bin/env python3
# Composites the viewport frames captured by capture-demo-london.mjs into
# the final tall screenshot. Frames are pasted in scroll order, later
# frames painted over earlier ones in any overlap - later means "scrolled
# further", which for these scroll-driven reveal effects is also the more
# fully-revealed state, so overlap should prefer it anyway.
import json
import os
import subprocess
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRAMES_DIR = os.path.join(ROOT, ".capture-frames")
OUT_DIR = os.path.join(ROOT, "public", "showcase")

with open(os.path.join(FRAMES_DIR, "manifest.json")) as f:
    manifest = json.load(f)

first = Image.open(manifest[0]["file"])
width, vh = first.size
total_height = manifest[-1]["y"] + vh

canvas = Image.new("RGB", (width, total_height), "white")
for entry in manifest:
    frame = Image.open(entry["file"]).convert("RGB")
    canvas.paste(frame, (0, entry["y"]))

png_path = os.path.join(FRAMES_DIR, "stitched.png")
canvas.save(png_path)
print(f"stitched {len(manifest)} frames -> {width}x{total_height}")

webp_path = os.path.join(OUT_DIR, "demo-blue-uk.webp")  # demo-london's showcase image, renamed to match its "blue" theme
subprocess.run(["cwebp", "-q", "85", png_path, "-o", webp_path], check=True)
print(f"saved {webp_path}")
