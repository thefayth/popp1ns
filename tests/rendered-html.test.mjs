import assert from "node:assert/strict";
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
