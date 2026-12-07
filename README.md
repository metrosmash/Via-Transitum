# Via-Transitum: A Private AR Road-Crossing Trainer

![tests](https://github.com/metrosmash/Via-Transitum/actions/workflows/tests.yml/badge.svg) ![milestone](https://img.shields.io/badge/milestone-v0.0.5-blue.svg) ![lens-studio](https://img.shields.io/badge/lens--studio-specs-orange.svg) ![license](https://img.shields.io/badge/license-Apache--2.0-lightgrey.svg)

Expressways are very dangerous to cross, especially Nigerian expressways, where drivers often drive `one-way` — in the opposite lane. This goes for bikes, commercial buses, and all kinds of vehicles; sometimes drivers judge it faster to go `one-way`, so they do. Any pedestrian who wants to cross the expressway has to look left and right and keep a conscious mind on both sides of the road, or a vehicle can creep up and hit them.

This project is a solution to that problem: it teaches children, adults, and newcomers how to cross a Nigerian expressway. It is an AR training experience for SPECS glasses, built in Lens Studio for the Learn AR with SPECS hackathon. It places a simulated one-way, four-lane road in the wearer's space, filled with traffic.

The current implementation is at milestone 1: **v0.0.5**, with features:

- Simulated one-way, four-lane road with cars, danfo, and okada traffic, including wrong-way vehicles.
- Danfo that stop to pick up passengers, then pull out; okada that appear unexpectedly against the flow.
- Varied traffic speeds across fast, slow-bunched, and all-out mixes.

Milestone 2 (planned) will add the interactive layer: head-orientation checks that recognize deliberate left/right looks, a crossing signal via hand interaction, calm feedback on the learner's timing, and an end-of-session summary.



> **Note:** use this app in an enclosed space.


> **Safety framing:** a private practice tool. It teaches people to read traffic and make safe decisions — it does **not** judge whether a real road is safe to cross.

## How It Works

1. **Set up** — the Lens places a road overview in the wearer's space: four lanes, a median, and a crossing point.
2. **Traffic** — cars, danfo minibuses, and okada motorcycles flow past at varied speeds. Okada sometimes run wrong-way; danfo stop to pick up passengers, then pull out.
3. **Observe** — the learner watches the traffic, practices checking left and right, and learns to read gaps.
4. **Next (milestone 2)** — the Lens will recognize head-orientation checks, take the learner's crossing signal, and give calm feedback with an end-of-session summary.

## Traffic Modes

| Mode | Goal | Simulation |
|---|---|---|
| **1 — Fast (60+ km/h)** | Judge gaps, wait for a clear road | Fast vehicles, short gaps, occasional wrong-way okada |
| **2 — Slow bunched (<20 km/h)** | Cross carefully when traffic is close | Crawling danfo/okada, sudden edge-forwards |
| **3 — All-Out (stress test)** | Track several threats under pressure | Mixed fast/slow traffic; slow-lane jams push wrong-way vehicles into open lanes |

*Milestone 1 implements the four-lane one-way road; the simplified two-lane Mode 3 layout is a later step.*

## Project Layout

- `Assets/Scene.scene` — the road scene.
- `Assets/Scripts/` — Lens scripts: `TrafficDirector`, `SessionDirector`, `HeadYawChecker`, `CrossingSignal`, `WarningAcknowledge`.
- `Assets/Scripts/ViaTransitum/` — core logic: `trafficTuning`, `gapRule`, `checkTracker`, `feedbackDirector`, `session`, `signalGate`, `warningBus`, `beatTimer`.
- `Assets/Scripts/Leaf/` — LEAF live-test scenarios.
- `tests/` — Node test suite (`npm test`).
- `docs/` — research notes (e.g. Spectacles input capabilities).
- `project.md` — full design spec; `devpost/` — hackathon design brief.

## Develop

Requires [Lens Studio](https://ar.snap.com/lens-studio) (Specs / Spectacles 2024 target). Open `road_sim_ar.esproj`, edit the scene, and use Preview to iterate.

```sh
npm test   # run the Node test suite
```

TypeScript is compiled by Lens Studio (`tsconfig.json` / `jsconfig.json` present for editor support). Conventions live in [AGENTS.md](./AGENTS.md): Conventional Commits (`feat(scene): …`), atomic commits, `--no-gpg` on snapshots.

## Status

Milestone 1 (simulation only) is built and tagged **v0.0.5**: the road renders with traffic across fast, slow-bunched, and all-out mixes. The app does not yet track checks or score crossings — that interactive layer is milestone 2.
