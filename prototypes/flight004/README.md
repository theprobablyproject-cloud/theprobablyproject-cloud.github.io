# PBX-Y-20261230-038 — Flight 004 prototype

**Status:** isolated prototype only; no production release.  
**Authority:** Omega Gold Standard v2.0; TPP-WEB-STANDARD-002 reference shell.  
**Base:** `main` commit `c46e1fc9b70f43dd1040205502e268b1f04bf465`.  
**Scope:** one representative page, TPP Studios, across the original Cloudflare Pages, GitHub Pages, and WordPress properties.
**Corrected source commit:** `7f64319fcd5474d6b2b77b9940ef7729a7e8a5d9` (Unicode-aware accent normalization fix).

## Prototype surfaces

- **GitHub Pages source candidate:** this branch only; `prototypes/flight004/tpp-studios/index.html`. No merge, no main-branch change, no Pages production publication.
- **Cloudflare Pages preview:** latest deployment `6623b45d-8d2b-462d-8b6f-69292bf8c1cb`, environment `preview`, one-file isolated manifest, preview-only; initial preview `43a2bcd7-eabb-4f61-8def-c00d1167e175` is preserved as the superseded first version. The current preview page is `https://6623b45d.theprobablyproject.pages.dev/flight004-tpp-studios-preview.html`. The live production deployment remains `47157352-ddca-4fb4-8b50-de10acd84a50`.
- **WordPress:** staging site `crafty-koala-heart.wpcomstaging.com`, draft page ID `428`, slug `flight-004-tpp-studios-prototype`. Original production page ID `96` remains unchanged.

## Source and preservation

The prototype uses the current main-branch TPP Studios page's 11 existing cards and the shared-shell CSS/JS source files. It adopts the Home reference's warm editorial shell, responsive layout, skip link, 13-item navigation, footer navigation, and the existing local text/category filter behavior with accent-insensitive multi-term matching, URL state, result count, empty state, and Clear all.

WordPress draft card text and existing route destinations were copied from original page ID 96. Because the staging clone contains only the Uncategorized category and zero published posts, its native search/category routes cannot be validated there; the clone is not a complete content mirror. Links are recorded in `data-original-href` and intentionally disabled in the draft pending route crosswalk. WordPress controls are visual placeholders in this draft. The original production page 96 retains the previously verified WordPress-native search/category fallback from Flight 003; this prototype does not replace it. No production page or theme template was edited.

## Verification

- GitHub branch created from the exact main commit above; prototype file independently read back from the new branch.
- Exactly 11 source card elements included; categories reconcile to 7 Storycraft, 2 Books, 1 Music and 1 Games.
- Filter logic smoke checks: accent normalization (`Café` = `Cafe`), multi-term Storycraft search, SEA-MOP/Games category filter, unfiltered 11-card count and zero-result empty state all pass.
- Cloudflare asset key recomputed using the documented Pages formula `BLAKE3(base64(file bytes) + extension)`; the BLAKE3 implementation passed known empty-string and `abc` test vectors.
- Cloudflare upload: 1 successful asset, 0 unsuccessful; asset hash registered; preview deployment reports deploy/success.
- Fresh Cloudflare production readback still reports deployment `47157352-ddca-4fb4-8b50-de10acd84a50`; no production deployment, alias change, or project setting change.
- WordPress staging draft independently read back as status `draft`, ID `428`, with all 11 card records and custom HTML/style block preserved.
- Visitor-level browser rendering was not independently verified in this runtime; the public-page inspection route could not access the Cloudflare preview URL. The corrected Cloudflare preview deployment `6623b45d-8d2b-462d-8b6f-69292bf8c1cb` supersedes the first preview `43a2bcd7-eabb-4f61-8def-c00d1167e175`; both are preview-only and neither changes production. The first Cloudflare preview is superseded by the corrected preview above; neither preview changes production.

## Explicit non-actions

No merge, production deployment, WordPress production edit, public content release, DNS/domain/provider/account/permission/credential/billing change, deletion, or destructive cleanup. Cost: $0.00.

## Next gates

1. Obtain owner visual review of the Cloudflare preview and WordPress staging draft.
2. Verify responsive rendering, keyboard navigation, filter/search, URL-state and route behavior in a real browser.
3. Complete the three-host route crosswalk and confirm WordPress's local destinations.
4. Only then prepare Flight 005; no release is implied by this prototype checkpoint.
