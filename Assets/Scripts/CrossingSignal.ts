/** CrossingSignal: mid-air pinch anywhere on glasses, with a big fallback
 * button in the preview. One signal per loop via the signal gate, with
 * immediate pressed-state feedback. */

import { DEBOUNCE_SECONDS, createSignalGate, SignalGate } from "./ViaTransitum/signalGate";
import { IK } from "InteractionKit.lspkg/IK";

/** Minimal surface of an SIK Interactable used by this script. */
type PinchTarget = {
  colliders: ColliderComponent[];
  onTriggerStart: { add(callback: () => void): unknown };
};

@component
export class CrossingSignal extends BaseScriptComponent {
  @input
  fallbackButton: SceneObject;

  @input
  pressedFeedback: SceneObject;

  /** Called with the signal time when a decision registers. */
  public onSignal: ((now: number) => void) | null = null;

  private gate: SignalGate = createSignalGate();
  private feedbackUntil: number = -Infinity;

  onAwake(): void {
    this.createEvent("UpdateEvent").bind(() => this.onUpdate());

    const handData = IK.HandInputData;
    handData.getHand("left").onPinchDown.add(() => this.trySignal());
    handData.getHand("right").onPinchDown.add(() => this.trySignal());

    const interactableType = requireType(
      "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
    ) as keyof ComponentNameMap;
    const interactable = this.fallbackButton.createComponent(
      interactableType
    ) as unknown as PinchTarget;
    const collider = this.fallbackButton.getComponent("ColliderComponent");
    if (!isNull(collider)) {
      interactable.colliders = [collider];
    }
    interactable.onTriggerStart.add(() => this.trySignal());
    this.pressedFeedback.enabled = false;
  }

  private trySignal(): void {
    const now = getTime();
    if (!this.gate.signal(now)) {
      return;
    }
    this.pressedFeedback.enabled = true;
    this.feedbackUntil = now + DEBOUNCE_SECONDS;
    if (this.onSignal !== null) {
      this.onSignal(now);
    }
  }

  private onUpdate(): void {
    if (this.pressedFeedback.enabled && getTime() >= this.feedbackUntil) {
      this.pressedFeedback.enabled = false;
    }
  }

  public resetForNewLoop(): void {
    this.gate.reset();
    this.pressedFeedback.enabled = false;
    this.feedbackUntil = -Infinity;
  }
}
