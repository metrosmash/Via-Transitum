/** SessionDirector: the complete learning loop — observe, one crossing
 * signal, freeze-and-explain feedback, short summary, restart. */

import { judgeCrossing, FeedbackCase } from "./ViaTransitum/feedbackDirector";
import { createSession, Session } from "./ViaTransitum/session";
import { HeadYawChecker } from "./HeadYawChecker";
import { CrossingSignal } from "./CrossingSignal";
import { TrafficDirector } from "./TrafficDirector";
import { onWarningAcknowledged } from "./ViaTransitum/warningBus";

const FEEDBACK_COPY: Record<FeedbackCase, string> = {
  good: "Well waited. Both ways checked, gap long enough.",
  "missed-side": "Check the other side too. Look left AND right.",
  "stale-checks": "Check again. Look left and right just before crossing.",
  "short-gap": "Gap too short. Wait for a longer gap.",
};

const TIP_COPY: Record<FeedbackCase, string> = {
  good: "Tip: keep checking both ways every time.",
  "missed-side": "Tip: left, then right, then decide.",
  "stale-checks": "Tip: checks fade — signal right after looking.",
  "short-gap": "Tip: count to four — no car at the mark.",
};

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

  onAwake(): void {
    this.feedbackText.enabled = false;
    this.summaryText.enabled = false;
    this.warningText.enabled = true;
    if (!isNull(this.warningConfirmButton)) {
      this.warningConfirmButton.enabled = true;
    }
    // The crossing button appears only once the sim is running.
    this.signal.setButtonVisible(false);
    this.signal.onSignal = (now: number) => this.onSignal(now);
    onWarningAcknowledged(() => this.onWarningAcknowledged());
    this.createEvent("UpdateEvent").bind(() => this.onUpdate());
  }

  private onWarningAcknowledged(): void {
    print("SessionDirector: warning acknowledged, starting traffic");
    this.dismissWarning();
    this.traffic.start();
    this.signal.setButtonVisible(true);
  }

  private dismissWarning(): void {
    if (!this.warned) {
      this.warned = true;
      this.warningText.enabled = false;
      // A crossing signal while the warning is up counts as dismissal:
      // the user is already interacting, so let traffic flow.
      this.traffic.start();
    }
    if (!isNull(this.warningConfirmButton)) {
      this.warningConfirmButton.enabled = false;
    }
    this.signal.setButtonVisible(true);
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
    if (this.session.phase === "feedback") {
      this.restart();
      return;
    }
    const feedbackCase = judgeCrossing({
      leftFresh: this.checker.hasFreshCheck("left", now),
      rightFresh: this.checker.hasFreshCheck("right", now),
      vehicles: this.traffic.currentReadings(),
    });
    this.session.onSignalAccepted(feedbackCase);
    this.traffic.freeze();
    this.showFeedback(feedbackCase, now);
  }

  private showFeedback(feedbackCase: FeedbackCase, now: number): void {
    const feedback = this.feedbackText.getComponent("Text");
    if (!isNull(feedback)) {
      feedback.text = FEEDBACK_COPY[feedbackCase];
    }
    const summary = this.summaryText.getComponent("Text");
    if (!isNull(summary)) {
      const checks =
        (this.checker.hasFreshCheck("left", now) ? "L✓ " : "L✗ ") +
        (this.checker.hasFreshCheck("right", now) ? "R✓" : "R✗");
      summary.text = checks + "  |  " + TIP_COPY[feedbackCase];
    }
    this.feedbackText.enabled = true;
    this.summaryText.enabled = true;
  }

  private onUpdate(): void {}

  private restart(): void {
    this.session.restart();
    this.traffic.clearVehicles();
    this.traffic.unfreeze();
    this.signal.resetForNewLoop();
    this.feedbackText.enabled = false;
    this.summaryText.enabled = false;
  }
}
