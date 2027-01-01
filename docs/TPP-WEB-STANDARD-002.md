# TPP-WEB-STANDARD-002 — Shared editorial shell correction

**Status:** GitHub-only implementation candidate.  
**Date:** 1 January 2027.  
**Budget:** $0.00.  
**Scope:** Home-referenced shared shell adoption on Story Archive, Editorial Web, Atlas Directory, and Image Vault.  
**Cloudflare:** No files, settings, deployments, or project configuration changed.  
**WordPress:** Not used; this is an existing static-site parity task.

## Correction to TPP-WEB-STANDARD-001

The previous pilot targeted `assets/omega-noir.css` and `assets/omega-noir.js`. That was the wrong integration point for the Home design: the verified Home page loads `assets/tpp-shared-shell.css` and uses a small Home-specific menu controller. Consequently, the prior Explore dropdown and search injection did not reproduce the Home shell and left the reference pages using the older navigation treatment.

This correction leaves the previous commit and its provenance intact. It does not rewrite or delete the prior standard.

## Evidence-backed commonality

The current GitHub Home page and the recovered Campaign Spotlight page use the same bright editorial shell pattern:

- Warm paper background `#F4EBDD`, ivory surfaces `#FFFDF8`, ink `#29252B`, muted text `#5B555B`.
- Teal interaction color `#246B68` / hover `#194F4D`, coral accent `#C65A4B`, and border `#CFC5B7`.
- System serif and sans-serif stacks; no remote font dependency.
- A centered `72rem` content measure and responsive gutters.
- Light header and footer, brand + subtitle, wrapping primary navigation, mobile Menu control, and a skip link.
- The documented Flight 38 Alpha shell contract defines the canonical header/footer markup and navigation order.

The four reference pages' available GitHub source still used the legacy `omega-noir.css/js` shell. Cloudflare-only source recovery notes explicitly record that some deployed bytes and bright editorial assets were not recoverable from the available Git history. This implementation therefore uses the verified Home/Campaign Spotlight shell contract as an additive peer-parity reconstruction; it does **not** claim to be a byte-for-byte recovery of Cloudflare-only CSS.

## Implementation

- Migrated only the shared header/footer markup on the four target pages to the verified Home shell.
- Preserved each page's main content, page-specific CSS, data, records, image paths, and page-level scripts.
- Loaded `tpp-shared-shell.css` after each page's legacy stylesheet so the shared shell owns the header/footer and token layer while page-specific layouts remain intact.
- Replaced the old global shell controller on those four pages with `tpp-shared-shell.js`, matching Home's Menu behavior and adding outside-click close plus Escape focus return.
- Kept the existing catalogue-search function as a consistent optional header accessory on these four pages; it retains the `global-query` input ID and submits to `/constellation.html`.
- Added a skip link and `main-content` target only where no equivalent existed; existing IDs were not renamed.

## Acceptance checks

- All four pages reference the same shared shell CSS and JS.
- All four pages use the canonical Home header/footer structure and navigation order.
- The active navigation item is correct for each route; Atlas Directory is grouped under Research & Atlas Directory.
- No target page loads the old `omega-noir.js` shell controller.
- Internal navigation destinations exist in the current repository.
- Main page content and page-specific scripts are preserved outside the explicit header/footer/script integration points.
- JavaScript syntax, CSS structure, and HTML shell checks pass.

## Limits

The live Cloudflare pages could not be fetched by the available inspection tools during this run. The deployed Cloudflare-only asset bytes remain marked HELD in the existing exact-source-recovery record. This candidate is based on verified Home/Campaign Spotlight source and the shared-shell contract, and still requires owner visual review on GitHub before any Cloudflare rollout.
