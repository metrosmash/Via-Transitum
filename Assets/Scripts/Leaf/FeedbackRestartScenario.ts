import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName } from "Leaf.lspkg/Utils/common/Utils";
import { ViaTransitumLeafInteractor } from "./ViaTransitumLeafInteractor";

@component
export class FeedbackRestartScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new ViaTransitumLeafInteractor();
    const feedback = findSceneObjectByName("FeedbackText");

    // Drive to the feedback phase regardless of starting phase.
    await interactor.tapCrossButton();
    if (!feedback.enabled) {
      await interactor.tapCrossButton();
    }
    expect(feedback.enabled).toBe(true);

    // Signal again: the loop restarts and feedback clears.
    await interactor.tapCrossButton();
    expect(feedback.enabled).toBe(false);

    // And a fresh signal shows feedback again.
    await interactor.tapCrossButton();
    expect(feedback.enabled).toBe(true);
  }
}
