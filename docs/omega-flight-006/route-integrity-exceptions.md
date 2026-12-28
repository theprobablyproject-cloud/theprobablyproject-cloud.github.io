# Omega Flight 6 — Route and Data Integrity Exception Register (GitHub Pages Mirror)

Audit baseline: `omega-flight-005b-image-manifest-20261228` (Flight 5 Batch 2 head).
Repository: `theprobablyproject-cloud/theprobablyproject-cloud.github.io`
Status: read-only findings recorded; no routes or research records rewritten.

## Reader-route comparison

The previously identified Flight 5 route gaps were checked against this repository tree. These paths exist in the mirror:
- `/calendar.html`
- `/nodes/sonic-the-hedgehog-4.html`
- `/nodes/badducks-volume-1.html`
- `/nodes/badducks-volume-2.html`
- `/nodes/sea-mop.html`

This confirms their presence as files, not rendered-browser behavior. No source-only files were copied and no cross-repository synchronization was performed.

## Dangling alias references

Nine existing alias records point to absent canonical node IDs. Original alias IDs, labels and targets are preserved:

| Alias ID | Alias | Missing canonical target |
|---|---|---|
| `ewa_cb20261222000003` | Templars | `ewn_cb20261222000003` |
| `ewa_cb20261222000004` | Order of the Temple | `ewn_cb20261222000003` |
| `ewa_cb20261222000005` | Poor Fellow-Soldiers of Christ and of the Temple of Solomon | `ewn_cb20261222000003` |
| `ewa_cb20261222000006` | Siege of Jerusalem (1099) | `ewn_cb20261222000004` |
| `ewa_cb20261222000007` | First Crusade capture of Jerusalem | `ewn_cb20261222000004` |
| `ewa_cb20261222000008` | Fall of Jerusalem to the First Crusade | `ewn_cb20261222000004` |
| `ewa_cb20261222000001` | AKITA PUBLISHING CO., LTD. | `ewn_cb20261222000010` |
| `ewa_6d2f7b11a2026134` | Werwulf | `ewn_6d2f7b11a2026126` |
| `ewa_6d2f7b11a2026135` | Werwulf Wall Sculpture | `ewn_6d2f7b11a2026129` |

No replacement node IDs are proposed. Werwulf entries and their source/provenance context remain mirror-specific and unchanged.

## Missing Editorial Web layer package

The mirror has no `data/editorial-web/v1/layers.json` at this baseline. The 142 mirror nodes contain 153 layer references across these 17 distinct IDs:

`ewl_0605abc7d9dffae8`, `ewl_c017832c93cdd66b`, `ewl_5e8711009e352663`, `ewl_ea3b7a8eeb9c371b`, `ewl_e071d7b8ab26f729`, `ewl_d129abe328e59dd4`, `ewl_fa2b9010fa491d6a`, `ewl_6751b8809253b84b`, `ewl_8509081e8ad1054f`, `ewl_4846d0f99c766015`, `ewl_af9734a9eff68375`, `ewl_bedd13e8ef700cd9`, `ewl_5ca3fee228d3bbae`, `ewl_389e4271169533ab`, `ewl_baa01a623df29d13`, `ewl_6b9256bba4f61c78`, `ewl_4dcfc7357e7eddfc`.

This is a package/data completeness issue, not an HTML route failure. Do not copy the source layer package without a separate ownership and provenance review.

## Unresolved Registry subject IDs

Thirteen distinct subject IDs referenced by the mirror's 102-record Constellation catalogue are absent from its 142-node Editorial Web catalogue:

| Subject ID | Associated Registry record |
|---|---|
| `ewn_cb20261221000022` | Joe Deckelmeier |
| `ewn_cb20261222000003` | Knights Templar |
| `ewn_cb20261222000004` | Capture of Jerusalem by the First Crusade — 1099 |
| `ewn_cb20261222000005` | Aristotle’s Ethics |
| `ewn_cb20261222000006` | Children, Paternalism and Respect |
| `ewn_cb20261222000007` | SANDA |
| `ewn_cb20261222000008` | SANDA — Volume 4 |
| `ewn_cb20261222000009` | Paru Itagaki |
| `ewn_cb20261222000010` | Akita Shoten |
| `ewn_cb20261222000011` | Kazushige Sanda |
| `ewn_cb20261222000012` | Shiori Fuyumura |
| `ewn_20261226000003` | Bound By Fate: Cursed Soulmates |
| `ewn_20261226000004` | VeryFatCat and Friends |

The SANDA-related Registry records reference several of these IDs in combination. This table lists distinct missing IDs, not the number of occurrences. Existing catalogue records, subject IDs and provenance are unchanged.

## Other relationship checks

- Nodes: 142
- Aliases: 26; nine dangling canonical targets listed above
- Connections: 130; all node endpoints and evidence references resolve
- Registry catalogue: 102 records
- Repository inventory remains distinct from source (86 Registry records).

## Batch decision

This batch records exceptions only. No IDs, aliases, connections, catalogue records, layers, assets, publication states, rights decisions or credits were changed. Future repairs require record-level evidence and separate approval.
