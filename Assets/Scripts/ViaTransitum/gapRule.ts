/** Gap rule: a safe gap means no vehicle reaches the crossing point within
 * SAFE_GAP_SECONDS of the signal at its current speed. Distances and speeds
 * are in Lens Studio world units: centimeters and centimeters per second. */

export const SAFE_GAP_SECONDS: number = 4;

export type VehicleReading = {
  distanceCm: number;
  speedCmPerSec: number;
};

function timeToCrossingSeconds(vehicle: VehicleReading): number {
  if (vehicle.speedCmPerSec <= 0) {
    return Infinity;
  }
  return vehicle.distanceCm / vehicle.speedCmPerSec;
}

export function isGapSafe(vehicles: VehicleReading[]): boolean {
  for (let i = 0; i < vehicles.length; i++) {
    if (timeToCrossingSeconds(vehicles[i]) <= SAFE_GAP_SECONDS) {
      return false;
    }
  }
  return true;
}
