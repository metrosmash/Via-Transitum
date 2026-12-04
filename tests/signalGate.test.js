// RED: signal-debounce seam — rapid double signals within DEBOUNCE_SECONDS
// count once; the first signal wins.
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  DEBOUNCE_SECONDS,
  createSignalGate,
} from "../Assets/Scripts/ViaTransitum/signalGate.ts";

describe("crossing-signal debounce", () => {
  it("declares the debounce window as 1 second", () => {
    assert.equal(DEBOUNCE_SECONDS, 1);
  });

  it("accepts the first signal", () => {
    const gate = createSignalGate();
    assert.equal(gate.signal(5.0), true);
  });

  it("ignores a second signal inside the window", () => {
    const gate = createSignalGate();
    gate.signal(5.0);
    assert.equal(gate.signal(5.5), false);
  });

  it("accepts a signal after the window", () => {
    const gate = createSignalGate();
    gate.signal(5.0);
    assert.equal(gate.signal(6.0), true);
  });

  it("resets so a new loop accepts a fresh signal", () => {
    const gate = createSignalGate();
    gate.signal(5.0);
    gate.reset();
    assert.equal(gate.signal(5.2), true);
  });
});

