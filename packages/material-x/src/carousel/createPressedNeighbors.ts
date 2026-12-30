import type { ControlledElement } from '@ydinjs/core/element.js';
import { startTogether } from '@ydinjs/core/utils/spring.js';
import { type CarouselItems, getShown } from './utils.ts';

export type PressedNeighbors = Readonly<{
  /**
   * Tells the item's neighbors, when the item's report is one of its press
   * alone. An item that has been shown since the last `update` has no place
   * yet, so its report never is.
   *
   * @returns Whether it was.
   */
  followPress: (item: ControlledElement) => boolean;
  /** Tells each of the carousel's items whether a neighbor is pressed. */
  update: () => void;
}>;

/**
 * Tells the shown items beside a pressed one that it is pressed, so that they
 * give way to it. The item widens itself.
 */
export function createPressedNeighbors(
  items: CarouselItems,
  slot: HTMLSlotElement,
): PressedNeighbors {
  // The items that were shown when the neighbors were told last, and whether
  // each was pressed. An item reports its `hidden` and `disabled` too, and only
  // this tells those from a press.
  let told: ReadonlyMap<ControlledElement, boolean> = new Map();

  const isPressed = (item: ControlledElement) =>
    items.actionsOf(item).isPressed();

  const update = () => {
    const shown = getShown(items, slot);
    told = new Map(shown.map((item) => [item, isPressed(item)]));

    startTogether(() => {
      shown.forEach((item, index) => {
        items.giveTo(item, {
          pressedBefore: told.get(shown[index - 1]!) ?? false,
          pressedAfter: told.get(shown[index + 1]!) ?? false,
        });
      });
    });
  };

  return {
    followPress(item) {
      const isPress = told.get(item) === !isPressed(item);

      if (isPress) {
        update();
      }

      return isPress;
    },
    update,
  };
}
