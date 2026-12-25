import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { draggable, type Drag } from '@ydinjs/drag/draggable.js';

/**
 * The speed, in CSS pixels per millisecond, above which a release is a fling:
 * upward, it expands the sheet from any height; downward, it collapses the
 * sheet, or requests the modal sheet's close below the collapsed height.
 */
const FLING_SPEED = 0.5;

/**
 * The time, in milliseconds, whose last moves give a release its speed. The last
 * two moves give it when they are further apart, as on a page that draws slowly.
 */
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

      // The moves of the last `SPEED_WINDOW`, and at least the last two.
      const moves: Array<Readonly<{ y: number; time: number }>> = [];

      drag.use(() => {
        dialog.classList.remove('dragging');
        dialog.style.removeProperty('--_drag-height');
      });

      const follow = () => {
        moves.push({ y: drag.y, time: drag.timeStamp });

        while (
          moves.length > 2 &&
          drag.timeStamp - moves[0]!.time > SPEED_WINDOW
        ) {
          moves.shift();
        }

        dialog.style.setProperty(
          '--_drag-height',
          `${Math.max(0, startHeight + drag.originY - drag.y)}px`,
        );
      };

      return {
        // The sample that activates reaches `start` and not `move`.
        start: follow,
        move: follow,
        // Runs before the drag's height is removed. With no `drop`, a release is
        // the outcome `skipped`.
        settle(outcome) {
          const isReleased = outcome.type === 'skipped';

          // Escape returns the sheet to the height that it had, and a closing
          // has collapsed it. The user of a sheet that isn't drawn, as with
          // `hidden` on the host, chose no height.
          if (
            (!isReleased &&
              !(
                outcome.type === 'canceled' && outcome.origin === 'interrupted'
              )) ||
            !dialog.checkVisibility()
          ) {
            return;
          }

          const current = height();
          const last = moves.at(-1)!;
          const elapsed = last.time - moves[0]!.time;
          // One move, or moves of one time, have no speed.
          const speed =
            isReleased && elapsed > 0 && drag.timeStamp - last.time <= REST
              ? (last.y - moves[0]!.y) / elapsed
              : 0;

          if (
            isReleased &&
            speed >= -FLING_SPEED &&
            dialog.matches(':modal') &&
            current < collapsedHeight &&
            (current < collapsedHeight / 2 || speed > FLING_SPEED)
          ) {
            dialog.requestClose();
          }

          // A sheet whose content fits its collapsed height has one height,
          // which a drag doesn't change. Under a pixel is rounding.
          if (dialog.open && expandedHeight - collapsedHeight >= 1) {
            change(
              speed < -FLING_SPEED ||
                (speed <= FLING_SPEED &&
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
