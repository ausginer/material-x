import { Bool } from '@ydinjs/core/attribute.js';
import { setOwnARIA, useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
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
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import layerStyles from '../core/styles/dialog-layer/dialog-layer.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import { focusDialog } from '../core/utils/focusDialog.ts';
import { useCore } from '../core/utils/useCore.ts';
import { useDialogEvents } from '../core/utils/useDialogEvents.ts';
import {
  useDialogLayer,
  type OpenDialogLayer,
} from '../core/utils/useDialogLayer.ts';
import template from './side-sheet.tpl.html' with { type: 'html' };
import styles from './styles/main.css.ts' with { type: 'css' };

@trait
export class SideSheetLike extends AnyElement {
  @attribute(Bool) accessor detached!: boolean;
  @attribute(Bool) accessor divider!: boolean;
}

export type SideSheetProperties = Props<typeof SideSheetLike> &
  Readonly<{ returnValue?: string }>;
export type SideSheetEvents = Readonly<{
  cancel: Event;
  close: Event;
}>;
export type SideSheetCSSProperties = Readonly<{
  '--md-side-sheet-container-width'?: string;
}>;

/**
 * `initial` opens the standard sheet as part of a page that loads with it open:
 * focus doesn't move, and the opening has no motion.
 */
export type SideSheetShowOptions = Readonly<{ initial?: boolean }>;

const SideSheetConstructor: Composed<
  ControlledElementConstructor,
  [typeof SideSheetLike]
> = compose(ControlledElement);

/**
 * `show()` opens the standard sheet, a box of the page's layout: place the
 * element after the page's body, in a flex row or a grid with an `auto` column
 * and a definite height, and the body makes room for the sheet. The page stays
 * interactive, and only the page closes the sheet, with `close()` or
 * `requestClose()`. `showModal()` opens the modal sheet, at the window's end
 * above a scrim, and makes the page inert: Escape and a click on the scrim
 * request its close.
 *
 * The other method changes an open sheet to the other variant, such as when the
 * window changes its size. The sheet stays open: it fires nothing, nothing
 * moves, and focus stays on the element that has it, with a field's caret, also
 * inside a slotted element. A change to the modal sheet covers what is open over
 * the sheet, such as a dialog or a snackbar, and makes it inert. While a dialog
 * of the page is open over the sheet, change the sheet in that dialog's `close`
 * event.
 *
 * Opening focuses the first slotted element with `autofocus`, else the first
 * slotted element that takes focus, in the order back, headline, close, content,
 * actions, else the sheet. A field inside a slotted element, such as a form's,
 * isn't found: the page focuses it after it opens the sheet.
 *
 * A close request fires `cancel`, which the page may prevent to keep the sheet
 * open, and then closes the sheet. The browser can close the modal sheet on an
 * Escape whatever the page does, such as after the page has prevented an
 * earlier one. The `cancel` event's `cancelable` is then false. Each time the
 * sheet closes, focus returns to the element that had it when the sheet opened,
 * unless it is outside the standard sheet, and the sheet fires `close`. It then
 * leaves with its motion, under what was opened over it, and takes no press or
 * focus meanwhile.
 *
 * A standard sheet that the page moves or removes stays open. A modal sheet that
 * the page moves or removes closes, and returns no focus: call `close()` first.
 * One that `moveBefore()` moves stays open where the browser keeps it above the
 * page.
 *
 * The headline names the sheet. Give it a heading element of the page's level.
 * Without a headline, name the sheet with `aria-label`. Give a long text in
 * which nothing takes focus `tabindex="0"`: the keyboard then scrolls it in
 * every browser.
 *
 * `showModal()` throws an `InvalidStateError` while another popover, such as a
 * menu, is opening or closing: call it from that popover's `toggle` listener,
 * and not from its `beforetoggle`.
 *
 * `--md-sys-color-scrim` on the sheet, or on an ancestor, changes the scrim's
 * color. `::part(impl)::backdrop` doesn't reach the scrim.
 *
 * In Safari before 27.3, a click on the modal sheet's scrim doesn't close it,
 * and Escape in an open menu or an open select in the sheet closes the sheet
 * too.
 *
 * @tag mx-side-sheet
 *
 * @summary Side sheets show secondary content and actions at the end of the
 * page: a standard sheet beside the page's body, or a modal sheet above the page.
 *
 * @attr {boolean} detached - Draws the sheet 16px from each edge of its place,
 * with rounded corners.
 * @attr {boolean} divider - Draws a line above the actions, when there are any,
 * and at the start edge of a standard sheet that isn't `detached`.
 *
 * @slot - The content, which scrolls.
 * @slot back - The back button, such as an `mx-icon-button`.
 * @slot headline - The headline.
 * @slot close - The close button, such as an `mx-icon-button`. Material requires
 * a way to close the sheet that is always in it.
 * @slot actions - The buttons.
 *
 * @csspart impl - The native dialog element.
 *
 * @cssprop --md-side-sheet-container-width - The sheet's width, a length, 256px
 * by default and at most 400px. A width on `::part(impl)` takes the standard
 * sheet's motion away.
 *
 * @event cancel - Fired before a close request closes the sheet. Prevent it
 * to keep the sheet open. The browser can close the modal sheet on an Escape
 * whatever the page does, and `cancelable` is then false.
 * @event close - Fired each time the sheet closes, also when the page moves or
 * removes the open modal sheet, and not when the sheet changes its variant.
 */
export default class SideSheet extends SideSheetConstructor {
  static override readonly observedAttributes: readonly string[] = [
    'aria-label',
  ];

  readonly #dialog: HTMLDialogElement;
  readonly #slots: readonly HTMLSlotElement[];
  readonly #openLayer: OpenDialogLayer;

  constructor() {
    super();
    const root = useCore(this, [template], {}, [styles, layerStyles]);

    this.#dialog = root.querySelector<HTMLDialogElement>('.host')!;
    this.#slots = [...root.querySelectorAll('slot')];

    useHasSlottedPolyfill(this, this.#slots);

    // The headline names the dialog, unless the host's `aria-label` does.
    useARIA(this, this.#dialog, (name, value) =>
      name === 'aria-label' ? value : null,
    );
    setOwnARIA(this.#dialog, 'aria-labelledby', 'headline');
    useAttributes(this, {
      'aria-label': (_, value) => {
        setOwnARIA(
          this.#dialog,
          'aria-labelledby',
          value === null ? 'headline' : null,
        );
      },
    });

    useDialogEvents(this, this.#dialog);
    this.#openLayer = useDialogLayer(
      this,
      root.querySelector<HTMLElement>('.layer')!,
      this.#dialog,
      true,
    );
  }

  /** Whether the sheet is open. */
  get open(): boolean {
    return this.#dialog.open;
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
   * Opens the standard sheet, beside the page's body, and focuses its first
   * element, unless it is `initial`. Makes an open modal sheet the standard
   * sheet, and does nothing on an open standard sheet.
   */
  show({ initial = false }: SideSheetShowOptions = {}): void {
    this.#open(false, initial);
  }

  /**
   * Opens the modal sheet, above the page, and focuses its first element. Makes
   * an open standard sheet the modal sheet, above what is open over it, such as
   * a dialog, and does nothing on an open modal sheet. Throws an `InvalidStateError` while another popover opens or closes.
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
    // Read before the opening, which changes it.
    const wasOpen = this.#dialog.open;

    if (wasOpen && this.#dialog.matches(':modal') === modal) {
      return;
    }

    const keptFocus = this.#openLayer(modal, initial);
    // A click outside closes only the modal sheet.
    this.#dialog.setAttribute('closedby', modal ? 'any' : 'none');

    if (wasOpen) {
      // Focus that was on the page can't stay there.
      if (modal && !keptFocus) {
        focusDialog(this.#dialog, this.#slots);
      }

      return;
    }

    // Engines differ on the value that a reopened dialog keeps after a close
    // request, so each opening starts from none.
    this.#dialog.returnValue = '';

    if (!initial) {
      focusDialog(this.#dialog, this.#slots);
    }
  }
}

customElements.define('mx-side-sheet', SideSheet);

declare global {
  interface HTMLElementTagNameMap {
    'mx-side-sheet': SideSheet;
  }
}
