# Flight 06 — Canonical ID & Relationship Ledger Reconciliation

**Working branch:** `omega/flight-06-canonical-id-ledger`  
**Parent:** Flight 05 commit `beb463c081b52c2518fc5aabddea6dfce4bc1007`  
**Audit artifact:** [flight-06-canonical-id-relationship-ledger.json](flight-06-canonical-id-relationship-ledger.json)

## Outcome

This flight produced an additive reconciliation package. It did not alter the canonical node database, Registry, aliases, Editorial Web directory, detail pages, or production.

## 1. The 14 directory IDs

- **13 confirmed page-to-card ID matches:** each detail page repeats the exact ID in its canonical node / Notion / stable record section and includes source references.
- **1 provisional match — Big Time Rush:** the exact ID is present on its Editorial Web directory card, but the detail page does not repeat it. The originating record must confirm the ID before ingestion.
- No ID was shortened, regenerated, normalized, or substituted.
- Proposed mappings include page path, node type/domain assessment, status wording and source URLs.
- These are reconciliation proposals, not inserted canonical records.

## 2. Directional relationship ledger

The JSON ledger records **12 source-backed directed relationships**, retaining subject ID, predicate, object ID, continuity/scope, evidence URLs and reciprocity expectation. It also records **5 unresolved endpoint candidates** separately. Missing endpoint IDs remain null; no endpoint IDs are invented.

Examples include:
- Bruce Wayne → Jason Todd: guardian of.
- Bruce Wayne → Damian Wayne: father of.
- Bruce Wayne → Tim Drake: mentor of.
- Dick Grayson → Damian Wayne: mentor and temporary partner of.
- Sasha / Scarlet → Jason Todd: sidekick of, mainline continuity.
- Jason Todd → Gan: mentor of, White Knight continuity only.
- Jason Todd → Tim Drake: earlier Robin mantle holder.
- Tim Drake → Damian Wayne: earlier mantle holder, with Stephanie Brown intervening.
- Onyx Rayne Book 1 and Book 2 → Onyx Rayne: part of.
- Vietnam → Bánh mì: qualified cultural/historical association.

Reverse edges are not automatically created. Static / Virgil Hawkins expressly says no semantic graph edges are published in its current release; co-mentions and co-appearances are not treated as proof.

## 3. The 72 data-only records

All 72 records without directory-card anchors are classified as **DATA_ONLY — SUPPORTING / UNCLASSIFIED FOR PUBLIC PROJECTION** with the publication gate closed. This is a conservative holding classification, not a claim that every record is internal or irrelevant.

- 71 have no explicit supersession state.
- 1 is already marked `SUPERSEDED_CANDIDATE` (Rippaverse) and is retained for history, not public projection.
- The JSON retains each record's original ID, name, type, domain, canonical URL, verification state, layer IDs and any supersession/source fields.

Verification status is not publication authorization.

## 4. Tim Drake status

**Unresolved — existing Registry wording retained.** The Tim Drake card and detail-page link exist in this working-copy projection, but the evidence does not establish what “first-site publication” means or which milestone the Registry status describes. No status change was justified.

## Controls

- Canonical node JSON: unchanged.
- Registry JSON: unchanged.
- Alias JSON: unchanged.
- Editorial Web HTML and node pages: unchanged.
- Production and Cloudflare: untouched.
- Deployment: none.
- Spend: $0.00.
