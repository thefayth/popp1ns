# POPP1NS Build Week Submission Checklist

This file is the release gate. Do not describe POPP1NS as launched or submitted until the corresponding evidence exists.

## Product

- [ ] Landing threshold renders the product name, tagline, and receipt-backed counts.
- [ ] Semantic Index supports search, type/status filters, keyboard selection, and project rooms.
- [ ] Galaxy, Earth, and Rooms views use the three provenance-recorded FaithAI assets.
- [ ] Mobile defaults to a complete non-WebGL experience with optional 3D.
- [ ] Reduced-motion and WebGL-failure modes retain all core navigation.
- [ ] `/?entity=<public-id>` opens a stable shareable room.
- [ ] “Copy collaboration brief” produces only public-safe text and gives accessible success/failure feedback.
- [ ] Prince of Pricing routes through Banking and is labeled as product design.
- [ ] Movement Memory and The Children’s Internet open as distinct rooms.
- [ ] Website doors appear only for URLs verified in the release snapshot.

## Data and privacy

- [ ] Source inventories were refreshed for this release; displayed totals were not copied from an old audit.
- [ ] Every refreshed record is represented as a public entity or truthful sealed aggregate.
- [ ] `private-atlas.json` is local-only, ignored by Git, and absent from the deployment package.
- [ ] Public graph schema and referential-integrity checks pass.
- [ ] Duplicate IDs, dangling edges, and unsafe/non-HTTPS public URLs are rejected.
- [ ] Deployment bundle contains no local path, working directory, task title, session ID, email, token, credential, authorization header, or unapproved platform identifier.
- [ ] Sensitive categories remain sealed or excluded.
- [ ] Public graph is below 1 MB compressed.
- [ ] Complete deploy archive is below 45 MB.
- [ ] Release receipt records snapshot time, counts, projection version, tests, and hashes.

## GPT-5.6 guide

- [ ] `POST /api/guide` validates query length and public entity IDs.
- [ ] Deterministic ranking works with the OpenAI request disabled.
- [ ] Model requests use `gpt-5.6-sol`, Structured Outputs, low reasoning, low verbosity, and `store: false`.
- [ ] The model receives only the top public-safe candidates.
- [ ] Server rejects cited entity IDs not present in those candidates.
- [ ] Insufficient evidence returns `found: false` or a clear deterministic limitation.
- [ ] D1 limits enforce eight calls per anonymous device and 300 globally per UTC day.
- [ ] D1 retains no query, response, IP address, email, or user profile.
- [ ] Prince of Pricing, Movement Memory, The Children’s Internet, live-site, private-query, quota, and model-failure cases pass.

## Quality checks

- [ ] `npm run build` passes from a clean release checkout.
- [ ] `npm test` passes.
- [ ] `npm run lint` passes or every remaining warning is recorded as a known limitation.
- [ ] Keyboard-only flow completes landing → search → route → room → collaboration brief.
- [ ] Screen-reader names, focus order, contrast, reduced motion, and status announcements are checked.
- [ ] Desktop and mobile layouts are visually inspected.
- [ ] 3D is lazy-loaded and does not block the first usable interface.
- [ ] WebGL context loss and asset-load failure produce a usable fallback.
- [ ] Social preview and fallback images remain under their stated size budgets.
- [ ] No console error occurs in the recorded happy path.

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
- [ ] `PROVENANCE.md` records imported asset origins, commit, transformations, and hashes.
- [ ] Final README release facts match the release receipt.
- [ ] Faith/Codex responsibilities and reused/new work are stated accurately.
- [ ] No unverified historical, deployment, ownership, or product-maturity claim appears in submission copy.

## Media and submission

- [ ] Five-slide Canva storyboard uses the XXYYZZ Society brand kit: threshold, topology, Prince of Pricing route, privacy/provenance, founder impact.
- [ ] 1200×630 contest card is exported and visually checked.
- [ ] 90–120 second demo follows the approved script and shows the verified release.
- [ ] Captions are added and names are spelled correctly.
- [ ] Backup deterministic-fallback recording exists.
- [ ] Product description fits the contest form and links to the exact public release.
- [ ] Public Sites smoke test passes in a logged-out browser.
- [ ] Release receipt records **TODO: FINAL_PUBLIC_URL**.
- [ ] Release receipt records **TODO: FINAL_SITES_VERSION**.
- [ ] Release receipt records **TODO: FINAL_COMMIT**.
- [ ] Release receipt records **TODO: FINAL_ARTIFACT_HASHES**.
- [ ] Faith completes the final approximately 60-second review.
- [ ] Faith performs the account-bound final submission action if required.
- [ ] Submission confirmation is saved as a receipt.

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
