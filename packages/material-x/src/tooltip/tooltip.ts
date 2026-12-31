import { ControlledElement } from '@ydinjs/core/element.js';
import type { EmptyObject } from 'type-fest';
import { useCore } from '../core/utils/useCore.ts';
import {
  useTooltipBehavior,
  type TooltipControl,
} from './hooks/useTooltipBehavior.ts';
import sharedStyles from './styles/main.css.ts' with { type: 'css' };
import plainStyles from './styles/plain/main.css.ts' with { type: 'css' };
import template from './tooltip.tpl.html' with { type: 'html' };

export type TooltipProperties = EmptyObject;
export type TooltipEvents = Readonly<{
  close: Event;
}>;
export type TooltipCSSProperties = EmptyObject;

/**
 * @tag mx-tooltip
 *
 * @summary Plain tooltips briefly describe a UI element: a short text above
 * the element that a pointer hovers, that takes focus, or that a touch holds.
 *
 * @description
 * The tooltip wraps its anchor: the first element in its default slot is the
 * element that it describes. The text is in the `supporting-text` slot.
 *
 * The tooltip's box is its anchor's, so the anchor keeps its size and place,
 * and the tooltip is the item of the page's flex or grid container: the page
 * writes an item's properties, such as `flex`, `grid-area`, `align-self`,
 * `order`, its margins, and `position` and its insets, on the tooltip, and
 * sizes the tooltip for a percentage size of the anchor. A page's
 * `anchor-name` goes on the anchor.
 *
 * The tooltip shows 250 ms after a mouse or a pen enters the anchor, at once
 * when the anchor takes focus from the keyboard, and when a touch has held the
 * anchor for 500 ms. A press on the anchor before the 250 ms shows nothing
 * until the pointer has left and come back. It hides 1500 ms after the pointer
 * and focus have left the anchor and the tooltip and the touch has ended.
 * Escape and a press outside close it, and one tooltip is open at a time:
 * opening one closes the other. An engine without `popover="hint"`, such as
 * Safari before 27.3, leaves the others open and doesn't close one on Escape or
 * a press outside.
 *
 * Hover, focus and a long press don't show the tooltip while the anchor has the
 * custom state `open`, as an `mx-select` has while its list is open. That holds
 * for a page's own element with that state too. `show()` opens the tooltip in
 * either case.
 *
 * Every focusable element of this package, and every other anchor that takes
 * focus itself, as a `<button>` does, shows the tooltip on focus. A page's own
 * element of `display: contents` shows it on hover and a long press only.
 *
 * The anchor's `ariaDescribedByElements` is the slotted text, so a screen
 * reader reads the text with the anchor, while the tooltip is closed too. An
 * anchor that has the page's `aria-describedby` or `ariaDescribedByElements`
 * keeps it, and the tooltip adds nothing until the page removes it.
 *
 * A text field or a select has its own supporting text in its description, and
 * the tooltip's text comes after it. Its host's `ariaDescribedByElements`
 * doesn't have the text. In an `mx-split-button`, the text describes the
 * leading button.
 *
 * @slot - The anchor: one element, such as an `mx-icon-button`.
 * @slot supporting-text - The text.
 *
 * @csspart impl - The container. A page places it by its `position-area`,
 * `position-try-fallbacks` and `margin`.
 *
 * @event close - Fired each time the tooltip closes, with three exceptions: a
 * tooltip that is removed from the document while open, one that shows again
 * before the `close` has fired, in the same task or in a later one, and, in
 * WebKit, one that a dialog closes and that is removed or moved before the
 * browser's next frame.
 */
export default class Tooltip extends ControlledElement {
  readonly #control: TooltipControl;

  constructor() {
    super();
    const root = useCore(this, [template], {}, [sharedStyles, plainStyles]);
    const [anchorSlot, textSlot] = root.querySelectorAll('slot');

    this.#control = useTooltipBehavior(
      this,
      anchorSlot!,
      root.querySelector<HTMLElement>('[popover]')!,
      [textSlot!],
    );
  }

  /** Whether the tooltip is open. */
  get open(): boolean {
    return this.#control.isOpen();
  }

  /**
   * Shows the tooltip, without moving focus. Does nothing on an open tooltip
   * or one without an anchor. On a closed tooltip, throws an
   * `InvalidStateError` while another popover is opening or closing, for
   * example in that popover's `beforetoggle` listener.
   */
  show(): void {
    this.#control.show();
  }

  /** Closes the tooltip. Does nothing on a closed tooltip. */
  close(): void {
    this.#control.close();
  }
}

customElements.define('mx-tooltip', Tooltip);

declare global {
  interface HTMLElementTagNameMap {
    'mx-tooltip': Tooltip;
  }
}
