# 01: Editor and packages unblock

**What to build:** an open project in Lens Studio with a working editor connection and the interaction packages installed, so the implementation tickets after this one can start.

**Blocked by:** None (can start immediately).

**Status:** done — Lens Studio opens the project, preview resets clean with zero errors, live scene query succeeds, SIK 4.0.1 + UIKit 4.0.1 installed (commit `d8cb8cc`).

**Spec:** the approved design brief (`devpost/design-brief.md`) requires Spectacles Interaction Kit and UI Kit for all interactions, so both are installed; the preview must run the default scene without errors; a live editor scene query must succeed before ticket 02 starts.

- [ ] Lens Studio opens this project and its preview runs the default scene without errors
- [ ] A live editor query returns the current scene, proving the editor connection works
- [ ] Spectacles Interaction Kit and UI Kit are installed and visible to the project
- [ ] The empty packages situation is resolved and recorded
