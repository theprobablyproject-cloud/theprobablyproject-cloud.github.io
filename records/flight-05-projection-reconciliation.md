# Flight 05 — Registry & Editorial Web Projection Reconciliation

Additive audit report based on Flight 04 commit `3d8f593f3ef0515321ee7f5104b8df29372f0cfc`. No source records, IDs, provenance, relationships, publication states or production files were changed.

## Count comparison

- Constellation Registry: 19 records.
- Editorial Web node data: 95 records.
- Alias data: 14 records.
- Node detail files: 40; all 40 are linked from the Editorial Web directory.
- Directory cards: 37.
- Directory card IDs also in node data: 23.
- Directory card IDs missing from node data: 14.
- Node-data records without a directory-card anchor: 72.

The 40 detail-page files and 37 directory cards are different measures.

## Finding 1 — Directory IDs missing from node data

- ewn_43626e12f4ec816aa2cfc4a5634ab3f1 — Vietnam
- ewn_cb20261213000004 — Dick Tracy
- ewn_cb20261214000010 — Static / Virgil Hawkins
- ewn_42a26e12f4ec818aa185e65bbae2c9b1 — Tea Lam's Corner
- ewn_43626e12f4ec81728490d6c7fe7a153f — Bánh mì
- ewn_cb20261214000008 — Big Time Rush
- ewn_7d8b3c2a91f604e5 — Onyx Rayne — Book 1
- ewn_4c6f2a91d8b735e0 — Onyx Rayne — Book 2
- ewn_cb20261213000005 — Max Allan Collins
- ewn_cb20261214000007 — Denys Cowan
- ewn_43626e12f4ec817facb8fb3c519df281 — Korero Press
- ewn_20261215a1b00e01 — Rhinestone Monster
- ewn_20261215a17e0001 — Arnold Schwarzenegger
- ewn_20261215c0a57e01 — Cousteau Family

These public cards have detail pages, but their IDs are absent from `data/editorial-web/v1/nodes.json`. Preserve IDs and page content. Do not mint replacements or infer mappings; reconcile from source records first.

## Finding 2 — Node-data records without directory-card anchors

All 72 records below currently have `verificationStatus: Verified`. This indicates source/identity verification, not authorization for public projection. Treat them as data-only / not currently projected, not automatically publishable.

- ewn_00b9183eb40c258b — Richard Dragon (DC, 2004 series) (Series / Franchise)
- ewn_0316bb7d0f4671c4 — Robin (DC, 1993 series) (Series / Franchise)
- ewn_087cb16a597d036d — Reptile's Theme (Creative Work)
- ewn_08969290df37908b — The Ohio State University — Billy Ireland Cartoon Library & Museum (Organization)
- ewn_0b6beb9d12c32703 — Tyler Smyth (Person)
- ewn_0c8138e6ea0b0192 — Rob Leigh (Person)
- ewn_0d1a784fbc6a305d — Sonny Moore (Person)
- ewn_10d4ab2fec50fb4d — Popular Monster (2019 single) (Creative Work)
- ewn_1314470270eb3491 — James Bond (Eon cinematic franchise) (Series / Franchise)
- ewn_1860fe21b6eb8e55 — Jean-Paul Valley / Azrael (Person)
- ewn_1c614dcc3c7e05f6 — Rippaverse (Organization)
- ewn_1e0737c825a1dddd — Robin War (Creative Work)
- ewn_27cf363deda650da — Skrillex (Person)
- ewn_27f755790aeec292 — Michael Washington Lane (Person)
- ewn_2eb47126637d1f53 — Air Strike (2018) / Unbreakable Spirit (Film)
- ewn_338a2b56c961d3b2 — Pamela Jackson (Person)
- ewn_347376d192743f04 — Robin II: The Joker's Wild (DC, 1991 series) (Series / Franchise)
- ewn_353575723d19493c — Carlos D'Anda (Person)
- ewn_3962dca91cd55dcd — Karen Green (Person)
- ewn_3f40fcb2c4adbfe5 — Worldstorm #1 (2006) (Creative Work)
- ewn_40f4716035b2f1f2 — Ronnie Radke (Person)
- ewn_41cbaa091ba02664 — Mortal Kombat (video game franchise) (Series / Franchise)
- ewn_429c95600c735f6c — The Wild Storm (2017 relaunch) (Series / Franchise)
- ewn_461986dbb2ff4fe9 — Jim Lee (Person)
- ewn_4741f18ca028dfa6 — Fields of Gold (2023) (Film)
- ewn_4a8bfc05f33cde46 — Oni Press (Organization)
- ewn_4d2498fe8def212d — Columbia University Libraries — Rare Book & Manuscript Library (Organization)
- ewn_5485e3adabd21b33 — Charles Massabo (Person)
- ewn_54ab2dcaf018d5c0 — Guillaume Saint-Jacques de Montalent — The French Baron (Character)
- ewn_571b430456451b07 — Deathblow #1 (DC/WildStorm, 2006 series) (Creative Work)
- ewn_5f911a24d2097a15 — Mortal Kombat: Songs Inspired by the Warriors (Creative Work)
- ewn_610c002955b2acc8 — Sasha Kim (Person)
- ewn_62ab7872426bd35e — Batman: War Games (Creative Work)
- ewn_652a35cb770b2b11 — San Diego State University — Comic Arts Collection & Center for Comics Studies (Organization)
- ewn_6833a410142ba0e3 — Tyne Lowe (Person)
- ewn_688d86ce59a16562 — Rabbi Moshe ben Maimon — The Sage (campaign-listed character) (Character)
- ewn_6a2e372e058336b3 — Deathblow (DC/WildStorm, 2006 series) (Series / Franchise)
- ewn_71df94428b79651f — On Her Majesty's Secret Service (1969 film) (Creative Work)
- ewn_754cff6ad7429194 — Jenny Robb (Person)
- ewn_7ad9bce345ad886c — The Wild Storm: Michael Cray (2017 series) (Series / Franchise)
- ewn_7bd8fc7ae713508f — Vincent Shade / Vincent Vladimir Shade (Person)
- ewn_848923b857f05355 — BackWordz (Collective / Group)
- ewn_8e1bf2ddbd328e1c — Paul Cavelier — The Lost Son / Next French Baron (Character)
- ewn_8f4e5fccc44a2d70 — Batman: Second Chances (Creative Work)
- ewn_9c1c4a734802433a — The French Baron (Series / Franchise)
- ewn_9cdfc1b9dbba3482 — Batman and Robin (2009) #1–6, #24–25 (Creative Work)
- ewn_a2919fe161ee1549 — David S. Carter (Person)
- ewn_a4115bc13c974624 — The Watcher (2000) (Film)
- ewn_a70f26094c00df9a — Falling In Reverse (Collective / Group)
- ewn_aa9a23c715028fdf — Robin (DC, 1991 series) (Series / Franchise)
- ewn_ab181a49a317e2d3 — Batman: White Knight Presents: Red Hood #1–2 (Series / Franchise)
- ewn_afd1c92895a97837 — Victoria English — Queenpin of Thames (Character)
- ewn_b8a90ee6a1a449fb — Deathblow (Image/WildStorm, 1993 series) (Series / Franchise)
- ewn_bd49f5a4a8e37ac6 — Onyx Rayne (Series / Franchise)
- ewn_bd9d87eb2b3d13ec — Dynamite Entertainment (Organization)
- ewn_cf4fb4574fb535b9 — Michael Cray / Deathblow (original WildStorm continuity) (Person)
- ewn_d094d2561a73e3e3 — Batman: Sword of Azrael (1992) — series (Series / Franchise)
- ewn_d127dcb6ea547235 — Mister Miracle (Scott Free) (Person)
- ewn_d4d18c5e6f5c1a2a — Batman #357 (Creative Work)
- ewn_db54e14b9afd00bb — Bowling Green State University — Browne Popular Culture Library (Organization)
- ewn_dfb0311f2470ddc9 — Brian Azzarello (Person)
- ewn_e318c5016f451fc2 — Andrea Degener (Person)
- ewn_e9774a0413173dd3 — A Death in the Family — Batman #426–429 (Creative Work)
- ewn_ef0822668604cff2 — The Red Death — Book 2 (campaign-announced) (Creative Work / Planned Graphic Novel)
- ewn_f01c04887276754f — WildStorm (comics universe / imprint) (Series / Franchise)
- ewn_f06e6b72fbde1143 — Ibn Rukn a-Dawla — The Red Death (Character)
- ewn_f2577dcacb49fcc7 — DC Comics (Organization)
- ewn_f6569d61c570b4ac — Kevin Nowlan (Person)
- ewn_f747b32298a4db7b — University of Michigan Library (Organization)
- ewn_f7adea6542dbc9e1 — Washington University in St. Louis — Dowd Illustration Research Archive (Organization)
- ewn_fbf193ece6a7ebef — Wendy Pflug (Person)
- ewn_fd5f3ba9c9eded69 — Joe Quesada (Person)

## Finding 3 — Registry references and aliases

Registry `editorialWebIds` references all resolve to canonical node-data records. One reference has no directory anchor: `ewn_ab181a49a317e2d3`, **Batman: White Knight Presents: Red Hood #1–2**, attached as a supporting publication record to Gan. Gan's own node is present in the directory. Preserve the supporting reference; do not publish it automatically.

All 14 alias records are Verified and every `canonicalNodeId` resolves to an existing node record. No orphan alias targets found.

## Finding 4 — Status conflict

**Tim Drake / Robin III:** Registry status says “Candidate for first-site publication,” while node `ewn_9b3e7a61c4d820f5` already has a directory anchor and a linked detail page. Status may be stale or may refer to another publication milestone. Owner interpretation required; no automatic status change.

The French Baron cluster says its standalone cluster article is not published, while its three individual node records are present in the directory. This is not necessarily a conflict: the cluster and individual records are distinct. Six partially verified Registry records (Chester Gould, DC Studios, Infinite Horizons Arcade, Infinite Realities Comics, For Canon’s Sake, Rippaverse) match Partially Verified node states.

## Finding 5 — Reciprocal relationship audit limitation

The inspected canonical node JSON has no normalized relationship-edge table or edge IDs/directions. Relationship descriptions are embedded in page prose. Therefore reciprocal-edge completeness cannot be calculated reliably from the available structured records. No edge was invented, reversed or automatically reciprocated.

A future edge ledger should retain subject ID, predicate, object ID, evidence/source reference, verification state, and whether reciprocity is expected.

## Repair order

1. Reconcile directory-card IDs missing from canonical node data, preserving exact IDs and provenance.
2. Resolve Tim Drake Registry status wording.
3. Classify the 72 data-only node records as supporting/internal, candidate, or explicitly approved for publication. Verification alone is not a publication gate.
4. Build a directional edge ledger before checking reciprocity.
5. Apply only owner-approved additive repairs.

## Controls

Only this audit report is added on the isolated Flight 05 branch. Production branch and Cloudflare untouched; no deployment; $0.00.
