import { Bool } from '@ydinjs/core/attribute.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import {
  compose,
  trait,
  type Composed,
} from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import '../core/styles/elevation/elevation.runtime.ts';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import { useCore } from '../core/utils/useCore.ts';
import {
  useTooltipBehavior,
  type TooltipControl,
} from './hooks/useTooltipBehavior.ts';
import template from './rich-tooltip.tpl.html' with { type: 'html' };
import sharedStyles from './styles/main.css.ts' with { type: 'css' };
import richStyles from './styles/rich/main.css.ts' with { type: 'css' };

@trait
export class RichTooltipLike extends AnyElement {
  @attribute(Bool) accessor persistent!: boolean;
}

export type RichTooltipProperties = Props<typeof RichTooltipLike>;
export type RichTooltipEvents = Readonly<{
  close: Event;
}>;
export type RichTooltipCSSProperties = EmptyObject;

const RichTooltipConstructor: Composed<
  ControlledElementConstructor,
  [typeof RichTooltipLike]
> = compose(ControlledElement);

/**
 * @tag mx-rich-tooltip
 *
 * @summary Rich tooltips give context about a UI element: a subhead, a text
 * and actions at the element's corner.
 *
 * @description
 * The tooltip wraps its anchor: the first element in its default slot is the
 * element that it describes.
 *
 * The tooltip's box is its anchor's, so the anchor keeps its size and place,
 * and the tooltip is the item of the page's flex or grid container: the page
 * writes an item's properties, such as `flex`, `grid-area`, `align-self`,
 * `order`, its margins, and `position` and its insets, on the tooltip, and
 * sizes the tooltip for a percentage size of the anchor. A page's
 * `anchor-name` goes on the anchor.
 *
 * A transient tooltip shows 250 ms after a mouse or a pen enters the anchor,
 * at once when the anchor takes focus from the keyboard, and when a touch has
 * held the anchor for 500 ms. A press on the anchor before the 250 ms shows
 * nothing until the pointer has left and come back. It hides 1500 ms after the
 * pointer and focus have left the anchor and the tooltip and the touch has
 * ended. Escape and a press outside close it, and one tooltip is open at a
 * time. An engine without `popover="hint"`, such as Safari before 27.3, leaves
 * the others open and doesn't close one on Escape or a press outside.
 *
 * Hover, focus and a long press don't show a transient tooltip while the anchor
 * has the custom state `open`, as an `mx-select` has while its list is open.
 * That holds for a page's own element with that state too. `show()` opens the
 * tooltip in either case.
 *
 * Every focusable element of this package, and every other anchor that takes
 * focus itself, as a `<button>` does, shows the tooltip on focus. A page's own
 * element of `display: contents` shows it on hover and a long press only.
 *
 * The actions take focus after the anchor, and focus in them keeps the tooltip
 * open. When Escape or `close()` closes the tooltip with focus in it, the
 * tooltip focuses the anchor. A press outside leaves focus where it put it.
 * When a `keydown` listener on an action closes the tooltip, the tooltip
 * cancels that `keydown`, so the key doesn't also press the anchor or type in
 * it.
 *
 * An action that opens a dialog calls `close()` on the tooltip first. The anchor
 * then has focus when the dialog opens, and gets it back when the dialog closes.
 * Otherwise focus is lost after the dialog, because the action is in a closed
 * tooltip by then.
 *
 * ```js given action: HTMLElement, tooltip: RichTooltip, dialog: HTMLDialogElement
 * action.addEventListener('click', () => {
 *   tooltip.close();
 *   dialog.showModal();
 * });
 * ```
 *
 * The anchor's `ariaDescribedByElements` is the slotted subhead and text, so a
 * screen reader reads them with the anchor, while the tooltip is closed too.
 * An anchor that has the page's `aria-describedby` or
 * `ariaDescribedByElements` keeps it, and the tooltip adds nothing until the
 * page removes it.
 *
 * A text field or a select has its own supporting text in its description, and
 * the tooltip's text comes after it. Its host's `ariaDescribedByElements`
 * doesn't have the text. In an `mx-split-button`, the text describes the
 * leading button.
 *
 * @attr {boolean} persistent - A click on the anchor shows the tooltip, and
 * closes it. It stays open until a press outside it, Escape or `close()`.
 * Hover, focus and a touch don't show it. A change takes effect at the next
 * opening. It isn't for an anchor whose press opens a list of its own, such as
 * an `mx-select`.
 *
 * @slot - The anchor: one element, such as an `mx-button`.
 * @slot subhead - The subhead.
 * @slot supporting-text - The text.
 * @slot action - At most two actions, such as `mx-button` elements with
 * `color="text"`.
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
export default class RichTooltip extends RichTooltipConstructor {
  readonly #control: TooltipControl;

  constructor() {
    super();
    const root = useCore(this, [template], {}, [sharedStyles, richStyles]);
    const [anchorSlot, ...slots] = root.querySelectorAll('slot');

    useHasSlottedPolyfill(this, slots);

    this.#control = useTooltipBehavior(
      this,
      anchorSlot!,
      root.querySelector<HTMLElement>('[popover]')!,
      slots.slice(0, 2),
      slots.slice(2),
      () => this.persistent,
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

customElements.define('mx-rich-tooltip', RichTooltip);

declare global {
  interface HTMLElementTagNameMap {
    'mx-rich-tooltip': RichTooltip;
  }
}
