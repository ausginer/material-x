import { setAttribute, Str } from '../attribute.ts';
import { setOwnARIA } from '../controllers/useARIA.ts';
import { useAttributes } from '../controllers/useAttributes.ts';
import type { ControlledElement } from '../element.ts';
import { AnyElement, attribute, type Props } from './attribute-traits.ts';
import { trait } from './composition.ts';

/**
 * Element trait that exposes `href` and `target` navigation fields.
 */
@trait
export class Linkable extends AnyElement {
  @attribute(Str) accessor href!: string | null;
  @attribute(Str) accessor target!: string | null;
}

/**
 * Framework-facing props derived from {@link Linkable}.
 */
export type LinkableProps = Props<typeof Linkable>;

/**
 * Mirrors `href` and `target` from `host` to a shadow-DOM anchor.
 *
 * @param host - Host element that owns the navigation attributes.
 * @param target - Shadow-DOM anchor that performs native navigation.
 */
export function useLinkable(
  host: ControlledElement,
  target: HTMLAnchorElement,
): void {
  useAttributes(host, {
    target(_, value) {
      target.target = value ?? '';
    },
    href(_, value) {
      setAttribute(target, 'href', value);
    },
  });
}

/**
 * Makes a shadow-DOM anchor behave as a disabled link, and returns the function
 * that turns this on and off. HTML has no disabled link: an anchor ignores a
 * `disabled` attribute, and still takes focus and navigates.
 *
 * In this example, `anchor` is in the shadow tree of `host`, which observes
 * `disabled`, `href` and `target`, and `useAttributes` is from
 * `@ydinjs/core/controllers/useAttributes.js`:
 *
 * ```ts given host: import('../element.ts').ControlledElement, anchor: HTMLAnchorElement, useAttributes: typeof import('../controllers/useAttributes.ts').useAttributes
 * useLinkable(host, anchor);
 * const setDisabled = useDisableableLinkable(host, anchor);
 *
 * useAttributes(host, {
 *   disabled: (_, value) => setDisabled(value !== null),
 * });
 * ```
 *
 * While disabled, the anchor can't take focus, from a press, <kbd>Tab</kbd> or
 * `focus()`, and each `click` on it is stopped and its default prevented. It is
 * still a link to assistive technology, so a host's `aria-label` names it, and
 * it is announced as disabled.
 *
 * The caller makes sure that:
 *
 * - It calls {@link useLinkable} first. In the other order, an `href` that the
 *   host gets while the anchor is disabled reaches the anchor, which can then
 *   take focus again.
 * - It calls the returned function with the host's disabled state from all of
 *   its sources, such as its own attribute and a group around it.
 *
 * @param host - Host element that owns the navigation attributes.
 * @param target - Shadow-DOM anchor that performs native navigation. Write no
 *   `href`, `tabindex` or `role` on it while it is disabled: it has no `href`
 *   and no `tabindex` then, and its `role` is `link`. When it is enabled again,
 *   it gets the host's `href` and the `tabindex` that it had before, and loses
 *   the `role`. Leave its own `aria-disabled` to the returned function. A
 *   host's `aria-disabled` reaches it through `useARIA`.
 * @returns The function that disables or re-enables the anchor.
 */
export function useDisableableLinkable(
  host: ControlledElement,
  target: HTMLAnchorElement,
): (disabled: boolean) => void {
  let isDisabled = false;
  let clicks: AbortController | undefined;
  // The anchor's own `tabindex` attribute from before the disable.
  let tabIndex: string | null = null;

  useAttributes(host, {
    href() {
      if (isDisabled) {
        setAttribute(target, 'href', null);
      }
    },
  });

  return (disabled) => {
    if (disabled === isDisabled) {
      return;
    }

    isDisabled = disabled;

    if (disabled) {
      // Listens only while disabled: Chromium exposes an anchor without `href`
      // that has a `click` listener as a link.
      clicks = new AbortController();
      target.addEventListener('click', stopClick, { signal: clicks.signal });
      setAttribute(target, 'role', 'link');
      setOwnARIA(target, 'aria-disabled', 'true');
      tabIndex = target.getAttribute('tabindex');
      setAttribute(target, 'tabindex', null);
      setAttribute(target, 'href', null);
    } else {
      clicks?.abort();
      setAttribute(target, 'role', null);
      setOwnARIA(target, 'aria-disabled', null);
      setAttribute(target, 'tabindex', tabIndex);
      setAttribute(target, 'href', host.getAttribute('href'));
    }
  };
}

function stopClick(event: Event): void {
  event.preventDefault();
  event.stopPropagation();
}
