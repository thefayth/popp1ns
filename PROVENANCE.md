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

The original 1920x1080 PNGs remain preserved in the FaithAI tag and are not duplicated in the POPP1NS deploy. POPP1NS ships deterministic 1565x886 WebP derivatives created with Pillow 12.1.1, RGB conversion, quality 82, and method 6. A fixed crop of `(355, 150, 1920, 1036)` removes the prior participant/navigation shell while retaining the complete spatial scene. No resize, generative edit, or other compositional edit was applied.

| View | Preserved FaithAI PNG | Original bytes / SHA-256 | POPP1NS WebP | Deploy bytes / SHA-256 |
| --- | --- | --- | --- | --- |
| Galaxy | `outputs/FAITHAI-galaxy-v2-01-far-field.png` | 312,231 / `453f30bb191325727b86d58d728cf6670c4f71e2436d10e1f100b61eca7bc262` | `public/assets/fallbacks/galaxy.webp` | 22,482 / `e93ebe48bcf43cf5cfc8eb82fbca4cf81637d37d8ca3671d8a78696b824c17c1` |
| Earth terrain map | `outputs/FAITHAI-galaxy-v2-02-earth-terrain.png` | 284,267 / `e996c342311c78e5166f04986b1502601a8770d2d1049a354a8c989265b1079d` | `public/assets/fallbacks/earth-terrain.webp` | 13,890 / `5311a01056126d073a7bec4e6177bc789452d872607cdbf526218bfd652e5cc4` |
| Mission rooms | `outputs/FAITHAI-galaxy-v2-03-mission-rooms.png` | 331,371 / `3f33daa4a1a075ba757feb2deab8f5676e96bd9d2b8a715faccbdf73212eda18` | `public/assets/fallbacks/mission-rooms.webp` | 20,736 / `a1ba806e207a7194f6e2c9110cd84015a83c38c401837d595a63eb3a1221daac` |

The repeatable conversion utility is `scripts/optimize-faithai-fallbacks.py`. Every fallback is below the 250 KB launch ceiling.

## Authorship and reuse boundary

These are recovered FaithAI project assets under Faith Cheltenham's project authorship and control. Codex performed only the recorded extraction, hashing, packaging, and lossless-dimension WebP conversion. This recovery adds no P. L. Travers, Mary Shepard, Disney, or other third-party character art, illustration, typography, film imagery, or trade dress. The POPP1NS product may use its own original endless-container and topographic-world motifs, but those motifs must not be represented as licensed Mary Poppins artwork.
