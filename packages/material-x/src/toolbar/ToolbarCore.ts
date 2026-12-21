import {
  type RovingAxis,
  useRovingTabindex,
} from '@ydinjs/core/controllers/useRovingTabindex.js';
import { ControlledElement } from '@ydinjs/core/element.js';
import { groupMembers } from '../button/useGroupMember.ts';
import { useChildren } from '../core/utils/useChildren.ts';
import { useCore } from '../core/utils/useCore.ts';

/** Accepts an element of the button family, which a toolbar roves over. */
function isButton(element: Element): element is ControlledElement {
  return groupMembers.has(element);
}

/**
 * A toolbar: a host box with the role `toolbar`, and one tab stop over the
 * buttons assigned to its default slot.
 *
 * The arrows of `getAxis` move focus among the buttons and wrap, and `Home`
 * and `End` move to the first and the last. Every other control in the
 * toolbar, a button group's members and a split button included, keeps its
 * own tab stop and keys. The toolbar holds its buttons as their parent for the
 * tab stop alone, and a button that leaves it is a tab stop of its own again.
 */
export class ToolbarCore extends ControlledElement {
  constructor(
    template: HTMLTemplateElement,
    styles: ReadonlyArray<CSSStyleSheet | string>,
    getAxis: (host: ToolbarCore) => RovingAxis,
  ) {
    super();

    const root = useCore(this, [template], { role: 'toolbar' }, styles);
    const slot = 'slot:not([name])';

    let buttons: readonly ControlledElement[] = [];

    const updateTabStop = useRovingTabindex(this, {
      slot,
      isItem: isButton,
      getAxis: () => getAxis(this),
      // The controller reads the slot apart from the toolbar, so an item may
      // not be held by this toolbar yet, or be held by another parent since.
      applyTabStop(button, isTabStop) {
        if (buttons.includes(button)) {
          groupMembers.get(button)!.setTabStop(isTabStop);
        }
      },
    });

    useChildren(
      this,
      root.querySelector<HTMLSlotElement>(slot)!,
      groupMembers,
      {
        leave(_, member) {
          member.setTabStop(true);
        },
        update(current) {
          buttons = current;
          // The tab stop follows the buttons at once: a button that joins after
          // the controller's read of the same change gets its own.
          updateTabStop();
        },
      },
    );
  }
}
