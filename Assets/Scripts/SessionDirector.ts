/** SessionDirector: the complete learning loop — observe, one crossing
 * signal, freeze-and-explain feedback, short summary, restart. */

import { judgeCrossing } from "./ViaTransitum/feedbackDirector";
import { createSession, Session } from "./ViaTransitum/session";
import { HeadYawChecker } from "./HeadYawChecker";
import { CrossingSignal } from "./CrossingSignal";
import { TrafficDirector } from "./TrafficDirector";
import { onWarningAcknowledged } from "./ViaTransitum/warningBus";
import { createBeatTimer, BeatTimer } from "./ViaTransitum/beatTimer";

/** Beat between the starting status and traffic: the learner reads the
 * acknowledgement before vehicles appear. */
const BEAT_SECONDS: number = 2;

@component
export class SessionDirector extends BaseScriptComponent {
  @input
  checker: HeadYawChecker;

  @input
  signal: CrossingSignal;

  @input
  traffic: TrafficDirector;

  @input
  warningText: SceneObject;

  @input
  feedbackText: SceneObject;

  @input
  summaryText: SceneObject;

  @input
  warningConfirmButton: SceneObject;

  private session: Session = createSession();
  private warned: boolean = false;
  private beat: BeatTimer = createBeatTimer();

  onAwake(): void {
    this.feedbackText.enabled = false;
    this.summaryText.enabled = false;
    this.warningText.enabled = true;
    if (!isNull(this.warningConfirmButton)) {
      this.warningConfirmButton.enabled = true;
    }
    // The crossing button appears only once the sim is running.
    this.signal.setButtonVisible(false);
    this.signal.setRetryVisible(false);
    this.signal.onSignal = (now: number) => this.onSignal(now);
    this.signal.onRetry = () => this.onRetry();
    onWarningAcknowledged(() => this.onWarningAcknowledged());
    this.createEvent("UpdateEvent").bind(() => this.onUpdate());
  }

  private onWarningAcknowledged(): void {
    print("SessionDirector: warning acknowledged, status then traffic");
    this.dismissWarning();
    this.signal.showStatus("Acknowledged — sim starting now");
    this.beat.arm(getTime(), BEAT_SECONDS);
  }

  private dismissWarning(): void {
    if (!this.warned) {
      this.warned = true;
      this.warningText.enabled = false;
      this.signal.showStatus("Acknowledged — sim starting now");
      this.beat.arm(getTime(), BEAT_SECONDS);
    }
    if (!isNull(this.warningConfirmButton)) {
      this.warningConfirmButton.enabled = false;
    }
  }

  private onSignal(now: number): void {
    // A signal while the warning is still up is just dismissal ("I
    // understand"), not a crossing decision: start traffic and stop. Without
    // this, one mouse-tap both starts and instantly freezes traffic, leaving
    // a desolate road.
    if (!this.warned) {
      this.dismissWarning();
      return;
    }
    // A press during the starting beat is too early: the road isn't live
    // yet, so judging it would freeze an empty road. Ignore it.
    if (this.beat.isArmed()) {
      return;
    }
    const feedbackCase = judgeCrossing({
      leftFresh: this.checker.hasFreshCheck("left", now),
      rightFresh: this.checker.hasFreshCheck("right", now),
      vehicles: this.traffic.currentReadings(),
    });
    this.session.onSignalAccepted(feedbackCase);
    this.traffic.freeze();
    // The cross button's job is done: hide it, show retry in its place.
    this.signal.setButtonVisible(false);
    this.signal.setRetryVisible(true);
    this.showFeedback();
  }

  private onRetry(): void {
    if (this.session.phase !== "feedback") {
      return;
    }
    this.restart();
  }

  private showFeedback(): void {
    this.signal.showStatus("Acknowledged — checking…");
  }

  private onUpdate(): void {
    if (this.beat.isDue(getTime())) {
      this.beat.cancel();
      this.traffic.start();
      this.signal.setButtonVisible(true);
      this.signal.hideStatus();
    }
  }

  private restart(): void {
    this.session.restart();
    this.traffic.clearVehicles();
    this.traffic.unfreeze();
    this.beat.cancel();
    this.signal.setRetryVisible(false);
    this.signal.setButtonVisible(true);
    this.signal.resetForNewLoop();
    this.feedbackText.enabled = false;
    this.summaryText.enabled = false;
  }
}
