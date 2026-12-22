import {
  type CarouselItemHost,
  type CarouselItemPart,
  carouselItems,
} from '../utils.ts';

export type PressedNeighbours = Readonly<{
  /** Follows the presses of an item that joins the carousel. */
  join: (item: CarouselItemHost, part: CarouselItemPart) => void;
  /** Brings an item that leaves the carousel to rest. */
  leave: (item: CarouselItemHost, part: CarouselItemPart) => void;
  /** Tells each of the carousel's items whether a neighbour is pressed. */
  update: () => void;
}>;

/**
 * Tells the shown items beside a pressed one that it is pressed, so that they
 * give way to it. The item widens itself.
 */
export function usePressedNeighbours(
  getItems: () => readonly CarouselItemHost[],
): PressedNeighbours {
  const pressed = new Set<CarouselItemHost>();

  const update = () => {
    const shown = getItems().filter((item) => !item.hidden);

    shown.forEach((item, index) => {
      carouselItems
        .get(item)!
        .yieldTo(
          pressed.has(shown[index - 1]!),
          pressed.has(shown[index + 1]!),
        );
    });
  };

  return {
    join(item, part) {
      part.onPress = (isPressed) => {
        if (isPressed) {
          pressed.add(item);
        } else {
          pressed.delete(item);
        }

        update();
      };
    },
    leave(item, part) {
      part.onPress = undefined;
      pressed.delete(item);
      part.yieldTo(false, false);
    },
    update,
  };
}
