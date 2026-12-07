"""Fills the small see-through specks inside the Character (sleeves, shirt,
hands) that show on a coloured ground. The two real gaps between the arms and
the body stay transparent."""
import sys
from collections import deque
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
T, MAX_HOLE = 200, 1500
for i in range(7):
    im = Image.open(f"{src}/portrait-{i}.webp").convert("RGBA"); w, h = im.size; px = im.load()
    seen = bytearray(w*h); fill = set()
    for sy in range(h):
        for sx in range(w):
            if seen[sy*w+sx] or px[sx, sy][3] >= T: continue
            q = deque([(sx, sy)]); seen[sy*w+sx] = 1; pts = []; border = False
            while q:
                x, y = q.popleft(); pts.append((x, y))
                if x in (0, w-1) or y in (0, h-1): border = True
                for nx, ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
                    if 0 <= nx < w and 0 <= ny < h and not seen[ny*w+nx] and px[nx, ny][3] < T:
                        seen[ny*w+nx] = 1; q.append((nx, ny))
            if not border and len(pts) < MAX_HOLE: fill.update(pts)
    # Grow the fill by one pixel to swallow the soft rim around each speck.
    rim = {(nx, ny) for (x, y) in fill for nx, ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1))
           if 0 <= nx < w and 0 <= ny < h and 0 < px[nx, ny][3] < 255}
    pending = fill | rim
    while pending:
        done = []
        for (x, y) in pending:
            cols = [px[nx, ny] for nx, ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1),(x+1,y+1),(x-1,y-1),(x+1,y-1),(x-1,y+1))
                    if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in pending and px[nx, ny][3] == 255]
            if cols: done.append(((x, y), tuple(sum(c[k] for c in cols)//len(cols) for k in range(3)) + (255,)))
        if not done: break
        for p, c in done: px[p] = c; pending.discard(p)
    im.save(f"{out}/face-{i}.webp", quality=90, alpha_quality=100, method=6)
    print(i, "filled", len(fill), "+ rim", len(rim))
