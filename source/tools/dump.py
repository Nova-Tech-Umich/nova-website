"""Semantic dump of a deck: layouts (background + objects) and slides (layout, shapes, text, notes)."""
import sys, json
from pptx import Presentation
from pptx.util import Emu

def r(v):
    return None if v is None else round(Emu(v).inches, 2)

def fill_of(sh):
    try:
        f = sh.fill
        if f.type is None:
            return None
        if f.type == 1:  # solid
            c = f.fore_color
            return "solid:" + (str(c.rgb) if c.type == 1 else f"theme:{c.theme_color}")
        return f"type{f.type}"
    except Exception:
        return None

def text_of(sh):
    if not sh.has_text_frame:
        return None
    out = []
    for p in sh.text_frame.paragraphs:
        runs = []
        for rn in p.runs:
            f = rn.font
            col = None
            try:
                col = str(f.color.rgb) if f.color and f.color.type == 1 else (f"theme:{f.color.theme_color}" if f.color and f.color.type else None)
            except Exception:
                pass
            runs.append({"t": rn.text, "sz": f.size.pt if f.size else None, "b": f.bold, "col": col, "font": f.name})
        out.append({"align": str(p.alignment) if p.alignment else None, "runs": runs})
    return out

def shape_info(sh):
    d = {"name": sh.name, "type": str(sh.shape_type), "x": r(sh.left), "y": r(sh.top), "w": r(sh.width), "h": r(sh.height)}
    if sh.is_placeholder:
        d["ph"] = f"{sh.placeholder_format.type}#{sh.placeholder_format.idx}"
    d["fill"] = fill_of(sh)
    t = text_of(sh)
    if t is not None:
        d["text"] = t
    if sh.shape_type == 13:
        d["img"] = sh.image.sha1[:10]
    if sh.has_chart if hasattr(sh, "has_chart") else False:
        ch = sh.chart
        d["chart"] = [{"name": s.name, "vals": list(s.values)} for s in ch.plots[0].series]
        d["cats"] = list(ch.plots[0].categories)
    if sh.has_table if hasattr(sh, "has_table") else False:
        d["table"] = [[c.text for c in row.cells] for row in sh.table.rows]
    return d

def bg_of(obj):
    el = obj._element.cSld
    bg = el.bg
    if bg is None:
        return None
    from lxml import etree
    s = etree.tostring(bg).decode()
    if "blipFill" in s:
        rid = s.split('r:embed="')[1].split('"')[0]
        part = obj.part.related_part(rid)
        import hashlib
        return "image:" + hashlib.sha1(part.blob).hexdigest()[:10]
    return s[:300]

p = Presentation(sys.argv[1])
out = {"master_bg": bg_of(p.slide_master), "layouts": [], "slides": []}
for lo in p.slide_layouts:
    out["layouts"].append({"name": lo.name, "bg": bg_of(lo), "shapes": [shape_info(s) for s in lo.shapes]})
for i, s in enumerate(p.slides, 1):
    out["slides"].append({"n": i, "layout": s.slide_layout.name, "bg": bg_of(s),
                          "shapes": [shape_info(x) for x in s.shapes],
                          "notes": s.notes_slide.notes_text_frame.text if s.has_notes_slide else None})
json.dump(out, open(sys.argv[2], "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print("slides", len(out["slides"]), "layouts", len(out["layouts"]))
