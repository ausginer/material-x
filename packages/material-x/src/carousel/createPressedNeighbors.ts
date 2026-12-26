import type { ControlledElement } from '@ydinjs/core/element.js';
import { startTogether } from '@ydinjs/core/utils/spring.js';
import { type CarouselItems, getShown } from './utils.ts';

export type PressedNeighbors = Readonly<{
  /**
   * Tells the item's neighbors, when the item's report is one of its press.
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
export function createPressedNeighbors(items: CarouselItems): PressedNeighbors {
  // The pressed items that the neighbors were told of last. An item reports its
  // `hidden` and `disabled` too, and only this tells those from a press.
  let pressed: ReadonlySet<ControlledElement> = new Set();

  const isPressed = (item: ControlledElement) =>
    items.actionsOf(item).isPressed();

  const update = () => {
    const shown = getShown(items);
    pressed = new Set(shown.filter(isPressed));

    startTogether(() => {
      shown.forEach((item, index) => {
        items.giveTo(item, {
          pressedBefore: pressed.has(shown[index - 1]!),
          pressedAfter: pressed.has(shown[index + 1]!),
        });
      });
    });
  };

  return {
    followPress(item) {
      const isPress = isPressed(item) !== pressed.has(item);

      if (isPress) {
        update();
      }

      return isPress;
    },
    update,
  };
}
