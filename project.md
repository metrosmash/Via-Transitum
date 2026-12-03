# Via-Transitum: A Private AR Road-Crossing Trainer

## Summary

Via-Transitum is an AR training experience for SPECS glasses, built in Lens Studio for the Learn AR with SPECS hackathon. It places a simulated road in the wearer's space, fills it with traffic, and responds to how the wearer checks the road and decides when to cross.

The app is a private practice tool. It teaches people to read traffic and make safe decisions. It does not judge whether a real road is safe to cross.

## Problem

Roads such as the Lagos–Ibadan Expressway have fast traffic, gridlock, and frequent wrong-way vehicles, including okada and danfo. Children and newcomers often have little safe place to learn how to read this traffic before facing it for real.

## Audience

- **Children:** simple rules, clear feedback, short sessions.
- **Adults:** realistic scenarios with multiple lanes and mixed traffic.
- **Foreigners:** scenarios that explain local patterns, such as wrong-way vehicles and informal stops, with strong visual cues.

## Core Experience

1. **Set up:** the Lens places a simulated road overview in the wearer's space, showing a stretch of carriageway with a median and a crossing point.
2. **Traffic:** vehicles pass at varied speeds. The mode determines the mix and speed.
3. **Task:** the learner decides when and how to cross safely by looking left and right, waiting for gaps, and stepping out.
4. **Reaction:** the Lens responds to the learner's actions (see Feedback below).
5. **Summary:** at the end, the learner sees what they did well, what they missed, and one tip for next time.

## Traffic Vehicles

| Vehicle | Frequency | Behaviour to simulate |
|---|---|---|
| Okada (wrong-way) | Very frequent | Appear unexpectedly, often against the flow of traffic |
| Danfo | Somewhat frequent | Stop abruptly to pick up passengers, pull out without much warning |
| Personal car | Rare | Mostly predictable; useful as a baseline |

The mix changes by mode:
- **Mode 1:** mostly cars and danfo in one direction, with occasional wrong-way okada.
- **Mode 2:** mostly bunched danfo and okada.
- **Mode 3:** the most crowded mix, across two lanes.

## Traffic Modes

### Mode 1: Fast Traffic (60 km/h and above)
- **Learning goal:** judge gaps and wait for a clear road.
- **Simulation:** fast vehicles in both directions with short gaps. Wrong-way okada appear now and then.
- **Good choice:** waiting for a gap long enough to cross, then stepping out.
- **Poor choice:** stepping into a fast stream or misjudging a gap. The Lens shows the consequence and explains why the gap wasn't safe.

### Mode 2: Slow, Bunched Traffic (under 20 km/h)
- **Learning goal:** cross carefully when traffic is slow but close together.
- **Simulation:** bunched danfo and okada crawl with small gaps. Vehicles may edge forward suddenly.
- **Good choice:** checking both directions, noticing vehicles beginning to move, and crossing with care.
- **Poor choice:** assuming slow traffic is safe and stepping between vehicles without looking. The Lens shows a sudden move, such as a danfo pulling forward or an okada cutting through.
- **Framing:** slower and more forgiving, but still needs care. Slow traffic is not safe on its own.

### Mode 3: All-Out (Stress Test)
- **Learning goal:** track several threats at once and decide under pressure.
- **Layout:** two lanes.
  - **Lane A (fast):** normal vehicles moving quickly, with wrong-way okada and danfo mixed in.
  - **Lane B (slow):** Mode 2 traffic, bunched and crawling.
- **Cause and effect:** pressure in the slow lane spills into the fast lane. When Lane B drivers push the gap, some vehicles go the wrong way into Lane A. The Lens shows this as a visible chain: a jam in Lane B, then a wrong-way vehicle crossing into Lane A.
- **Good choice:** checking both lanes and both directions, waiting for a clear window in each, and not stepping into a gap that is only clear in one direction.
- **Poor choice:** watching only one lane, then stepping out when the slow lane looks clear. The Lens shows the wrong-way vehicle that came from the other side.
- **Feedback:** the summary explains how the slow lane's pressure created the danger in the fast lane and which checks would have caught it.

## Inputs

The first milestone uses two deliberate learner inputs:

- **Head orientation:** the learner looks left and right to check traffic. Validate that orientation can be sampled reliably on the target SPECS device; this is head direction, not eye gaze.
- **Crossing decision:** the learner signals when they think there is a safe gap, using a supported hand interaction (pinch/poke) or a supported device controller.
- **Waiting:** measured by the simulation while traffic continues; it is not a separate hardware input.
- **Physical movement into the lane:** out of scope for the first milestone.

Do not rely on legacy `TapEvent` or `Touch*Event` inputs on Spectacles (2024); see the [input capability research](docs/research/spectacles-input-capabilities.md).

## First Milestone: Check Both Ways, Choose a Gap

Build a single road-crossing loop before implementing the traffic modes. The learner must be able to:

1. Look left and right and have each deliberate check recognized from head orientation.
2. Observe traffic and wait while vehicles continue moving.
3. Signal when they judge a gap safe using hand interaction or a supported device controller.
4. Receive calm feedback based on whether their checks and timing matched the simulated traffic.

This proves the core learning interaction and gives us a stable foundation to add and tune the different traffic modes. It does not determine whether a real road is safe to cross.

- This milestone should be good as an M.V.P point to reach before the end of the hackathon

## Feedback Design

- Reward good decisions with clear, positive feedback, not flashy effects.
- Show consequences of unsafe choices calmly and instructively. The lesson is the rule, not the thrill of a near-miss. A learner should never come away thinking a near-miss was a success.
- Use visuals first and simple language, so the experience works for children and for people who don't share a common language.

## Hackathon Scope (First Version)

- One road scene with two lanes each way.
- Three traffic types: cars, danfo, and okada, including wrong-way vehicles.
- Head-orientation checks, a hand or supported device input for the crossing decision, and waiting measured by the simulation.
- One good outcome and one bad outcome per mode, plus the end summary.
- Modes 1 and 2 fully built. Mode 3 as a simplified two-lane layout with one wrong-way vehicle triggered by a jam. The full cause-and-effect chain can follow later.
- A demo video under 3 minutes that shows the full loop.

## Demo Flow

1. Mode 2: introduce the slow-traffic checks.
2. Mode 1: show how speed changes the decision.
3. Mode 3: the finale, showing how the lanes affect each other.
4. Summary: compare all three.

## Judging Alignment

- **Design:** a complete, coherent loop from setup to summary.
- **Technical implementation:** clear use of CLAD and Lens Studio to build the scene and respond to inputs.
- **Innovation:** an AR training space for a real local safety problem that most road-safety tools don't address.
- **Presentation:** a demo that shows the problem, the loop, and why it matters.

## Safety Framing

- The app is a private training tool, not a road safety system.
- It doesn't judge whether a real road is safe.
- The demo and description should say this clearly.
- Consequences are shown calmly and instructively, without gore or glamorised danger.

## Open Questions

- Can head orientation and the chosen hand/device interaction be read reliably on the target SPECS device?
- What camera input does the preview use, such as a webcam or recorded footage?
- Can simulated traffic run smoothly enough to show in a short video?

## Key Dates

- **Hackathon deadline:** December 7, 2026, 5:00 p.m. EST (about 11 p.m. in Lagos).
- **SPECS live review:** Thursday, December 3, 2026, 12 p.m. ET.

## Next Steps

1. Prototype and validate the first milestone: head-orientation checks, a hand/device crossing decision, and feedback against a simple traffic gap.
2. Run the Devpost Learn skill pack interview using this document.
3. Build Mode 2 first, then Mode 1, then the simplified Mode 3.
4. Record the demo early to leave time for revisions before the deadline.
