/** Signal gate: one crossing decision per loop; rapid double signals within
 * DEBOUNCE_SECONDS count once. */

export const DEBOUNCE_SECONDS: number = 1;

export type SignalGate = {
  signal: (nowSeconds: number) => boolean;
  reset: () => void;
};

export function createSignalGate(): SignalGate {
  let lastAcceptedAt: number = -Infinity;

  function signal(nowSeconds: number): boolean {
    if (nowSeconds - lastAcceptedAt < DEBOUNCE_SECONDS) {
      return false;
    }
    lastAcceptedAt = nowSeconds;
    return true;
  }

  function reset(): void {
    lastAcceptedAt = -Infinity;
  }

  return { signal, reset };
}
