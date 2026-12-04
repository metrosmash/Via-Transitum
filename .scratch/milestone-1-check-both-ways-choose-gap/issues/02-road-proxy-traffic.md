# 02: Roadside with two-lane proxy traffic

**What to build:** the learner's roadside stance behind concrete barriers with a two-lane road ahead, filled with distinct proxy vehicles moving both ways, so the learner can watch live traffic and wait for gaps.

**Blocked by:** 01 (Editor and packages unblock).

**Status:** done — roadside, barriers, crossing mark, per-kind proxies streaming both lanes, tuning in `trafficTuning.ts`, gap-cadence logic green in `tests/` (commit `e08f414`).

**Spec:** per the approved design brief — the learner stands at the road's edge behind concrete barriers with a gap at the crossing point straight ahead; two lanes stretch left and right at real scale with the near edge about 2 m away (default); the road is world-anchored, never head-locked, and deliberately wider than the glasses' view so checking requires turning the head; traffic mixes cars, danfo, and okada including wrong-way ones; looking left shows vehicle fronts coming toward the learner and looking right shows backs going away; proxies are distinct per type with direction cues (generated detail is out of scope); oncoming vehicles must stay readable as they approach — the learner's named tricky bit, so build it legibly; speed and spawn stay tunable in one place with safe gaps occurring a few times per minute; the additive display means no black or very dark content.

- [ ] The failing check is written first: road placement and real scale, world-anchored stance, and a vehicle cadence that yields safe gaps a few times per minute
- [ ] Both lanes move continuously in their own directions while the learner watches; waiting is elapsed simulation state
- [ ] Proxies are visually distinct per traffic type with direction cues, fronts toward the left side and backs toward the right
- [ ] Speed and spawn behavior are tunable in one place without touching check or feedback logic
