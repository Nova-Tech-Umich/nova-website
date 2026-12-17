"""Traces the raster Nova Tech wordmark (tools/Nova_Tech_Wordmark.png, a copy of the brand kit's logos/Nova_Tech_Wordmark.png) into vector files for the site header:
assets/wordmark.svg (navy + gold) and assets/wordmark-reversed.svg (white + gold). Same method as
source/banner/vectorize_logo.py."""
import os, re, tempfile, vtracer
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "Nova_Tech_Wordmark.png")
OUT = os.path.join(HERE, "..", "assets")
SCALE = 4
src = Image.open(SRC).convert("RGBA")
im = Image.new("RGBA", src.size, (255, 255, 255, 255))     # flatten onto white: transparent pixels may hold black RGB
im.alpha_composite(src)
im = im.convert("RGB")
w, h = im.size
a = np.asarray(im.resize((w * SCALE, h * SCALE), Image.LANCZOS)).astype(np.int32)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
gold = (r > 150) & (g > 90) & (b < 120) & (r - b > 90)
ink = ((r + g + b) / 3 < 110) & ~gold
tmp = tempfile.mkdtemp()

def trace(mask, name):
    m = Image.fromarray(np.where(mask, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))
    m = m.point(lambda v: 0 if v < 128 else 255).filter(ImageFilter.MedianFilter(5))
    src, dst = os.path.join(tmp, name + ".png"), os.path.join(tmp, name + ".svg")
    m.convert("RGB").save(src)
    cfg = vtracer.Config.bw()
    cfg.filter_speckle, cfg.corner_threshold, cfg.length_threshold, cfg.splice_threshold, cfg.path_precision = 16, 75, 6.0, 45, 2
    cfg.convert_file(src, dst)
    return re.findall(r"<path[^>]*/>", open(dst, encoding="utf-8").read())

layers = {"ink": trace(ink, "ink"), "gold": trace(gold, "gold")}
def build(ink_color, out):
    body = "".join(re.sub(r'fill="[^"]*"', f'fill="{ink_color}"', p) for p in layers["ink"])
    body += "".join(re.sub(r'fill="[^"]*"', 'fill="#F9BA02"', p) for p in layers["gold"])
    open(os.path.join(OUT, out), "w", encoding="utf-8").write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w*SCALE} {h*SCALE}">{body}</svg>')
build("#021835", "wordmark.svg")
build("#FFFFFF", "wordmark-reversed.svg")
print("paths ink", len(layers["ink"]), "gold", len(layers["gold"]))
