# Nova Tech brand kit

Everything needed to make Nova Tech Consulting Group materials.

| File / folder | What it is |
|---|---|
| `Nova_Tech_Brand_Guidelines.pdf` | The brand guide. Start here. |
| `Nova_Tech_Slide_Template.pptx` | PowerPoint template: 17 example slides and 11 layouts (New Slide menu). Duplicate a slide and replace the text. |
| `Nova_Tech_Popup_Banner_33.5x80.pdf` | Print-ready 33.5 × 80 in retractable pop-up banner (all vector, fonts embedded). `_PRINT_150dpi.jpg` is the same design as a full-resolution image for printers that want a JPG; `_preview_LOWRES.png` is for sharing only, never print. |
| `Nova_Tech_Flag_61x38.pdf` | Print-ready 61 × 38 in flag: the logo large across the top, faint orbit rings, and the Detroit skyline on the river along the bottom (all vector). `_PRINT_150dpi.jpg` is the same design as a full-resolution image for printers that want a JPG; `_preview_LOWRES.png` is for sharing only, never print. |
| `website/` | Local draft of the Nova website (static HTML/CSS/JS: home, for clients, for students, about & team). Run `node website/tools/serve.js` and open http://localhost:5173. See `website/README.md` for placeholders to fill in. |
| `logos/` | Logo files. `Nova_Tech_Logo` = full lockup, `Wordmark` = no descriptor or endorsement, `_Reversed` = for navy backgrounds. `_Original.webp` is the supplied artwork. The `.svg` versions are traced vectors for large print. |
| `fonts/` | Manrope (headings) and Inter (body). Install these before editing the template. They are embedded in the .pptx, so they show correctly for viewers without them. |
| `source/` | Editable sources, only needed to change the guide or the slide artwork. |

## Brand rules at a glance

- **Colors:**
  - Nova Navy `#021835` and Orbit Gold `#F9BA02` are primary.
  - Signal Blue `#245A91` is the support color.
  - White is the default background.
  - Cloud `#EAF0F6` is for outlines, dividers and accents only, never a fill or background. Cards and panels are white (or navy) with a Cloud outline.
- **Gold:** never use gold text on white.
- **Type:** headings are Manrope, body is Inter (Arial fallback). Use sentence case.
- **Logo:** use the logo files, never retype the lettering. Use the Nova Star alone only for small formats such as icons and favicons.
- **Visual motif:** tilted orbit rings with a single gold arc, over a faint code texture: sparse binary and hex tokens (`01`, `0x3F`, `</>`) in a monospace face, fading out from the rings. The code is the tech cue and stays subtle, as background texture only.

## Editing the sources

- **Brand guide:** edit `source/brand-guide/brand-guide.html`, then print it to PDF with Chrome:
  ```
  chrome --headless=new --no-pdf-header-footer --virtual-time-budget=8000 --print-to-pdf=Nova_Tech_Brand_Guidelines.pdf source/brand-guide/brand-guide.html
  ```
- **Slide template:**
  - The `.pptx` itself is the source of truth. Edit it in PowerPoint, or script it through python-pptx or PowerPoint COM.
  - Layout backgrounds are the PNGs in `source/slide-art/assets/`.
  - To change the artwork, run `npm install` and then `npm run build` in `source/slide-art/`. After that, re-apply the PNG to the layout background (Slide Master → Format Background → Picture).
- **Pop-up banner:** the layout and the Detroit skyline art are in `source/banner/build.js`. Edit it, then in that folder run `node build.js` and `render.ps1` to re-print the PDF. The core values use the `orbit` treatment; the other treatments in `banner-options/` can be rebuilt with `node build.js <rules|cards|pills|band|numbered|compass|outline>`. The Instagram and website lines are placeholders to fill in before printing. `vectorize_logo.py` re-traces the vector logo from the PNG.
- **Flag:** edit `source/flag/build.js` (it reuses the banner's vector logo and the shared skyline in `source/shared/detroit-skyline.js`), then run `node build.js` and `render.ps1` in that folder.
- **Tools:**
  - `source/tools/export.ps1 -Src deck.pptx -OutDir out/` renders every slide to PNG through PowerPoint.
  - `source/tools/dump.py deck.pptx out.json` writes a readable JSON summary of layouts, shapes, text and notes, which is useful for diffing two versions.
