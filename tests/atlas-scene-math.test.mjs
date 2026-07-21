import assert from "node:assert/strict";
import test from "node:test";

import {
  fitPerspectiveSphere,
  sphericalCameraPosition,
  stableStringHash,
  stableUnitInterval,
} from "../app/components/atlas-scene-math.mjs";

test("perspective fitting uses the limiting field of view", () => {
  const square = fitPerspectiveSphere(2, 60, 1, 1);
  assert.ok(Math.abs(square.distance - 4) < 1e-10);

  const portrait = fitPerspectiveSphere(2, 60, 0.5, 1);
  const landscape = fitPerspectiveSphere(2, 60, 2, 1);
  assert.ok(portrait.distance > square.distance);
  assert.ok(Math.abs(landscape.distance - square.distance) < 1e-10);
});

test("perspective fitting applies padding and safe clipping planes", () => {
  const fit = fitPerspectiveSphere(3, 35, 16 / 9, 1.14);
  const unpadded = fitPerspectiveSphere(3, 35, 16 / 9, 1);
  assert.ok(Math.abs(fit.distance / unpadded.distance - 1.14) < 1e-10);
  assert.ok(fit.near > 0);
  assert.ok(fit.near < fit.distance);
  assert.ok(fit.far > fit.distance + 3);
});

test("spherical camera positions honor the requested orbit", () => {
  const front = sphericalCameraPosition(10, Math.PI / 2, 0);
  assert.ok(Math.abs(front[0]) < 1e-10);
  assert.ok(Math.abs(front[1]) < 1e-10);
  assert.ok(Math.abs(front[2] - 10) < 1e-10);

  const overhead = sphericalCameraPosition(10, 0, 1.2);
  assert.ok(Math.abs(overhead[0]) < 1e-10);
  assert.ok(Math.abs(overhead[1] - 10) < 1e-10);
  assert.ok(Math.abs(overhead[2]) < 1e-10);
});

test("atlas identifier hashes are stable and normalized", () => {
  assert.equal(stableStringHash("project-prince-of-pricing"), 3143043793);
  assert.equal(
    stableStringHash("project-prince-of-pricing"),
    stableStringHash("project-prince-of-pricing"),
  );
  assert.notEqual(
    stableStringHash("project-prince-of-pricing"),
    stableStringHash("family-banking"),
  );
  for (let salt = 0; salt < 12; salt += 1) {
    const value = stableUnitInterval("project-prince-of-pricing", salt);
    assert.ok(value >= 0 && value <= 1);
  }
});
