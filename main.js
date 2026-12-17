// Nova Tech site behaviour: scroll reveals, counters and line drawing (GSAP + ScrollTrigger), project filtering,
// header state and the mobile menu. Scrolling is the browser's own; nothing is tied to the scroll position
// frame by frame. Motion stays short and ease-out. Everything degrades to a static page.
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (!hasGsap) root.classList.remove("js");          // show everything if the libraries didn't load

  const header = document.querySelector(".site-header");
  const nav = document.getElementById("nav");
  const menuBtn = document.querySelector(".menu-btn");

  // ---------- header: solid once the page moves ----------
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 24);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- mobile menu ----------
  function closeMenu() {
    nav.classList.remove("open");
    header.classList.remove("menu-open");
    menuBtn.setAttribute("aria-expanded", "false");
  }
  menuBtn.addEventListener("click", () => {
    const open = menuBtn.getAttribute("aria-expanded") !== "true";
    menuBtn.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
    header.classList.toggle("menu-open", open);
  });
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
  window.matchMedia("(min-width: 861px)").addEventListener("change", closeMenu);

  // ---------- active nav link ----------
  const links = [...nav.querySelectorAll('a[href^="#"]:not(.btn)')];   // same-page sections only
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  links.forEach((l) => { const s = document.querySelector(l.getAttribute("href")); if (s) spy.observe(s); });
  const hero = document.querySelector(".hero");
  if (hero) spy.observe(hero);                          // no link for the hero, so it clears the highlight

  // ---------- project filter ----------
  // Fade the grid out, swap which cards show, then fade back in while the grid eases to its new height.
  // Cards never leave the layout mid-animation, so the page below doesn't jump.
  const grid = document.querySelector(".cards");
  const cards = grid ? [...grid.querySelectorAll(".card")] : [];
  const buttons = [...document.querySelectorAll(".filters button")];
  // "Highlights" shows the six featured projects; each service shows its three
  const apply = (f) => cards.forEach((c) => c.classList.toggle("is-hidden", f === "all" ? !("featured" in c.dataset) : c.dataset.tags !== f));
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.getAttribute("aria-pressed") === "true") return;
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      const f = btn.dataset.filter;
      if (!hasGsap || reduce) { apply(f); return; }
      gsap.killTweensOf([grid, ...cards]);
      const from = grid.offsetHeight;
      gsap.to(grid, {
        opacity: 0, duration: 0.15, ease: "power1.out",
        onComplete: () => {
          apply(f);
          gsap.set(cards, { opacity: 1, y: 0 });       // cards not yet scrolled into view count as revealed
          gsap.set(grid, { height: "auto" });
          const to = grid.offsetHeight;
          gsap.fromTo(grid, { height: from, overflow: "hidden" }, { height: to, duration: 0.3, ease: "power2.out", clearProps: "height,overflow", onComplete: () => ScrollTrigger.refresh() });
          gsap.to(grid, { opacity: 1, duration: 0.25, ease: "power2.out" });
          gsap.fromTo(cards.filter((c) => !c.classList.contains("is-hidden")), { y: 8 }, { y: 0, duration: 0.3, ease: "power2.out", stagger: 0.03 });
        },
      });
    });
  });

  if (!hasGsap) return;
  gsap.registerPlugin(ScrollTrigger);
  if (reduce) return;                                  // CSS already shows everything in its final state

  // ---------- hero entrance ----------
  const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
  const has = (sel) => !!document.querySelector(sel);
  if (has(".hero-title")) intro.to(".hero-title .line > span", { y: 0, duration: 0.8, stagger: 0.08 }, 0.1);
  intro.fromTo("[data-hero]", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06 }, 0.3);
  if (has(".skyline")) intro.from(".skyline", { opacity: 0, y: 24, duration: 0.9 }, 0.2);
  intro.from(".hero-rings", { opacity: 0, duration: 1.2, ease: "power1.out" }, 0);

  // slow orbital drift of the hero rings (a transform on one SVG group, independent of scrolling)
  gsap.to(".rings-a", { rotate: 2.5, svgOrigin: "880 250", duration: 18, ease: "sine.inOut", yoyo: true, repeat: -1 });
  if (document.querySelector(".rings-b")) gsap.to(".rings-b", { rotate: -3, svgOrigin: "40 40", duration: 14, ease: "sine.inOut", yoyo: true, repeat: -1 });

  // ---------- reveals: short, ease-out, once ----------
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 92%",
    once: true,
    onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", stagger: 0.05, overwrite: true }),
  });

  // ---------- counters ----------
  document.querySelectorAll("[data-count]").forEach((el) => {
    const end = +el.dataset.count;
    if (!end) return;
    const obj = { v: 0 };
    el.textContent = "0";
    gsap.to(obj, {
      v: end, duration: 1, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 92%", once: true },
      onUpdate: () => { el.textContent = Math.round(obj.v).toLocaleString("en-US"); },
    });
  });

  // ---------- the crossing orbit arcs draw in ----------
  document.querySelectorAll(".orbit-cross path").forEach((p) => {
    p.setAttribute("pathLength", "1");
    gsap.fromTo(p, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: "power2.out",
      scrollTrigger: { trigger: p.closest("section"), start: "top 85%", once: true } });
  });

  // ---------- gold lines draw in, left to right ----------
  document.querySelectorAll(".timeline-line, .orbit-arc").forEach((el) => {
    gsap.fromTo(el, { clipPath: "inset(-20% 100% -20% 0)" }, {
      clipPath: "inset(-20% 0% -20% 0)", duration: 1, ease: "power2.out",
      scrollTrigger: { trigger: el.closest("section"), start: "top 75%", once: true },
    });
  });
  if (document.querySelector(".orbit-values")) gsap.fromTo(".orbit-values .node", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out", stagger: 0.1, delay: 0.3,
    scrollTrigger: { trigger: ".orbit-values", start: "top 80%", once: true } });
})();
