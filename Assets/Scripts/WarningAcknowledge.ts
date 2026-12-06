/** WarningAcknowledge: pinch the OK button once to dismiss the warning text.
 * Lives on Directors (like CrossingSignal) and wires the button object. */

type PinchTarget = {
  colliders: ColliderComponent[];
  onTriggerStart: { add(callback: () => void): unknown };
};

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
    const collider = target.getComponent("ColliderComponent");
    if (!isNull(collider)) {
      interactable.colliders = [collider];
    }
    interactable.onTriggerStart.add(() => this.acknowledge());
    print("WarningAcknowledge: wired to " + target.name);
  }

  private acknowledge(): void {
    if (this.done) {
      return;
    }
    this.done = true;
    print("WarningAcknowledge: acknowledged, hiding warning");
    if (!isNull(this.warningText)) {
      this.warningText.enabled = false;
    }
    if (!isNull(this.acknowledgeButton)) {
      this.acknowledgeButton.enabled = false;
    }
  }
}
