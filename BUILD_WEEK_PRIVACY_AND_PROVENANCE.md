# POPP1NS Privacy and Provenance

## Core promise

POPP1NS shows the topology of Faith Cheltenham’s work without publishing the private archive that proves it. Privacy is enforced during artifact generation, not left to client-side hiding or prompt instructions.

## Data boundary

### Private inputs

The local normalizer may inspect, in read-only mode:

- Codex thread metadata required to count activity and associate it with project families;
- filesystem project signals and configuration presence;
- the curated project and product ledger;
- historical website/domain inventories and current sanitized Sites records;
- explicit public-safe project descriptions and ownership notes.

The private graph is local, gitignored, and never included in the deploy package.

### Public outputs

The public graph may contain:

- allowlisted project and family names;
- short approved descriptions;
- truthful maturity and evidence classifications;
- aggregate activity and signal counts;
- technologies already safe to disclose;
- verified public HTTPS URLs and verification dates;
- public-safe relationships and stable opaque IDs;
- sealed aggregate entities representing excluded records.

### Prohibited outputs

The deployed artifact must not contain:

- Codex task titles or conversation text;
- Windows paths, working directories, home-directory names, or session paths;
- private email addresses, phone numbers, addresses, or browser identity headers;
- tokens, keys, passwords, cookies, authorization headers, secret names, or vault contents;
- internal Sites project/version identifiers except the explicitly approved public release version recorded in the receipt;
- private family, legal, medical, financial, intimate, adult, political-strategy, or confidential client details;
- private correspondence, photographs, or third-party records;
- unsupported historical, ownership, deployment, or maturity claims.

## Projection procedure

1. Normalize raw records into the local private schema.
2. Classify each entity and field as public, aggregate-only, or prohibited.
3. Replace excluded entities with sealed aggregates at the appropriate family level.
4. Strip paths and local identifiers from surviving records.
5. Allowlist public URLs; require HTTPS and record the last verification date.
6. Generate opaque public IDs that do not encode source paths or session identifiers.
7. Validate every edge against the public entity set.
8. Scan serialized artifacts and the complete deployment bundle for forbidden patterns and likely credentials.
9. Hash the public graph, release receipt, imported 3D assets, and final deploy artifact.
10. Stop publication if any required scan fails.

Sealed records preserve count and topology only. They do not expose names, summaries, dates, paths, or inferred categories that would reveal the underlying subject.

## AI request boundary

The browser sends the question and optional current public entity ID to the guide endpoint. The server ranks the public graph and sends only a small candidate set to GPT-5.6. The private graph is neither loaded by the endpoint nor available to the model.

The request uses `store: false`. The response must match the published schema and cite only candidate entity IDs. The server validates all IDs. Invalid, insufficient, rate-limited, or unavailable responses fall back to deterministic search with a visible limitation message.

D1 stores only anonymous daily counter buckets. It does not store prompts, responses, IP addresses, emails, or user profiles. No user authentication is required for the release.

## Provenance layers

Each public claim should be traceable through four layers:

1. **Source class:** Codex activity, filesystem signal, curated ledger, website/deployment record, or explicit public description.
2. **Evidence class:** working/deployable, functional prototype, partial implementation, scaffold, documentation/design, historical archive, or unresolved.
3. **Projection decision:** public, sealed aggregate, or excluded.
4. **Release receipt:** snapshot timestamp, record counts, projection version, tests, hashes, commit, host version, and public URL.

Public rooms cite only public-safe source references. The receipt proves artifact integrity without publishing the private source path.

## Reused 3D work

The galaxy, Earth terrain, and mission-room GLBs originate in FaithAI’s preserved cinematic work and are owned source artifacts supplied by Faith. POPP1NS copies only the required release assets into a new sibling repository. `PROVENANCE.md` records the source repository, preserved tag/commit, original and copied hashes, and any transformation applied.

The interface and supporting artwork use original endless-container, map, constellation, and room concepts. No character likeness, original-story illustration, film imagery, distinctive typography, costume, wording, or trade dress is copied.

## Attribution

Faith Cheltenham is the founder, product strategist, technologist, creative director, ecosystem architect, source owner, and final reviewer. Existing project records retain their documented collaborator and organizational attribution where public and verified.

Codex is credited for Build Week implementation assistance: inventory processing, privacy projection, coding, testing, documentation, receipts, and deployment preparation. AI assistance does not transfer Faith’s authorship, ownership, or authority.

## Release evidence

Publication requires a receipt with:

- current source and public/sealed counts;
- projection rule version and timestamp;
- public graph and imported-asset hashes;
- build, test, lint, privacy-scan, and bundle-size results;
- release commit and exact deployment artifact hash;
- final public URL and Sites version;
- known limitations and excluded categories.

The release receipt must not contain private source paths, secrets, personal identifiers, or raw task content.
