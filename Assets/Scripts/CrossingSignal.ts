/** CrossingSignal: mid-air pinch anywhere on glasses, with a big fallback
 * button in the preview. One signal per loop via the signal gate, with
 * immediate status-line feedback on the PressedFeedback text pill. */

import { DEBOUNCE_SECONDS, createSignalGate, SignalGate } from "./ViaTransitum/signalGate";
import { IK } from "InteractionKit.lspkg/IK";

/** How long the status pill pulses after an accepted press. Decoupled from
 * the debounce gate: the gate stays at 1 s, the visible pulse lasts 2 s. */
export const FLASH_SECONDS: number = 2;

/** Minimal surface of an SIK Interactable used by this script.
 * The text pill is the button: its collider lives on the CrossPill child. */
type PinchTarget = {
  colliders: ColliderComponent[];
  onTriggerStart: { add(callback: () => void): unknown };
};

/** Minimal surface of the Text status pill (text plus background fill). */
type StatusPill = {
  enabled: boolean;
  text: string;
  textFill: { color: vec4 };
  backgroundSettings: { fill: { color: vec4 } };
};

const STATUS_BG: vec4 = new vec4(1, 1, 1, 0.25);
const STATUS_BG_FLASH: vec4 = new vec4(1, 0.9, 0.2, 0.9);

@component
export class CrossingSignal extends BaseScriptComponent {
  @input
  fallbackButton: SceneObject;

  @input
  retryButton: SceneObject | null = null;

  @input
  pressedFeedback: SceneObject;

  /** Called with the signal time when a decision registers. */
  public onSignal: ((now: number) => void) | null = null;

  /** Called when the retry pill is pressed (feedback phase only). */
  public onRetry: (() => void) | null = null;

  private gate: SignalGate = createSignalGate();
  private retryGate: SignalGate = createSignalGate();
  private flashUntil: number = -Infinity;

  onAwake(): void {
    this.createEvent("UpdateEvent").bind(() => this.onUpdate());

    const handData = IK.HandInputData;
    handData.getHand("left").onPinchDown.add(() => this.trySignal());
    handData.getHand("right").onPinchDown.add(() => this.trySignal());

    // Mouse fallback for Preview testing: SIK Interactables only fire on
    // hand pinches, which a mouse click never produces.
    this.createEvent("TouchStartEvent").bind(() => this.trySignal());

    this.setButtonVisible(false);
    this.setRetryVisible(false);
    this.wireButton(this.fallbackButton, () => this.trySignal());
    if (!isNull(this.retryButton)) {
      this.wireButton(this.retryButton, () => this.tryRetry());
    }
    this.hideStatus();
  }

  private tryRetry(): void {
    const now = getTime();
    // The retry pill has its own debounce: it is pressed right after the
    // cross signal, so sharing the cross gate would swallow it.
    if (!this.retryGate.signal(now)) {
      return;
    }
    this.pulseStatus(now);
    if (this.onRetry !== null) {
      this.onRetry();
    }
  }

  private wireButton(
    button: SceneObject,
    onPress: () => void
  ): void {
    if (isNull(button)) {
      print("CrossingSignal: button input is null");
      return;
    }
    const interactableType = requireType(
      "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
    ) as keyof ComponentNameMap;
    const interactable = button.createComponent(
      interactableType
    ) as unknown as PinchTarget;
    // The pill's collider lives on the pill child, not the button root —
    // walk the subtree the same way WarningAcknowledge does.
    const collider =
      button.getComponent("ColliderComponent") ??
      this.findColliderInChildren(button);
    if (!isNull(collider)) {
      interactable.colliders = [collider];
    } else {
      print("CrossingSignal: no collider under " + button.name);
    }
    interactable.onTriggerStart.add(onPress);
  }

  private trySignal(): void {
    const now = getTime();
    if (!this.gate.signal(now)) {
      return;
    }
    this.pulseStatus(now);
    if (this.onSignal !== null) {
      this.onSignal(now);
    }
  }

  /** Shows a status line on the pill (stays until hidden or replaced). */
  public showStatus(text: string): void {
    const pill = this.statusPill();
    if (isNull(pill)) {
      return;
    }
    if (!isNull(this.pressedFeedback)) {
      this.pressedFeedback.enabled = true;
    }
    pill.text = text;
    pill.enabled = true;
  }

  /** Hides the status pill. */
  public hideStatus(): void {
    if (isNull(this.pressedFeedback)) {
      return;
    }
    this.pressedFeedback.enabled = false;
  }

  private statusPill(): StatusPill | null {
    if (isNull(this.pressedFeedback)) {
      print("CrossingSignal: pressedFeedback input is null");
      return null;
    }
    const pill = this.pressedFeedback.getComponent("Text") as unknown as StatusPill;
    if (isNull(pill)) {
      print("CrossingSignal: status pill needs a Text component");
      return null;
    }
    return pill;
  }

  private pulseStatus(now: number): void {
    const pill = this.statusPill();
    if (isNull(pill)) {
      return;
    }
    pill.enabled = true;
    pill.backgroundSettings.fill.color = STATUS_BG_FLASH;
    this.flashUntil = now + FLASH_SECONDS;
  }

  private onUpdate(): void {
    if (this.flashUntil > -Infinity && getTime() >= this.flashUntil) {
      this.flashUntil = -Infinity;
      const pill = this.statusPill();
      if (!isNull(pill)) {
        pill.backgroundSettings.fill.color = STATUS_BG;
      }
    }
  }

  public resetForNewLoop(): void {
    this.gate.reset();
    this.retryGate.reset();
    this.hideStatus();
    this.flashUntil = -Infinity;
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

  /** Shows or hides the retry button (visible only in the feedback phase). */
  public setRetryVisible(visible: boolean): void {
    if (isNull(this.retryButton)) {
      return;
    }
    this.retryButton.enabled = visible;
  }
}
