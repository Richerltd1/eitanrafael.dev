import sys
from PIL import Image, ImageOps, ImageDraw
src, out, prev = sys.argv[1], sys.argv[2], sys.argv[3]
p0 = Image.open(f"{src}/portrait-0.webp").convert("RGBA")
p2 = Image.open(f"{src}/portrait-2.webp").convert("RGBA")

def feather(im, r=4):
    w, h = im.size
    a = Image.new("L", (w, h), 0)
    px = a.load()
    for y in range(h):
        for x in range(w):
            d = min(x, y, w - 1 - x, h - 1 - y)
            px[x, y] = 255 if d >= r else int(255 * (d + 1) / (r + 1))
    im.putalpha(a)
    return im

# Closed eye: face 2's winking eye, colour-matched to face 0, mirrored for the other side.
RB = (328, 146, 384, 180)
patch = p2.crop(RB)
shift = (-6, -2, -5)
patch = Image.merge("RGBA", [ch.point(lambda v, s=s: max(0, min(255, v + s))) for ch, s in zip(patch.split()[:3], shift)] + [patch.split()[3]])
blink_r = feather(patch.copy())
blink_l = feather(ImageOps.mirror(patch.copy()))
LB = (232, 146, 288, 180)
blink_r.save(f"{out}/blink-r.png"); blink_l.save(f"{out}/blink-l.png")

# Open eyes with the pupils painted out, for the eye-follow overlay.
WHITE, PINK = (255, 251, 247, 255), (239, 200, 193, 255)
def no_pupil(box, cols):
    im = p0.crop(box).copy()
    d = im.load()
    x0, y0 = box[0], box[1]
    for x in range(cols[0], cols[1] + 1):
        for y in range(159, 176):
            d[x - x0, y - y0] = WHITE if y < 172 else PINK
    return im
EL, ER = (244, 158, 283, 177), (336, 158, 374, 177)
no_pupil(EL, (252, 270)).save(f"{out}/eyes-l.png")
no_pupil(ER, (345, 361)).save(f"{out}/eyes-r.png")

def frame(kind, dx=0, dy=0):
    im = p0.copy()
    if kind == "blink":
        im.alpha_composite(blink_r, RB[:2]); im.alpha_composite(blink_l, LB[:2])
    elif kind == "look":
        for box, cols, pw in ((EL, (253, 268), 16), (ER, (346, 360), 15)):
            e = Image.open(f"{out}/eyes-{'l' if box == EL else 'r'}.png")
            layer = e.copy(); dr = ImageDraw.Draw(layer)
            x = cols[0] - box[0] + dx; y = 159 - box[1] + dy
            dr.rectangle([x, y, x + pw - 1, y + 16], fill=(5, 1, 2, 255))
            im.alpha_composite(layer, box[:2])
    return im.crop((200, 100, 420, 220))
frames = [frame("open"), frame("blink"), frame("look", -8), frame("look", 8), frame("look", 4, -3), frame("look", -4, 3)]
sheet = Image.new("RGBA", (220 * 6 + 50, 120), (120, 120, 120, 255))
for i, f in enumerate(frames): sheet.alpha_composite(f, (i * 230, 0))
sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST).save(f"{prev}/eye-frames.png")
small = Image.new("RGBA", (620, 300), (241, 234, 219, 255))
for i, f in enumerate(frames[:3]): small.alpha_composite(f.resize((110, 60)), (i * 200 + 20, 100))
small.save(f"{prev}/eye-frames-small.png")
print("ok")
