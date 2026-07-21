# POPP1NS Release Receipt

## Release identity

- Product: **POPP1NS — Faith's Endless Project Atlas**
- Tagline: **A bag with no bottom. A world with receipts.**
- Public URL: [https://popp1ns-endless-project-atlas.indigo-iris-5804.chatgpt.site](https://popp1ns-endless-project-atlas.indigo-iris-5804.chatgpt.site)
- Host: OpenAI Sites
- Sites version: **2**
- Deployed source commit: `ab42bb47502001b01a5c1ea762ac32ad0de16fad`
- Production deployment completed: `2026-07-21T08:49:08Z`
- Access: public
- Existing FaithAI source branch and deployed site: untouched
- VPS fallback: not activated; Sites succeeded

Public launch is complete. Contest submission is not represented as complete; Faith's final review and any account-bound submit action remain separate.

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
| `og.png` | 991,936 | `5ee592577eb68a66ad662bbda2ff4e675468cf8893facdae6ab343366003b0ce` |
| Sites deploy archive | 3,317,837 | `b4f3afd82189fe13d917329874f7e7d778abb33d536bc220a0252bdfbc4dcd9e` |

The public JSON is 6,929 bytes when gzip-compressed, below the 1 MB acceptance ceiling. The complete deploy archive is 3.17 MiB, below the 45 MB ceiling. Sites recorded the unpacked archive as 9,584,640 bytes with content hash `sha256:0317f9d0c4ebb0adf8dba0239670fb1280fa923f9f4af3a474906de747e43da3`.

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

- `npm test`: **12/12 passing**, including privacy rejection, truthful PoP status, server render, all FaithAI assets, featured journeys, and live-site queries.
- ESLint: passing.
- TypeScript `--noEmit`: passing.
- Production dependency audit: **0 known vulnerabilities**.
- Deployment scan: no absolute local paths, email addresses, credential patterns, UUID-style session identifiers, or secrets found in `dist` or public data.
- Browser checks: desktop shell, WebGL canvas, Earth image fallback, stable PoP deep link, guide route, and 390 px mobile layout verified; document width equals viewport width.
- Reduced-motion emulation: `prefers-reduced-motion: reduce` is detected, WebGL is omitted, and the complete image map remains available.
- Live probes: `/`, `/data/atlas-public.json`, and `POST /api/guide` returned HTTP 200. Prince of Pricing routed `family-banking > project-prince-of-pricing` with status `product-design`.
- Public Sites deployment: succeeded on version 2.

## Known limitations

- Website status is a recorded snapshot, not continuous uptime monitoring.
- The production Sites environment had no OpenAI server secret at release time. Deterministic search and routing are fully operational; the source-complete GPT-5.6 enhancement remains inactive until a secret can be injected without exposing it through chat, logs, source, or receipts.
- The lazily loaded Three.js client chunk exceeds the build tool's generic 500 KB warning threshold; the semantic Index and image maps render independently before 3D.
- Accounts, uploads, comments, payments, public corrections, and real-time collaboration are outside v1.
- The Canva contest card is saved as an editable branded design. The five-slide Canva generation, HeyGen render, and contest-form submission have separate completion states recorded in `MEDIA_RECEIPT.md` and the submission checklist.

## Authorship

Faith Cheltenham is the founder, product strategist, technologist, creative director, ecosystem architect, source owner, and final reviewer. Codex assisted with Build Week implementation, privacy projection, testing, documentation, packaging, and deployment under Faith's direction.
