import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { draggable, type Drag } from '@ydinjs/drag/draggable.js';

/**
 * The speed, in CSS pixels per millisecond, above which a release is a fling:
 * it expands or collapses the sheet whatever height it is at, and a downward
 * fling below the collapsed height requests the modal sheet's close.
 */
const FLING_SPEED = 0.5;

/** The time, in milliseconds, over which the pointer's speed is a mean. */
const SPEED_WINDOW = 50;

/** The time, in milliseconds, that a pointer rests before it has no speed. */
const REST = 100;

/**
 * The sheet's two heights, collapsed and expanded, which the host's custom
 * state `expanded` tells apart. A press on `handle`, or its key, changes it.
 * A drag of `handle` moves the sheet's top edge, and its release settles at a
 * height or requests the modal sheet's close. Each change fires `change` at the
 * host. Every closing collapses the sheet, with no `change`, and ends a drag.
 */
export function useHeights(
  host: ControlledElement,
  dialog: HTMLDialogElement,
  handle: HTMLButtonElement,
): void {
  const isExpanded = () => internals(host).states.has('expanded');
  const expand = (expanded: boolean) => {
    toggleState(internals(host), 'expanded', expanded);
  };
  const change = (expanded: boolean) => {
    if (isExpanded() !== expanded) {
      expand(expanded);
      host.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };
  const height = () => dialog.getBoundingClientRect().height;

  const controller = draggable(handle, {
    admit: () => ({ item: handle }),
    activate(drag: Drag) {
      // The heights are read once per drag, with no transition, and the drag
      // starts from the height that the sheet is drawn at.
      const startHeight = height();
      const wasExpanded = isExpanded();
      dialog.classList.add('measuring');
      expand(false);
      const collapsedHeight = height();
      expand(true);
      const expandedHeight = height();
      expand(wasExpanded);
      dialog.classList.replace('measuring', 'dragging');

      // The last move, and the speed at it.
      let lastY = drag.y;
      let lastTime = drag.timeStamp;
      let speed = 0;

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
        // The sample that activates reaches `start` and not `move`.
        start: follow,
        move() {
          const elapsed = drag.timeStamp - lastTime;

          // Moves of one time have no speed between them.
          if (elapsed > 0) {
            speed +=
              ((drag.y - lastY) / elapsed - speed) *
              Math.min(1, elapsed / SPEED_WINDOW);
            lastY = drag.y;
            lastTime = drag.timeStamp;
          }

          follow();
        },
        drop() {
          if (drag.timeStamp - lastTime > REST) {
            speed = 0;
          }

          return null;
        },
        // Runs before the drag's height is removed.
        settle(outcome) {
          const isReleased = outcome.type === 'skipped';

          // Escape returns the sheet to the height that it had, and a closing
          // has collapsed it.
          if (
            !isReleased &&
            !(outcome.type === 'canceled' && outcome.origin === 'interrupted')
          ) {
            return;
          }

          const current = height();
          const fling = isReleased ? speed : 0;

          if (
            isReleased &&
            dialog.matches(':modal') &&
            current < collapsedHeight &&
            (current < collapsedHeight / 2 || fling > FLING_SPEED)
          ) {
            dialog.requestClose();
          }

          // A sheet whose content fits its collapsed height has one height,
          // which a drag doesn't change. Under a pixel is rounding.
          if (dialog.open && expandedHeight - collapsedHeight >= 1) {
            change(
              fling < -FLING_SPEED ||
                (fling <= FLING_SPEED &&
                  expandedHeight - current < current - collapsedHeight),
            );
          }
        },
      };
    },
  });

  // The drag swallows the click that ends it.
  handle.addEventListener('click', () => {
    change(!isExpanded());
  });

  // Every way of closing fires it before the dialog closes, in the same task,
  // so the page reads `expanded` as false right after `close()`, and can set it
  // for the next opening. The dialog's `close` comes in a later task. An opening
  // during a closing fires it too, on the closed dialog (`useDialogLayer`).
  dialog.addEventListener('beforetoggle', ({ newState }) => {
    if (newState === 'closed' && dialog.open) {
      controller.requestCancel();
      expand(false);
    }
  });
}
