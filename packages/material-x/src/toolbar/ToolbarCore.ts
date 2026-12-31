import {
  type RovingAxis,
  type RovingTabStopUpdate,
  useRovingTabindex,
} from '@ydinjs/core/controllers/useRovingTabindex.js';
import { ControlledElement } from '@ydinjs/core/element.js';
import { groupContext } from '../button/hooks/useGroupMember.ts';
import { followForwardedSlots } from '../core/utils/followForwardedSlots.ts';
import { useChildren } from '../core/utils/useChildren.ts';
import { useCore } from '../core/utils/useCore.ts';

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

    const slot = root.querySelector<HTMLSlotElement>('slot:not([name])')!;

    const updateTabStop: RovingTabStopUpdate = useRovingTabindex(
      this,
      () => buttons.get(),
      {
        getAxis: () => getAxis(this),
        applyTabStop(button, tabStop) {
          buttons.giveTo(button, { tabStop });
        },
      },
    );

    const buttons = useChildren(this, slot, groupContext, {
      update: updateTabStop,
      change: updateTabStop,
    });

    followForwardedSlots(slot, updateTabStop);
  }
}
