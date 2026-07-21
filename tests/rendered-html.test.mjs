import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { register } from "node:module";
import test from "node:test";

const root = new URL("../", import.meta.url);

// The production worker resolves this module inside workerd. Register a tiny
// test-only adapter so Node can import the built worker without pretending to
// provide any production bindings.
register("./cloudflare-loader.mjs", import.meta.url);

async function worker() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  return (await import(workerUrl.href)).default;
}

const runtimeEnv = {
  ASSETS: {
    fetch: async () => new Response("Not found", { status: 404 }),
  },
};

const runtimeContext = {
  waitUntil() {},
  passThroughOnException() {},
};

test("server-renders the POPP1NS product shell", async () => {
  const handler = await worker();
  const response = await handler.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    runtimeEnv,
    runtimeContext,
  );

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /POPP1NS/);
  assert.match(html, /A bag with no bottom/);
  assert.match(html, /Faith(?:&#x27;|')s Endless Project Atlas/);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape|react-loading-skeleton/i);
});

test("ships FaithAI Earth, galaxy, and rooms assets", async () => {
  const required = [
    "public/assets/3d/gravity-well.glb",
    "public/assets/3d/memory-terrain.glb",
    "public/assets/3d/mission-rooms.glb",
    "public/assets/fallbacks/galaxy.webp",
    "public/assets/fallbacks/earth-terrain.webp",
    "public/assets/fallbacks/mission-rooms.webp",
  ];
  for (const path of required) {
    const bytes = await readFile(new URL(path, root));
    assert.ok(bytes.byteLength > 32, `${path} should not be empty`);
  }
});

test("preserves the exact FaithAI GLBs and public projection", async () => {
  const expected = new Map([
    ["public/assets/3d/gravity-well.glb", "b10bbb1396d0ffcbe71774758c0dbb90400afb7d31c6c8ca011804b983906682"],
    ["public/assets/3d/memory-terrain.glb", "c4bd04735e672b6020c195d0301e9f3065eeba883d34feb51a3dba46a27cf0ae"],
    ["public/assets/3d/mission-rooms.glb", "fd22562fd57eac7e372db2400b9a83bee559f7a642d549ad803c44eb6a705953"],
    ["public/data/atlas-public.json", "2edfac7d8c4f3a81938ae6686c358541337a6ab297a51ea3875707131e920262"],
    ["public/data/public-receipt.json", "8ccf5a2b56fc4086b9c001097b4194b65975eb625a05ac8d93ccd815e2ff7408"],
  ]);

  for (const [path, digest] of expected) {
    const bytes = await readFile(new URL(path, root));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), digest, path);
  }
});

test("guide validates bad input without exposing runtime details", async () => {
  const handler = await worker();
  const response = await handler.fetch(
    new Request("http://localhost/api/guide", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query: "" }),
    }),
    runtimeEnv,
    runtimeContext,
  );
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    error: "Ask a question between 1 and 240 characters.",
  });
});

test("deterministic guide routes the featured contest journeys", async () => {
  const handler = await worker();
  const journeys = [
    ["Where is Prince of Pricing?", "project-prince-of-pricing"],
    ["Show me Movement Memory", "project-movement-memory"],
    ["Show me Children's Internet", "project-childrens-internet"],
  ];

  for (const [query, expectedId] of journeys) {
    const response = await handler.fetch(
      new Request("http://localhost/api/guide", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query }),
      }),
      runtimeEnv,
      runtimeContext,
    );
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.found, true);
    assert.equal(result.primaryEntityId, expectedId);
    assert.ok(result.route.includes(expectedId));
  }
});

test("deterministic guide returns public website destinations", async () => {
  const handler = await worker();
  const response = await handler.fetch(
    new Request("http://localhost/api/guide", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query: "Which sites are live?" }),
    }),
    runtimeEnv,
    runtimeContext,
  );
  const result = await response.json();
  assert.equal(result.found, true);
  assert.match(result.answer, /public web destinations/i);
  assert.ok(result.evidence.length > 0);
});
