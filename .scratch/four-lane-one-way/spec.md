# Spec: Four-Lane One-Way Road

## Problem Statement

The road runs 2 lanes (`laneZ -400`, `-210`, both direction `-1`).
Mode progressions (bunched danfo/okada in Mode 2, the two-lane spillover
in Mode 3) need more carriageway: 4 lanes, one way, keeping the Mode 1
quiet-one-way feel.

## Solution

Widen the profile and the visuals together; no check, signal, feedback,
or gap-rule changes.

1. `trafficTuning.ts`: 4 lanes at `-210, -400, -590, -780`, all
   direction `-1`. New pure helper `adjacentLaneIndexes(lane, count)`
   so the director's passing-lane pick works for any lane count.
2. `TrafficDirector.ts`: overtake glides into any clear *adjacent* lane
   (was a hardcoded 2-lane flip). Pull-back and spawn-clear logic
   already iterate `lanes`, so they scale unchanged.
3. `Scene.scene` (`RoadNew`): asphalt widened to cover `-875...-115`
   (center `-490`, depth `770`); far edge lines moved to `-870`; new
   divider dash rows at `-495` and `-685`; ground widened to hold the
   broader road.

## Testing Decisions

- Node: lane count/order/direction, entry-lane-only spawns, rising pace
  bands, `adjacentLaneIndexes` edges, danfo one-stop lifecycle
  (`danfoDriftDirection` push-out/come-back/hold + `danfoMayStop` gates)
  — all in `tests/trafficTuning.test.js`.
- Existing suites stay green (`gapRule` unchanged by design).
- Live: lens resets with zero errors; top-down capture shows the wider
  road with dividers under each lane gap.

## Out of Scope

- Two-way traffic or per-lane speed/kind splits beyond okada's lane-4 ban.
- `SAFE_GAP_SECONDS` or feedback-case changes.
- Scene layout beyond the road band (signals, pills, indicators).
