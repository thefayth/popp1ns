# POPP1NS Known Limitations

These are deliberate or accepted boundaries of the Build Week release. They should be stated plainly rather than hidden behind the visual experience.

## Inventory and evidence

- POPP1NS is a release-time snapshot, not a continuously synchronized index. Work created after the source snapshot will appear in a later version.
- Automated discovery can identify source signals and activity but cannot determine product maturity by itself. Curated labels and explicit evidence remain authoritative.
- A sealed aggregate proves only that excluded records exist within a part of the topology. It does not reveal their names, contents, or reasons for sensitivity.
- Project-family and relationship mappings can be incomplete or disputed. Unresolved relationships remain marked as unresolved rather than inferred into certainty.
- Website verification is point-in-time. A URL that passed the release check may later change, redirect, or become unavailable.
- POPP1NS does not establish legal ownership, licensing, copyright status, historical truth, or commercial readiness. It records the evidence class available to the release.

## Search and AI

- The deterministic ranker searches the public projection only. It cannot discover sealed or excluded records.
- GPT-5.6 receives only a small ranked candidate set, so it may miss a relevant entity outside that set.
- The guide is a navigator, not an open-domain assistant. It has no web search, private-file access, or authority to answer unrelated questions.
- Model output is validated against public entity IDs, but natural-language explanations may still be less precise than the underlying room data. The cited room remains authoritative.
- Daily call limits may trigger the deterministic fallback during high traffic.
- The deployed Sites environment did not contain an OpenAI server secret at release time. POPP1NS therefore launches with its fully functional deterministic guide; the validated GPT-5.6 enhancement is present in source but inactive until a secret can be injected without exposing or copying it through logs.
- VPS fallback was not activated because Sites built and published successfully.

## 3D and accessibility

- 3D performance varies by device and browser. Mobile defaults to the semantic Index, and users may choose the 3D view.
- WebGL loss, reduced-motion preference, unsupported graphics, or asset-load failure removes cinematic transitions but not search, rooms, links, or collaboration briefs.
- Spatial placement communicates family and relationship, not geographic location, organizational hierarchy, financial value, or project importance unless a room states that explicitly.
- Dense constellations are aggregated at distant camera levels to preserve legibility and performance.
- The release may not satisfy every specialized assistive-technology combination; keyboard, screen-reader naming, focus, contrast, reduced-motion, and non-WebGL paths are the required baseline checks.

## Collaboration and accounts

- “Collaborate” copies a public-safe brief or opens an approved contact surface. It is not a contribution workflow.
- The release has no accounts, profiles, uploads, comments, notifications, permissions, payments, public corrections, or real-time editing.
- There is no automatic Git synchronization, issue creation, pull request, repository access, or collaborator authorization.
- Public rooms do not expose private repositories or prove that a project is accepting contributions.

## Media links

- The exact live-atlas and Prince of Pricing URLs are saved in the YouTube description. YouTube visually truncates them on the watch page and will not make external description links clickable until the channel completes its one-time advanced-features verification. The submitted Devpost project contains an independently clickable live-atlas link.

## Privacy

- The projection reduces exposure but cannot make public facts private again. Public-safe inclusion must remain an explicit allowlist decision.
- The release does not publish raw task titles, conversation contents, working directories, local paths, or private source documents.
- D1 counters are designed not to store prompts or identity data; deployment verification must confirm the implementation matches that design.
- Privacy and secret scans reduce risk but do not replace final human review of the exact release artifact.

## Naming and visual inspiration

- POPP1NS is a working product name; this documentation does not represent trademark clearance.
- The release uses original endless-container, topography, constellation, door, and archival-room motifs. It does not use Mary Poppins character likeness, original-story art, film imagery, costume, wording, typography, songs, or trade dress.

## Release-status rule

Local success, a prepared Sites version, public deployment, and contest submission are different states. `RELEASE_RECEIPT.md` establishes the public launch, and `SUBMISSION_RECEIPT.md` records the confirmed OpenAI Build Week submission. POPP1NS may now be described as submitted; an OpenAI developer-community/social post remains a separate publishing action.
