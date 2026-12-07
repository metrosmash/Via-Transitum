// Lane-speed profile: lane 1 is the entry lane, outer lanes run faster.
// Every vehicle spawns in lane 1 with a kind-based desired pace and migrates
// outward; danfo run pickups there too.
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  TRAFFIC_TUNING,
  DESIRED_PACE,
  PICKUP_TUNING,
  adjacentLaneIndexes,
} from "../Assets/Scripts/ViaTransitum/trafficTuning.ts";

describe("four-lane traffic profile", () => {
  it("has four one-way lanes", () => {
    assert.equal(TRAFFIC_TUNING.lanes.length, 4);
    for (const lane of TRAFFIC_TUNING.lanes) {
      assert.equal(lane.direction, -1);
    }
  });

  it("orders lanes near to far", () => {
    const zs = TRAFFIC_TUNING.lanes.map((lane) => lane.laneZ);
    const sorted = [...zs].sort((a, b) => b - a);
    assert.deepEqual(zs, sorted);
  });

  it("spawns in lane 1 only", () => {
    const entries = TRAFFIC_TUNING.lanes
      .map((lane, index) => (lane.entry ? index : -1))
      .filter((index) => index >= 0);
    assert.deepEqual(entries, [0]);
  });

  it("runs faster the further the lane is from the learner", () => {
    const tops = TRAFFIC_TUNING.lanes.map((lane) => lane.maxSpeed);
    for (let i = 1; i < tops.length; i++) {
      assert.ok(tops[i] > tops[i - 1]);
    }
  });

  it("keeps lane 1 (entry) the slowest band", () => {
    const [entry, ...rest] = TRAFFIC_TUNING.lanes;
    for (const lane of rest) {
      assert.ok(entry.maxSpeed < lane.minSpeed);
    }
  });
});

describe("desired pace by kind", () => {
  it("orders danfo below cars below okada", () => {
    assert.ok(DESIRED_PACE.danfo.max <= DESIRED_PACE.car.min);
    assert.ok(DESIRED_PACE.car.max <= DESIRED_PACE.okada.min);
  });
});

describe("danfo pickups", () => {
  it("stop a few seconds at a modest rate", () => {
    assert.ok(PICKUP_TUNING.chance > 0 && PICKUP_TUNING.chance < 1);
    const [minStop, maxStop] = PICKUP_TUNING.stopSeconds;
    assert.ok(minStop > 0 && maxStop > minStop);
  });
});

describe("lane access by kind", () => {
  it("keeps okadas out of lane 4", () => {
    assert.ok(!TRAFFIC_TUNING.lanes[3].kinds.includes("okada"));
  });

  it("lets every kind run lane 1 (entry)", () => {
    for (const kind of ["car", "danfo", "okada"]) {
      assert.ok(TRAFFIC_TUNING.lanes[0].kinds.includes(kind));
    }
  });
});

describe("adjacentLaneIndexes", () => {
  it("returns both neighbors for a middle lane", () => {
    assert.deepEqual(adjacentLaneIndexes(1, 4), [0, 2]);
  });

  it("returns only the existing neighbor at each end", () => {
    assert.deepEqual(adjacentLaneIndexes(0, 4), [1]);
    assert.deepEqual(adjacentLaneIndexes(3, 4), [2]);
  });
});
