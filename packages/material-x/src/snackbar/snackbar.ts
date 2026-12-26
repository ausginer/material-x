import { Num, Str, type ConverterOf } from '@ydinjs/core/attribute.js';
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
import template from './snackbar.tpl.html' with { type: 'html' };
import styles from './styles/main.css.ts' with { type: 'css' };

export type SnackbarLayout = 'fit-content' | 'stretch';

@trait
export class SnackbarLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<SnackbarLayout>)
  accessor layout!: SnackbarLayout | null;
  @attribute(Num) accessor timeout!: number | null;
}

export type SnackbarProperties = Props<typeof SnackbarLike>;
export type SnackbarEvents = Readonly<{
  close: Event;
}>;
export type SnackbarCSSProperties = EmptyObject;

const SnackbarConstructor: Composed<
  ControlledElementConstructor,
  [typeof SnackbarLike]
> = compose(ControlledElement);

/**
 * The element is a polite status region, so a screen reader announces the
 * message when the snackbar opens and when the page changes it while it is
 * open. Its content gives its configuration: one or two lines of text, with
 * an action, a close button, or both. An action wider than half the snackbar
 * goes on its own line below the text. With a close button, the action and
 * the close button go on that line together, the close button after the
 * action, when the two are wider than half the snackbar.
 *
 * `show()` opens the snackbar, and doesn't move focus. `close()`, Escape on an
 * element in the snackbar and the end of `timeout` close it, and it fires
 * `close`. The page's action and close button call `close()` from their
 * `click`. When the snackbar closes with focus in it, focus returns to the
 * element that had it before it entered the snackbar.
 *
 * Show one snackbar at a time: change the message of the one that is open, or
 * show the next one at the previous one's `close`. Inside an open modal
 * dialog, put the snackbar in the dialog's content, because the page outside
 * the dialog is inert.
 *
 * @tag mx-snackbar
 *
 * @summary Snackbars show a short message about a process at the bottom of
 * the window, in front of the page, which stays interactive.
 *
 * @attr {"fit-content"|"stretch"} layout - `fit-content` makes the snackbar
 * as wide as its content, at the window's bottom start, and `stretch` as
 * wide as the window less its margins, Material's compact snackbar. Without
 * the attribute, `fit-content`. The page chooses it by its window size class.
 * @attr {number} timeout - The time in milliseconds after which the snackbar
 * closes itself, from `show()`. Omit to keep it open until it is closed.
 * Material asks for 4000 to 10000, only for a snackbar without an action whose
 * message the page also shows inline. A change takes effect at the next
 * `show()`.
 *
 * @slot - The supporting text.
 * @slot action - The action, such as an `mx-button` with `color="text"`.
 * @slot close - The close button, such as an `mx-icon-button`.
 *
 * @csspart impl - The container. A page moves it up or centers it by its
 * `inset` and `margin`.
 *
 * @event close - Fired each time the snackbar closes, except on its removal
 * from the document.
 */
export default class Snackbar extends SnackbarConstructor {
  readonly #popover: HTMLElement;
  readonly #slots: NodeListOf<HTMLSlotElement>;
  #timer: ReturnType<typeof setTimeout> | undefined;
  /** The element that had focus before focus entered the snackbar. */
  #returnTo: HTMLElement | null = null;

  constructor() {
    super();
    const root = useCore(this, [template], { role: 'status' }, [styles]);

    this.#popover = root.querySelector<HTMLElement>('.host')!;
    this.#slots = root.querySelectorAll('slot');

    useHasSlottedPolyfill(this, this.#slots);

    // Focus that moves inside the snackbar keeps the element that it
    // came from (`repo:RD-152` property 14).
    this.#popover.addEventListener('focusin', ({ relatedTarget }) => {
      if (
        !this.#slotted.some((element) =>
          element.contains(relatedTarget as Node | null),
        )
      ) {
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        this.#returnTo = relatedTarget as HTMLElement | null;
      }
    });
    // A modal dialog that holds the snackbar stays open.
    this.#popover.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.close();
      }
    });
  }

  /**
   * The elements in the snackbar. One that a page's own element passes on isn't
   * a descendant of the host.
   */
  get #slotted(): readonly Element[] {
    return Array.from(this.#slots).flatMap((slot) =>
      slot.assignedElements({ flatten: true }),
    );
  }

  /** Whether the snackbar is open. */
  get open(): boolean {
    return this.#popover.matches(':popover-open');
  }

  /**
   * Opens the snackbar, without moving focus, and starts its `timeout`. On an
   * open snackbar, starts its `timeout` again. On a closed snackbar, throws an
   * `InvalidStateError` while another popover is opening or closing, for
   * example in that popover's `beforetoggle` listener.
   */
  show(): void {
    // While another popover is opening or closing, the platform refuses
    // `showPopover()` on an open popover too (#845).
    if (!this.open) {
      this.#popover.showPopover();
    }

    clearTimeout(this.#timer);

    // Read once, because each read parses the attribute.
    const { timeout } = this;

    if (timeout != null) {
      this.#timer = setTimeout(() => {
        this.close();
      }, timeout);
    }
  }

  /** Closes the snackbar. Does nothing on a closed snackbar. */
  close(): void {
    if (!this.open) {
      return;
    }

    // The timer isn't stopped: its `close()` on a closed snackbar does
    // nothing, and `show()` starts it again.
    // oxlint-disable-next-line ydin/no-alias -- the field is cleared before the element takes focus
    const returnTo = this.#returnTo;
    this.#returnTo = null;

    // A manual popover that hides with focus in it leaves focus on `body`.
    // Chromium doesn't match `:focus-within` on the host while a slotted
    // element of the popover has focus, so the slotted elements are read.
    if (
      returnTo?.isConnected &&
      this.#slotted.some((element) => element.matches(':focus-within'))
    ) {
      returnTo.focus();
    }

    this.#popover.hidePopover();
    this.dispatchEvent(new Event('close'));
  }
}

customElements.define('mx-snackbar', Snackbar);

declare global {
  interface HTMLElementTagNameMap {
    'mx-snackbar': Snackbar;
  }
}
