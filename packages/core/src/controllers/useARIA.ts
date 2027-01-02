import { setAttribute } from '../attribute.ts';
import type { ControlledElement } from '../element.ts';
import { useConnected } from './useConnected.ts';

/**
 * Transforms a synchronized `aria-*` attribute value before it is written to
 * the target element.
 *
 * @param name - The `aria-*` attribute name being synchronized.
 * @param value - The current serialized attribute value from the host, or
 *   `null` if the host doesn't have the attribute.
 * @returns The serialized value to write to the target, or `null` to give it
 *   the component's own value, set through {@link setOwnARIA}, or no attribute
 *   if there is none.
 */
export type ARIATransformer = (
  name: string,
  value: string | null,
) => string | null;

const ownWriters = new WeakMap<
  HTMLElement,
  (name: string, value: string | null) => void
>();

/**
 * Sets the component's own value of an `aria-*` attribute of `target`, which
 * `target` has while the page gives it none through the host. Use it in place
 * of `setAttribute` on an element that {@link useARIA} writes to, where the
 * value is otherwise lost when the host's attribute changes.
 *
 * The own value is kept, and `target` has it while the mirrored value is
 * `null`. The mirrored value is the transformer's answer, or the host's value
 * if there is no transformer. If no host is mirrored to `target`, the value is
 * written to it.
 *
 * Call it after {@link useARIA}. A value set before is written, but isn't kept.
 *
 * @param target - The element that has the attribute.
 * @param name - The `aria-*` attribute name.
 * @param value - The serialized value, or `null` for none.
 */
export function setOwnARIA(
  target: HTMLElement,
  name: string,
  value: string | null,
): void {
  const write = ownWriters.get(target);

  if (write) {
    write(name, value);
  } else {
    setAttribute(target, name, value);
  }
}

/**
 * Mirrors the `aria-*` attributes that a page writes on a component's host to
 * the element in its shadow tree that assistive technology reads, such as its
 * native button. Without it, the page's `aria-label` on the host doesn't name
 * the button.
 *
 * In this example, a component's constructor mirrors its host to its `button`,
 * and gives the button a pressed state of its own:
 *
 * ```ts given host: import('../element.ts').ControlledElement, button: HTMLButtonElement
 * useARIA(host, button);
 * setOwnARIA(button, 'aria-pressed', 'false');
 * ```
 *
 * The button has the host's `aria-pressed` while the host has one, and `false`
 * otherwise, whatever the order in which the two change.
 *
 * - An attribute that the host already has when you call the function is written
 *   to `target` when the host connects. So read `target` after the connect.
 * - A later change of the host's attribute is written in a microtask, or when the
 *   host connects if that is first. So read `target` after that. For a change, it
 *   doesn't matter whether the host is connected.
 * - Set the component's own values with {@link setOwnARIA}. A value that is
 *   written to `target` in another way isn't kept: the last write stands, and
 *   each connect writes the host's attributes again. Where {@link setOwnARIA}
 *   can't be used, as for element references, write the value again after each
 *   connect and each change of the host's attribute.
 * - Attributes outside the `aria-*` namespace, such as `role`, aren't mirrored.
 *
 * @param host - The host element whose `aria-*` attributes are mirrored.
 * @param target - The element that receives the values.
 * @param transform - Changes each value before it is written, or withholds it
 *   by returning `null`. By default, the host's value is written as it is.
 */
export function useARIA(
  host: ControlledElement,
  target: HTMLElement,
  transform: ARIATransformer = (_, value) => value,
): void {
  const own = new Map<string, string | null>();

  const sync = (name: string | null): void => {
    if (name?.startsWith('aria-')) {
      setAttribute(
        target,
        name,
        transform(name, host.getAttribute(name)) ?? own.get(name) ?? null,
      );
    }
  };

  ownWriters.set(target, (name, value) => {
    own.set(name, value);
    sync(name);
  });

  // It isn't tied to the connection, because an attribute that the host loses
  // while disconnected is a change too.
  // oxlint-disable-next-line ydin/no-mutation-observer -- `aria-*` is an open set of names, which `observedAttributes` can't list
  const observer = new MutationObserver((records) => {
    for (const { attributeName } of records) {
      sync(attributeName);
    }
  });

  observer.observe(host, { attributes: true });

  // The pending records are taken, so that the target has no lost value after
  // the connect. One `Set` with the host's names writes each name once.
  useConnected(host, () => {
    new Set([
      ...observer.takeRecords().map(({ attributeName }) => attributeName),
      ...host.getAttributeNames(),
    ]).forEach(sync);
  });
}
