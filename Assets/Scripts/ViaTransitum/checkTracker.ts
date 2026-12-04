/** Check tracker: a side counts only past YAW_THRESHOLD_DEG with DWELL_SECONDS
 * of accumulated hold; both must be fresh within FRESHNESS_SECONDS.
 * Sampling is per-frame: call sample(side, yawDeg, nowSeconds) each frame. */

export const YAW_THRESHOLD_DEG: number = 35;
export const DWELL_SECONDS: number = 0.6;
export const FRESHNESS_SECONDS: number = 10;

export type CheckSide = "left" | "right";

export type CheckTracker = {
  sample: (side: CheckSide, yawDeg: number, nowSeconds: number) => boolean;
  hasFreshCheck: (side: CheckSide, nowSeconds: number) => boolean;
  bothFresh: (nowSeconds: number) => boolean;
};

export function createCheckTracker(): CheckTracker {
  const lastCheckedAt: Record<CheckSide, number> = {
    left: -Infinity,
    right: -Infinity,
  };
  const holdStart: Record<CheckSide, number> = {
    left: -Infinity,
    right: -Infinity,
  };

  function sample(side: CheckSide, yawDeg: number, nowSeconds: number): boolean {
    if (yawDeg < YAW_THRESHOLD_DEG) {
      holdStart[side] = -Infinity;
      return false;
    }
    if (holdStart[side] === -Infinity) {
      holdStart[side] = nowSeconds;
    }
    if (nowSeconds - holdStart[side] >= DWELL_SECONDS) {
      lastCheckedAt[side] = nowSeconds;
      holdStart[side] = -Infinity;
      return true;
    }
    return false;
  }

  function hasFreshCheck(side: CheckSide, nowSeconds: number): boolean {
    return nowSeconds - lastCheckedAt[side] <= FRESHNESS_SECONDS;
  }

  function bothFresh(nowSeconds: number): boolean {
    return hasFreshCheck("left", nowSeconds) && hasFreshCheck("right", nowSeconds);
  }

  return { sample, hasFreshCheck, bothFresh };
}
