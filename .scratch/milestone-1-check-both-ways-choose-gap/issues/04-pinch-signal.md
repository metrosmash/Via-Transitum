# 04: Crossing decision — anywhere-pinch with preview fallback button

**What to build:** a mid-air pinch anywhere as the crossing decision on glasses, with a big fallback button carrying the same moment in the preview, plus immediate pressed feedback and protection against double-signals.

**Blocked by:** 01 (Editor and packages unblock).

**Status:** done — 1 s debounce green in `tests/signalGate.test.js`; anywhere-pinch via `HandInputData.onPinchDown` + preview `CrossButton` Interactable with pressed feedback; pinch registration verified live (commit `fba0741`).

**Spec:** per the approved design brief — the glasses keep the anywhere-pinch so the learner's eyes never leave traffic to hunt for a button; the preview gets one big fallback button (below eye level, inside the view while deciding, about arm's length away — all defaults) that highlights when aimed at, built on the interaction kit so the preview mouse and automated interaction tests can drive it; pressed-state feedback is immediate; a 1 s debounce makes rapid double-pinches count once; no voice input in this version.

- [ ] The failing check is written first: a single pinch registers exactly one decision, including the double-pinch-inside-debounce case, on both the anywhere-pinch and the fallback button paths
- [ ] The glasses path needs no button to find; the learner's eyes stay on the road
- [ ] The fallback button is big, highlights when aimed at, and works with the preview mouse
- [ ] Pressed-state feedback is immediate on every registered signal
