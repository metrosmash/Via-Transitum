// RED: feedback-director seam — exactly four visuals-first fixed cases, each
// naming the missed rule and never blaming the learner.
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { judgeCrossing } from "../Assets/Scripts/ViaTransitum/feedbackDirector.ts";

function safeTraffic() {
  return [{ distanceCm: 2000, speedCmPerSec: 200 }];
}

function unsafeTraffic() {
  return [{ distanceCm: 400, speedCmPerSec: 200 }];
}

describe("feedback director (four fixed cases)", () => {
  it("praises a good crossing with both checks fresh and a safe gap", () => {
    assert.equal(
      judgeCrossing({
        leftFresh: true,
        rightFresh: true,
        vehicles: safeTraffic(),
      }),
      "good"
    );
  });

  it("names the missed side when only one side was checked", () => {
    assert.equal(
      judgeCrossing({ leftFresh: true, rightFresh: false, vehicles: safeTraffic() }),
      "missed-side"
    );
    assert.equal(
      judgeCrossing({ leftFresh: false, rightFresh: true, vehicles: safeTraffic() }),
      "missed-side"
    );
  });

  it("asks for fresh checks when both checks went stale", () => {
    assert.equal(
      judgeCrossing({ leftFresh: false, rightFresh: false, vehicles: safeTraffic() }),
      "stale-checks"
    );
  });

  it("names the short gap when timing is poor despite fresh checks", () => {
    assert.equal(
      judgeCrossing({ leftFresh: true, rightFresh: true, vehicles: unsafeTraffic() }),
      "short-gap"
    );
  });

  it("prefers the checks verdict over the gap verdict", () => {
    // One side missed AND gap short: the learner hears about checks first.
    assert.equal(
      judgeCrossing({ leftFresh: true, rightFresh: false, vehicles: unsafeTraffic() }),
      "missed-side"
    );
  });
});

