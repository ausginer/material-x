import { Bool, Str } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import {
  transfer,
  useAttributes,
} from '@ydinjs/core/controllers/useAttributes.js';
import {
  ControlledElement,
  internals,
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
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import layerStyles from '../core/styles/dialog-layer/dialog-layer.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import { focusDialog } from '../core/utils/focusDialog.ts';
import {
  useARIAReferences,
  withoutReferences,
} from '../core/utils/useARIAReferences.ts';
import { useCore } from '../core/utils/useCore.ts';
import { useDialogEvents } from '../core/utils/useDialogEvents.ts';
import {
  useDialogLayer,
  type OpenDialogLayer,
} from '../core/utils/useDialogLayer.ts';
import template from './bottom-sheet.tpl.html' with { type: 'html' };
import { useHeights } from './hooks/useHeights.ts';
import styles from './styles/main.css.ts' with { type: 'css' };

@trait
export class BottomSheetLike extends AnyElement {
  @attribute(Bool) accessor handle!: boolean;
  @attribute(Str) accessor handlelabel!: string | null;
}

export type BottomSheetProperties = Props<typeof BottomSheetLike> &
  Readonly<{ expanded?: boolean; returnValue?: string }>;
export type BottomSheetEvents = Readonly<{
  cancel: Event;
  close: Event;
  change: Event;
}>;
export type BottomSheetCSSProperties = Readonly<{
  '--md-bottom-sheet-collapsed-max-height'?: string;
}>;

/**
 * `initial` opens the standard sheet as part of a page that loads with it open:
 * focus doesn't move, and the sheet doesn't slide in.
 */
export type BottomSheetShowOptions = Readonly<{ initial?: boolean }>;

const BottomSheetConstructor: Composed<
  ControlledElementConstructor,
  [typeof BottomSheetLike]
> = compose(ControlledElement);

/**
 * `show()` opens the standard sheet, which stays beside the page: the page
 * stays interactive, and only the page closes the sheet, with `close()` or
 * `requestClose()`. `showModal()` opens the modal sheet, above a scrim, and
 * makes the page inert: Escape, a click on the scrim and a drag of the handle
 * far down request its close. Both are drawn above the page's content.
 *
 * Opening focuses the first slotted element with `autofocus`, else the first
 * slotted element that takes focus, else the sheet, and never the handle. A
 * field inside a slotted element, such as a form's, isn't found: the page
 * focuses it after it opens the sheet.
 *
 * A close request fires `cancel`, which the page may prevent to keep the sheet
 * open, and then closes the sheet. The browser can close the modal sheet on an
 * Escape whatever the page does, such as after the page has prevented an
 * earlier one. The `cancel` event's `cancelable` is then false. Each time the
 * sheet closes, `expanded` becomes false, focus returns to the element that had
 * it when the sheet opened, and the sheet fires `close`. It then slides out,
 * under what was opened over it, and takes no press or focus meanwhile.
 *
 * A sheet that the page removes from the document while it is open closes, and
 * returns no focus: call `close()` first. A sheet that `moveBefore()` moves
 * stays open where the browser keeps it above the page.
 *
 * The sheet is collapsed or expanded. Collapsed, it is as tall as its content,
 * at most half the window's height, which
 * `--md-bottom-sheet-collapsed-max-height` changes; expanded, at most the
 * window's height less a top margin. Content taller than the sheet scrolls
 * inside it. A drag of the handle settles at one of the two heights, and Escape
 * during the drag returns the sheet to the height that it had. Give a long text
 * in which nothing takes focus `tabindex="0"`: the opening then focuses it, and
 * the keyboard scrolls it in every browser.
 *
 * `show()` and `showModal()` throw an `InvalidStateError` while another
 * popover, such as a menu, is opening or closing: call them from that popover's
 * `toggle` listener, and not from its `beforetoggle`.
 *
 * `--md-sys-color-scrim` on the sheet, or on an ancestor, changes the scrim's
 * color. `::part(impl)::backdrop` doesn't reach the scrim.
 *
 * Name the sheet with `aria-label`, or with `aria-labelledby` on a slotted
 * heading.
 *
 * In Safari before 27.3, a click on the modal sheet's scrim doesn't close it,
 * and Escape in an open menu or an open select in the sheet closes the sheet
 * too.
 *
 * @tag mx-bottom-sheet
 *
 * @summary Bottom sheets show secondary content anchored to the bottom of
 * the window: a standard sheet beside the page, or a modal sheet above it.
 *
 * @attr {boolean} handle - Draws the drag handle, a button at the sheet's top
 * that toggles `expanded` and drags the sheet's height. Give it
 * `handlelabel`.
 * @attr {string} handlelabel - The accessible name of the drag handle, in the
 * page's language, such as "Resize". Required with `handle`.
 *
 * @slot - The content, which scrolls.
 *
 * @csspart impl - The native dialog element.
 *
 * @cssprop --md-bottom-sheet-collapsed-max-height - The collapsed sheet's
 * greatest height, half the window's height by default.
 *
 * @cssstate expanded - The sheet is expanded.
 *
 * @event cancel - Fired before a close request closes the sheet. Prevent it
 * to keep the sheet open. The browser can close the modal sheet on an Escape
 * whatever the page does, and `cancelable` is then false.
 * @event close - Fired each time the sheet closes, also when the page removes
 * the open sheet from the document.
 * @event change - Fired when the drag handle changes `expanded`, by a press,
 * a key or a drag, and not when the page sets it or the sheet closes.
 */
export default class BottomSheet extends BottomSheetConstructor {
  readonly #dialog: HTMLDialogElement;
  readonly #slot: HTMLSlotElement;
  readonly #content: HTMLElement;
  readonly #openLayer: OpenDialogLayer;

  constructor() {
    super();
    const root = useCore(this, [template], {}, [styles, layerStyles]);

    this.#dialog = root.querySelector<HTMLDialogElement>('.host')!;
    this.#slot = root.querySelector('slot')!;
    this.#content = root.querySelector<HTMLElement>('.content')!;
    const handle = root.querySelector<HTMLButtonElement>('.handle')!;

    useARIA(this, this.#dialog, withoutReferences);
    useARIAReferences(this, [this.#dialog], []);
    useAttributes(this, { handlelabel: transfer(handle, 'aria-label') });
    useDialogEvents(this, this.#dialog);
    useHeights(this, this.#dialog, handle);
    this.#openLayer = useDialogLayer(
      this,
      root.querySelector<HTMLElement>('.layer')!,
      this.#dialog,
    );
  }

  /** Whether the sheet is open. */
  get open(): boolean {
    return this.#dialog.open;
  }

  /**
   * Whether the sheet is expanded. Set it before an opening to open the sheet
   * expanded. Each closing sets it to false.
   */
  get expanded(): boolean {
    return internals(this).states.has('expanded');
  }

  set expanded(value: boolean) {
    toggleState(internals(this), 'expanded', value);
  }

  /**
   * The value that the sheet was closed with: `""` after a close request or
   * a `close()` without one.
   */
  get returnValue(): string {
    return this.#dialog.returnValue;
  }

  set returnValue(value: string) {
    this.#dialog.returnValue = value;
  }

  /**
   * Opens the standard sheet, beside the page, and focuses its first element,
   * unless it is `initial`. Does nothing on an open standard sheet, and throws
   * an `InvalidStateError` on an open modal sheet, and while another popover
   * opens or closes.
   */
  show({ initial = false }: BottomSheetShowOptions = {}): void {
    this.#open(false, initial);
  }

  /**
   * Opens the modal sheet, above the page, and focuses its first element.
   * Does nothing on an open modal sheet, and throws an `InvalidStateError`
   * on an open standard sheet, and while another popover opens or closes.
   */
  showModal(): void {
    this.#open(true, false);
  }

  /** Closes the sheet, with `returnValue` as its return value. */
  close(returnValue?: string): void {
    this.#dialog.close(returnValue);
  }

  /**
   * Requests that the sheet close, as Escape does on the modal sheet: fires
   * `cancel`, and closes the sheet unless `cancel` is prevented.
   */
  requestClose(returnValue?: string): void {
    this.#dialog.requestClose(returnValue);
  }

  #open(modal: boolean, initial: boolean): void {
    // The native method does nothing on a dialog that it opened, and throws on
    // one that the other method did.
    if (this.#dialog.open) {
      if (modal) {
        this.#dialog.showModal();
      } else {
        this.#dialog.show();
      }

      return;
    }

    this.#openLayer(modal, initial);

    // Engines differ on the value that a reopened dialog keeps after a close
    // request, so each opening starts from none. A click outside closes only
    // the modal sheet.
    this.#dialog.returnValue = '';
    this.#dialog.setAttribute('closedby', modal ? 'any' : 'none');

    if (!initial) {
      focusDialog(this.#dialog, [this.#slot], this.#content);
    }
  }
}

customElements.define('mx-bottom-sheet', BottomSheet);

declare global {
  interface HTMLElementTagNameMap {
    'mx-bottom-sheet': BottomSheet;
  }
}
