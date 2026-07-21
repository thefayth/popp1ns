import assert from "node:assert/strict";
import test from "node:test";

import {
  parseCsv,
  parseUrlCatalog,
  stableId,
  validatePublicAtlas,
} from "../tools/build-atlas.mjs";

test("CSV parser preserves quoted commas and multiline fields", () => {
  const rows = parseCsv('name,note\r\n"Prince of Pricing","design, not implemented"\r\n"Rooms","line one\nline two"\r\n');
  assert.deepEqual(rows, [
    { name: "Prince of Pricing", note: "design, not implemented" },
    { name: "Rooms", note: "line one\nline two" },
  ]);
});

test("URL catalog parser captures structured rows so non-HTTPS records can be sealed", () => {
  const records = parseUrlCatalog(`
Total URL records: 1
| # | Domain / Surface | Kind | URL | Owner Prompt |
|---:|---|---|---|---|
| 1 | \`example.org\` | \`actual-or-tracked\` | https://example.org/demo | \`private note\` |
| 2 | \`legacy.example.org\` | \`redirect-alias\` | http://legacy.example.org/ | \`private note\` |
`);
  assert.deepEqual(records, [
    {
      catalogNumber: 1,
      domainLabel: "example.org",
      kind: "actual-or-tracked",
      url: "https://example.org/demo",
    },
    {
      catalogNumber: 2,
      domainLabel: "legacy.example.org",
      kind: "redirect-alias",
      url: "http://legacy.example.org/",
    },
  ]);
});

test("stable IDs are deterministic and do not expose source values verbatim", () => {
  assert.equal(stableId("site", "Example.org"), stableId("site", "Example.org"));
  assert.match(stableId("site", "Example.org"), /^site-example-org-[a-f0-9]{8}$/);
});

function minimalAtlas(overrides = {}) {
  const entities = [
    { id: "family-banking", kind: "family", name: "Banking", status: "source-backed-family" },
    {
      id: "project-prince-of-pricing",
      kind: "project",
      name: "Prince of Pricing",
      status: "product-design",
      counts: { taskActivity: 0, sourceSignals: 0 },
    },
    { id: "project-movement-memory", kind: "project", name: "Movement Memory", status: "launch-brief" },
    { id: "project-childrens-internet", kind: "project", name: "Children's Internet", status: "source-backed" },
    { id: "project-faithai", kind: "project", name: "FAITHAI", status: "source-backed" },
  ];
  return {
    version: "popp1ns.atlas.public.v1",
    generatedAt: "2026-07-21T00:00:00.000Z",
    summary: {
      taskRecords: 5,
      sourceSignals: 5,
      trackedItems: 5,
      websites: 0,
      publicEntities: 5,
      sealedEntities: 0,
    },
    entities,
    edges: [],
    featured: [
      "family-banking",
      "project-prince-of-pricing",
      "project-movement-memory",
      "project-childrens-internet",
      "project-faithai",
    ],
    ...overrides,
  };
}

test("validator accepts featured entities and truthful PoP evidence", () => {
  const atlas = minimalAtlas();
  atlas.entities[0].counts = { taskActivity: 5, sourceSignals: 5, trackedItems: 5 };
  const result = validatePublicAtlas(atlas);
  assert.equal(result.entityCount, 5);
});

test("validator rejects private paths, email addresses and task identifiers", () => {
  assert.throws(
    () =>
      validatePublicAtlas(
        minimalAtlas({
          entities: [
            ...minimalAtlas().entities,
            {
              id: "leak",
              kind: "sealed",
              name: "C:\\Users\\faith\\secret",
              summary: "owner@example.org 019f72c5-b343-7a92-86c3-f17aa667f2d7",
            },
          ],
        }),
      ),
    /Forbidden public content/,
  );
});

test("validator rejects duplicate IDs and dangling edges", () => {
  assert.throws(
    () =>
      validatePublicAtlas(
        minimalAtlas({
          entities: [...minimalAtlas().entities, minimalAtlas().entities[0]],
          edges: [
            {
              id: "edge-one",
              from: "missing",
              to: "family-banking",
              relationship: "contains",
            },
          ],
        }),
      ),
    /Duplicate entity id|Dangling edge source/,
  );
});

test("validator rejects implementation evidence inherited by Prince of Pricing", () => {
  const entities = minimalAtlas().entities.map((entity) =>
    entity.id === "project-prince-of-pricing"
      ? { ...entity, counts: { taskActivity: 1, sourceSignals: 2 } }
      : entity,
  );
  assert.throws(() => validatePublicAtlas(minimalAtlas({ entities })), /must not inherit Banking/);
});
