import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName } from "Leaf.lspkg/Utils/common/Utils";
import { ViaTransitumLeafInteractor } from "./ViaTransitumLeafInteractor";

@component
export class CrossingSignalScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new ViaTransitumLeafInteractor();
    const feedback = findSceneObjectByName("FeedbackText");
    const summary = findSceneObjectByName("SummaryText");

    // Drive to the feedback phase regardless of starting phase.
    await interactor.tapCrossButton();
    if (!feedback.enabled) {
      await interactor.tapCrossButton();
    }

    expect(feedback.enabled).toBe(true);
    expect(summary.enabled).toBe(true);
  }
}
