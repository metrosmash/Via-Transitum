/** Beat timer: arm a one-shot delay in seconds; the director polls it from
 * onUpdate and fires traffic plus the cross button when due. Pure logic so
 * it stays unit-testable without the engine clock. */

export type BeatTimer = {
  arm: (nowSeconds: number, delaySeconds: number) => void;
  isDue: (nowSeconds: number) => boolean;
  cancel: () => void;
  isArmed: () => boolean;
};

export function createBeatTimer(): BeatTimer {
  let dueAt: number = -Infinity;
  let armed: boolean = false;

  function arm(nowSeconds: number, delaySeconds: number): void {
    dueAt = nowSeconds + delaySeconds;
    armed = true;
  }

  function isDue(nowSeconds: number): boolean {
    return armed && nowSeconds >= dueAt;
  }

  function cancel(): void {
    armed = false;
    dueAt = -Infinity;
  }

  function isArmed(): boolean {
    return armed;
  }

  return { arm, isDue, cancel, isArmed };
}
