# POPP1NS — Faith’s Endless Project Atlas

> **A bag with no bottom. A world with receipts.**

POPP1NS is Faith Cheltenham’s visual, source-backed map of a large project ecosystem. It turns audited Codex activity, filesystem signals, tracked projects, and websites into a navigable world: project families become galaxies, projects become lands, source signals shape the terrain, websites become doors, and detailed project records become rooms.

This is a new sibling product. It does not replace FaithAI, and it does not modify the deployed ASCII FaithAI experience. It reuses three Faith-owned graphical artifacts from FaithAI’s preserved cinematic work—the galaxy, Earth terrain, and mission rooms—with explicit provenance and hashes.

## Build Week journey

The featured demonstration begins with a question: **“Where is Prince of Pricing?”**

POPP1NS searches its public-safe graph, routes from the wider ecosystem into the Banking family, crosses the Earth topography, and opens the Prince of Pricing room. The room describes PoP truthfully as product-design work, shows the evidence behind that classification, and exposes only approved collaboration information. Movement Memory and The Children’s Internet are additional featured rooms.

## What the product does

- Provides a searchable semantic Index that is usable without WebGL.
- Adds progressive 3D Galaxy, Earth, and Rooms views for spatial exploration.
- Maps every refreshed source record either to a public entity or to a truthful sealed aggregate.
- Creates stable share links with `/?entity=<public-id>`.
- Offers a GPT-5.6 guide over a strictly public-safe candidate set.
- Falls back to deterministic local ranking if the model, credential, quota, or network is unavailable.
- Generates a release receipt containing source counts, timestamps, projection version, tests, and artifact hashes.

## Truth and privacy boundary

The browser never receives the private atlas. The build pipeline reads source material locally, normalizes it into a private graph, and then produces a separate allowlisted public projection. Task titles, working directories, local paths, emails, session IDs, internal platform identifiers, credentials, and sensitive project descriptions are excluded. Private work remains visible only as sealed aggregate counts.

## Technical shape

- Vinext, React, TypeScript, and Cloudflare-compatible Sites hosting
- React Three Fiber and Three.js for progressive 3D rendering
- Static, versioned public graph for search and visualization
- `POST /api/guide` for GPT-assisted routing with Structured Outputs
- D1 daily counters for privacy-preserving abuse control; no stored prompts or IP addresses
- Accessible HTML Index as the authoritative navigation surface

See [BUILD_WEEK_TECHNICAL_ARCHITECTURE.md](./BUILD_WEEK_TECHNICAL_ARCHITECTURE.md) and [BUILD_WEEK_PRIVACY_AND_PROVENANCE.md](./BUILD_WEEK_PRIVACY_AND_PROVENANCE.md) for the full boundary.

## Local commands

```bash
npm install
npm run dev
npm run build
npm test
npm run lint
```

Deployment is performed by saving and publishing the verified build as a new OpenAI Sites project named `popp1ns-endless-project-atlas`. No custom-domain or DNS change is required for the contest release.

## Release facts

- Repository: independent `popp1ns` source repository; FaithAI remains untouched
- Submission status: **submitted to OpenAI Build Week** on Devpost under the `xlivesstill` account
- Devpost: [devpost.com/software/popp1ns-faith-s-endless-project-atlas](https://devpost.com/software/popp1ns-faith-s-endless-project-atlas)
- Corrected demo: [youtu.be/m0WohjC_HWM](https://youtu.be/m0WohjC_HWM)
- Public URL: [popp1ns-endless-project-atlas.indigo-iris-5804.chatgpt.site](https://popp1ns-endless-project-atlas.indigo-iris-5804.chatgpt.site)
- Sites version: **3**
- Release commit: `b1f1876340f15fd2876838abf5bf6b0f83d415c3`
- Release hashes: public atlas `2edfac7d8c4f3a81938ae6686c358541337a6ab297a51ea3875707131e920262`; deploy archive `73e29416e7546a11779b5f245a26ac871dfe4253635c8e3743424cd104502d0c`

## Authorship and Build Week contribution

Faith Cheltenham is the founder, product strategist, technologist, ecosystem architect, source owner, and creative director. POPP1NS consolidates years of her projects, websites, project ledgers, and technical direction into one navigable system.

Codex assisted during Build Week with repository assembly, source normalization, privacy projection, implementation, testing, documentation, release receipts, and deployment preparation under Faith’s direction. Build Week supplied the deadline—not the origin of the work.

## Deliberate exclusions

The contest release does not include user accounts, public uploads, comments, payments, real-time co-editing, private records, or an open-ended chatbot. It does not copy Mary Poppins characters, illustrations, wording, typography, film imagery, or trade dress. POPP1NS uses original endless-container, map, constellation, door, and archive motifs.
