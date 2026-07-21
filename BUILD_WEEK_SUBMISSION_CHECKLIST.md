# POPP1NS Build Week Submission Checklist

This file is the release gate. Do not describe POPP1NS as launched or submitted until the corresponding evidence exists.

## Product

- [x] Landing threshold renders the product name, tagline, and receipt-backed counts.
- [x] Semantic Index supports search, type/status filters, keyboard selection, and project rooms.
- [x] Galaxy, Earth, and Rooms views use the three provenance-recorded FaithAI assets.
- [x] Mobile defaults to a complete non-WebGL experience with optional 3D.
- [x] Reduced-motion and WebGL-failure modes retain all core navigation.
- [x] `/?entity=<public-id>` opens a stable shareable room.
- [x] “Copy collaboration brief” produces only public-safe text and gives accessible success/failure feedback.
- [x] Prince of Pricing routes through Banking and is labeled as product design.
- [x] Movement Memory and The Children’s Internet open as distinct rooms.
- [x] Website doors appear only for URLs verified in the release snapshot.

## Data and privacy

- [x] Source inventories were refreshed for this release; displayed totals were not copied from an old audit.
- [x] Every refreshed record is represented as a public entity or truthful sealed aggregate.
- [x] `private-atlas.json` is local-only, ignored by Git, and absent from the deployment package.
- [x] Public graph schema and referential-integrity checks pass.
- [x] Duplicate IDs, dangling edges, and unsafe/non-HTTPS public URLs are rejected.
- [x] Deployment bundle contains no local path, working directory, task title, session ID, email, token, credential, authorization header, or unapproved platform identifier.
- [x] Sensitive categories remain sealed or excluded.
- [x] Public graph is below 1 MB compressed.
- [x] Complete deploy archive is below 45 MB.
- [x] Release receipt records snapshot time, counts, projection version, tests, and hashes.

## GPT-5.6 guide

- [x] `POST /api/guide` validates query length and public entity IDs.
- [x] Deterministic ranking works with the OpenAI request disabled.
- [x] Model requests use `gpt-5.6-sol`, Structured Outputs, low reasoning, low verbosity, and `store: false`.
- [x] The model receives only the top public-safe candidates.
- [x] Server rejects cited entity IDs not present in those candidates.
- [x] Insufficient evidence returns `found: false` or a clear deterministic limitation.
- [x] D1 limits enforce eight calls per anonymous device and 300 globally per UTC day.
- [x] D1 retains no query, response, IP address, email, or user profile.
- [x] Prince of Pricing, Movement Memory, The Children’s Internet, live-site, private-query, quota, and model-failure cases pass.

## Quality checks

- [x] `npm run build` passes from the release branch.
- [x] `npm test` passes.
- [x] `npm run lint` passes or every remaining warning is recorded as a known limitation.
- [x] Keyboard-only flow completes scale navigation, search, route, room, and collaboration-brief copy.
- [x] Accessible names, focus order, contrast, reduced motion, and status announcements are checked.
- [x] Desktop and mobile layouts are visually inspected.
- [x] 3D is lazy-loaded and does not block the first usable interface.
- [x] WebGL absence, static-render mode, and asset-load failure preserve the usable image fallback.
- [x] Social preview and fallback images remain under their stated size budgets.
- [x] No console error occurs in the verified desktop, mobile, or reduced-motion happy paths.

## Documentation and authorship

- [x] `BUILD_WEEK_README.md`
- [x] `BUILD_WEEK_PROJECT_DESCRIPTION.md`
- [x] `BUILD_WEEK_DEMO_SCRIPT.md`
- [x] `BUILD_WEEK_VIDEO_SHOT_LIST.md`
- [x] `BUILD_WEEK_TECHNICAL_ARCHITECTURE.md`
- [x] `BUILD_WEEK_JUDGING_ALIGNMENT.md`
- [x] `BUILD_WEEK_PRIVACY_AND_PROVENANCE.md`
- [x] `BUILD_WEEK_SUBMISSION_CHECKLIST.md`
- [x] `BUILD_WEEK_KNOWN_LIMITATIONS.md`
- [x] `BUILD_WEEK_FOUNDER_STORY.md`
- [x] `PROVENANCE.md` records imported asset origins, commit, transformations, and hashes.
- [x] Final README release facts match the release receipt.
- [x] Faith/Codex responsibilities and reused/new work are stated accurately.
- [x] No unverified historical, deployment, ownership, or product-maturity claim appears in submission copy.

## Media and submission

- [ ] Five-slide Canva storyboard uses the XXYYZZ Society brand kit: threshold, topology, Prince of Pricing route, privacy/provenance, founder impact.
- [x] 1200×630 contest card is exported and visually checked.
- [x] 91-second editorial demo follows the approved claims and shows the verified product story.
- [x] Burned captions are added and Faith Cheltenham, POPP1NS, Prince of Pricing, Banking, Movement Memory, The Children's Internet, Codex, and GPT are spelled correctly.
- [x] The spoken `POPP1NS` brand is pronounced “Poppins” in every narration cue; the corrected public master is embedded on Devpost.
- [x] The completed narration demonstrates the deterministic fallback as the production baseline.
- [x] Product description fits the contest form and links to the exact public release.
- [x] Public Sites smoke test passes in a logged-out browser.
- [x] Release receipt records the final public URL.
- [x] Release receipt records the promoted cinematic Sites version.
- [x] Release receipt records the deployed source commit.
- [x] Release receipt records public-data, asset, and deploy hashes.
- [x] Faith authorized the final account-bound submission action.
- [x] POPP1NS was submitted under the `xlivesstill` Devpost account.
- [x] Submission confirmation is saved in `SUBMISSION_RECEIPT.md`.

## Required final build summary

Before handoff, report in one place:

- what was reused from FaithAI and other existing source systems;
- what was newly built for POPP1NS;
- what Codex implemented or prepared;
- what Faith designed, directed, supplied, authored, and reviewed;
- which inventory snapshots were used;
- which categories were sealed or excluded;
- what works and what remains prototype-level;
- local repository path;
- build, test, and release procedure;
- public URL and release version if deployed;
- submission readiness and remaining blockers.
