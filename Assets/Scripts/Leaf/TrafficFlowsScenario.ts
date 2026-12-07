import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import {
  findSceneObjectByName,
  findSceneObjectsByName,
  sleep,
} from "Leaf.lspkg/Utils/common/Utils";
import { ViaTransitumLeafInteractor } from "./ViaTransitumLeafInteractor";

function vehicleNames(): string[] {
  const names: string[] = [];
  for (const kind of ["Vehicle-car", "Vehicle-danfo", "Vehicle-okada"]) {
    for (const obj of findSceneObjectsByName(kind)) {
      names.push(obj.name);
    }
  }
  return names;
}

@component
export class TrafficFlowsScenario extends Scenario {
  async run(): Promise<void> {
    // Traffic stays parked until the warning is dismissed.
    const interactor = new ViaTransitumLeafInteractor();
    await interactor.dismissWarning();
    await sleep(4000);
    const before = vehicleNames();
    expect(before.length > 0).toBe(true);

    const first = findSceneObjectByName(before[0]);
    const xBefore = first.getTransform().getLocalPosition().x;
    await sleep(600);
    const stillThere = findSceneObjectByName(before[0]);
    if (!isNull(stillThere)) {
      const xAfter = stillThere.getTransform().getLocalPosition().x;
      expect(xAfter === xBefore).toBe(false);
    } else {
      // Restart cleared vehicles; fresh ones must have spawned.
      expect(vehicleNames().length > 0).toBe(true);
    }
  }
}
