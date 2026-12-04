// RED: gap-rule seam — safe gap = no vehicle reaches the crossing point within
// SAFE_GAP_SECONDS of the signal at its current speed (spec: 4 s rule).
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { SAFE_GAP_SECONDS, isGapSafe } from "../Assets/Scripts/ViaTransitum/gapRule.ts";

describe("gap rule (4 s time rule)", () => {
  it("declares the rule constant as 4 seconds", () => {
    assert.equal(SAFE_GAP_SECONDS, 4);
  });

  it("judges a vehicle arriving in 5 s at constant speed as safe", () => {
    // distance 1000 cm, speed 200 cm/s -> 5 s > 4 s: safe.
    assert.equal(isGapSafe([{ distanceCm: 1000, speedCmPerSec: 200 }]), true);
  });

  it("judges a vehicle arriving in 3 s at constant speed as unsafe", () => {
    // distance 600 cm, speed 200 cm/s -> 3 s < 4 s: unsafe.
    assert.equal(isGapSafe([{ distanceCm: 600, speedCmPerSec: 200 }]), false);
  });

  it("judges a vehicle arriving exactly at the boundary as unsafe", () => {
    // distance 800 cm, speed 200 cm/s -> exactly 4 s: not a safe gap.
    assert.equal(isGapSafe([{ distanceCm: 800, speedCmPerSec: 200 }]), false);
  });

  it("judges the nearest threat, not the average", () => {
    assert.equal(
      isGapSafe([
        { distanceCm: 2000, speedCmPerSec: 200 },
        { distanceCm: 400, speedCmPerSec: 200 },
      ]),
      false
    );
  });

  it("ignores a stopped vehicle at the crossing point approach", () => {
    assert.equal(isGapSafe([{ distanceCm: 500, speedCmPerSec: 0 }]), true);
  });
});

