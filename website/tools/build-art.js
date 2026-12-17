// Builds the site's generated artwork into ../assets:
//   skyline.svg  the Detroit skyline on the river (same buildings as the banner and flag), sized for a wide hero
//   favicon.svg  the Nova Star on navy
// Run: node build-art.js
const fs = require("fs");
const path = require("path");
const SKY = require("../../source/shared/detroit-skyline");

const GOLD = "#F9BA02";
const OUT = path.join(__dirname, "..", "assets");
const f = (v) => v.toFixed(1);
let seed = 2026;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

// canvas: transparent sky, the city standing on WATER, river below
const W = 1600, H = 430, WATER = 330, K = 1.12;
const U = K / 0.36;                                     // side-city scale relative to the flag's
const cx0 = W / 2 - 167.5 * K, cx1 = W / 2 + 167.5 * K;

// window lights go into a few opacity buckets so the file stays small
const lights = [[], [], [], []];
const light = (x, y, w, h) => lights[Math.floor(rnd() * 4)].push(`M${f(x)} ${f(y)}h${w}v${h}h-${w}Z`);

let centreLights = "";
SKY.windowFacades.forEach(([x, w, top]) => {
  for (let y = top + 6; y < SKY.GROUND - 6; y += 4.5) for (let wx = x + 2; wx < x + w - 2; wx += 3.2)
    if (rnd() < 0.09) centreLights += `M${f(wx)} ${f(y)}h1.1v1.6h-1.1Z`;
});
const centre = `<g transform="translate(${f(cx0)} ${f(WATER - SKY.GROUND * K)}) scale(${K})">` +
  `<path d="${SKY.far.join("")}" fill="#0B2A52"/><path d="${SKY.near.join("")}" fill="#041F42"/>` +
  `<path d="${centreLights}" fill="${GOLD}" fill-opacity="0.6"/></g>`;

// lower city out to both edges, shorter towards the edges
function sideCity(from, to, dir) {
  let far = "", near = "";
  for (const layer of ["far", "near"]) {
    let x = from;
    while (dir > 0 ? x < to : x > to) {
      const w = (7 + rnd() * 12) * U * 0.55, edge = Math.abs(x - from) / Math.abs(to - from);
      const h = ((layer === "far" ? 22 : 12) + rnd() * (layer === "far" ? 46 : 38) * (1 - edge * 0.6)) * U * 0.52;
      const bx = dir > 0 ? x : x - w, top = WATER - h;
      const d = `M${f(bx)} ${WATER}V${f(top)}H${f(bx + w)}V${WATER}Z`;
      if (layer === "far") far += d; else {
        near += d;
        for (let y = top + 6; y < WATER - 6; y += 5.5) for (let wx = bx + 3; wx < bx + w - 3; wx += 4.2)
          if (rnd() < 0.06) light(wx, y, 1.4, 2);
      }
      x += dir * (w + (layer === "far" ? -4 : rnd() * 6));
    }
  }
  return `<path d="${far}" fill="#0B2A52"/><path d="${near}" fill="#041F42"/>`;
}
const sides = sideCity(cx0 + 8, -20, -1) + sideCity(cx1 - 8, W + 20, 1);
const lightPaths = lights.map((d, i) => `<path d="${d.join("")}" fill="${GOLD}" fill-opacity="${(0.3 + i * 0.15).toFixed(2)}"/>`).join("");
const city = sides + lightPaths + centre;

// river ripples, also bucketed by opacity
const rip = [[], [], [], []];
for (let y = WATER + 4; y < H; y += 4.2)
  for (let x = -10 + rnd() * 20; x < W + 10; x += 26 + rnd() * 44)
    rip[Math.floor(rnd() * 4)].push(`M${f(x)} ${f(y)}h${f(8 + rnd() * 26)}`);
const ripples = rip.map((d, i) => `<path d="${d.join("")}" stroke="#9FC3EE" stroke-opacity="${(0.07 + i * 0.05).toFixed(2)}" stroke-width="0.8" stroke-linecap="round" fill="none"/>`).join("");

// the gold orbit sweeping in front of the towers
function onRing(cx, cy, rx, ry, rot, t) {
  const a = (t * Math.PI) / 180, r = (rot * Math.PI) / 180, x = rx * Math.cos(a), y = ry * Math.sin(a);
  return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)];
}
const O = [W / 2, WATER - 88, 560, 72, 1];
const pts = []; for (let k = 0; k <= 200; k++) pts.push(onRing(...O, 12 + (156 * k) / 200));
const tip = onRing(...O, 12);
const orbit = `<path class="orbit" d="M${pts.map((p) => f(p[0]) + " " + f(p[1])).join(" L")}" fill="none" stroke="${GOLD}" stroke-width="2" stroke-linecap="round"/>` +
  `<circle cx="${f(tip[0])}" cy="${f(tip[1])}" r="7" fill="${GOLD}" fill-opacity="0.2"/><circle cx="${f(tip[0])}" cy="${f(tip[1])}" r="3" fill="${GOLD}"/>`;

const skyline = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">
<defs>
<linearGradient id="water" x1="0" y1="${WATER}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#062448"/><stop offset="1" stop-color="#010F24"/></linearGradient>
<linearGradient id="fadeG" x1="0" y1="${WATER}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0.75"/><stop offset="0.8" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="fade" maskUnits="userSpaceOnUse" x="0" y="${WATER}" width="${W}" height="${H - WATER}"><rect x="0" y="${WATER}" width="${W}" height="${H - WATER}" fill="url(#fadeG)"/></mask>
</defs>
${city}
<rect x="0" y="${WATER}" width="${W}" height="${H - WATER}" fill="url(#water)"/>
<g mask="url(#fade)"><g transform="translate(0 ${2 * WATER}) scale(1 -1)">${city}</g></g>
${ripples}
<rect x="0" y="${WATER - 0.6}" width="${W}" height="1.2" fill="${GOLD}" fill-opacity="0.55"/>
${orbit}
</svg>`;
fs.writeFileSync(path.join(OUT, "skyline.svg"), skyline);

const STAR = "M0,-50 C4,-14 14,-4 50,0 C14,4 4,14 0,50 C-4,14 -14,4 -50,0 C-14,-4 -4,-14 0,-50 Z";
fs.writeFileSync(path.join(OUT, "favicon.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#021835"/><path transform="translate(32 32) scale(0.46)" d="${STAR}" fill="${GOLD}"/></svg>`);
console.log("skyline.svg", (skyline.length / 1024).toFixed(0) + " KB");
