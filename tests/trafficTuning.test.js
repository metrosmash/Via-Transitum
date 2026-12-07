// Lane-speed profile: lane 1 is the entry lane, outer lanes run faster.
// Every vehicle spawns in lane 1 with a kind-based desired pace and migrates
// outward; danfo run pickups there too.
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  TRAFFIC_TUNING,
  DESIRED_PACE,
  PICKUP_TUNING,
  ONEWAY_TUNING,
  adjacentLaneIndexes,
  danfoDriftDirection,
  danfoMayStop,
  rollOnewayKind,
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

describe("danfo one-stop lifecycle", () => {
  it("pushes outward until it has been out", () => {
    assert.equal(danfoDriftDirection("danfo", 0, false, false), 1);
    assert.equal(danfoDriftDirection("danfo", 1, false, false), 1);
  });

  it("heads back only after reaching lane 3+", () => {
    assert.equal(danfoDriftDirection("danfo", 2, true, false), -1);
    assert.equal(danfoDriftDirection("danfo", 1, true, false), -1);
  });

  it("holds lane 1 for the pickup once back", () => {
    assert.equal(danfoDriftDirection("danfo", 0, true, false), 0);
  });

  it("leaves other kinds and finished danfo to the pace drift", () => {
    assert.equal(danfoDriftDirection("car", 0, false, false), null);
    assert.equal(danfoDriftDirection("okada", 2, true, false), null);
    assert.equal(danfoDriftDirection("danfo", 1, true, true), null);
  });

  it("never stops on the way out", () => {
    assert.equal(danfoMayStop("danfo", 0, 80, false, false), false);
  });

  it("stops at most once", () => {
    assert.equal(danfoMayStop("danfo", 0, 80, true, true), false);
  });

  it("stops in lane 1 once back, while slow", () => {
    assert.equal(danfoMayStop("danfo", 0, 80, false, true), true);
    assert.equal(danfoMayStop("danfo", 1, 80, false, true), false);
    assert.equal(danfoMayStop("danfo", 0, 0, false, true), false);
    assert.equal(danfoMayStop("danfo", 0, 200, false, true), false);
    assert.equal(danfoMayStop("car", 0, 80, false, true), false);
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

describe("one-way runners", () => {
  it("take a fifth of spawns", () => {
    assert.ok(ONEWAY_TUNING.share > 0 && ONEWAY_TUNING.share < 1);
    assert.equal(ONEWAY_TUNING.share, 0.2);
  });

  it("mix okada-heavy kinds", () => {
    assert.equal(ONEWAY_TUNING.kindWeights.okada, 70);
    assert.equal(ONEWAY_TUNING.kindWeights.danfo, 20);
    assert.equal(ONEWAY_TUNING.kindWeights.car, 10);
  });

  it("veer into the grass on the learner side past lane 1", () => {
    assert.ok(ONEWAY_TUNING.veerOffZ > TRAFFIC_TUNING.lanes[0].laneZ);
    const [minVeer, maxVeer] = ONEWAY_TUNING.veerAfterSeconds;
    assert.ok(minVeer > 0 && maxVeer > minVeer);
  });

  it("rolls kinds from the mix", () => {
    assert.equal(rollOnewayKind(() => 0), "okada");
    assert.equal(rollOnewayKind(() => 0.75), "danfo");
    assert.equal(rollOnewayKind(() => 0.95), "car");
  });
});
