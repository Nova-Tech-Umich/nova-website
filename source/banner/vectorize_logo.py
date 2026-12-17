"""Traces the raster Nova Tech logo into clean single-color vector layers (navy/white text, gold orbit)
so the logo stays sharp at banner size. Writes logo-light.svg (navy + gold) and logo-dark.svg (white + gold)."""
import re, vtracer
import numpy as np
from PIL import Image, ImageFilter

SRC = "../../logos/Nova_Tech_Logo.png"
SCALE = 4
im = Image.open(SRC).convert("RGBA")
w, h = im.size
big = im.resize((w * SCALE, h * SCALE), Image.LANCZOS)
a = np.asarray(big).astype(np.int32)
r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
gold = (al > 128) & (r > 150) & (g > 90) & (b < 120) & (r - b > 90)
ink = (al > 128) & ~gold

def trace(mask, name):
    # blur the upscaled mask and re-threshold it, so the traced contours follow smooth curves
    # instead of the source image's pixel steps
    m = Image.fromarray(np.where(mask, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))
    m = m.point(lambda v: 0 if v < 128 else 255).filter(ImageFilter.MedianFilter(5))
    m.convert("RGB").save(name + ".png")
    cfg = vtracer.Config.bw()
    cfg.filter_speckle, cfg.corner_threshold, cfg.length_threshold, cfg.splice_threshold, cfg.path_precision = 16, 75, 6.0, 45, 2
    cfg.convert_file(name + ".png", name + ".svg")
    svg = open(name + ".svg", encoding="utf-8").read()
    return re.findall(r"<path[^>]*/>", svg)

layers = {"ink": trace(ink, "_ink"), "gold": trace(gold, "_gold")}
def build(ink_color, out):
    body = "".join(re.sub(r'fill="[^"]*"', f'fill="{ink_color}"', p) for p in layers["ink"])
    body += "".join(re.sub(r'fill="[^"]*"', 'fill="#F9BA02"', p) for p in layers["gold"])
    open(out, "w", encoding="utf-8").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w*SCALE} {h*SCALE}">{body}</svg>')
build("#021835", "logo-light.svg")
build("#FFFFFF", "logo-dark.svg")
print("paths ink", len(layers["ink"]), "gold", len(layers["gold"]))
