/** WarningBus: tiny module-level event bus so WarningAcknowledge can notify
 * SessionDirector without a fragile script-to-script @input reference. */

type Listener = () => void;

const listeners: Listener[] = [];

export function onWarningAcknowledged(listener: Listener): void {
  listeners.push(listener);
}

export function emitWarningAcknowledged(): void {
  for (const listener of listeners) {
    listener();
  }
  listeners.length = 0;
}
