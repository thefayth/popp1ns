# POPP1NS asset provenance

Generated: 2026-07-21 (America/Los_Angeles)

## Source boundary

- Source repository: `C:\Users\faith\Documents\Codex\2026-07-12\faithai`
- Preserved tag: `cinematic-baseline-20260718`
- Peeled source commit: `49ef80865011e5682586bc66d8a6cfe49ae2c40b`
- Recovery method: `git archive` against the tag, followed by exact binary copies into POPP1NS. The source repository was never checked out, edited, staged, or deployed.
- FaithAI remained on `codex/thefaythai-ascii-field-kit`. Its pre-existing untracked `receipts/previews/` directory was not read, changed, or copied.
- The current FaithAI branch and the live thefaythai site were untouched. POPP1NS is a separate project and deployment lane.

## Exact 3D recoveries

These GLBs are byte-for-byte copies. `memory-terrain.glb` is the FaithAI Earth/topography asset requested for POPP1NS.

| Runtime role | FaithAI tag path | POPP1NS deploy path | Bytes | SHA-256 |
| --- | --- | --- | ---: | --- |
| Galaxy / gravity field | `apps/web/public/assets/3d/gravity-well.glb` | `public/assets/3d/gravity-well.glb` | 2,149,204 | `b10bbb1396d0ffcbe71774758c0dbb90400afb7d31c6c8ca011804b983906682` |
| Earth / project topography | `apps/web/public/assets/3d/memory-terrain.glb` | `public/assets/3d/memory-terrain.glb` | 584,448 | `c4bd04735e672b6020c195d0301e9f3065eeba883d34feb51a3dba46a27cf0ae` |
| Mission rooms | `apps/web/public/assets/3d/mission-rooms.glb` | `public/assets/3d/mission-rooms.glb` | 538,612 | `fd22562fd57eac7e372db2400b9a83bee559f7a642d549ad803c44eb6a705953` |

## Reference views and deploy fallbacks

The original 1920x1080 PNGs remain preserved in the FaithAI tag and are not duplicated in the POPP1NS deploy. POPP1NS ships deterministic 1600x900 WebP derivatives created with Pillow 12.1.1, RGB conversion, a fixed crop of `(355, 150, 1920, 1036)`, Lanczos resize, quality 88, and method 6. The crop removes the prior participant/navigation shell while retaining the complete spatial scene; no generative or compositional edit was applied.

| View | Preserved FaithAI PNG | Original bytes / SHA-256 | POPP1NS WebP | Deploy bytes / SHA-256 |
| --- | --- | --- | --- | --- |
| Galaxy | `outputs/FAITHAI-galaxy-v2-01-far-field.png` | 312,231 / `453f30bb191325727b86d58d728cf6670c4f71e2436d10e1f100b61eca7bc262` | `public/assets/fallbacks/galaxy.webp` | 29,254 / `57c970b16cd1a994c428b1271f164cd06ca72e1fb3a1f639ea139b6d5db38534` |
| Earth terrain map | `outputs/FAITHAI-galaxy-v2-02-earth-terrain.png` | 284,267 / `e996c342311c78e5166f04986b1502601a8770d2d1049a354a8c989265b1079d` | `public/assets/fallbacks/earth-terrain.webp` | 17,944 / `4a82135e30db52bb33b19175608d0d6be1ace8c9826e458f958b16e20ecb132d` |
| Mission rooms | `outputs/FAITHAI-galaxy-v2-03-mission-rooms.png` | 331,371 / `3f33daa4a1a075ba757feb2deab8f5676e96bd9d2b8a715faccbdf73212eda18` | `public/assets/fallbacks/mission-rooms.webp` | 26,880 / `d6850037fa8b2344b6bd407cbfe279cf6d8438aa3f9c69ee61725118b2363e52` |

The repeatable conversion utility is `scripts/optimize-faithai-fallbacks.py`. Every fallback is below the 250 KB launch ceiling.

## Cinematic release artwork

The hero aperture is original POPP1NS artwork generated for this release. It depicts an abstract impossible archive aperture in navy, cream, brass, rust, and olive, with no people, characters, logos, copied illustration, film costume, or trade dress. The transparent opening is deliberately composited over the verified FaithAI Earth fallback in the product shell.

| Asset | Bytes | SHA-256 |
| --- | ---: | --- |
| `public/assets/hero/hero-aperture.webp` | 328,994 | `8a82d4ef402c647186a0cafb74c047b65b0aafa9d9df7b3803d06a4d892a97ee` |
| `public/og.png` (1200x630 social preview) | 1,332,388 | `421e1fd16f2ecb6e3fa568223825320f28b3b76fb8c3727e24d0871fa8d46062` |

## Self-hosted typography

The release self-hosts three WOFF2 files from their official upstream repositories. Both families use the SIL Open Font License 1.1; verbatim license texts ship under `licenses/fonts/`.

| Runtime role | Upstream source | Pinned commit | Bytes | SHA-256 |
| --- | --- | --- | ---: | --- |
| Instrument Serif regular | `Instrument/instrument-serif` | `65c0ef225f386a3c7e87570a4aa9cc0262c2fd81` | 27,440 | `ca21b99b0d6b88a0dc34cebfe48104611e5c7f8f92746bed26c37aa470174322` |
| Geist Sans variable | `vercel/geist-font` | `10dc7658f13c38a474cde201bb09a4617267545b` | 69,760 | `2ffebe993e969069a9789d15164b7715d42491b5835516c5e3b935d5f81b05f1` |
| Geist Mono variable | `vercel/geist-font` | `10dc7658f13c38a474cde201bb09a4617267545b` | 71,596 | `afaacc4c5fbba89d2ebf7a02dc4070208540874592a5504d57175782fe893101` |

## Authorship and reuse boundary

These are recovered FaithAI project assets under Faith Cheltenham's project authorship and control. Codex performed only the recorded extraction, hashing, packaging, and lossless-dimension WebP conversion. This recovery adds no P. L. Travers, Mary Shepard, Disney, or other third-party character art, illustration, typography, film imagery, or trade dress. The POPP1NS product may use its own original endless-container and topographic-world motifs, but those motifs must not be represented as licensed Mary Poppins artwork.
