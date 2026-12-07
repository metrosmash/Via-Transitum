/** WarningBus: tiny module-level event bus so WarningAcknowledge can notify
 * SessionDirector without a fragile script-to-script @input reference.
 *
 * Sticky: if the warning is acknowledged before SessionDirector subscribes
 * (tap during lens reset, script wake-up order), a late subscriber still
 * fires immediately instead of wedging the lens on a desolate road. */

type Listener = () => void;

const listeners: Listener[] = [];
let acknowledged: boolean = false;

export function onWarningAcknowledged(listener: Listener): void {
  if (acknowledged) {
    listener();
    return;
  }
  listeners.push(listener);
}

export function emitWarningAcknowledged(): void {
  if (acknowledged) {
    return;
  }
  acknowledged = true;
  for (const listener of listeners) {
    listener();
  }
  listeners.length = 0;
}

/** Test seam only: clears sticky state between test cases. */
export function __resetWarningBusForTests(): void {
  acknowledged = false;
  listeners.length = 0;
}
