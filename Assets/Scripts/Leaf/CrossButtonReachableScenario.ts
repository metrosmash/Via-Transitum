import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findInteractableByName } from "Leaf.lspkg/Interactors/InteractableUtils";
import { findSceneObjectByName } from "Leaf.lspkg/Utils/common/Utils";
import { createIKInteractor } from "Leaf.lspkg/Interactors/interactor/ik/visualizer/BitmojiAvatar";

@component
export class CrossButtonReachableScenario extends Scenario {
  async run(): Promise<void> {
    const ik = createIKInteractor();
    const button = findInteractableByName("CrossButton");
    await ik.trigger(button);
    // The IK trigger itself is the reachability check: it only succeeds
    // when the arm converges on the button. The pinch must also register.
    const feedback = findSceneObjectByName("FeedbackText");
    if (!feedback.enabled) {
      await ik.trigger(button);
    }
    expect(feedback.enabled).toBe(true);
  }
}
