// RED: warning-bus stickiness — an acknowledge that lands before the
// subscriber must still reach it, and repeats must not double-fire.
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  onWarningAcknowledged,
  emitWarningAcknowledged,
  __resetWarningBusForTests,
} from "../Assets/Scripts/ViaTransitum/warningBus.ts";

describe("warning bus", () => {
  it("delivers to a subscriber present at emit time", () => {
    __resetWarningBusForTests();
    let calls = 0;
    onWarningAcknowledged(() => {
      calls++;
    });
    emitWarningAcknowledged();
    assert.equal(calls, 1);
  });

  it("delivers to a subscriber that arrives after the emit", () => {
    __resetWarningBusForTests();
    emitWarningAcknowledged();
    let calls = 0;
    onWarningAcknowledged(() => {
      calls++;
    });
    assert.equal(calls, 1);
  });

  it("fires a late subscriber exactly once even after repeat emits", () => {
    __resetWarningBusForTests();
    emitWarningAcknowledged();
    emitWarningAcknowledged();
    let calls = 0;
    onWarningAcknowledged(() => {
      calls++;
    });
    assert.equal(calls, 1);
  });

  it("ignores repeat emits for an existing subscriber", () => {
    __resetWarningBusForTests();
    let calls = 0;
    onWarningAcknowledged(() => {
      calls++;
    });
    emitWarningAcknowledged();
    emitWarningAcknowledged();
    assert.equal(calls, 1);
  });
});
