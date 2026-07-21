# POPP1NS Release Receipt

## Release identity

- Product: **POPP1NS — Faith's Endless Project Atlas**
- Tagline: **A bag with no bottom. A world with receipts.**
- Public URL: [https://popp1ns-endless-project-atlas.indigo-iris-5804.chatgpt.site](https://popp1ns-endless-project-atlas.indigo-iris-5804.chatgpt.site)
- Host: OpenAI Sites
- Sites version: **3**
- Deployed source commit: `b1f1876340f15fd2876838abf5bf6b0f83d415c3`
- Cinematic production release verified: `2026-07-21`
- Access: public
- Existing FaithAI source branch and deployed site: untouched
- VPS fallback: not activated; Sites succeeded

Public launch and the OpenAI Build Week submission are complete. Devpost displayed “Project submitted!” and the public project page showed “Submitted to OpenAI Build Week” under the `xlivesstill` account. The durable contest receipt is in `SUBMISSION_RECEIPT.md`.

## Source snapshot

| Evidence class | Records |
|---|---:|
| Codex task activity | 535 |
| Filesystem source signals | 218 |
| Tracked projects/products | 165 |
| Website records | 92 |
| Explicit public entities | 119 |
| Sealed aggregate entities | 7 |
| Total public-graph entities | 126 |
| Public-graph edges | 131 |

Projection version: `2026-07-21.v1`. The private graph remains local and gitignored. The public graph contains no raw task titles, local paths, email addresses, session identifiers, connector identifiers, or secrets.

## Artifact receipts

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `atlas-public.json` | 87,676 | `2edfac7d8c4f3a81938ae6686c358541337a6ab297a51ea3875707131e920262` |
| `public-receipt.json` | 2,105 | `8ccf5a2b56fc4086b9c001097b4194b65975eb625a05ac8d93ccd815e2ff7408` |
| `og.png` | 1,332,388 | `421e1fd16f2ecb6e3fa568223825320f28b3b76fb8c3727e24d0871fa8d46062` |
| `popp1ns-cinematic-v3.tar.gz` | 4,195,104 | `73e29416e7546a11779b5f245a26ac871dfe4253635c8e3743424cd104502d0c` |
| Corrected 91-second contest video | 17,093,010 | `a4b4f03e994938195b15618e9e2779c327574fb2ae1dc0922e83c518cea9983d` |

The public JSON is 6,929 bytes when gzip-compressed, below the 1 MB acceptance ceiling. The cinematic deploy archive is 4.00 MiB, below the 45 MB ceiling. Sites recorded the unpacked archive as 10,516,480 bytes with content hash `sha256:10301abaaeba8aafa5af5b03bea79bdcb03f533b50cbaacf2cfe277d1b3886fd`.

## FaithAI visual provenance

All three GLBs are byte-identical copies from FaithAI preserved tag `cinematic-baseline-20260718`, peeled commit `49ef80865011e5682586bc66d8a6cfe49ae2c40b`. Full transformation details are in `PROVENANCE.md`.

| Asset | SHA-256 |
|---|---|
| `gravity-well.glb` | `b10bbb1396d0ffcbe71774758c0dbb90400afb7d31c6c8ca011804b983906682` |
| `memory-terrain.glb` | `c4bd04735e672b6020c195d0301e9f3065eeba883d34feb51a3dba46a27cf0ae` |
| `mission-rooms.glb` | `fd22562fd57eac7e372db2400b9a83bee559f7a642d549ad803c44eb6a705953` |
| Galaxy fallback | `e93ebe48bcf43cf5cfc8eb82fbca4cf81637d37d8ca3671d8a78696b824c17c1` |
| Earth fallback | `5311a01056126d073a7bec4e6177bc789452d872607cdbf526218bfd652e5cc4` |
| Rooms fallback | `a1ba806e207a7194f6e2c9110cd84015a83c38c401837d595a63eb3a1221daac` |

## Validation receipt

- `npm test`: **17/17 passing**, including privacy rejection, truthful PoP status, server render, all FaithAI assets, featured journeys, scene math, and live-site queries.
- ESLint: passing.
- TypeScript `--noEmit`: passing.
- Production dependency audit: **0 known vulnerabilities**.
- Deployment scan: no absolute local paths, email addresses, credential patterns, UUID-style session identifiers, or secrets found in `dist` or public data.
- Browser checks: desktop shell, WebGL canvas, Earth image fallback, stable PoP deep link, guide route, and 390 px mobile layout verified; document width equals viewport width.
- Reduced-motion emulation: `prefers-reduced-motion: reduce` is detected, WebGL is omitted, and the complete image map remains available.
- Live probes: `/`, `/data/atlas-public.json`, and `POST /api/guide` returned HTTP 200. Prince of Pricing routed `family-banking > project-prince-of-pricing` with status `product-design`.
- Public Sites deployment: succeeded on cinematic version 3.
- Devpost submission: confirmed on the public project page at [devpost.com/software/popp1ns-faith-s-endless-project-atlas](https://devpost.com/software/popp1ns-faith-s-endless-project-atlas).
- Corrected demo: [youtu.be/m0WohjC_HWM](https://youtu.be/m0WohjC_HWM), embedded in the submitted Devpost project.

## Known limitations

- Website status is a recorded snapshot, not continuous uptime monitoring.
- The production Sites environment had no OpenAI server secret at release time. Deterministic search and routing are fully operational; the source-complete GPT-5.6 enhancement remains inactive until a secret can be injected without exposing it through chat, logs, source, or receipts.
- The lazily loaded Three.js client chunk exceeds the build tool's generic 500 KB warning threshold; the semantic Index and image maps render independently before 3D.
- Accounts, uploads, comments, payments, public corrections, and real-time collaboration are outside v1.
- The Canva contest card is saved as an editable branded design. The optional five-slide Canva storyboard still has a separate completion state recorded in `MEDIA_RECEIPT.md`; it was not required to complete the submitted Devpost entry.

## Authorship

Faith Cheltenham is the founder, product strategist, technologist, creative director, ecosystem architect, source owner, and final reviewer. Codex assisted with Build Week implementation, privacy projection, testing, documentation, packaging, and deployment under Faith's direction.
