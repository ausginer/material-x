// Probe for the bottom sheets plan (#682), after P1: mx-bottom-sheet's drag written as a behavior on
// @ydinjs/drag's `draggable`, in place of P1's own pointer tracking. Everything outside the drag is P1's source at
// 7a9001b10. Not production code: the architect's reading of what fits, what doesn't, and the size.
//
// To read it, from the worktree root:
//   cp .plan/bottom-sheets-1/probes/draggable-sheet/bottom-sheet.ts packages/material-x/src/bottom-sheet/
//   (cd packages/material-x && aube exec just size --json)       # the rows, checks/draggable-sheet.txt
//   node .plan/bottom-sheets-1/probes/drag.ts                     # P1's drag readings, with Storybook running
//   git checkout packages/material-x/src/bottom-sheet/bottom-sheet.ts
//
// The import path is the package's own, so the file only builds at the element's source path.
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
import { draggable, type Drag } from '@ydinjs/drag/draggable.js';
import '../core/styles/elevation/elevation.runtime.ts';
import { useARIAReferences } from '../core/utils/useARIAReferences.ts';
import { useCore } from '../core/utils/useCore.ts';
import template from './bottom-sheet.tpl.html' with { type: 'html' };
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
 * The speed, in CSS pixels per millisecond, from which a release is a fling:
 * it expands or collapses the sheet whatever height it is at, and a downward
 * fling below the collapsed height requests the modal sheet's close.
 */
const FLING_SPEED = 0.5;

/** Focuses `element`, and tells whether it took focus. */
function focuses(element: HTMLElement): boolean {
  element.focus();

  return element.matches(':focus');
}

const BottomSheetConstructor: Composed<
  ControlledElementConstructor,
  [typeof BottomSheetLike]
> = compose(ControlledElement);

/**
 * `show()` opens the standard sheet, which stays beside the page: the page
 * stays interactive, and only the page closes the sheet, with `close()` or
 * `requestClose()`. `showModal()` opens the modal sheet, above a scrim that
 * makes the page inert: Escape, a click on the scrim and a drag of the handle
 * far down request its close. Both are drawn above the page's content.
 *
 * Opening focuses the first slotted element with `autofocus`, else the first
 * slotted element that takes focus, else the sheet. A close request fires
 * `cancel`, which the page may prevent to keep the sheet open, and then
 * closes the sheet. Each time it closes, focus returns to the element that had
 * it when the sheet opened, `expanded` becomes false, and the sheet fires
 * `close`.
 *
 * The sheet is collapsed or expanded. Collapsed, it is as tall as its content,
 * at most half the window's height, which
 * `--md-bottom-sheet-collapsed-max-height` changes; expanded, at most the
 * window's height less a top margin. Content taller than the sheet scrolls
 * inside it.
 *
 * Name the sheet with `aria-label`, or with `aria-labelledby` on a slotted
 * heading.
 *
 * In Safari before 27.3, a click on the modal sheet's scrim doesn't close it.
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
 * to keep the sheet open.
 * @event close - Fired each time the sheet closes.
 * @event change - Fired when the drag handle changes `expanded`, by a press,
 * a key or a drag.
 */
export default class BottomSheet extends BottomSheetConstructor {
  readonly #dialog: HTMLDialogElement;
  readonly #content: HTMLSlotElement;
  // The element that had focus when the sheet opened, where a standard sheet
  // returns focus when it closes.
  #returnTo: HTMLElement | null | undefined;

  constructor() {
    super();
    const root = useCore(this, [template], {}, [styles]);

    const dialog = root.querySelector<HTMLDialogElement>('.host')!;
    const handle = root.querySelector<HTMLButtonElement>('.handle')!;
    const content = root.querySelector<HTMLSlotElement>('.content')!;
    const innards = internals(this);

    this.#dialog = dialog;
    this.#content = content;

    useARIA(this, dialog, (name, value) =>
      name === 'aria-label' ? value : null,
    );
    useARIAReferences(this, [dialog], []);

    useAttributes(this, {
      handlelabel: transfer(handle, 'aria-label'),
    });

    // A dialog's `cancel` and `close` don't bubble and aren't composed,
    // so the host fires its own. The page prevents the host's `cancel`.
    dialog.addEventListener('cancel', (event) => {
      if (
        this.dispatchEvent(
          new Event('cancel', { cancelable: event.cancelable }),
        )
      ) {
        this.#hidePopover();
      } else {
        event.preventDefault();
      }
    });
    dialog.addEventListener('close', () => {
      this.#hidePopover();
      this.#returnTo = undefined;
      toggleState(innards, 'expanded', false);
      this.dispatchEvent(new Event('close'));
    });

    // The first focus in the sheet after an opening comes from the element
    // that had focus when it opened. Chromium doesn't return focus when a
    // dialog that is a popover closes, so the standard sheet returns it.
    dialog.addEventListener('focusin', (event) => {
      if (this.#returnTo === undefined) {
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        this.#returnTo = event.relatedTarget as HTMLElement | null;
      }
    });

    const toggle = (expanded: boolean) => {
      if (innards.states.has('expanded') !== expanded) {
        toggleState(innards, 'expanded', expanded);
        this.dispatchEvent(new Event('change', { bubbles: true }));
      }
    };

    const height = () => dialog.getBoundingClientRect().height;

    // The drag is a behavior on `draggable`: the kernel admits the primary
    // press, activates at the threshold, captures the pointer, swallows the
    // drag's trailing click, ends a press whose button is gone, and cancels on
    // Escape, whose default it prevents. The behavior moves the height, and
    // decides when the outcome is decided.
    draggable(handle, {
      admit: () => ({ item: handle }),
      activate: (drag: Drag) => {
        // The heights are read once per drag, with no transition, and the
        // drag starts from the height the sheet is drawn at.
        const startHeight = height();
        const expanded = innards.states.has('expanded');
        dialog.classList.add('measuring');
        toggleState(innards, 'expanded', false);
        const collapsedHeight = height();
        toggleState(innards, 'expanded', true);
        const expandedHeight = height();
        toggleState(innards, 'expanded', expanded);
        dialog.classList.replace('measuring', 'dragging');

        // `Drag` carries no sample time, so the speed is measured at the
        // time each hook runs, not at the time of the event.
        let lastY = drag.y;
        let lastTime = performance.now();
        let speed = 0;
        let fling = 0;

        const sample = () => {
          const now = performance.now();
          const elapsed = now - lastTime;

          if (elapsed > 0) {
            speed +=
              ((drag.y - lastY) / elapsed - speed) * Math.min(1, elapsed / 50);
          }

          lastY = drag.y;
          lastTime = now;
        };

        drag.use(() => {
          dialog.classList.remove('dragging');
          dialog.style.removeProperty('--_drag-height');
        });

        const follow = () => {
          dialog.style.setProperty(
            '--_drag-height',
            `${Math.max(0, startHeight + drag.originY - drag.y)}px`,
          );
        };

        return {
          // The sample that activates reaches `start`, not `move`.
          start: follow,
          move() {
            sample();
            follow();
          },
          drop() {
            // A release long after the last move has no speed.
            const now = performance.now();
            fling = now - lastTime < 100 ? speed : 0;

            return null;
          },
          // Before the release, which removes the drag's height.
          settle(outcome) {
            const current = height();

            // Escape returns the sheet to its height, and the modal sheet
            // stays open: the kernel prevented the key's close request.
            if (outcome.type === 'canceled' && outcome.origin === 'escape') {
              return;
            }

            if (
              outcome.type === 'skipped' &&
              dialog.matches(':modal') &&
              current < collapsedHeight &&
              (current < collapsedHeight / 2 || fling > FLING_SPEED)
            ) {
              dialog.requestClose();
            }

            // A sheet whose content fits its collapsed height has one height,
            // which a drag doesn't change.
            if (dialog.open && expandedHeight - collapsedHeight >= 1) {
              toggle(
                fling > FLING_SPEED
                  ? false
                  : fling < -FLING_SPEED ||
                      expandedHeight - current < current - collapsedHeight,
              );
            }
          },
        };
      },
    });

    // A press without a drag, Space and Enter toggle the heights. The kernel
    // swallows the click that ends a drag.
    handle.addEventListener('click', () => {
      toggle(!innards.states.has('expanded'));
    });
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
   * Opens the standard sheet, beside the page, and focuses its first element.
   * Does nothing on an open standard sheet, and throws an `InvalidStateError`
   * on an open modal sheet.
   */
  show(): void {
    this.#open(false);
  }

  /**
   * Opens the modal sheet, above the page, and focuses its first element.
   * Does nothing on an open modal sheet, and throws an `InvalidStateError`
   * on an open standard sheet.
   */
  showModal(): void {
    this.#open(true);
  }

  /** Closes the sheet, with `returnValue` as its return value. */
  close(returnValue?: string): void {
    this.#hidePopover();
    this.#dialog.close(returnValue);
  }

  /**
   * Requests that the sheet close, as Escape does on the modal sheet: fires
   * `cancel`, and closes the sheet unless `cancel` is prevented.
   */
  requestClose(returnValue?: string): void {
    this.#dialog.requestClose(returnValue);
  }

  #open(modal: boolean): void {
    const dialog = this.#dialog;

    if (dialog.open && dialog.matches(':modal') === modal) {
      return;
    }

    // The native method throws on a dialog open as the other variant.
    if (modal) {
      dialog.showModal();
    } else {
      dialog.show();
      dialog.showPopover();
    }

    // Engines differ on the value that a reopened dialog keeps after a close
    // request, so each opening starts from none. A click outside closes only
    // the modal sheet.
    dialog.returnValue = '';
    dialog.setAttribute('closedby', modal ? 'any' : 'none');

    // Engines differ on what a dialog focuses when its content is slotted:
    // Chromium a focusable element in the flat tree, Firefox and WebKit the
    // dialog, ignoring a slotted `autofocus`. The handle isn't focused.
    const elements = this.#content.assignedElements({
      flatten: true,
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    }) as HTMLElement[];
    const marked = elements.find((element) =>
      element.hasAttribute('autofocus'),
    );

    if (!(marked && focuses(marked)) && !elements.some(focuses)) {
      dialog.focus();
    }
  }

  /**
   * Hides the standard sheet's popover, after it returns focus to the element
   * that had it when the sheet opened, if focus is in the sheet.
   */
  #hidePopover(): void {
    const dialog = this.#dialog;

    if (!dialog.matches(':popover-open')) {
      return;
    }

    const returnTo = this.#returnTo;

    if (
      returnTo?.isConnected &&
      this.contains((this.getRootNode() as Document | ShadowRoot).activeElement)
    ) {
      returnTo.focus();
    }

    dialog.hidePopover();
  }
}

customElements.define('mx-bottom-sheet', BottomSheet);

declare global {
  interface HTMLElementTagNameMap {
    'mx-bottom-sheet': BottomSheet;
  }
}
