/** Feedback director: maps a signal reading to one of four fixed cases.
 * The checks verdict comes before the gap verdict: the learner hears about
 * missed checks first, then about gap timing. */

import { isGapSafe } from "./gapRule.js";
import type { VehicleReading } from "./gapRule.js";

export type FeedbackCase = "good" | "missed-side" | "stale-checks" | "short-gap";

export type CrossingReading = {
  leftFresh: boolean;
  rightFresh: boolean;
  vehicles: VehicleReading[];
};

export function judgeCrossing(reading: CrossingReading): FeedbackCase {
  if (!reading.leftFresh || !reading.rightFresh) {
    if (!reading.leftFresh && !reading.rightFresh) {
      return "stale-checks";
    }
    return "missed-side";
  }
  if (!isGapSafe(reading.vehicles)) {
    return "short-gap";
  }
  return "good";
}
