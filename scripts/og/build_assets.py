"""Build the static assets the share card (src/app/opengraph-image.tsx) reads.

Satori, the renderer behind next/og, reads TTF/OTF but not woff2, and it
cannot set a variable font's weight. So this script takes the latin woff2
files next/font downloaded into .next/static/media, pins Geist and Geist
Mono to the weights the card uses, and writes plain TTFs to src/assets/og.
It drops the GPOS (kerning) table: satori measures a word without kerning
but draws it with kerning, which leaves a visible gap after words like
"Automation". Without GPOS the measure and the drawing agree.
It also exports the Character's resting face as a PNG, since satori does
not decode webp.

Run after `npm run build` (so .next/static/media exists):
    python3 scripts/og/build_assets.py
Needs: fonttools, brotli, and node with sharp (already a dependency).
"""

import glob
import os
import subprocess
import sys

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MEDIA = os.path.join(ROOT, ".next/static/media")
OUT = os.path.join(ROOT, "src/assets/og")

# family name -> list of (output file, weight or None for static fonts)
WANTED = {
    "League Gothic": [("league-gothic.ttf", None)],
    "Geist": [("geist-500.ttf", 500)],
    "Geist Mono": [("geist-mono-500.ttf", 500)],
}


def latin_file(family):
    """The preloaded (".p.") subset is the latin one; pick the largest."""
    best = None
    for path in glob.glob(os.path.join(MEDIA, "*.p.*.woff2")):
        font = TTFont(path)
        if font["name"].getDebugName(1) != family:
            continue
        size = len(font.getBestCmap())
        if best is None or size > best[0]:
            best = (size, path)
    if best is None:
        sys.exit(f"No latin woff2 for {family} in {MEDIA}. Run `npm run build` first.")
    return best[1]


def main():
    os.makedirs(OUT, exist_ok=True)
    for family, outputs in WANTED.items():
        src = latin_file(family)
        for name, weight in outputs:
            font = TTFont(src)
            if weight is not None and "fvar" in font:
                font = instancer.instantiateVariableFont(font, {"wght": weight})
            if "GPOS" in font:
                del font["GPOS"]
            font.flavor = None
            dest = os.path.join(OUT, name)
            font.save(dest)
            print(f"{family} {weight or ''} -> {os.path.relpath(dest, ROOT)}")

    face = os.path.join(ROOT, "public/character/face-0.webp")
    dest = os.path.join(OUT, "character.png")
    subprocess.run(
        ["node", "-e", f"require('sharp')({face!r}).resize({{height: 600}}).png().toFile({dest!r})"],
        check=True,
        cwd=ROOT,
    )
    print(f"Character -> {os.path.relpath(dest, ROOT)}")


if __name__ == "__main__":
    main()
