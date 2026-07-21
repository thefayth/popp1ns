# POPP1NS — Faith's Endless Project Atlas

**A bag with no bottom. A world with receipts.**

POPP1NS is Faith Cheltenham's public, source-backed developer world: a searchable atlas of project families, projects, Codex activity, source signals, public websites, and collaboration rooms. Private work remains visible only as truthful sealed counts.

The featured route travels through **Banking → Prince of Pricing**, where the evidence correctly identifies PoP as product design—not implemented software. Movement Memory, Children's Internet, and FaithAI are additional featured rooms.

## What ships

- An authoritative accessible Index that works before 3D loads.
- The recovered FaithAI Earth/topography globe, galaxy, and rooms as progressive 3D enhancement.
- Image-map fallbacks for mobile, reduced motion, and no-WebGL use.
- Search, status/type filters, stable `?entity=<public-id>` links, and collaboration briefs.
- A deterministic public guide with an optional GPT-5.6 route layer.
- A build-time privacy projection, public receipt, and sealed aggregate representation.
- Anonymous D1 daily counters only: no prompts, IP addresses, or profiles are stored.

## Architecture

```mermaid
flowchart LR
  A["Private source snapshots"] --> N["Local normalizer"]
  N --> P["Privacy projection"]
  P --> J["Public atlas JSON"]
  J --> I["Accessible Index"]
  J --> V["FaithAI 3D worlds"]
  J --> G["Deterministic and GPT guide"]
  P --> S["Sealed aggregate counts"]
```

`local/private-atlas.json` is generated locally, ignored by Git, and never deployed. `public/data/atlas-public.json` is the only graph loaded by the public site. See [PUBLIC_DATA_BOUNDARY.md](PUBLIC_DATA_BOUNDARY.md) and [PROVENANCE.md](PROVENANCE.md).

## Local commands

```bash
npm install
npm run build:atlas
npm run dev
npm run lint
npx tsc --noEmit
npm test
```

The AI route layer reads `OPENAI_API_KEY` only on the server. If the key, quota, model, or D1 binding is unavailable, atlas search and deterministic routing remain fully functional.

## Ownership and attribution

Faith Cheltenham is the founder, product strategist, technologist, creative director, ecosystem architect, source owner, and final reviewer. Codex assisted with Build Week implementation, projection, validation, documentation, and deployment preparation. FaithAI asset origins and hashes are recorded in `PROVENANCE.md`.

## Build Week package

The ten contest documents are included at repository root under `BUILD_WEEK_*.md`. The final public URL, deployment version, release commit, tests, hashes, and known limitations are recorded in `RELEASE_RECEIPT.md`.
