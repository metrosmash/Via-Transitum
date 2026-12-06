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
  /** Seconds between spawns. */
  spawnEvery: number;
  /** Minimum cm between the spawn point and the nearest vehicle on this lane. */
  minGapCm: number;
  /** Kinds that may appear on this lane. */
  kinds: VehicleKind[];
};

export const ROAD_Y = -125;

export const TRAFFIC_TUNING: { lanes: LaneTuning[]; wrapX: number } = {  lanes: [
    {
      laneZ: -400,
      direction: -1,
      minSpeed: 250,
      maxSpeed: 450,
      spawnEvery: 2.5,
      minGapCm: 900,
      kinds: ["car", "danfo", "okada"],
    },
    {
      laneZ: -210,
      direction: -1,
      minSpeed: 250,
      maxSpeed: 450,
      spawnEvery: 1.8,
      minGapCm: 900,
      kinds: ["car", "danfo", "okada"],
    },
  ],
  wrapX: 1200,
};

export const VEHICLE_SIZE: Record<VehicleKind, { x: number; y: number; z: number }> = {
  car: { x: 450, y: 175, z: 200 },
  danfo: { x: 550, y: 237, z: 225 },
  okada: { x: 225, y: 150, z: 100 },
};

export const VEHICLE_COLOR: Record<VehicleKind, { r: number; g: number; b: number }> = {
  car: { r: 1.0, g: 0.0, b: 0.0 },
  danfo: { r: 1.0, g: 0.8, b: 0.1 },
  okada: { r: 0.2, g: 0.5, b: 1.0 },
};
