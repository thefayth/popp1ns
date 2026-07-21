# POPP1NS Technical Architecture

## Design objective

POPP1NS converts several private evidence sources into a small, static, public-safe graph that can be explored through semantic HTML, a progressive 3D world, and a constrained GPT-5.6 route guide. It intentionally avoids a graph database and a general-purpose chatbot for the contest release.

## Capacity and constraints

- Expected release scale is hundreds to low thousands of entities and edges, not millions.
- The compressed public graph must remain below 1 MB and the complete deploy archive below 45 MB.
- The server-side guide is capped at eight calls per anonymous device and 300 globally per UTC day.
- Source updates are periodic release builds; the public product does not need real-time ingestion or synchronization.
- Website checks use existing inventories plus low-volume verification. POPP1NS does not crawl the public web aggressively.

At this scale, a static graph is faster to ship, easier to audit, cheaper to host, and more reversible than a graph database or distributed ingestion system. If the ecosystem later outgrows the single public artifact, family-level graph partitions can become independently cached levels of detail without changing public entity IDs.

```mermaid
flowchart LR
    T["Read-only Codex metadata"] --> N["Local normalizer"]
    F["Filesystem project signals"] --> N
    L["Curated project ledger"] --> N
    U["Website and deployment records"] --> N
    N --> V["Private atlas — local only"]
    V --> P["Allowlist and privacy projection"]
    P --> G["Versioned public graph"]
    P --> R["Public release receipt"]
    G --> I["Semantic Index and rooms"]
    G --> X["Lazy Galaxy / Earth / rooms"]
    G --> D["Deterministic ranker"]
    D --> A["GPT-5.6 guide"]
    A --> M["Map route and cited room"]
    D --> M
```

## Source and build pipeline

1. Read Codex metadata from its database in read-only mode; do not copy task text into the public product.
2. Run the existing filesystem signal discovery and curated-ledger processes against their source locations.
3. Parse website and route records separately so a domain is a deployment entity and routes are children, not duplicate projects.
4. Normalize records into a private, versioned graph with stable internal identifiers.
5. Apply allowlists, sensitive-category rules, path stripping, field minimization, and sealed aggregation.
6. Validate the public graph for schema errors, dangling edges, duplicate IDs, forbidden strings, unsafe URLs, and secret patterns.
7. Emit the browser artifact, release receipt, and hashes. The private artifact remains local and gitignored.

All displayed counts come from the current release receipt. They are not copied from an older audit report.

## Public graph contracts

```ts
type EntityKind =
  | "family"
  | "project"
  | "task_activity"
  | "signal"
  | "website"
  | "route"
  | "room"
  | "sealed";

type AtlasEntity = {
  id: string;
  kind: EntityKind;
  name: string;
  summary: string;
  parentId: string | null;
  status: string;
  evidenceClass: string;
  visibility: "public" | "sealed";
  owner: string;
  technology: string[];
  updatedAt: string | null;
  counts: Record<string, number>;
  publicUrl?: string;
  verifiedAt?: string;
};

type AtlasEdge = {
  from: string;
  to: string;
  relationship:
    | "contains"
    | "worked_on"
    | "implemented_by"
    | "deployed_at"
    | "routes_to"
    | "related_to"
    | "unresolved";
  evidenceClass: string;
  visibility: "public" | "sealed";
};
```

Public interfaces:

- `GET /data/atlas-public.json` returns the versioned public graph.
- `/?entity=<public-id>` opens a stable, shareable project-room state.
- `POST /api/guide` accepts `{ query: string, currentEntityId?: string }`.

Guide response:

```ts
type GuideResponse = {
  found: boolean;
  answer: string;
  primaryEntityId: string | null;
  route: string[];
  evidence: Array<{ entityId: string; reason: string }>;
  limits: string;
};
```

## Search and GPT guide

The client-side deterministic ranker tokenizes and normalizes the query, scores exact name matches, aliases, summaries, kinds, and family relationships, and returns a route through graph parents and edges. This is the always-available search path.

For guide requests, the server:

1. Validates query length and the optional public entity ID.
2. Checks an anonymous daily limit.
3. Ranks the public graph deterministically.
4. Sends only the top public-safe candidate records to `gpt-5.6-sol` through the Responses API.
5. Requests low reasoning, low verbosity, `store: false`, and a strict Structured Output matching `GuideResponse`.
6. Rejects entity IDs absent from the supplied candidates and returns the deterministic result when validation or the model fails.

The model has no web-search tool, private graph access, filesystem access, or authority to invent a route.

## Abuse protection and storage

D1 stores fixed-UTC-window counter rows only. The release target is eight calls per anonymous device per UTC day and 300 calls globally per UTC day. Device buckets are generated from a stable anonymous cookie and one-way hash. Query text, response text, IP addresses, emails, and user profiles are not written to D1. A fixed window is intentionally simple at this traffic level; possible boundary bursts are tolerated because the global limit is conservative and the guide has a zero-cost deterministic fallback.

The public product does not require authentication. The contest build has no account, upload, comment, or collaboration database.

## Rendering architecture

- The semantic Index and project room render first and remain the source of truth.
- The 3D client loads dynamically after the usable interface.
- React Three Fiber renders the scene; Three.js provides `GLTFLoader` and orbit controls without the heavier all-purpose helper bundle.
- Instanced meshes represent repeated stars and markers.
- Device pixel ratio is capped, and labels and graph detail are reduced hierarchically as the camera pulls away. The browser loads the small versioned graph once rather than requesting image tiles or live route segments.
- `gravity-well.glb`, `memory-terrain.glb`, and `mission-rooms.glb` are Faith-owned source artifacts recovered from the preserved FaithAI cinematic tag and copied with provenance.
- Mobile defaults to the Index and rooms; 3D is opt-in. Reduced-motion, WebGL failure, and context loss preserve a complete 2D experience.
- The three optimized fallback images and the social card remain below their release size budgets.

## Hosting and fallback

The primary host is a new public OpenAI Sites project, `popp1ns-endless-project-atlas`. The FaithAI project and its ASCII deployment are not modified. No custom domain is required.

If two reproducible Sites deployments fail after reducing optional 3D assets, the static build can move to an isolated HTTPS VPS vhost. The GPT endpoint remains disabled on that fallback unless server-side secret injection can be proven safe. Static search and map navigation continue to work.

## Verification gates

- Schema and referential-integrity tests for entities and edges
- Golden searches for Prince of Pricing, Movement Memory, The Children’s Internet, and live sites
- GPT schema, candidate-citation, refusal, rate-limit, and fallback tests
- Secret, email, local-path, task-title, session-ID, and internal-platform-ID scans
- Keyboard, screen-reader, reduced-motion, mobile, no-WebGL, and WebGL-loss checks
- Build, lint, rendered HTML, asset-size, public-JSON-size, and deployment-archive-size checks
- Release receipt with commit, source snapshot, projection version, test result, public URL, Sites version, and hashes
