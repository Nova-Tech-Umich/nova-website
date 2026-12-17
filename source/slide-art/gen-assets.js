// Generates background art and decorative pieces for the Nova Tech slide template.
// Motif: the logo's orbital rings, drawn as clean tilted ellipses with a gold arc and "nodes",
// over a faint fading code texture (binary / hex tokens in a monospace face). Canvas units: 1333 x 750 (= 13.333in x 7.5in), rendered at 2x.
const sharp = require("sharp");
const path = require("path");

const OUT = path.join(__dirname, "assets");
const NAVY = "#021835", NAVY2 = "#0B2A52", GOLD = "#F9BA02", CLOUD = "#EAF0F6";
const W = 1333, H = 750;

const STAR = "M0,-50 C4,-14 14,-4 50,0 C14,4 4,14 0,50 C-4,14 -14,4 -50,0 C-14,-4 -4,-14 0,-50 Z";
const star = (x, y, size, fill, op = 1) => `<path transform="translate(${x} ${y}) scale(${size / 100})" d="${STAR}" fill="${fill}" fill-opacity="${op}"/>`;

// one tilted ring; `arc` = [start%, length%] draws only part of it
const ring = (cx, cy, rx, ry, rot, stroke, op, sw, arc) => arc ? arcPath(cx, cy, rx, ry, rot, stroke, op, sw, arc) :
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="none" stroke="${stroke}" stroke-opacity="${op}" stroke-width="${sw}" stroke-linecap="round"` +
  `/>`;
// a partial ring, sampled as a smooth polyline from start% to start%+len% of the way round
function arcPath(cx, cy, rx, ry, rot, stroke, op, sw, [start, len]) {
  const pts = [];
  for (let k = 0; k <= 120; k++) pts.push(onRing(cx, cy, rx, ry, rot, ((start + (len * k) / 120) / 100) * 360));
  return `<path d="M${pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L")}" fill="none" stroke="${stroke}" stroke-opacity="${op}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
// point on a tilted ellipse at parameter t (degrees)
function onRing(cx, cy, rx, ry, rot, t) {
  const a = (t * Math.PI) / 180, r = (rot * Math.PI) / 180;
  const x = rx * Math.cos(a), y = ry * Math.sin(a);
  return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)];
}
const node = (p, fill, r, haloOp = 0.18) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r * 2.4}" fill="${fill}" fill-opacity="${haloOp}"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${fill}"/>`;

// ring system: inner ring has a gold arc and a node at its end
function rings(cx, cy, scale, lineColor, lineOps, accent = GOLD, nodeColor = GOLD) {
  const rot = -14, R = [[430, 118], [560, 180], [700, 250]].map(([a, b]) => [a * scale, b * scale]);
  let s = "";
  R.forEach(([rx, ry], i) => { s += ring(cx, cy, rx, ry, rot, lineColor, lineOps[i], i === 0 ? 1.6 : 1.2); });
  s += ring(cx, cy, R[0][0], R[0][1], rot, accent, 1, 3, [52, 22]);
  s += node(onRing(cx, cy, R[0][0], R[0][1], rot, 0.74 * 360), nodeColor, 4.5);
  s += node(onRing(cx, cy, R[1][0], R[1][1], rot, 0.3 * 360), lineColor === "#FFFFFF" ? "#FFFFFF" : nodeColor, 3, 0.12);
  return s;
}

// faint code texture that fades out from a focal point: short binary / hex / bracket tokens set on a
// grid in a monospace face, sparse and seeded so every build is identical. The deck's "technology" cue.
const TOKENS = ["01", "10", "11", "00", "101", "010", "1", "0", "0x3F", "0xA2", "{ }", "</>", "01", "10", "110", "001"];
function codeTexture(box, step, color, focus, radius, maxOp, r = 1.1, seed = 7) {
  let t = seed + Math.round(box[0] + box[1]); const rnd = () => ((t = (t * 1103515245 + 12345) % 2147483648) / 2147483648);
  const esc = (w) => w.replace("<", "&lt;").replace(">", "&gt;");
  let s = `<g font-family="Consolas, 'Courier New', monospace" font-size="${(step * 0.42).toFixed(1)}" fill="${color}">`;
  for (let y = box[1] + step * 0.5; y <= box[3]; y += step)
    for (let x = box[0]; x <= box[2]; x += step * 2) {
      const op = maxOp * 1.35 * (1 - Math.hypot(x - focus[0], y - focus[1]) / radius);
      if (op < 0.025 || rnd() < 0.5) continue;
      s += `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" fill-opacity="${op.toFixed(3)}">${esc(TOKENS[Math.floor(rnd() * TOKENS.length)])}</text>`;
    }
  return s + `</g>`;
}
const glow = (id, cx, cy, r, color, op) => `<defs><radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${color}" stop-opacity="${op}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;

async function png(name, body, w = W, h = H, scale = 2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
  await sharp(Buffer.from(svg)).png().toFile(path.join(OUT, name));
  console.log("wrote", name);
}

(async () => {
  const navyBase = `<rect width="${W}" height="${H}" fill="${NAVY}"/>`;
  const WHITE_OPS = [0.16, 0.09, 0.05];

  // Cover
  await png("bg-hero.png", navyBase + glow("g", 1080, 260, 640, "#123C6E", 0.45) +
    codeTexture([700, 20, W, 520], 22, "#FFFFFF", [1300, 40], 620, 0.22) +
    rings(1070, 260, 1, "#FFFFFF", WHITE_OPS));
  // Closing (mirrored emphasis)
  await png("bg-closing.png", navyBase + glow("g", 1000, 600, 640, "#123C6E", 0.45) +
    codeTexture([760, 300, W, H], 22, "#FFFFFF", [1310, 730], 600, 0.2) +
    rings(1000, 560, 0.95, "#FFFFFF", WHITE_OPS));
  // Section divider
  await png("bg-section.png", navyBase + glow("g", 1120, 390, 560, "#123C6E", 0.5) +
    codeTexture([760, 40, W, H - 40], 22, "#FFFFFF", [1180, 390], 520, 0.2) +
    rings(1110, 390, 0.9, "#FFFFFF", [0.2, 0.11, 0.06]));

  // Light content: quiet ring corner top-right + code texture
  const corner = (line, dot, dotOp) =>
    codeTexture([960, 14, W, 220], 18, dot, [1333, 0], 380, dotOp, 1) +
    ring(1290, -10, 330, 92, -14, line, 1, 1.4) + ring(1300, 0, 430, 140, -14, line, 0.7, 1.1) + ring(1310, 10, 540, 190, -14, line, 0.4, 1.1) +
    ring(1290, -10, 330, 92, -14, GOLD, 1, 2.4, [14, 22]) + node(onRing(1290, -10, 330, 92, -14, 0.36 * 360), GOLD, 3.5);
  const bottomArc = (color, op) => ring(-60, 820, 520, 120, -10, color, op, 1.3);
  await png("bg-light.png", `<rect width="${W}" height="${H}" fill="#FFFFFF"/>` + corner("#D5DFEA", "#9FB4CF", 0.75) + bottomArc("#E3EAF2", 1));
  await png("bg-dark.png", navyBase + glow("g", 1200, 40, 520, "#123C6E", 0.45) +
    codeTexture([1000, 14, W, 200], 18, "#FFFFFF", [1333, 0], 340, 0.22, 1) +
    ring(1290, -10, 330, 92, -14, "#FFFFFF", 0.16, 1.4) + ring(1300, 0, 430, 140, -14, "#FFFFFF", 0.09, 1.1) + ring(1310, 10, 540, 190, -14, "#FFFFFF", 0.05, 1.1) +
    ring(1290, -10, 330, 92, -14, GOLD, 1, 2.4, [14, 22]) + node(onRing(1290, -10, 330, 92, -14, 0.36 * 360), GOLD, 3.5));

  // Statement: Orbit Gold with navy rings
  await png("bg-gold.png", `<rect width="${W}" height="${H}" fill="${GOLD}"/>` + glow("g", 1100, 560, 520, "#FFD54A", 0.6) +
    codeTexture([820, 300, W, H], 22, NAVY, [1250, 700], 520, 0.18) +
    rings(1090, 560, 0.9, NAVY, [0.3, 0.15, 0.08], NAVY, NAVY));

  // Split: navy panel left (0..500), white right
  await png("bg-split.png", `<rect width="${W}" height="${H}" fill="#FFFFFF"/><rect width="500" height="${H}" fill="${NAVY}"/>` +
    `<svg x="0" y="0" width="500" height="${H}" viewBox="0 0 500 ${H}">` + glow("g", 380, 620, 420, "#123C6E", 0.5) +
    codeTexture([20, 380, 500, H], 20, "#FFFFFF", [480, 740], 380, 0.2) + rings(330, 640, 0.62, "#FFFFFF", WHITE_OPS) + `</svg>` +
    corner("#D5DFEA", "#9FB4CF", 0.75));

  // Photo placeholders: rings in the photo area (covered once a photo is added)
  const phArt = (cx, cy, line) => ring(cx, cy, 170, 48, -14, line, 1, 1.6) + ring(cx, cy, 230, 72, -14, line, 0.6, 1.2) + ring(cx, cy, 170, 48, -14, GOLD, 1, 2.4, [52, 22]) + node(onRing(cx, cy, 170, 48, -14, 0.74 * 360), GOLD, 3.5);
  await png("bg-image-right.png", `<rect width="${W}" height="${H}" fill="#FFFFFF"/>` + bottomArc("#E3EAF2", 1) +
    phArt(1016, 375, "#D5DFEA"));
  await png("bg-image-left.png", navyBase + glow("g", 1250, 80, 480, "#123C6E", 0.45) +
    codeTexture([1000, 14, W, 200], 18, "#FFFFFF", [1333, 0], 340, 0.22, 1) +
    `<rect x="0" y="0" width="600" height="${H}" fill="${NAVY2}"/>` + phArt(300, 375, "#2A4F7E"));

  // ---------- Decorative pieces ----------
  const piece = (name, w, h, body, scale = 4) => png(name, body, w, h, scale);
  await piece("star-gold.png", 100, 100, star(50, 50, 100, GOLD));
  await piece("marker.png", 100, 100, `<circle cx="50" cy="50" r="46" fill="${GOLD}" fill-opacity="0.2"/><circle cx="50" cy="50" r="24" fill="${GOLD}"/>`);
  await piece("node-navy.png", 100, 100, `<circle cx="50" cy="50" r="40" fill="#FFFFFF"/><circle cx="50" cy="50" r="24" fill="${NAVY}"/>`);
  await piece("process-orbit.png", 1180, 300,
    `<path d="M 40 250 Q 590 -40 1140 250" fill="none" stroke="${GOLD}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>` +
    `<path d="M 40 270 Q 590 -10 1140 270" fill="none" stroke="#D5DFEA" stroke-width="1.5"/>`, 2);
  await piece("avatar.png", 200, 200, `<rect width="200" height="200" fill="#FFFFFF"/><circle cx="100" cy="100" r="97" fill="none" stroke="${CLOUD}" stroke-width="5"/><circle cx="100" cy="80" r="30" fill="none" stroke="#C9D6E6" stroke-width="4"/><path d="M46 170 C52 128 74 118 100 118 C126 118 148 128 154 170" fill="none" stroke="#C9D6E6" stroke-width="4" stroke-linecap="round"/>`, 4);
})();
