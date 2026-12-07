import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import { findInteractablesByName } from "Leaf.lspkg/Interactors/InteractableUtils";
import { sleep } from "Leaf.lspkg/Utils/common/Utils";

export class ViaTransitumLeafInteractor extends DefaultLeafInteractor {
  async tapCrossButton(): Promise<void> {
    const button = findInteractablesByName("CrossButton", undefined, true)[0];
    if (!button) {
      throw new Error('Button "CrossButton" not found or not enabled');
    }
    await this.trigger(button);
    await sleep(300);
  }

  async dismissWarning(): Promise<void> {
    const dialog = findInteractablesByName("WarningDialog", undefined, true)[0];
    if (!dialog) {
      // Already dismissed (e.g. a prior tap).
      return;
    }
    await this.trigger(dialog);
    await sleep(300);
  }
}
