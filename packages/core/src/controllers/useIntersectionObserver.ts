import { use, type ControlledElement } from '../element.ts';

/**
 * Registers an `IntersectionObserver` whose lifecycle follows the host
 * connection state.
 *
 * @remarks Observation starts when the host connects and is disconnected when
 * the host disconnects. The observed target defaults to the host itself.
 *
 * @param host - Host element controlling the observer lifecycle.
 * @param callback - Intersection observer callback.
 * @param options - Options forwarded to constructor.
 * @param target - Node to observe. Defaults to the host itself.
 */
export function useIntersectionObserver(
  host: ControlledElement,
  callback: IntersectionObserverCallback,
  options?: IntersectionObserverInit,
  target: HTMLElement = host,
): IntersectionObserver {
  const observer = new IntersectionObserver(callback, options);

  use(host, {
    connected() {
      observer.observe(target);
    },
    disconnected() {
      observer.disconnect();
    },
  });

  return observer;
}
