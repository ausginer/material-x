import { useFormDisabled } from '@ydinjs/core/controllers/useFormDisabled.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import type { ActiveDescendant } from '@ydinjs/core/utils/ActiveDescendant.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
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

  const isOpen = () => menu.matches(':popover-open');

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
    const willOpen = newState === 'open';

    toggleState(innards, 'open', willOpen);
    innards.ariaExpanded = String(willOpen);

    if (!willOpen) {
      active.set(null);
    }
  });

  host.addEventListener('pointerdown', () => {
    wasOpen = isOpen();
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

    wasOpen = false;

    if (option) {
      if (isEnabled(option)) {
        choose(option);
      }
    } else if (
      // A label's activation has the host as its innermost target, where a press
      // on the field has an element of the shadow tree or of a slot. A press on
      // the menu's own box isn't a press on the field. A menu that is out of the
      // document can't be shown.
      host.isConnected &&
      path[0] !== host &&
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
