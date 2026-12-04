import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName } from "Leaf.lspkg/Utils/common/Utils";

@component
export class WarningFramesPracticeScenario extends Scenario {
  async run(): Promise<void> {
    const warning = findSceneObjectByName("WarningText");
    const text = warning.getComponent("Component.Text") as Text;
    expect(text.text.includes("Practice only")).toBe(true);
    expect(text.text.includes("never judges a real road")).toBe(true);
  }
}
