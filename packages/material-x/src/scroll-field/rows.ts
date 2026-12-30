/** The rows of a list, of which one is chosen. */
export type Rows = Readonly<{
  count: number;
  /** Whether the first row follows the last one. */
  isLooping: boolean;
  /** What the row at an index draws. */
  text(index: number): string;
}>;

/** The elements that draw the rows around the one in the middle. */
export type Cells = Readonly<{
  /** How many rows are drawn on each side of the middle. */
  reach: number;
  /**
   * The height of a row in the pixels of `scrollTop`. The sheet gives a whole
   * number, and an engine rounds the drawn height differently at each zoom.
   */
  rowHeight(): number;
  /** The place that a cell draws, if the target is a cell. */
  placeOf(target: EventTarget | null): number | undefined;
  /**
   * Gives the cells to the rows around the place `middle`. A row keeps its
   * cell for as long as it is drawn, so a size that is in transition goes on.
   */
  draw(middle: number): void;
  /**
   * Draws every row again, around another place in the middle. The cell in the
   * middle stays there.
   */
  redraw(middle: number): void;
}>;

export function modulo(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

/**
 * Makes the children of `scroller` its cells. `textAt` gives the text of the
 * row at a place, or `null` where the list has no row.
 */
export function createCells(
  scroller: HTMLElement,
  textAt: (place: number) => string | null,
): Cells {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  const cells = scroller.children as HTMLCollectionOf<HTMLElement>;
  const reach = (cells.length - 1) / 2;
  /** The place that each cell draws. */
  const drawn: number[] = [];
  let center = 0;
  // The place that the first cell draws, give or take a number of all cells.
  let origin = 0;
  let chosen: HTMLElement | undefined;

  const draw = (middle: number) => {
    center = middle;

    for (let place = middle - reach; place <= middle + reach; place += 1) {
      const at = modulo(place - origin, cells.length);

      if (drawn[at] !== place) {
        const cell = cells[at]!;
        const text = textAt(place);
        drawn[at] = place;
        cell.hidden = text === null;
        cell.dataset['text'] = text ?? '';
        cell.style.setProperty('--_place', String(place));
      }
    }

    const next = cells[modulo(middle - origin, cells.length)]!;

    if (next !== chosen) {
      chosen?.classList.remove('chosen');
      chosen = next;
      chosen.classList.add('chosen');
    }
  };

  return {
    reach,
    rowHeight: () =>
      Math.round(Number.parseFloat(getComputedStyle(chosen!).height)),
    placeOf: (target) => drawn[Array.prototype.indexOf.call(cells, target)],
    draw,
    redraw(middle) {
      origin += middle - center;
      drawn.length = 0;
      draw(middle);
    },
  };
}
