# Spec: Milestone 1 — Check Both Ways, Choose a Gap

## Problem Statement

Learners facing roads with fast traffic, bunched slow traffic, and wrong-way vehicles have little safe place to practice reading traffic before facing it for real. Via-Transitum needs a first stable learning loop where a learner can look left and right, wait for a gap in simulated traffic, signal a crossing decision, and get calm instructional feedback — proving the core interaction before any traffic-mode tuning begins.

## Solution

Build a single-road crossing loop in the wearer's space: a world-anchored road overview with a marked crossing point, generic tunable traffic in one lane, head-yaw left/right checks coupled to seeing that side's traffic, a mid-air pinch-anywhere crossing signal, gap-timing judgment against a time rule, immediate freeze-and-explain feedback, and a short visuals-first summary with restart. The loop must pass in Lens Studio preview and confirm once on the target SPECS device before mode work starts.

## User Stories

1. As a learner, I want to see a simulated road overview placed ahead of me with a marked crossing point, so that I know where the practice crossing is.
2. As a learner, I want traffic to keep moving while I watch and wait, so that I practice judging live gaps rather than a frozen picture.
3. As a learner, I want my left look to count only when I deliberately turn and hold my head left, so that casual glances do not count as checks.
4. As a learner, I want my right look to count only when I deliberately turn and hold my head right, so that both directions are genuinely checked.
5. As a learner, I want an on-screen confirmation when each side's check registers, so that I know the system saw my check.
6. As a learner, I want looking left to make left-approaching vehicles salient and looking right to make right-approaching vehicles salient, so that checking and seeing are one action.
7. As a child learner, I want simple rules and clear visuals with minimal text, so that I can follow the lesson without strong reading skills.
8. As a foreign learner unfamiliar with local patterns, I want direction cues showing where each vehicle is coming from, so that I can read the scene without shared language.
9. As a learner, I want to signal "cross now" by pinching anywhere without hunting for a button, so that my attention stays on traffic.
10. As a learner, I want immediate pressed-state feedback on my pinch, so that I know my decision registered.
11. As a learner, I want repeated pinches within a short window to count once, so that an accidental double-signal does not confuse the result.
12. As a learner who waited for a genuinely clear gap with both checks fresh, I want clear positive confirmation, so that I learn what good looks like.
13. As a learner who signaled after checking only one side, I want to be told which side I missed, so that I learn to check both ways.
14. As a learner whose checks went stale before signaling, I want to be told to check again, so that I learn checks must be fresh.
15. As a learner who signaled into too short a gap, I want to be told the gap was too short and to wait for a longer one, so that I learn gap judgment.
16. As a learner who makes a poor-timing choice, I want traffic to freeze with the threat highlighted and the rule stated calmly, so that I understand the miss without shock or gore.
17. As a learner, I want a short end-of-loop summary showing my checks, my timing versus the rule, and one tip for next time, so that I leave with one thing to improve.
18. As a learner, I want to restart the loop immediately after the summary, so that I can practice again in a short session.
19. As a learner, I want the lesson to work with visuals and minimal text alone, so that sound, language, or audio setup never blocks me.
20. As a facilitator, I want the experience to frame itself as private practice that never judges real-road safety, so that no learner treats the simulation as permission to cross a real road.
21. As a facilitator, I want consequences shown calmly and instructively with no impact depiction or near-miss celebration, so that a learner never reads a near-miss as success.
22. As a builder, I want traffic speed and spawn behavior tunable in one place, so that gap frequency can be adjusted without touching check or feedback logic.
23. As a builder, I want salience and judgment scoped to roughly the nearest approaching vehicles per side, so that the prototype stays performant while teaching gap reading.
24. As a builder, I want "stable" to mean a preview pass plus one on-device confirmation of yaw feel and pinch feel, so that modes are built on validated input.

## Implementation Decisions

- Modules (highest seam first): session loop orchestrating observe-wait-signal-feedback-summary with restart; gap-judgment logic mapping signal timing to the time rule; check tracker mapping head-yaw samples to counted left/right checks with dwell and freshness; crossing-signal handling for pinch-anywhere with debounce and pressed feedback; feedback director mapping the four fixed cases to freeze, highlight, rule copy, and summary content.
- Proposed seams (one per module, session loop as the single top seam): drive the loop through the gap rule, check tracker, signal handler, and feedback director; prefer these over new scene-plumbing seams. Confirm these seams match expectations before implementation.
- Session flow is exactly setup, observe and wait, one crossing signal, immediate feedback, short summary, restart; one signal per loop, no multi-crossing rounds at this stage.
- Road geometry: one straight lane overview, world-anchored ahead of start at a fixed distance, fixed width and depth in centimeters, marked crossing point at center; explicitly not head-locked or camera-glued.
- Safe gap is a time rule: no vehicle reaches the crossing point within about four seconds of the signal at its current speed, requiring completed fresh checks on both sides; judgment is on timing, not vehicle type.
- Checks are head direction, never eye gaze: left and right each count past symmetric yaw thresholds with a hold duration and on-screen confirmation, and both must be fresh within a short window before the signal counts as having checked both ways.
- Directional coupling: a counted left check brings left-approach salience and a counted right check brings right-approach salience, so the learner sees the side they checked.
- Signal is mid-air pinch anywhere with pressed-state HUD feedback and a short debounce; no world button to hunt for; poke fallback returns only if pinch proves unreliable on target; voice and phone-controller remain deferred optional fallbacks.
- Traffic representation starts as distinct proxy vehicles with direction cues, deferring generated meshes until gap logic and checks feel right.
- Traffic scope starts at roughly the nearest approaching vehicles per side for performance; wider crowds and attention-span research are later polish work.
- Feedback behavior on poor timing is freeze-in-place plus threat highlight plus the named rule; no impact, hit, or celebration depiction.
- Feedback copy is exactly four visuals-first fixed cases naming the missed rule, never blaming the learner; summary shows checks, timing versus the rule, and one tip in simple language.
- Lesson is visuals plus minimal text with no audio dependency; audio cues are a deferred enhancement.
- Technical clarifications carried over: world units in centimeters; hierarchy order governs script execution and render order; lifecycle uses awake, start, per-frame update, and late update phases; legacy tap and touch events are not relied upon on the target device; waiting is elapsed simulation state, not a hardware input; physical movement into the lane is out of scope.
- Stability gate: preview pass (checks register, gaps judge, feedback shows) then one on-device pass confirming yaw thresholds and pinch feel, before any mode work.

## Testing Decisions

- A good test asserts external learner-visible behavior, not implementation details: given a head-turn sequence, the check counts; given a signal at a known traffic state, the correct one of the four feedback cases appears; given a double-pinch inside the debounce, one signal results.
- Modules under test: gap rule across boundary timings around the time rule; check tracker across threshold, dwell, and freshness boundaries; signal handling for press feedback and debounce; feedback mapping for all four cases including stale checks; session flow for one-signal-per-loop and restart.
- Prior art: the codebase is a blank template with no existing tests, so there are no in-repo test patterns to follow yet; acceptance is the preview pass plus the single on-device confirmation described above, with scenario-driven preview checks standing in for automated coverage until a device-validated harness exists.

## Out of Scope

- Traffic Modes 1, 2, and 3 tuning, two-lane layouts, bunched danfo and okada mixes, wrong-way chains, and slow-lane pressure spilling into the fast lane.
- Generated vehicle meshes, detailed scenery, and median and crossing-point artwork beyond a legible mark.
- Audio cues, voice output, and voice-command input.
- Phone-controller support beyond a deferred fallback.
- Crossing-attention-span research and wider crowd simulation polish.
- Physical movement or stepping into the lane as an input.
- Demo video production and editing.
- Any judgment of real-road safety or real crossing guidance.
- Scoring systems, multi-round progression, persistence, and analytics.

## Further Notes

- Domain vocabulary follows the project brief (learner, check, gap, crossing decision, waiting, feedback, summary, traffic, lane, mode); no root glossary or architecture decision records exist yet, so this spec notes that gap for later domain modeling rather than inventing terms.
- Technical unblock assumed before implementation: the project opened in Lens Studio with editor connectivity restored, and the hand-interaction package installed; the packages directory is currently empty and the editor connection is currently unreachable.
- Known open questions from the brief carry over: confirm head-orientation sampling stability and the chosen hand interaction on the exact target device; confirm which camera input the preview uses; confirm simulated traffic runs smoothly enough for later demo capture.
- Hackathon timing notes a December 7 deadline and a December 3 live review; the demo video is deliberately deferred until the loop is stable.
