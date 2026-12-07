/** Single tuning place for traffic speed and spawn behavior (issue 02).
 * Gap frequency is tuned here without touching check or feedback logic. */

export type VehicleKind = "car" | "danfo" | "okada";

export type LaneTuning = {
  /** Lane center, cm ahead of the learner (negative Z). */
  laneZ: number;
  /** Direction along +X: 1 = moves right, -1 = moves left. */
  direction: 1 | -1;
  /** Base speed range, cm/s. */
  minSpeed: number;
  maxSpeed: number;
  /** Seconds between spawns. Only read where `entry` is true. */
  spawnEvery: number;
  /** Minimum cm between the spawn point and the nearest vehicle on this lane. */
  minGapCm: number;
  /** Kinds that may appear on this lane. */
  kinds: VehicleKind[];
  /** True for lanes that spawn vehicles. Lane 1 only: every run starts
   * at the entry lane, then migrates outward to faster lanes. */
  entry: boolean;
};

export const ROAD_Y = -125;

export const TRAFFIC_TUNING: { lanes: LaneTuning[]; wrapX: number } = {  lanes: [
    {
      // Lane 1 (nearest the learner): the entry lane. Spawns often but
      // nothing cruises here: every vehicle drifts outward on its own, and
      // danfo sometimes stop here for pickups (see PICKUP_TUNING), so it
      // reads quiet without standing empty.
      laneZ: -210,
      direction: -1,
      minSpeed: 60,
      maxSpeed: 90,
      spawnEvery: 3.2,
      minGapCm: 700,
      kinds: ["car", "danfo", "okada"],
      entry: true,
    },
    {
      // Lane 2: half the old pace.
      laneZ: -400,
      direction: -1,
      minSpeed: 125,
      maxSpeed: 225,
      spawnEvery: 0,
      minGapCm: 700,
      kinds: ["car", "danfo", "okada"],
      entry: false,
    },
    {
      // Lane 3: the old pace.
      laneZ: -590,
      direction: -1,
      minSpeed: 250,
      maxSpeed: 450,
      spawnEvery: 0,
      minGapCm: 900,
      kinds: ["car", "danfo", "okada"],
      entry: false,
    },
    {
      // Lane 4 (furthest): the fast lane, twice the old pace. Okadas
      // never run here: kinds excludes them and the director only
      // targets lanes whose kinds allow the vehicle.
      laneZ: -780,
      direction: -1,
      minSpeed: 500,
      maxSpeed: 900,
      spawnEvery: 0,
      minGapCm: 1100,
      kinds: ["car", "danfo"],
      entry: false,
    },
  ],
  wrapX: 1200,
};

/** Danfo pickup tuning for lane 1: a danfo running below this pace may stop
 * briefly to pick up passengers, holding up traffic behind it. */
export const PICKUP_TUNING: {
  chance: number;
  slowBelowCmPerSec: number;
  stopSeconds: [number, number];
} = {
  chance: 0.35,
  slowBelowCmPerSec: 120,
  stopSeconds: [2.5, 5],
};

/** Desired cruising pace per vehicle kind: lanes cap the speed, but the
 * vehicle wants to reach this. Danfo dawdle, cars run the old pace, okada
 * push for the fast lane. */
export const DESIRED_PACE: Record<VehicleKind, { min: number; max: number }> = {
  danfo: { min: 125, max: 225 },
  car: { min: 250, max: 450 },
  okada: { min: 450, max: 750 },
};

export const VEHICLE_SIZE: Record<VehicleKind, { x: number; y: number; z: number }> = {
  car: { x: 360, y: 140, z: 160 },
  danfo: { x: 440, y: 190, z: 180 },
  okada: { x: 180, y: 120, z: 80 },
};

/** Danfo lifecycle: a fresh danfo pushes outward to the outer lanes, then
 * heads back to lane 1 for its single pickup stop, then cruises normally.
 * Returns +1 (step outward), -1 (step inward), 0 (hold this lane for the
 * pickup roll), or null (no preference: normal pace-fit drift). Pure
 * helper: unit-testable without the scene. */
export function danfoDriftDirection(
  kind: VehicleKind,
  lane: number,
  reachedOuter: boolean,
  hasStopped: boolean
): 1 | -1 | 0 | null {
  if (kind !== "danfo" || hasStopped) {
    return null;
  }
  if (!reachedOuter) {
    return 1;
  }
  return lane === 0 ? 0 : -1;
}

/** Whether a danfo may start its pickup stop now. The random roll stays
 * with the caller; this gates everything else: one stop per run, lane 1
 * only, and only after the danfo has reached the outer lanes and come
 * back (never on the way out). Pure helper. */
export function danfoMayStop(
  kind: VehicleKind,
  lane: number,
  speedCmPerSec: number,
  hasStopped: boolean,
  reachedOuter: boolean
): boolean {
  return (
    kind === "danfo" &&
    lane === 0 &&
    !hasStopped &&
    reachedOuter &&
    speedCmPerSec > 0 &&
    speedCmPerSec < PICKUP_TUNING.slowBelowCmPerSec
  );
}

/** One-way vehicle tuning: a share of spawns run against traffic on lane 1
 * only (opposite direction), never entering lanes 2-4. After a while they
 * veer off into the grass on the learner side and despawn. */
export const ONEWAY_TUNING: {
  /** Share of spawns that are one-way vehicles (0-1). */
  share: number;
  /** Kind mix weights for one-way spawns (normalized at roll time). */
  kindWeights: Record<VehicleKind, number>;
  /** Seconds on the road before veering into the grass. */
  veerAfterSeconds: [number, number];
  /** Cm toward the learner (+Z) past lane 1 where they leave the road. */
  veerOffZ: number;
} = {
  share: 0.2,
  kindWeights: { okada: 70, danfo: 20, car: 10 },
  veerAfterSeconds: [8, 15],
  veerOffZ: 150,
};

/** Rolls a one-way kind from the weight mix. Pure helper. */
export function rollOnewayKind(random: () => number = Math.random): VehicleKind {
  const weights = ONEWAY_TUNING.kindWeights;
  const total = weights.okada + weights.danfo + weights.car;
  const roll = random() * total;
  if (roll < weights.okada) {
    return "okada";
  }
  if (roll < weights.okada + weights.danfo) {
    return "danfo";
  }
  return "car";
}

/** Lane indexes next to `laneIndex` (passing lanes for an overtake glide).
 * Pure helper: unit-testable without the scene. */
export function adjacentLaneIndexes(laneIndex: number, laneCount: number): number[] {
  const neighbors: number[] = [];
  if (laneIndex - 1 >= 0) {
    neighbors.push(laneIndex - 1);
  }
  if (laneIndex + 1 < laneCount) {
    neighbors.push(laneIndex + 1);
  }
  return neighbors;
}

export const VEHICLE_COLOR: Record<VehicleKind, { r: number; g: number; b: number }> = {
  car: { r: 1.0, g: 0.0, b: 0.0 },
  danfo: { r: 1.0, g: 0.8, b: 0.1 },
  okada: { r: 0.2, g: 0.5, b: 1.0 },
};
