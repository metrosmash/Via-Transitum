// RED: session-loop seam — one signal per loop, then feedback, then restart.
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { createSession } from "../Assets/Scripts/ViaTransitum/session.ts";

describe("session loop", () => {
  it("starts in observe state", () => {
    assert.equal(createSession().phase, "observe");
  });

  it("moves to feedback on the first accepted signal", () => {
    const session = createSession();
    assert.equal(session.onSignalAccepted("good"), "feedback");
    assert.equal(session.phase, "feedback");
  });

  it("ignores further signals once in feedback", () => {
    const session = createSession();
    session.onSignalAccepted("good");
    assert.equal(session.onSignalAccepted("short-gap"), "feedback");
  });

  it("restarts back to observe", () => {
    const session = createSession();
    session.onSignalAccepted("good");
    session.restart();
    assert.equal(session.phase, "observe");
  });

  it("accepts a new signal after restart", () => {
    const session = createSession();
    session.onSignalAccepted("good");
    session.restart();
    assert.equal(session.onSignalAccepted("missed-side"), "feedback");
  });
});

