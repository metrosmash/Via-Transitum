---
status: approved
---

# Design brief: Via-Transitum

<!-- Filled in by plan-lens from the learner's interview. Use the learner's words. Mark any value they didn't choose as (default). -->

## The one spatial moment
You are standing at the edge of a virtual two-lane road, behind concrete road barriers, with traffic streaming past both ways. Look left and you see the fronts of the vehicles coming at you; look right and you see the backs of them going away — cars, danfo, okada, and the occasional wrong-way one. When it feels safe you pinch your fingers, and the Lens judges how good your call was and gives you feedback.

## Why it belongs on glasses
- Uses: draws in the world, leaves your body free, shares your view.
- Why it's better than the phone or laptop version: the road sits in your space at real size and fills most of your view, checking means physically turning your head the way you would at a real roadside, and your hands stay free — a pinch with no button to hunt for. A phone version would be tapping at a little road on a screen; the looking would be pretend.

## Product or overlay
- Type: product — the virtual road is the experience; it is a crossing trainer.
- What the real version would sense: nothing — all traffic is simulated, so there is no real-world recognition to fake.
- Stand-in for the preview: checks count from the preview view direction (mouse-look turns stand in for head turns; the same view-direction mechanism drives both). A fallback button stands in for the mid-air anywhere-pinch, because the preview mouse can only pinch things it can touch.

## Where things live
- Where the user is looking during the main task: at the road ahead, turning left and right to check; never hunting for controls.
- Road: two lanes stretching left and right ahead of the learner at real scale, near edge at about 2 m (default), marked crossing point at the gap in the concrete barriers straight ahead. The road is deliberately wider than the glasses' view, so the learner must turn their head to see each side.
- Concrete barriers: along the near edge of the road with a gap at the crossing point; the learner stands behind them.
- Fallback button: one big target, below eye level and inside the view while deciding, about arm's length away (default); highlights when aimed at. Preview-only stand-in — the glasses keep the anywhere-pinch.
- Feedback and summary: appear in view at the crossing point right after the pinch (default), and recede when the loop restarts.
- Start-up warning: shown first, before anything else, telling the learner to start in an enclosed space since the Lens takes up most of their vision.

## Hands and input
- Check left / check right: turning the view (head-turn on glasses, mouse-look in preview). Optional on-screen check helpers must never be the only way and must not restrict the learner.
- Cross now: mid-air pinch anywhere on glasses; pinch on the fallback button in the preview.
- Targets are big and highlight when aimed at.
- Voice (if any) and the button that does the same job: none — no voice in this version.

## When things show
- Traffic: streams continuously while the learner watches and waits.
- Feedback: shows right after the pinch, freezing the moment; hides on restart.
- Summary: shows with the feedback — checks, timing, one tip — and hides on restart.
- Warning: shows once at start; gone once the loop begins.
- If something needs attention out of view: none — deliberately. On a real road no glasses help you; finding traffic is purely the learner's checking routine.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. Vehicles stream past in both directions and stay readable as they come toward you.
2. Looking left and right with mouse-look registers both checks.
3. Pinching the fallback button registers the crossing decision.
4. Feedback and the summary appear after the pinch, and restarting clears them for another round.

## Out of scope
- Judging whether any real road is safe — this is private practice, never a real-road safety verdict.
- Sounds or arrows pointing at threats; the learner's routine does that work.
- Audio cues, generated vehicle detail, extra lanes or modes, scoring across rounds.
- Confirming feel on real glasses — that happens after the preview passes, outside this brief.

## Risks and open questions
- The anywhere-pinch is kept for glasses but can't be tried without them; the fallback button carries the preview and the demo. Pinch reliability on device is feel unproven.
- Showing oncoming vehicles accurately as they come toward the learner (readable fronts at distance) is the known-tricky bit the learner named.
- The road is wider than the narrow glasses view on purpose, so comfort over a long session is feel unproven; the opening warning plus short loop-and-restart sessions are the mitigation.
- This brief narrows the approved Milestone 1 spec (`.scratch/milestone-1-check-both-ways-choose-gap/`) to what the preview can show; the one-lane simplification there is set aside for the learner's two-lane call, and the on-device confirmation moves to after the preview passes.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
