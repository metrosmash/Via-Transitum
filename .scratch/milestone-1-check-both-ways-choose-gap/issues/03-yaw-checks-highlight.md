# 03: Head-yaw checks with directional highlight

**What to build:** deliberate left and right checks recognized from view direction, each confirmed on screen, with looking at a side making that side's traffic salient, so checking and seeing are one coupled action.

**Blocked by:** 02 (Roadside with two-lane proxy traffic), which provides the vehicles to highlight.

**Status:** done — thresholds/dwell/freshness green in `tests/checkTracker.test.js`; `HeadYawChecker` samples camera yaw per frame with edge indicators + side spotlight; L✓ registration verified live in preview (commit `fba0741`).

**Spec:** per the approved design brief — a left check and a right check each count past 35 degrees of yaw held for 0.6 s with on-screen confirmation, and both must be fresh within 10 s before a crossing decision counts as having checked both ways; checks are driven by view direction, so mouse-look turns in the preview and head turns on glasses use the same mechanism; any optional on-screen check helpers must never be the only way and must not restrict the learner; checks are head direction only, never eye gaze.

- [ ] The failing checks are written first: threshold, dwell, freshness, and staleness boundaries, including that small casual glances do not count
- [ ] A left check and a right check each count only past the agreed yaw threshold with the agreed hold, confirmed visually, and both must be fresh within the agreed window before a signal counts as having checked both ways
- [ ] Looking left spotlights left-approach traffic and looking right spotlights right-approach traffic
- [ ] Checks are framed and built as head direction only, never as eye gaze
