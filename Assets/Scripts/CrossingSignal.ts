/** CrossingSignal: mid-air pinch anywhere on glasses, with a big fallback
 * button in the preview. One signal per loop via the signal gate, with
 * immediate pressed-state feedback. */

import { DEBOUNCE_SECONDS, createSignalGate, SignalGate } from "./ViaTransitum/signalGate";
import { IK } from "InteractionKit.lspkg/IK";

/** Minimal surface of an SIK Interactable used by this script.
 * The text pill is the button: its collider lives on the CrossPill child. */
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

    // Mouse fallback for Preview testing: SIK Interactables only fire on
    // hand pinches, which a mouse click never produces.
    this.createEvent("TouchStartEvent").bind(() => this.trySignal());

    this.setButtonVisible(false);
    const interactableType = requireType(
      "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
    ) as keyof ComponentNameMap;
    const interactable = this.fallbackButton.createComponent(
      interactableType
    ) as unknown as PinchTarget;
    // The pill's collider lives on the CrossPill child, not the button root —
    // walk the subtree the same way WarningAcknowledge does.
    const collider =
      this.fallbackButton.getComponent("ColliderComponent") ??
      this.findColliderInChildren(this.fallbackButton);
    if (!isNull(collider)) {
      interactable.colliders = [collider];
    } else {
      print("CrossingSignal: no collider under " + this.fallbackButton.name);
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

  private findColliderInChildren(root: SceneObject): ColliderComponent {
    let found: ColliderComponent = null;
    const walk = (obj: SceneObject): void => {
      if (isNull(obj) || !isNull(found)) {
        return;
      }
      const collider = obj.getComponent("ColliderComponent");
      if (!isNull(collider)) {
        found = collider;
        return;
      }
      for (let i = 0; i < obj.getChildrenCount(); i++) {
        walk(obj.getChild(i));
        if (!isNull(found)) {
          return;
        }
      }
    };
    walk(root);
    return found;
  }

  /** Shows or hides the fallback button (hidden until the sim starts). */
  public setButtonVisible(visible: boolean): void {
    if (isNull(this.fallbackButton)) {
      print("CrossingSignal: fallbackButton input is null");
      return;
    }
    this.fallbackButton.enabled = visible;
  }
}
