# TPP-WEB-STANDARD-001 — Shared Website Design System
Status: GitHub-only pilot / review branch
Branch: `omega/tpp-web-standard-001-github-pilot-20270101`
Base: `main`
Budget: $0.00
Scope: Phases 01–04; no merge, production release, or Cloudflare changes.

## Purpose
Use the four Cloudflare reference pages — Image Vault, Editorial Web, Atlas Directory, and Story Archive — as the acceptance set for a consistent website-wide shell and editorial visual language.

## Source findings
- The public GitHub Pages main branch already has a shared editorial stylesheet at `assets/omega-noir.css`.
- The four reference pages load that stylesheet and `assets/omega-noir.js`, but their hard-coded header navigation and footer link sets differ.
- The four pages also differ in whether and where a global search form appears.
- The shared palette in the GitHub Pages source is warm editorial: obsidian `#29252B`, parchment `#F4EBDD`, archive tan `#CFC5B7`, teal `#246B68`, coral `#C65A4B`, and ivory `#FFFDF8`.
- Typography tokens: Libre Baskerville (editorial serif), IBM Plex Sans (interface/body sans), IBM Plex Mono (metadata/technical mono).
- Shared content measure: `72rem`; responsive gutters use a fluid clamp.
- Page-specific content, data, imagery, article layouts, and existing page scripts are outside the scope of this shell change.

## Shared shell specification
1. One brand/wordmark treatment.
2. One pill-shaped Explore control opening a rounded dropdown panel.
3. One destination registry drives navigation on every page; the current destination is marked with `aria-current="page"`.
4. The dropdown supports pointer, touch, keyboard focus, Escape-to-close, outside-click close, and a responsive single-column mobile layout.
5. One search form treatment, consistently placed and labelled.
6. One footer navigation registry, using matching pill-link styling and identical destinations.
7. Focus indicators, reduced-motion support, readable contrast, and fluid layout remain mandatory.

## Editorial design tokens
| Token | Value | Role |
|---|---|---|
| Obsidian | `#29252B` | Dark brand surfaces / primary text |
| Parchment | `#F4EBDD` | Main warm canvas |
| Archive tan | `#CFC5B7` | Borders / secondary detail |
| Teal | `#246B68` | Primary accent / action |
| Coral | `#C65A4B` | Secondary accent / highlight |
| Ivory | `#FFFDF8` | Raised panels / cards |
| Heading | Libre Baskerville | Editorial hierarchy |
| Interface | IBM Plex Sans | Navigation and body |
| Metadata | IBM Plex Mono | Labels and technical details |

## Pilot implementation
- Extend `assets/omega-noir.css` with shared shell layout, pill dropdown, footer link, responsive, focus, and reduced-motion rules.
- Update `assets/omega-noir.js` so one destination registry builds every page's primary navigation and footer navigation, creates a consistent search form, and handles dropdown state/accessibility.
- Do not rewrite page bodies or page-specific CSS/JavaScript.
- No existing content, editorial records, IDs, image paths, canonical URLs, or provenance records are intentionally changed.

## Acceptance checks
- [ ] Image Vault: correct active link; dropdown opens/closes; search and footer render.
- [ ] Editorial Web: correct active link; page-specific filters/data remain intact.
- [ ] Atlas Directory: correct active link; directory filters and cards remain intact.
- [ ] Story Archive: correct active link; archive search and filters remain intact.
- [ ] Other site pages using the shared shell receive the same header/footer.
- [ ] Desktop, tablet, and mobile layout reviewed.
- [ ] Keyboard navigation, Escape, outside click, focus visibility, and reduced motion reviewed.
- [ ] All destination URLs checked against the existing site; no broken links.
- [ ] No missing images, data, or page-specific interactions.
- [ ] Visual comparison against the four live Cloudflare references accepted by the owner.

## Important visual-validation limitation
The Cloudflare Pages origin was not accessible to the inspection tools in this execution. The live dropdown's exact appearance therefore remains an owner-verified acceptance item. This pilot is an implementation candidate based on the public GitHub source and the warm editorial tokens; it is not represented as a pixel-perfect Cloudflare match until the live comparison is completed.

## Release boundary
This branch is isolated. Do not merge it into `main`, change GitHub Pages publishing settings, deploy Cloudflare, or change Cloudflare files without a separate fresh approval.
