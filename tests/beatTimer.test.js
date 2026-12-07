// Beat timer: arm a one-shot delay, fire once when due, cancel cleanly.
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { createBeatTimer } from "../Assets/Scripts/ViaTransitum/beatTimer.ts";

describe("beat timer", () => {
  it("is not due before arming", () => {
    const beat = createBeatTimer();
    assert.equal(beat.isArmed(), false);
    assert.equal(beat.isDue(100), false);
  });

  it("fires when the delay has elapsed", () => {
    const beat = createBeatTimer();
    beat.arm(10, 2);
    assert.equal(beat.isArmed(), true);
    assert.equal(beat.isDue(11.9), false);
    assert.equal(beat.isDue(12), true);
  });

  it("cancel disarms without firing", () => {
    const beat = createBeatTimer();
    beat.arm(10, 2);
    beat.cancel();
    assert.equal(beat.isArmed(), false);
    assert.equal(beat.isDue(99), false);
  });

  it("re-arming replaces the pending beat", () => {
    const beat = createBeatTimer();
    beat.arm(10, 5);
    beat.arm(10, 1);
    assert.equal(beat.isDue(11), true);
  });
});
