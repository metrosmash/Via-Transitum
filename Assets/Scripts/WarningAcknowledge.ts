/** WarningAcknowledge: pinch the OK button once to dismiss the warning text.
 * Lives on Directors (like CrossingSignal) and wires the button object. */

type PinchTarget = {
  colliders: ColliderComponent[];
  onTriggerStart: { add(callback: () => void): unknown };
};

import { emitWarningAcknowledged } from "./ViaTransitum/warningBus";

@component
export class WarningAcknowledge extends BaseScriptComponent {
  @input
  warningText: SceneObject;

  @input
  acknowledgeButton: SceneObject;

  private done: boolean = false;

  onAwake(): void {
    const target = this.acknowledgeButton;
    if (isNull(target)) {
      print("WarningAcknowledge: acknowledgeButton input missing");
      return;
    }
    const interactableType = requireType(
      "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
    ) as keyof ComponentNameMap;
    const interactable = target.createComponent(
      interactableType
    ) as unknown as PinchTarget;
    // The collider lives on the WarningLabel child, not the dialog root —
    // walk the subtree so the whole dialog box is the pinch target.
    // Collider order matters: the first match is the dialog-level collider
    // (explicit box target); fall back to any child collider if absent.
    const collider =
      target.getComponent("ColliderComponent") ??
      this.findColliderInChildren(target);
    if (!isNull(collider)) {
      interactable.colliders = [collider, ...interactable.colliders];
    } else {
      print("WarningAcknowledge: no collider under " + target.name);
    }
    interactable.onTriggerStart.add(() => this.acknowledge());
    print("WarningAcknowledge: wired to " + target.name);

    // Mouse fallback for Preview testing: SIK Interactables only fire on
    // hand pinches, which a mouse click never produces. Route through the
    // script's TouchStartEvent instead (fires from mouse clicks in Preview).
    this.createEvent("TouchStartEvent").bind(() => this.acknowledge());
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

  private acknowledge(): void {
    // The bus emit stays outside the done guard: emitWarningAcknowledged is
    // idempotent, and a repeated tap must still reach a SessionDirector that
    // subscribed late (e.g. tap landed during a lens reset).
    if (!this.done) {
      this.done = true;
      print("WarningAcknowledge: acknowledged, hiding warning");
      if (!isNull(this.warningText)) {
        this.warningText.enabled = false;
      }
      if (!isNull(this.acknowledgeButton)) {
        this.acknowledgeButton.enabled = false;
      }
    }
    emitWarningAcknowledged();
  }
}
