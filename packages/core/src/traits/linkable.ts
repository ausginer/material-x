import { setAttribute, Str } from '../attribute.ts';
import { setOwnARIA } from '../controllers/useARIA.ts';
import { useAttributes } from '../controllers/useAttributes.ts';
import { useEvents } from '../controllers/useEvents.ts';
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
 * `tabindex`, and sets the component's own `aria-disabled`. An anchor without
 * `href` and `tabindex` can't take focus, from a press, <kbd>Tab</kbd> or
 * `focus()`, as a disabled native button can't. On re-enable: removes that
 * value, and restores the host's `href` and `tabindex`. A host's
 * `aria-disabled` is `useARIA`'s. Also blocks click propagation while
 * disabled.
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

  useAttributes(host, {
    href() {
      if (isDisabled) {
        setAttribute(target, 'href', null);
      }
    },
  });

  useEvents(
    host,
    {
      click: (event) => {
        if (isDisabled) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
    },
    target,
  );

  return (disabled) => {
    if (disabled === isDisabled) {
      return;
    }

    isDisabled = disabled;

    if (disabled) {
      setOwnARIA(target, 'aria-disabled', 'true');
      setAttribute(target, 'tabindex', null);
      setAttribute(target, 'href', null);
    } else {
      setOwnARIA(target, 'aria-disabled', null);
      setAttribute(target, 'tabindex', host.getAttribute('tabindex'));
      setAttribute(target, 'href', host.getAttribute('href'));
    }
  };
}
