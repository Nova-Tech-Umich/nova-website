// Builds banner.html: the 33.5 x 80 in Nova Tech pop-up banner, printed to PDF with headless Chrome
// (render.ps1). All vector: the traced SVG logo, live text in Manrope and Inter, and a hand-built Detroit
// skyline (Renaissance Center at the centre) on the riverfront under the brand's gold orbit, with faint orbit rings in the sky.
const fs = require("fs");
const path = require("path");

const NAVY = "#021835", GOLD = "#F9BA02", SOFT = "#C9D6E6";
const f = (v) => v.toFixed(2);
// art units: 1 = 0.1 in on a 335 x 800 canvas; the skyline stands on y = GROUND
const { GROUND, far, near, windowFacades } = require("../shared/detroit-skyline");

// lit windows: a sparse, seeded scatter of small gold squares on the near buildings
let seed = 313;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
let windows = "";
windowFacades.forEach(([x, w, top]) => {
    for (let y = top + 6; y < GROUND - 6; y += 4.5) for (let wx = x + 2; wx < x + w - 2; wx += 3.2)
      if (rnd() < 0.09) windows += `<rect x="${f(wx)}" y="${f(y)}" width="1.1" height="1.6" fill="${GOLD}" fill-opacity="${(0.35 + rnd() * 0.5).toFixed(2)}"/>`;
  });

// ---------- the orbit: one wide tilted ring; its back passes behind the towers, the gold front in front ----------
function onRing(cx, cy, rx, ry, rot, t) {
  const a = (t * Math.PI) / 180, r = (rot * Math.PI) / 180, x = rx * Math.cos(a), y = ry * Math.sin(a);
  return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)];
}
function arc(cx, cy, rx, ry, rot, a0, a1, attrs) {
  const pts = [];
  for (let k = 0; k <= 240; k++) pts.push(onRing(cx, cy, rx, ry, rot, a0 + ((a1 - a0) * k) / 240));
  return `<path d="M${pts.map((p) => f(p[0]) + " " + f(p[1])).join(" L")}" fill="none" ${attrs}/>`;
}
// faint orbit-ring texture in the sky: two tilted ring systems, partly off the edges, with a few nodes
function ringSystem(cx, cy, s, ops, nodes) {
  let out = [[230, 62], [290, 88], [355, 118]].map(([rx, ry], i) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx * s}" ry="${ry * s}" transform="rotate(-12 ${cx} ${cy})" fill="none" stroke="#FFFFFF" stroke-opacity="${ops[i]}" stroke-width="${i ? 0.3 : 0.38}"${i === 1 ? ' stroke-dasharray="0.5 2.2" stroke-linecap="round"' : ""}/>`).join("");
  nodes.forEach(([ring, t, color]) => {
    const [rx, ry] = [[230, 62], [290, 88], [355, 118]][ring], p = onRing(cx, cy, rx * s, ry * s, -12, t);
    out += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="2.4" fill="${color}" fill-opacity="0.14"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="0.9" fill="${color}" fill-opacity="0.9"/>`;
  });
  return out;
}
const texture = ringSystem(290, 120, 0.9, [0.24, 0.17, 0.1], [[0, 205, GOLD], [2, 150, "#FFFFFF"]]) +
  ringSystem(20, 300, 0.75, [0.17, 0.13, 0.08], [[1, 330, "#FFFFFF"]]) +
  ringSystem(-30, 22, 0.6, [0.2, 0.14, 0.08], [[0, 25, GOLD], [2, 62, "#FFFFFF"]]);   // top-left corner
const O = [168, 560, 178, 46, -12];            // centre x, centre y, rx, ry, rotation
const tip = onRing(O[0], O[1], O[2], O[3], O[4], 28);

// the skyline stands on the riverfront: lifted onto a waterline, mirrored below it as a fading reflection
const WATER = 690, SCALE = 0.85;
const skyline = `<g transform="translate(0 ${WATER - GROUND})"><g transform="translate(0 ${GROUND}) scale(1 ${SCALE}) translate(0 -${GROUND})">` +
  `<path d="${far.join("")}" fill="#0B2A52"/><path d="${near.join("")}" fill="#041F42"/>${windows}</g></g>`;
let ripples = "";
for (let y = WATER + 2.5, k = 0; y < 800; y += 2.6 + k * 0.08, k++)
  for (let x = -10 + rnd() * 14; x < 345; x += 14 + rnd() * 22) {
    const len = 4 + rnd() * 14;
    ripples += `<path d="M${f(x)} ${f(y)}h${f(len)}" stroke="#9FC3EE" stroke-opacity="${(0.08 + rnd() * 0.14).toFixed(3)}" stroke-width="0.18" stroke-linecap="round"/>`;
  }

const art = `<svg class="art" viewBox="0 0 335 800" preserveAspectRatio="none">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${NAVY}"/><stop offset="0.5" stop-color="${NAVY}"/><stop offset="0.86" stop-color="#0D3260"/></linearGradient>
  <radialGradient id="dusk" cx="168" cy="${WATER - 20}" r="240" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2A64A3" stop-opacity="0.55"/><stop offset="1" stop-color="#2A64A3" stop-opacity="0"/></radialGradient>
  <linearGradient id="water" x1="0" y1="${WATER}" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#062448"/><stop offset="1" stop-color="#010F24"/></linearGradient>
  <linearGradient id="fadeG" x1="0" y1="${WATER}" x2="0" y2="${WATER + 85}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0.85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <mask id="fade" maskUnits="userSpaceOnUse" x="0" y="${WATER}" width="335" height="${800 - WATER}"><rect x="0" y="${WATER}" width="335" height="${800 - WATER}" fill="url(#fadeG)"/></mask>
</defs>
<rect width="335" height="800" fill="url(#sky)"/><rect width="335" height="800" fill="url(#dusk)"/>
${texture}
<ellipse cx="${O[0]}" cy="${O[1]}" rx="${O[2]}" ry="${O[3]}" transform="rotate(${O[4]} ${O[0]} ${O[1]})" fill="none" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="0.3"/>
${skyline}
<rect x="0" y="${WATER}" width="335" height="${800 - WATER}" fill="url(#water)"/>
<g mask="url(#fade)"><g transform="translate(0 ${2 * WATER}) scale(1 -1)">${skyline}</g></g>
${ripples}
<rect x="0" y="${WATER - 0.2}" width="335" height="0.4" fill="${GOLD}" fill-opacity="0.55"/>
${arc(O[0], O[1], O[2], O[3], O[4], 28, 178, `stroke="${GOLD}" stroke-width="1.3" stroke-linecap="round"`)}
<circle cx="${f(tip[0])}" cy="${f(tip[1])}" r="4" fill="${GOLD}" fill-opacity="0.2"/><circle cx="${f(tip[0])}" cy="${f(tip[1])}" r="1.8" fill="${GOLD}"/>
</svg>`;

const STAR = "M0,-50 C4,-14 14,-4 50,0 C14,4 4,14 0,50 C-4,14 -14,4 -50,0 C-14,-4 -4,-14 0,-50 Z";
// ---------- core values: switchable treatments (node build.js <style>) ----------
const STAR_SVG = (c) => `<svg class="st" viewBox="-50 -50 100 100"><path d="${STAR}" fill="${c}"/></svg>`;
const VALUES = ["Accessibility", "Excellence", "Community", "Growth"];
const labelCss = `.values .k { display: flex; align-items: center; gap: 0.6in; font-family: "NovaHead"; font-weight: 700; font-size: 0.62in; letter-spacing: 0.3em; text-transform: uppercase; color: ${GOLD}; }
.values .k::before, .values .k::after { content: ""; flex: 1; height: 0.025in; background: rgba(249,186,2,0.45); }`;
const label = `<div class="k">Our core values</div>`;
const VALUE_STYLES = {
  // A: gold-ruled label, two centred lines split by stars (the approved version)
  rules: { css: `.values { top: 39.4in; }\n${labelCss}
.values .v { font-family: "NovaHead"; font-weight: 700; font-size: 1.45in; line-height: 1.2; letter-spacing: -0.02em; color: #fff; margin-top: 0.45in; }
.values .v i { display: inline-block; width: 0.42in; height: 0.42in; margin: 0 0.4in; vertical-align: 0.12em; }`,
    html: `<div class="abs values">${label}<div class="v">${VALUES[0]}<i>${STAR_SVG(GOLD)}</i>${VALUES[1]}<br>${VALUES[2]}<i>${STAR_SVG(GOLD)}</i>${VALUES[3]}</div></div>` },
  // B: a 2 x 2 grid of outlined tiles, each with a gold star
  cards: { css: `.values { top: 39.2in; }\n${labelCss}
.values .g { display: grid; grid-template-columns: 1fr 1fr; gap: 0.45in; margin-top: 0.6in; }
.values .g div { display: flex; align-items: center; justify-content: center; gap: 0.4in; border: 0.03in solid rgba(201,214,230,0.3); border-radius: 0.35in; padding: 0.42in 0.3in; font-family: "NovaHead"; font-weight: 700; font-size: 1.05in; letter-spacing: -0.01em; }
.values .g i { display: block; width: 0.5in; height: 0.5in; }`,
    html: `<div class="abs values">${label}<div class="g">${VALUES.map((v) => `<div><i>${STAR_SVG(GOLD)}</i>${v}</div>`).join("")}</div></div>` },
  // C: gold-outlined pills, two per row
  pills: { css: `.values { top: 39.4in; }\n${labelCss}
.values .p { display: grid; grid-template-columns: repeat(2, auto); justify-content: center; justify-items: center; gap: 0.45in 0.5in; margin-top: 0.65in; }
.values .p div { border: 0.045in solid ${GOLD}; border-radius: 1in; padding: 0.22in 0.85in; font-family: "NovaHead"; font-weight: 700; font-size: 1.1in; letter-spacing: -0.01em; }`,
    html: `<div class="abs values">${label}<div class="p">${VALUES.map((v) => `<div>${v}</div>`).join("")}</div></div>` },
  // D: a full-width gold band with the values in navy
  band: { css: `.values { top: 39in; left: 0; right: 0; background: ${GOLD}; padding: 0.75in 2.5in 0.85in; color: ${NAVY}; }
.values .k { font-family: "NovaHead"; font-weight: 700; font-size: 0.62in; letter-spacing: 0.3em; text-transform: uppercase; }
.values .v { font-family: "NovaHead"; font-weight: 700; font-size: 1.4in; line-height: 1.2; letter-spacing: -0.02em; margin-top: 0.35in; }
.values .v i { display: inline-block; width: 0.42in; height: 0.42in; margin: 0 0.4in; vertical-align: 0.12em; }`,
    html: `<div class="abs values"><div class="k">Our core values</div><div class="v">${VALUES[0]}<i>${STAR_SVG(NAVY)}</i>${VALUES[1]}<br>${VALUES[2]}<i>${STAR_SVG(NAVY)}</i>${VALUES[3]}</div></div>` },
  // E: one editorial row of four, numbered in gold
  numbered: { css: `.values { top: 39.6in; left: 1.5in; right: 1.5in; }\n${labelCss}
.values .n { display: grid; grid-template-columns: repeat(4, 1fr); margin-top: 0.7in; }
.values .n div { font-family: "NovaHead"; font-weight: 700; font-size: 0.8in; letter-spacing: -0.01em; }
.values .n div + div { border-left: 0.02in solid rgba(201,214,230,0.22); }
.values .n b { display: block; font-size: 0.62in; color: ${GOLD}; letter-spacing: 0.1em; margin-bottom: 0.25in; }`,
    html: `<div class="abs values">${label}<div class="n">${VALUES.map((v, i) => `<div><b>0${i + 1}</b>${v}</div>`).join("")}</div></div>` },
  // F: the Nova Star as a compass, one value at each of its four points
  compass: { css: `.values { top: 38.6in; height: 8in; }
.values .star { position: absolute; left: 50%; top: 50%; width: 4.6in; height: 4.6in; transform: translate(-50%, -50%); }
.values .star::after { content: ""; position: absolute; inset: -1.6in; border-radius: 50%; background: radial-gradient(rgba(249,186,2,0.22), rgba(249,186,2,0) 65%); z-index: -1; }
.values .w { position: absolute; font-family: "NovaHead"; font-weight: 700; font-size: 1.15in; letter-spacing: -0.01em; white-space: nowrap; }
.values .n { left: 50%; top: 0; transform: translateX(-50%); }
.values .s { left: 50%; bottom: 0; transform: translateX(-50%); }
.values .e { left: calc(50% + 2.75in); top: 50%; transform: translateY(-50%); }
.values .west { right: calc(50% + 2.75in); top: 50%; transform: translateY(-50%); }`,
    html: `<div class="abs values"><div class="star">${STAR_SVG(GOLD)}</div><div class="w n">${VALUES[1]}</div><div class="w west">${VALUES[0]}</div><div class="w e">${VALUES[2]}</div><div class="w s">${VALUES[3]}</div></div>` },
  // G: big editorial type, alternating bright and faded words
  outline: { css: `.values { top: 39.2in; }\n${labelCss}
.values .o { font-family: "NovaHead"; font-weight: 700; font-size: 1.75in; line-height: 1.08; letter-spacing: -0.03em; margin-top: 0.5in; }
.values .o .h { color: rgba(201,214,230,0.45); }
.values .o .g { color: ${GOLD}; }`,
    html: `<div class="abs values">${label}<div class="o"><span>${VALUES[0]}</span> <span class="h">${VALUES[1]}</span><br><span class="h">${VALUES[2]}</span> <span class="g">${VALUES[3]}</span></div></div>` },
  // H: the values ride an orbit arc above the skyline, each on a gold node
  orbit: { css: `.values { top: 39.8in; left: 0; right: 0; height: 8in; }
.values svg.arcv { position: absolute; inset: 0; width: 100%; height: 100%; }
.values .w { position: absolute; transform: translate(-50%, -100%); font-family: "NovaHead"; font-weight: 700; font-size: 1.05in; letter-spacing: -0.01em; white-space: nowrap; }
.values .k2 { position: absolute; left: 0; right: 0; top: 0; text-align: center; font-family: "NovaHead"; font-weight: 700; font-size: 0.62in; letter-spacing: 0.3em; text-transform: uppercase; color: ${GOLD}; }`,
    html: (() => {
      // a shallow arc across the width (inches): y = base - lift * (1 - ((x - mid) / half)^2)
      const W = 33.5, mid = W / 2, half = 17.5, base = 7.7, lift = 3.1, y = (x) => base - lift * (1 - ((x - mid) / half) ** 2);
      const pts = []; for (let x = -1; x <= W + 1; x += 0.25) pts.push(`${x.toFixed(2)} ${y(x).toFixed(3)}`);
      const xs = [5.2, 13, 20.5, 28.3];
      const nodes = xs.map((x) => `<circle cx="${x}" cy="${y(x).toFixed(3)}" r="0.55" fill="${GOLD}" fill-opacity="0.2"/><circle cx="${x}" cy="${y(x).toFixed(3)}" r="0.24" fill="${GOLD}"/>`).join("");
      const words = xs.map((x, i) => `<div class="w" style="left:${x}in;top:${(y(x) - 0.85).toFixed(2)}in">${VALUES[i]}</div>`).join("");
      return `<div class="abs values"><div class="k2">Our core values</div><svg class="arcv" viewBox="0 0 ${W} 8" preserveAspectRatio="none"><path d="M${pts.join(" L")}" fill="none" stroke="${GOLD}" stroke-opacity="0.75" stroke-width="0.06"/>${nodes}</svg>${words}</div>`;
    })() },
};
const V = VALUE_STYLES[process.argv[2] || "orbit"];   // "orbit" is the approved treatment

const logo = fs.readFileSync(path.join(__dirname, "logo-dark.svg"), "utf8").replace("<svg ", '<svg class="logo-svg" ');

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Nova Tech Pop-up Banner</title>
<style>
@font-face { font-family: "NovaHead"; src: url("../../fonts/Manrope-Bold.ttf"); font-weight: 700; }
@font-face { font-family: "NovaBody"; src: url("../../fonts/Inter-Regular.ttf"); font-weight: 400; }
@page { size: 33.5in 80in; margin: 0; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 33.5in; height: 80in; background: ${NAVY}; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: "NovaBody", Arial, sans-serif; color: #fff; text-align: center; }
.banner { width: 33.5in; height: 80in; position: relative; overflow: hidden; }
.art { position: absolute; inset: 0; width: 100%; height: 100%; }
.abs { position: absolute; left: 2.5in; right: 2.5in; }
.logo { top: 4.4in; }
.logo-svg { width: 100%; height: auto; display: block; }
.head { top: 19.2in; left: 1.5in; right: 1.5in; }
h1 { font-family: "NovaHead", Arial, sans-serif; font-weight: 700; font-size: 3.25in; line-height: 1.02; letter-spacing: -0.045em; white-space: nowrap; }
h1 span { display: block; color: ${GOLD}; }
.sub { font-size: 1.12in; line-height: 1.34; color: ${SOFT}; margin-top: 1.9in; }
.pillars { top: 33.8in; display: grid; grid-template-columns: repeat(3, 1fr); }
.pillars div { display: flex; flex-direction: column; align-items: center; gap: 0.4in; font-family: "NovaHead"; font-weight: 700; font-size: 0.86in; letter-spacing: 0.1em; text-transform: uppercase; }
.pillars div + div { border-left: 0.02in solid rgba(201,214,230,0.22); }
.pillars i { display: block; width: 0.6in; height: 0.6in; }
.st { width: 100%; height: 100%; display: block; }
${V.css}
.social { top: 74.2in; display: flex; justify-content: center; gap: 2.4in; font-family: "NovaHead"; font-weight: 700; font-size: 1.1in; letter-spacing: 0.01em; color: #fff; }
.social div { display: flex; align-items: center; gap: 0.55in; }
.social svg { width: 1.2in; height: 1.2in; display: block; }
</style></head>
<body><div class="banner">
${art}
<div class="abs logo">${logo}</div>
<div class="abs head"><h1>Michigan students.<span>Local impact.</span></h1>
  <p class="sub">Student-led business and technology consulting<br>at the University of Michigan.</p></div>
<div class="abs pillars"><div><i><svg class="st" viewBox="-50 -50 100 100"><path d="M0,-50 C4,-14 14,-4 50,0 C14,4 4,14 0,50 C-4,14 -14,4 -50,0 C-14,-4 -4,-14 0,-50 Z" fill="${GOLD}"/></svg></i>Strategy</div><div><i><svg class="st" viewBox="-50 -50 100 100"><path d="M0,-50 C4,-14 14,-4 50,0 C14,4 4,14 0,50 C-4,14 -14,4 -50,0 C-14,-4 -4,-14 0,-50 Z" fill="${GOLD}"/></svg></i>Operations</div><div><i><svg class="st" viewBox="-50 -50 100 100"><path d="M0,-50 C4,-14 14,-4 50,0 C14,4 4,14 0,50 C-4,14 -14,4 -50,0 C-14,-4 -4,-14 0,-50 Z" fill="${GOLD}"/></svg></i>Technology</div></div>
${V.html}
<!-- placeholders: replace with the real Instagram handle and website before printing -->
<div class="abs social"><div><svg viewBox="0 0 24 24" fill="none" stroke="${GOLD}" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="${GOLD}" stroke="none"/></svg>@instagram_handle</div><div><svg viewBox="0 0 24 24" fill="none" stroke="${GOLD}" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9s1.3-6.3 3.9-9z"/></svg>website.com</div></div>
</div></body></html>`;

fs.writeFileSync(path.join(__dirname, "banner.html"), html);
console.log("wrote banner.html");
