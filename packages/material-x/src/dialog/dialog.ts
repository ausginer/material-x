import {
  Bool,
  setAttribute,
  Str,
  type ConverterOf,
} from '@ydinjs/core/attribute.js';
import { setOwnARIA, useARIA } from '@ydinjs/core/controllers/useARIA.js';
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
import type { EmptyObject } from 'type-fest';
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
import template from './dialog.tpl.html' with { type: 'html' };
import styles from './styles/main.css.ts' with { type: 'css' };

export type DialogLayout = 'basic' | 'full-screen';
export type DialogClosedBy = 'closerequest' | 'any';

@trait
export class DialogLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<DialogLayout>)
  accessor layout!: DialogLayout | null;
  @attribute(Bool) accessor alert!: boolean;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<DialogClosedBy>)
  accessor closedby!: DialogClosedBy | null;
}

export type DialogProperties = Props<typeof DialogLike> &
  Readonly<{ returnValue?: string }>;
export type DialogEvents = Readonly<{
  cancel: Event;
  close: Event;
}>;
export type DialogCSSProperties = EmptyObject;

const DialogConstructor: Composed<
  ControlledElementConstructor,
  [typeof DialogLike]
> = compose(ControlledElement);

/**
 * The page opens the dialog with `showModal()`. Opening makes the page outside
 * the dialog inert, and focuses the first slotted element with `autofocus`,
 * else the first slotted element that takes focus, in the order close, icon,
 * headline, content, actions, else the dialog. A field inside a slotted
 * element, such as a form's, isn't found: the page focuses it after
 * `showModal()`.
 *
 * Escape and `requestClose()` are close requests: the dialog fires `cancel`,
 * which the page may prevent to keep the dialog open, and then closes. The
 * browser can close the dialog on an Escape whatever the page does, such as
 * after the page has prevented an earlier one. The `cancel` event's
 * `cancelable` is then false. `close()` closes the dialog at once. Each time
 * it closes, focus returns to the element that had it when the dialog opened,
 * and the dialog fires `close`. `returnValue` is the value that `close()` or
 * `requestClose()` was given, and `""` after a close request or a `close()`
 * without one. A `<form method="dialog">` in the dialog doesn't close it: its
 * buttons call `close(value)`. The closed dialog then fades out, under what was
 * opened over it, and takes no press or focus meanwhile.
 *
 * A dialog that the page moves or removes while it is open, alone or with an
 * element around it, closes and fires `close`. Focus may then not return to
 * the element that had it, so a page that needs it back calls `close()` first.
 * A dialog that `moveBefore()` moves stays open where the browser keeps it
 * modal, as Chrome does.
 *
 * `showModal()` throws an `InvalidStateError` while another popover, such as a
 * menu, is opening or closing: call it from that popover's `toggle` listener,
 * and not from its `beforetoggle`.
 *
 * `--md-sys-color-scrim` on the dialog, or on an ancestor, changes the scrim's
 * color. `::part(impl)::backdrop` doesn't reach the scrim.
 *
 * In Safari before 27.3, Escape in an open menu or an open select in the
 * dialog closes the dialog too.
 *
 * The headline names the dialog. Give it a heading element of the page's
 * level. Without a headline, name the dialog with `aria-label`.
 *
 * Give a long text in which nothing takes focus `tabindex="0"`: the keyboard
 * then scrolls it in every browser. The opening focuses it, unless an element
 * before it takes focus or another one has `autofocus`.
 *
 * @tag mx-dialog
 *
 * @summary Dialogs ask for a decision or show information that needs a
 * response: a modal dialog over the page, basic or full-screen.
 *
 * @attr {"basic"|"full-screen"} layout - `basic` draws a basic dialog, and
 * `full-screen` fills the window, with the close button, the headline and the
 * actions in a header. Without the attribute, `basic`. The page chooses it
 * by its window size class, and may change it while the dialog is open.
 * @attr {boolean} alert - Gives the dialog the role `alertdialog`, described
 * by its content, for an urgent message.
 * @attr {"closerequest"|"any"} closedby - The native `closedby` of the
 * dialog. `closerequest` closes it on a close request alone, and `any` also
 * on a click outside it. Without the attribute, `closerequest`. In Safari,
 * `any` closes the dialog on a click outside from 27.3.
 *
 * @slot - The content, which scrolls.
 * @slot close - The full-screen dialog's close button, such as an
 * `mx-icon-button`. Not drawn in a basic dialog.
 * @slot icon - The basic dialog's icon, above the headline. Not drawn in a
 * full-screen dialog.
 * @slot headline - The headline.
 * @slot actions - The buttons.
 *
 * @csspart impl - The native dialog element. A page places a basic dialog by
 * its `inset` and `margin`.
 *
 * @event cancel - Fired before a close request closes the dialog. Prevent it
 * to keep the dialog open. The browser can close the dialog on an Escape
 * whatever the page does, such as after the page has prevented an earlier one,
 * and `cancelable` is then false.
 * @event close - Fired each time the dialog closes.
 */
export default class Dialog extends DialogConstructor {
  static override readonly observedAttributes: readonly string[] = [
    'aria-label',
  ];

  readonly #dialog: HTMLDialogElement;
  readonly #content: HTMLElement;
  readonly #slots: readonly HTMLSlotElement[];
  readonly #openLayer: OpenDialogLayer;

  constructor() {
    super();
    const root = useCore(this, [template], {}, [styles, layerStyles]);

    this.#dialog = root.querySelector<HTMLDialogElement>('.host')!;
    this.#content = root.querySelector<HTMLElement>('.content')!;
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
      closedby: transfer(this.#dialog, 'closedby', (value) =>
        value === 'any' ? 'any' : 'closerequest',
      ),
      alert: (_, value) => {
        setAttribute(
          this.#dialog,
          'role',
          value === null ? null : 'alertdialog',
        );
        setOwnARIA(
          this.#dialog,
          'aria-describedby',
          value === null ? null : 'content',
        );
      },
    });

    useDialogEvents(this, this.#dialog);
    this.#openLayer = useDialogLayer(
      this,
      root.querySelector<HTMLElement>('.layer')!,
      this.#dialog,
    );

    // The full-screen header takes its on-scroll colour while the content is
    // scrolled from its start. Each opening reads the position again, because
    // a closed dialog's content fires no `scroll`.
    this.#content.addEventListener('scroll', () => {
      toggleState(internals(this), 'scrolled', this.#content.scrollTop > 0);
    });
  }

  /** Whether the dialog is open. */
  get open(): boolean {
    return this.#dialog.open;
  }

  /**
   * The value that the dialog was closed with: `""` after a close request or
   * a `close()` without one.
   */
  get returnValue(): string {
    return this.#dialog.returnValue;
  }

  set returnValue(value: string) {
    this.#dialog.returnValue = value;
  }

  /**
   * Opens the dialog as a modal dialog, and focuses its first element. Does
   * nothing on an open dialog, and throws an `InvalidStateError` while another
   * popover opens or closes.
   */
  showModal(): void {
    if (this.#dialog.open) {
      return;
    }

    this.#openLayer(true);

    // Engines differ on the value that a reopened dialog keeps after a close
    // request, so each opening starts from none.
    this.#dialog.returnValue = '';
    toggleState(internals(this), 'scrolled', this.#content.scrollTop > 0);
    focusDialog(this.#dialog, this.#slots);
  }

  /** Closes the dialog, with `returnValue` as its return value. */
  close(returnValue?: string): void {
    this.#dialog.close(returnValue);
  }

  /**
   * Requests that the dialog close, as Escape does: fires `cancel`, and closes
   * the dialog unless `cancel` is prevented.
   */
  requestClose(returnValue?: string): void {
    this.#dialog.requestClose(returnValue);
  }
}

customElements.define('mx-dialog', Dialog);

declare global {
  interface HTMLElementTagNameMap {
    'mx-dialog': Dialog;
  }
}
