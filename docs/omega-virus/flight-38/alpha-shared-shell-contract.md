# Flight 38 — Agent Alpha Shared Shell Contract

**Status:** Preview candidate staged; not production-approved.  
**Owner:** Agent Alpha (D11 shared shell).  
**Budget:** $0.00.  
**Source baseline:** Cloudflare Pages production deployment `20487663-ef2e-4e33-8feb-3169ef3621a1`, 313 paths.  
**Exact Home source:** GitHub Pages artifact `18294843527`, workflow run `52882722714`, commit `814cf1cac1054a503e5a4626531f8950a914b3c0`; the `index.html` Pages hash matches Cloudflare `3404f1361a645021208e53944289d098`.  
**Important provenance note:** `assets/tpp-shared-shell.css` is a new additive stylesheet reconstructed from exact-recovered Home and Campaign Spotlight shell rules. It is not a recovery or replacement of the held Cloudflare-only `assets/tpp-bright-editorial-shell.css`.

## Shared visual tokens

- Paper: `#F4EBDD`; ivory surface: `#FFFDF8`; ink: `#29252B`; muted text: `#5B555B`.
- Primary teal: `#246B68`; hover teal: `#194F4D`; coral accent: `#C65A4B`; border: `#CFC5B7`; muted surface: `#EEE5D7`.
- System serif and sans-serif stacks only; no remote font dependency.
- Content measure: `72rem`; page gutter: `clamp(1rem,4vw,3rem)`.
- Compatibility aliases map legacy dark-theme tokens to the light editorial palette; page-specific styling remains owned by each page agent.

## Canonical shell markup

- Header: `header.site-header > div.header-inner`.
- Brand: `a.brand` with a `small` subtitle.
- Mobile navigation control: `button.menu-toggle[aria-controls="primary-nav"][aria-expanded]`.
- Primary navigation: `nav.primary-nav#primary-nav[aria-label="Primary navigation"]`; open state is `data-open="true"`.
- Skip link: `a.skip-link[href="#main-content"]` before the header.
- Main landmark: `main#main-content`.
- Footer: `footer.site-footer > div.footer-inner`, containing `.footer-top`, `nav.footer-nav`, and `.footer-bottom`.

## Shared navigation order

Home → Story Archive → Research & Atlas Directory → Constellation Registry → Editorial Web → Image Vault → TPP Studios → Campaign Spotlight → About & Contact → Media Calendar → Throne Room → Services → Portfolio.

- The obsolete Discover navigation item is excluded.
- Campaign Spotlight is included in the shared header and footer.
- Preserve the existing destination paths. Do not invent redirects or substitute a destination.
- The current Home header/footer change is staged; other page agents should adopt the same list when they migrate their own page shells.

## Responsive and accessibility contract

- Header navigation wraps on desktop and collapses to the menu control at `1050px`.
- At mobile widths, the menu is hidden until `data-open="true"`; the control must keep `aria-expanded` synchronized and retain Escape-to-close behavior.
- Footer stacks at `1050px`; footer-bottom text stacks at `620px`.
- Maintain visible `:focus-visible` outlines, skip-link focus reveal, semantic header/nav/main/footer landmarks, descriptive link text, one page-level H1, and reduced-motion support.
- Keep keyboard order logical; do not hide keyboard-only skip navigation.

## Adoption instructions for other agents

1. Do not edit this shared stylesheet or global tokens; Alpha owns them.
2. Use the canonical shell markup and link `/assets/tpp-shared-shell.css` after any legacy stylesheet that must remain during migration.
3. Remove duplicated inline shared-shell rules only after confirming the shared stylesheet covers them; retain page-specific styles in the page file or page-specific stylesheet.
4. Preserve page content, IDs, records, images, rights, credits, routes, filters and interactions.
5. If a page needs a shared-shell change, send Alpha the exact route, selector, desired behavior and test evidence. Do not edit shared dependencies independently.

## Workstream disposition

- **D01 Home:** source-level structure already matches the bright editorial reference pattern used by Campaign Spotlight. The preview candidate extracts the shared shell without changing Home's main content.
- **D07 Portfolio:** blocked from editing because the live Cloudflare page hash `94e9e2f713c0ed7cb46a4ca78306846b` does not match any of the 18 available GitHub history candidates. Do not substitute the old `e17cd88000b31fb8d4a65c300e118f93` or current GitHub candidate `a5f3732aecdbdd1a3284d53e9e509b19`.
- **D11 Shared shell:** this contract and additive stylesheet are the shared reference for the remaining page agents. Global adoption remains open until each page owner integrates and independently verifies it.
