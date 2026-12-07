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
 * Gives a shadow-DOM anchor a disabled treatment, and returns the function that
 * turns it on and off. The caller calls it with the host's disabled state, read
 * from each of its sources.
 *
 * @remarks
 * Call after {@link useLinkable}. While disabled: clears `href`, removes
 * `tabindex`, sets `role="link"` and the component's own `aria-disabled`, and
 * stops each `click` on the anchor, preventing its default. An anchor without
 * `href` and `tabindex` can't take focus, from a press, <kbd>Tab</kbd> or
 * `focus()`, as a disabled native button can't. The role keeps the anchor a
 * link without `href`, so a host's `aria-label` names it and `aria-disabled`
 * applies. On re-enable: removes the role and that `aria-disabled`, stops
 * listening, gives the anchor the host's `href`, and gives back the anchor's
 * own `tabindex` from before the disable, or none. A host's
 * `aria-disabled` is `useARIA`'s. An enabled anchor without `href` has no link
 * role, as a plain `<a>` has none.
 *
 * @param host - Host element that owns the navigation attributes.
 * @param target - Shadow-DOM anchor that performs native navigation.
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
