// Check tracker: a side counts only past YAW_THRESHOLD_DEG with DWELL_SECONDS
// of accumulated hold; both must be fresh within FRESHNESS_SECONDS.
// Sampling is per-frame: sample(side, yawDeg, nowSeconds) each frame.
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  YAW_THRESHOLD_DEG,
  DWELL_SECONDS,
  FRESHNESS_SECONDS,
  createCheckTracker,
} from "../Assets/Scripts/ViaTransitum/checkTracker.ts";

describe("check tracker", () => {
  it("declares the spec constants", () => {
    assert.equal(YAW_THRESHOLD_DEG, 35);
    assert.equal(DWELL_SECONDS, 0.6);
    assert.equal(FRESHNESS_SECONDS, 10);
  });

  it("counts a left check after holding past the threshold", () => {
    const tracker = createCheckTracker();
    // 40 deg held from t=0 to t=0.7 in 0.1 s frames.
    let counted = false;
    for (let t = 0; t <= 0.7; t += 0.1) {
      counted = tracker.sample("left", 40, t) || counted;
    }
    assert.equal(counted, true);
    assert.equal(tracker.hasFreshCheck("left", 1.0), true);
  });

  it("ignores a casual glance below the threshold", () => {
    const tracker = createCheckTracker();
    let counted = false;
    for (let t = 0; t <= 2.0; t += 0.1) {
      counted = tracker.sample("left", 20, t) || counted;
    }
    assert.equal(counted, false);
    assert.equal(tracker.hasFreshCheck("left", 2.1), false);
  });

  it("ignores a glance that does not hold long enough", () => {
    const tracker = createCheckTracker();
    let counted = false;
    for (let t = 0; t <= 0.3; t += 0.1) {
      counted = tracker.sample("right", 40, t) || counted;
    }
    assert.equal(counted, false);
    assert.equal(tracker.hasFreshCheck("right", 0.4), false);
  });

  it("resets the hold when the learner looks away mid-dwell", () => {
    const tracker = createCheckTracker();
    let counted = false;
    for (let t = 0; t <= 0.4; t += 0.1) {
      counted = tracker.sample("left", 40, t) || counted;
    }
    // Look away, then hold again from t=1.0: needs a fresh full dwell.
    counted = tracker.sample("left", 0, 0.5) || counted;
    for (let t = 1.0; t <= 1.4; t += 0.1) {
      counted = tracker.sample("left", 40, t) || counted;
    }
    assert.equal(counted, false);
    assert.equal(tracker.hasFreshCheck("left", 1.5), false);
  });

  it("marks a check stale after the freshness window", () => {
    const tracker = createCheckTracker();
    for (let t = 0; t <= 0.7; t += 0.1) {
      tracker.sample("left", 40, t);
    }
    assert.equal(tracker.hasFreshCheck("left", 12.0), false);
  });

  it("requires both sides fresh for both-checked", () => {
    const tracker = createCheckTracker();
    for (let t = 0; t <= 0.7; t += 0.1) {
      tracker.sample("left", 40, t);
    }
    assert.equal(tracker.bothFresh(1.0), false);
    for (let t = 1.0; t <= 1.7; t += 0.1) {
      tracker.sample("right", 40, t);
    }
    assert.equal(tracker.bothFresh(2.0), true);
  });
});

