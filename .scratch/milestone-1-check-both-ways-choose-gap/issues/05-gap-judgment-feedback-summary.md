# 05: Gap judgment, feedback, summary, restart

**What to build:** the complete learning loop — the decision is judged against the time rule, the learner gets calm freeze-and-explain feedback for the exact case that occurred, then a short visuals-first summary with a restart, opening with the enclosed-space warning.

**Blocked by:** 02 (Roadside with two-lane proxy traffic), 03 (Head-yaw checks with directional highlight), 04 (Crossing decision — anywhere-pinch with preview fallback button).

**Status:** done — four fixed cases green in `tests/feedbackDirector.test.js`, session loop green in `tests/session.test.js`; freeze + calm copy + summary + enclosed-space warning + restart live in preview; 4/5 LEAF scenarios pass (`via-transitum-*-reachable` blocked: Bitmoji animation download fails in this environment); on-device yaw/pinch feel still to confirm (commit `fba0741`).

**Spec:** per the approved design brief — a safe gap means no vehicle reaches the crossing point within 4 s of the signal at its current speed, with both checks fresh; exactly four visuals-first fixed cases: waited well with both checks (good), checked one side only, checks stale so check again, gap too short so wait for a longer one — each naming the missed rule, never blaming the learner; poor timing freezes traffic in place, highlights the threat, and states the rule, with no impact, hit, or near-miss celebration; the summary shows checks, timing versus the rule, and one tip, then restarts the loop; a start-up warning telling the learner to use an enclosed space shows once before the loop begins; nothing points at out-of-view threats — finding traffic is purely the learner's routine; automated interaction scenarios cover each done criterion with passes reported and gaps named.

- [ ] The failing matrix is written first: all four fixed cases (waited well with both checks, one side only, stale checks, gap too short), each naming the missed rule and never blaming the learner
- [ ] A safe gap is judged by the 4 s time rule on signal timing, not by vehicle type
- [ ] Poor timing freezes traffic in place, highlights the threat, and states the rule; no impact, hit, or near-miss celebration appears
- [ ] The summary shows checks, timing versus the rule, and one tip in visuals-first simple language, then restarts the loop
- [ ] The enclosed-space warning shows once at start
- [ ] The full loop passes in preview; on-device feel of yaw and pinch is confirmed after, outside this build
