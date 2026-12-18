# Nova Tech website

Live at **https://nova-consulting.org**. Every push to `main` deploys through GitHub Actions (`.github/workflows/deploy-website.yml`) to the NovaAdmins Vercel project `nova-website`; pull requests get a preview link. Logos, fonts, the brand guide and print files live in [Nova-Tech-Umich/nova-brand](https://github.com/Nova-Tech-Umich/nova-brand).

A static site for Nova Tech Consulting Group: four pages sharing one stylesheet and one script. There is no build step. The header and footer are repeated in each page, so keep the nav in sync when you change it.

## Preview

```
node tools/serve.js
```

Then open http://localhost:5173. Opening `index.html` directly also works, but the browser blocks the font preloads over `file://`.

## What's where

| Path | What it is |
|---|---|
| `index.html` | Home: hero, numbers, Why Nova, three highlighted projects, and two doors to the audience pages. |
| `clients.html` | For clients: services, all nine projects (filterable), how a semester works, photos, client application. |
| `students.html` | For students: how selection works, roles, what a semester asks, student application. |
| `about.html` | About and team: mission, values, Ann Arbor to Detroit, partners, co-presidents and the board (`#team`). |
| `team.html` | Redirects to `about.html#team` (the old team page link). |
| `styles.css` | Brand tokens at the top (`:root`), then one block per section, then responsive rules. |
| `main.js` | Scroll reveals, number counters, the project filter, header behavior and the mobile menu. The page still works with it switched off, and it respects reduced-motion settings. |
| `assets/` | Vector logo and wordmark, the Detroit skyline, the favicon. `photos/` are event shots from the Newlab finals, `team/` are board headshots (square, 600 px; from the Fall 2026 kickoff deck, plus Delaney's supplied photo), `partners/` are partner logos (shown in grayscale, full color on hover). |
| `fonts/` | Manrope and Inter as WOFF2. |
| `vendor/` | [GSAP](https://github.com/greensock/GSAP) with ScrollTrigger. Pinned copies, so the site works offline. |
| `tools/` | `serve.js` (preview), `build-art.js` (regenerates `skyline.svg` and `favicon.svg` from `tools/detroit-skyline.js`, a copy of the brand kit's shared skyline), `vectorize_wordmark.py`, and `shoot.js` (desktop and phone screenshots for QA; needs `npm install` in `tools/`). |

## Motion rules

The site uses the browser's own scrolling: no smooth-scroll library and no effects tied to the scroll position. Reveals and hover effects are short (under about half a second) and ease-out. The headline mask leaves room for descenders. Keep it that way when editing.

## Placeholders to fill before launch

Search the `.html` files for `TODO`:

- ~~the client application link~~ done: "Apply as a client" opens https://forms.gle/eTKT2e2dast82Zx9A;
- the student application link: the "Apply to join" buttons currently read "Applications opening soon" (not clickable);
- Nova's public email address (the placeholder email button on For clients was removed);
- Instagram (@novaconsulting_umich) and LinkedIn (https://www.linkedin.com/company/nova-tech-consulting-group) are live.


## Content to confirm

Everything comes from `Tech_Plus_Organization_Overview.docx` and techplusumich.org/consulting:

- Fall 2026 numbers: 20 projects (shown as "last semester"; update each term), 75+ consultants.
- Client names and project results.
- The partner list.

Check that the clients, the students in the photos and the partners are comfortable being shown publicly, and that the partners still apply to Nova after the split from DevOps.
