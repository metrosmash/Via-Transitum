/** HeadYawChecker: deliberate left/right checks from view direction.
 * Same mechanism in preview (mouse-look) and on glasses (head turns). */

import {
  YAW_THRESHOLD_DEG,
  createCheckTracker,
  CheckSide,
  CheckTracker,
} from "./ViaTransitum/checkTracker";
import { TrafficDirector } from "./TrafficDirector";

@component
export class HeadYawChecker extends BaseScriptComponent {
  @input
  cameraObject: SceneObject;

  @input
  leftIndicator: SceneObject;

  @input
  rightIndicator: SceneObject;

  // Set true to show the look left/right confirmation boxes again.
  @input
  showIndicators: boolean = false;

  @input
  trafficDirector: TrafficDirector;

  private tracker: CheckTracker = createCheckTracker();

  onAwake(): void {
    this.createEvent("UpdateEvent").bind(() => this.onUpdate());
  }

  private onUpdate(): void {
    const yawDeg = this.viewYawDeg();
    const now = getTime();
    const countedLeft = this.tracker.sample("left", yawDeg, now);
    const countedRight = this.tracker.sample("right", -yawDeg, now);
    if (countedLeft || countedRight) {
      this.refreshIndicators(now);
    }
    this.updateSpotlight(yawDeg);
  }

  private viewYawDeg(): number {
    const rotation = this.cameraObject.getTransform().getWorldRotation();
    const euler = rotation.toEulerAngles();
    return (euler.y * 180) / Math.PI;
  }

  private refreshIndicators(now: number): void {
    if (!this.showIndicators) {
      this.leftIndicator.enabled = false;
      this.rightIndicator.enabled = false;
      return;
    }
    this.leftIndicator.enabled = this.tracker.hasFreshCheck("left", now);
    this.rightIndicator.enabled = this.tracker.hasFreshCheck("right", now);
  }

  private updateSpotlight(yawDeg: number): void {
    let side: CheckSide | null = null;
    if (yawDeg >= YAW_THRESHOLD_DEG) {
      side = "left";
    } else if (yawDeg <= -YAW_THRESHOLD_DEG) {
      side = "right";
    }
    this.trafficDirector.setSpotlight(side);
  }

  public hasFreshCheck(side: CheckSide, now: number): boolean {
    return this.tracker.hasFreshCheck(side, now);
  }

  public bothFresh(now: number): boolean {
    return this.tracker.bothFresh(now);
  }
}
