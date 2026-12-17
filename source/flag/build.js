// Builds flag.html: the 61 x 38 in Nova Tech flag, printed to PDF with headless Chrome (render.ps1).
// The logo is the hero; behind it sit the brand's background elements from the pop-up banner:
// a navy field with a soft blue glow, faint tilted orbit rings, and the Detroit skyline on the river
// along the bottom (Renaissance Center centred under the logo). All vector.
const fs = require("fs");
const path = require("path");
const SKY = require("../shared/detroit-skyline");

const NAVY = "#021835", GOLD = "#F9BA02";
const W = 610, H = 380;                        // art units: 1 = 0.1 in
const f = (v) => v.toFixed(2);

function onRing(cx, cy, rx, ry, rot, t) {
  const a = (t * Math.PI) / 180, r = (rot * Math.PI) / 180, x = rx * Math.cos(a), y = ry * Math.sin(a);
  return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)];
}
// a set of three tilted rings (middle one dotted), with a few nodes riding them
const RINGS = [[230, 62], [290, 88], [355, 118]];
function ringSystem(cx, cy, s, ops, nodes) {
  let out = RINGS.map(([rx, ry], i) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx * s}" ry="${ry * s}" transform="rotate(-12 ${cx} ${cy})" fill="none" stroke="#FFFFFF" stroke-opacity="${ops[i]}" stroke-width="${i ? 0.3 : 0.38}"${i === 1 ? ' stroke-dasharray="0.5 2.2" stroke-linecap="round"' : ""}/>`).join("");
  nodes.forEach(([ring, t, color]) => {
    const [rx, ry] = RINGS[ring], p = onRing(cx, cy, rx * s, ry * s, -12, t);
    out += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="2.4" fill="${color}" fill-opacity="0.14"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="0.9" fill="${color}" fill-opacity="0.9"/>`;
  });
  return out;
}

// ---------- Detroit along the bottom: the banner's skyline in the centre, lower city out to both edges ----------
let seed = 61;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const WATER = 330, K = 0.36;                               // waterline, scale of the Detroit centrepiece
const cx0 = 305 - 167.5 * K, cx1 = 305 + 167.5 * K;          // the centrepiece spans cx0..cx1
const centre = `<g transform="translate(${f(cx0)} ${f(WATER - SKY.GROUND * K)}) scale(${K})">` +
  `<path d="${SKY.far.join("")}" fill="#0B2A52"/><path d="${SKY.near.join("")}" fill="#041F42"/>` +
  SKY.windowFacades.map(([x, w, top]) => {
    let out = "";
    for (let y = top + 6; y < SKY.GROUND - 6; y += 4.5) for (let wx = x + 2; wx < x + w - 2; wx += 3.2)
      if (rnd() < 0.09) out += `<rect x="${f(wx)}" y="${f(y)}" width="1.1" height="1.6" fill="${GOLD}" fill-opacity="${(0.35 + rnd() * 0.5).toFixed(2)}"/>`;
    return out;
  }).join("") + `</g>`;
// lower city on each side, getting shorter towards the edges
function sideCity(from, to, dir) {
  let far = "", near = "", lights = "";
  for (const layer of ["far", "near"]) {
    let x = from;
    while (dir > 0 ? x < to : x > to) {
      const w = 7 + rnd() * 12, edge = Math.abs(x - (dir > 0 ? to : from)) / Math.abs(to - from); // 0 at the centre side
      const h = (layer === "far" ? 22 : 12) + rnd() * (layer === "far" ? 46 : 38) * (1 - edge * 0.55);
      const bx = dir > 0 ? x : x - w, top = WATER - h;
      const d = `M${f(bx)} ${WATER}V${f(top)}H${f(bx + w)}V${WATER}Z`;
      if (layer === "far") far += d; else {
        near += d;
        for (let y = top + 3; y < WATER - 3; y += 2.2) for (let wx = bx + 1.2; wx < bx + w - 1.2; wx += 1.6)
          if (rnd() < 0.07) lights += `<rect x="${f(wx)}" y="${f(y)}" width="0.5" height="0.75" fill="${GOLD}" fill-opacity="${(0.3 + rnd() * 0.5).toFixed(2)}"/>`;
      }
      x += dir * (w + (layer === "far" ? -2 : rnd() * 3));
    }
  }
  return `<path d="${far}" fill="#0B2A52"/><path d="${near}" fill="#041F42"/>${lights}`;
}
const city = sideCity(cx0 + 4, -10, -1) + sideCity(cx1 - 4, W + 10, 1) + centre;
let ripples = "";
for (let y = WATER + 1.6; y < H; y += 1.7)
  for (let x = -5 + rnd() * 8; x < W + 5; x += 9 + rnd() * 16)
    ripples += `<path d="M${f(x)} ${f(y)}h${f(3 + rnd() * 9)}" stroke="#9FC3EE" stroke-opacity="${(0.08 + rnd() * 0.14).toFixed(3)}" stroke-width="0.14" stroke-linecap="round"/>`;
// a wide gold orbit sweeping in front of the towers, like the banner
const O = [305, 284, 330, 30, 1];
const arcPts = []; for (let k = 0; k <= 240; k++) arcPts.push(onRing(O[0], O[1], O[2], O[3], O[4], 10 + (160 * k) / 240));
const tip = onRing(O[0], O[1], O[2], O[3], O[4], 10);
const goldOrbit = `<path d="M${arcPts.map((p) => f(p[0]) + " " + f(p[1])).join(" L")}" fill="none" stroke="${GOLD}" stroke-width="0.9" stroke-linecap="round"/>` +
  `<circle cx="${f(tip[0])}" cy="${f(tip[1])}" r="2.8" fill="${GOLD}" fill-opacity="0.2"/><circle cx="${f(tip[0])}" cy="${f(tip[1])}" r="1.2" fill="${GOLD}"/>`;

// a few small Nova stars scattered across the upper sky
const STAR = "M0,-50 C4,-14 14,-4 50,0 C14,4 4,14 0,50 C-4,14 -14,4 -50,0 C-14,-4 -4,-14 0,-50 Z";
const sparkles = [[120, 46, 7, GOLD, 0.8], [228, 22, 4.5, "#FFFFFF", 0.55], [415, 38, 5.5, "#FFFFFF", 0.6], [505, 88, 6.5, GOLD, 0.75], [70, 120, 4, "#FFFFFF", 0.45], [548, 150, 4, "#FFFFFF", 0.4]]
  .map(([x, y, size, c, o]) => `<path transform="translate(${x} ${y}) scale(${size / 100})" d="${STAR}" fill="${c}" fill-opacity="${o}"/>`).join("");
const art = `<svg class="art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
<defs>
  <linearGradient id="water" x1="0" y1="${WATER}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#062448"/><stop offset="1" stop-color="#010F24"/></linearGradient>
  <linearGradient id="fadeG" x1="0" y1="${WATER}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0.8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <mask id="fade" maskUnits="userSpaceOnUse" x="0" y="${WATER}" width="${W}" height="${H - WATER}"><rect x="0" y="${WATER}" width="${W}" height="${H - WATER}" fill="url(#fadeG)"/></mask>
  <radialGradient id="dusk" cx="305" cy="${WATER - 10}" r="320" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2A64A3" stop-opacity="0.45"/><stop offset="1" stop-color="#2A64A3" stop-opacity="0"/></radialGradient>
  <radialGradient id="glow" cx="305" cy="172" r="320" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1D5592" stop-opacity="0.75"/><stop offset="0.5" stop-color="#0B2A52" stop-opacity="0.5"/><stop offset="1" stop-color="${NAVY}" stop-opacity="0"/></radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="${NAVY}"/><rect width="${W}" height="${H}" fill="url(#glow)"/><rect width="${W}" height="${H}" fill="url(#dusk)"/>
${ringSystem(305, 172, 1.35, [0.16, 0.11, 0.07], [[2, 300, GOLD], [1, 140, "#FFFFFF"], [2, 205, "#FFFFFF"]])}
${ringSystem(40, 20, 0.75, [0.2, 0.14, 0.08], [[0, 25, GOLD], [2, 62, "#FFFFFF"]])}
${ringSystem(585, 370, 0.75, [0.2, 0.14, 0.08], [[0, 200, GOLD], [2, 250, "#FFFFFF"]])}
${ringSystem(590, 10, 0.7, [0.2, 0.14, 0.08], [[0, 160, GOLD], [2, 115, "#FFFFFF"]])}
${ringSystem(330, -55, 1.0, [0.14, 0.1, 0.06], [[1, 70, "#FFFFFF"], [2, 112, GOLD]])}
${sparkles}
${city}
<rect x="0" y="${WATER}" width="${W}" height="${H - WATER}" fill="url(#water)"/>
<g mask="url(#fade)"><g transform="translate(0 ${2 * WATER}) scale(1 -1)">${city}</g></g>
${ripples}
<rect x="0" y="${WATER - 0.15}" width="${W}" height="0.3" fill="${GOLD}" fill-opacity="0.55"/>
${goldOrbit}
</svg>`;

const logo = fs.readFileSync(path.join(__dirname, "..", "banner", "logo-dark.svg"), "utf8").replace("<svg ", '<svg class="logo-svg" ');

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Nova Tech Flag</title>
<style>
@page { size: 61in 38in; margin: 0; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 61in; height: 38in; background: ${NAVY}; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.flag { width: 61in; height: 38in; position: relative; overflow: hidden; }
.art { position: absolute; inset: 0; width: 100%; height: 100%; }
.logo { position: absolute; left: 50%; top: calc(50% - 1.8in); width: 52in; transform: translate(-50%, -50%); }
.logo-svg { width: 100%; height: auto; display: block; }
</style></head>
<body><div class="flag">${art}<div class="logo">${logo}</div></div></body></html>`;

fs.writeFileSync(path.join(__dirname, "flag.html"), html);
console.log("wrote flag.html");
