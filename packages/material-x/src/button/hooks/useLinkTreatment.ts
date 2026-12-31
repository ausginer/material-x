import { setAttribute } from '@ydinjs/core/attribute.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import { useDisableableLinkable } from '@ydinjs/core/traits/linkable.js';

/** How a link button's anchor takes its disabled state and its tab stop. */
export type LinkTreatment = Readonly<{
  setDisabled: (disabled: boolean) => void;
  setTabStop: (isTabStop: boolean) => void;
}>;

/**
 * Disables a link button's anchor, and takes it in or out of the tab order.
 *
 * A disabled link has no `href` and no `tabindex`, so it can't take focus. The
 * tab stop that its parent gives it while it is disabled, or gives back when it
 * leaves that parent, is written when it is enabled.
 */
export function useLinkTreatment(
  host: ControlledElement,
  anchor: HTMLAnchorElement,
): LinkTreatment {
  const setLinkDisabled = useDisableableLinkable(host, anchor);
  let isDisabled = false;
  let isTabStop = true;

  const update = () => {
    if (!isDisabled) {
      setAttribute(anchor, 'tabindex', isTabStop ? null : '-1');
    }
  };

  return {
    setDisabled(disabled) {
      isDisabled = disabled;
      setLinkDisabled(disabled);
      update();
    },
    setTabStop(tabStop) {
      isTabStop = tabStop;
      update();
    },
  };
}
