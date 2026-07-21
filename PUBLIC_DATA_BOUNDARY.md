# POPP1NS Public Data Boundary

The public atlas shows the shape of Faith Cheltenham's project ecosystem without publishing the private archive that proves it.

## Deployed

- Allowlisted project, family, organization, website, and route names.
- Approved public summaries, evidence classifications, and maturity statuses.
- Stable opaque entity IDs and public-safe relationships.
- Verified public HTTPS URLs when available.
- Aggregate Codex activity, filesystem-signal, tracked-item, and website counts.
- Sealed entities that preserve excluded record counts without exposing their identities.
- Snapshot timestamps and artifact hashes.

## Local only

- Raw Codex task metadata and titles.
- Working directories, Windows paths, session identifiers, and connector IDs.
- Private correspondence, emails, personal records, confidential descriptions, and credentials.
- The unprojected graph at `local/private-atlas.json`.

## Enforcement

The allowlist projection runs at build time in `tools/build-atlas.mjs`. It rejects private path patterns, email addresses, task identifiers, duplicate IDs, dangling edges, and unsupported evidence inheritance. The public application imports only `public/data/atlas-public.json`; private inputs are not available to the browser or the guide endpoint.

The guide ranks public records before any model call. Only the top public candidates are sent, with `store: false`. Returned entity IDs are validated. D1 retains anonymous daily counters only—not queries, responses, IP addresses, or personal profiles.

See `BUILD_WEEK_PRIVACY_AND_PROVENANCE.md` for the full policy and `public/data/public-receipt.json` for the current snapshot receipt.
