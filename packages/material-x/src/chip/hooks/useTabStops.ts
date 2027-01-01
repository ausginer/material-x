import { Bool, setAttribute } from '@ydinjs/core/attribute.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import { useChildContext } from '../../core/utils/useChildContext.ts';
import { chipContext } from '../chipContext.ts';

/**
 * Makes one of an input chip's two buttons its tab stop while a chip set holds
 * the chip and the chip is the set's tab stop, and neither while it isn't. The
 * tab stop is the button that had focus last, so that Shift+Tab from the
 * remove button leaves the set. Outside a set, each button is a tab stop.
 *
 * The chip reports its `disabled` and `hidden` to the set, which moves its tab
 * stop.
 */
export function useTabStops(
  host: ControlledElement,
  root: ShadowRoot,
  primary: HTMLButtonElement,
  remove: HTMLButtonElement,
): void {
  // Whether the chip is the tab stop of the set that holds it, if any.
  let tabStop: boolean | undefined;
  // The button that had focus last.
  let last = primary;

  const update = () => {
    for (const button of [primary, remove]) {
      setAttribute(
        button,
        'tabindex',
        tabStop !== undefined && (!tabStop || last !== button) ? '-1' : null,
      );
    }
  };

  useAttributes(host, {
    removeonly: via(Bool, (_, removeOnly) => {
      last = removeOnly ? remove : primary;
      update();
    }),
  });

  const notify = useChildContext(
    host,
    chipContext,
    {
      tabStop(value) {
        tabStop = value;
        update();
      },
    },
    {
      focusLast() {
        remove.focus();
      },
      hasFocus: () => !!root.activeElement,
    },
  );

  useAttributes(host, { disabled: notify, hidden: notify });

  // Focus that moves between the two buttons fires no `focusin` at the
  // host, so each button reports its own focus.
  const trackFocus = (button: HTMLButtonElement) => {
    button.addEventListener('focus', () => {
      last = button;
      update();
    });
  };

  trackFocus(primary);
  trackFocus(remove);
}
