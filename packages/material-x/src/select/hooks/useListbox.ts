import { useFormDisabled } from '@ydinjs/core/controllers/useFormDisabled.js';
import {
  internals,
  use,
  type ControlledElement,
} from '@ydinjs/core/element.js';
import type { ActiveDescendant } from '@ydinjs/core/utils/ActiveDescendant.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { useUnreportedClose } from '../../core/utils/useUnreportedClose.ts';
import Option from '../option.ts';
import { isEnabled } from '../utils.ts';
import type { Selection } from './useSelection.ts';

export type Listbox = Readonly<{
  isOpen: () => boolean;
  /** Opens the menu with `option` active, or the selected or first enabled. */
  open: (option?: Option) => void;
  /**
   * Closes the menu, and fires `input` and `change` at `option` unless it is
   * the selected one.
   */
  choose: (option: Option | null) => void;
}>;

/**
 * Opens and closes the select's menu by a press, closes it when the select
 * loses focus or is disabled, and fires the events of a choice.
 */
export function useListbox(
  host: ControlledElement,
  menu: HTMLElement,
  active: ActiveDescendant<Option>,
  { getOptions, getEnabled, getSelected }: Selection,
): Listbox {
  const innards = internals(host);
  // Whether the menu was open when the current press began. Light dismiss
  // closes it before the press's `click`, which then doesn't open it again.
  let wasOpen = false;
  // Whether the current press began on a part of the select, the pointer hasn't
  // left the select since and the select hasn't left the document, and whether
  // such a press has just ended on a part. A press with its ends on two parts
  // has its `click` at the host, as a label's activation does, and only its two
  // ends tell them apart.
  let hasBegun = false;
  let hasEnded = false;

  const forgetPress = () => {
    hasBegun = false;
  };

  const isOpen = () => menu.matches(':popover-open');

  const reflectOpen = (isMenuOpen: boolean) => {
    toggleState(innards, 'open', isMenuOpen);
    innards.ariaExpanded = String(isMenuOpen);

    if (!isMenuOpen) {
      active.set(null);
    }
  };

  const open = (option?: Option) => {
    menu.showPopover();

    const selected = getSelected();
    active.set(
      option ??
        (selected && isEnabled(selected) ? selected : getEnabled()[0]) ??
        null,
    );
  };

  const choose = (option: Option | null) => {
    menu.hidePopover();

    if (option && isEnabled(option) && option !== getSelected()) {
      option.dispatchEvent(
        new Event('input', { bubbles: true, composed: true }),
      );
      option.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };

  useFormDisabled(host, (disabled) => {
    if (disabled) {
      menu.hidePopover();
    }
  });

  menu.addEventListener('beforetoggle', ({ newState }) => {
    reflectOpen(newState === 'open');
  });
  useUnreportedClose(host, menu, () => {
    reflectOpen(false);
  });

  host.addEventListener('pointerdown', (event) => {
    wasOpen = isOpen();
    hasBegun = event.composedPath()[0] !== host;
  });
  // The host gets no `pointerup` of a press that ends outside, and no
  // `pointerdown` of one that begins there. So it can't tell a press that left
  // and comes back from one that began outside, and forgets both.
  host.addEventListener('pointerleave', forgetPress);
  use(host, {
    disconnected() {
      // A select that leaves the document gets no `pointerleave` there, and in
      // WebKit one that is moved in one task gets none either.
      forgetPress();
      // The browser closes a menu that leaves the document and fires no
      // `beforetoggle`. `moveBefore()` may leave the menu open.
      reflectOpen(isOpen());
    },
  });
  host.addEventListener('pointerup', (event) => {
    hasEnded = hasBegun && event.composedPath()[0] !== host;
    // The `click` of such a press comes in the same task. A press may have
    // none, as on a disabled select, and a later `click` isn't its own.
    setTimeout(() => {
      hasEnded = false;
    });
  });
  host.addEventListener('click', (event) => {
    const path = event.composedPath();
    const option = path.find(
      (node): node is Option =>
        node instanceof Option && getOptions().includes(node),
    );
    // Read before the reset: the press ends with this `click`, and a later
    // `click` without a press doesn't take its state.
    const pressedOpen = wasOpen;
    const isPress = hasEnded || path[0] !== host;

    wasOpen = false;
    // A label around the select may send its own `click` in the same task.
    hasEnded = false;

    if (option) {
      if (isEnabled(option)) {
        choose(option);
      }
    } else if (
      // A label's activation has the host as its innermost target and isn't a
      // press, and a press on the menu's own box isn't a press on the field. A
      // menu that is out of the document can't be shown.
      host.isConnected &&
      isPress &&
      !path.includes(menu) &&
      !pressedOpen
    ) {
      open();
    }
  });
  host.addEventListener('focusout', ({ relatedTarget }) => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    if (isOpen() && !host.contains(relatedTarget as Node | null)) {
      menu.hidePopover();
    }
  });

  return { isOpen, open, choose };
}
