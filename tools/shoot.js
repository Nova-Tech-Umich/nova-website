// QA helper: renders the site in headless Chrome at a given width, scrolls through it so every
// scroll animation fires, then saves a full-page screenshot. Usage: node shoot.js <width> <out.png> [page, e.g. team.html]
const puppeteer = require("puppeteer-core");
const path = require("path");
const server = require("./serve.js");

(async () => {
  const [w = "1440", out = "shot.png", pagePath = ""] = process.argv.slice(2);
  const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.setViewport({ width: +w, height: +w < 700 ? 844 : 900, deviceScaleFactor: 1 });
  await page.goto("http://localhost:5173/" + pagePath, { waitUntil: "load" });
  await new Promise((r) => setTimeout(r, 1800));
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 400) { await page.evaluate((y) => window.scrollTo(0, y), y); await new Promise((r) => setTimeout(r, 140)); }
  await new Promise((r) => setTimeout(r, 2200));
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 900));
  await page.screenshot({ path: out, fullPage: true });
  console.log(out, "height", h, errors.length ? "ERRORS: " + errors.join(" | ") : "no console errors");
  await browser.close();
  server.close();
})();
