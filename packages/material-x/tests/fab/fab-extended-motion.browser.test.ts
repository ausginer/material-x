/**
 * How the box of an extended FAB moves between closed and open: its label's
 * column (#1186) and its inline padding (#1177). The transitions are held at a
 * time, so a row reads what an engine draws there and not a frame.
 */
import { afterEach, describe, expect, it } from 'vitest';
import '../../src/fab/fab.ts';
import '../../src/fab/link-fab.ts';
import '../../src/icon/icon.ts';
import { nextFrame } from '../browser.ts';

type Form = 'open' | 'closed';

/** The times, in ms, at which the easing is before and after half of its progress. */
const HELD = [30, 80] as const;

afterEach(() => {
  document.body.replaceChildren();
});

async function create(
  tag: 'mx-fab' | 'mx-link-fab',
  size: string,
  extended: Form,
): Promise<HTMLElement> {
  const fab = document.createElement(tag);
  fab.innerHTML =
    '<mx-icon slot="icon" aria-hidden="true">add</mx-icon>Compose';
  fab.setAttribute('size', size);
  fab.setAttribute('extended', extended);
  fab.style.setProperty('--md-fab-level', '3');
  document.body.append(fab);
  await nextFrame();
  return fab;
}

/** The width of the label's column, which the label fills. */
function columnOf(fab: HTMLElement): number {
  return fab.shadowRoot!.querySelector('.label')!.getBoundingClientRect().width;
}

function paddingOf(fab: HTMLElement): readonly [left: number, right: number] {
  const { paddingLeft, paddingRight } = getComputedStyle(
    fab.shadowRoot!.querySelector('.host')!,
  );

  return [Number.parseFloat(paddingLeft), Number.parseFloat(paddingRight)];
}

/**
 * Changes `extended` to `to`, together with the elevation's level when
 * `levelMoves`, and returns what `read` gives at each time of {@link HELD}.
 */
function readHeld<T>(
  fab: HTMLElement,
  to: Form,
  levelMoves: boolean,
  read: (fab: HTMLElement) => T,
): readonly T[] {
  // A transition starts from a computed style.
  columnOf(fab);
  fab.setAttribute('extended', to);

  if (levelMoves) {
    fab.style.setProperty('--md-fab-level', '4');
  }

  columnOf(fab);
  const animations = fab.shadowRoot!.getAnimations();

  // The row's condition: without it, the padding moves in every engine.
  expect(
    animations.some(
      (animation) =>
        animation instanceof CSSTransition &&
        animation.transitionProperty === '--_level',
    ),
  ).toBe(levelMoves);

  for (const animation of animations) {
    animation.pause();
  }

  return HELD.map((time) => {
    for (const animation of animations) {
      animation.currentTime = time;
    }

    return read(fab);
  });
}

const DIRECTIONS = [
  { from: 'closed', to: 'open' },
  { from: 'open', to: 'closed' },
] as const;

const COLUMN_CASES = [
  { tag: 'mx-fab', levelMoves: false, when: 'alone' },
  { tag: 'mx-link-fab', levelMoves: false, when: 'alone' },
  { tag: 'mx-fab', levelMoves: true, when: 'while the elevation moves' },
] as const;

describe.each(
  COLUMN_CASES.flatMap((testCase) =>
    ['regular', 'medium', 'large'].flatMap((size) =>
      DIRECTIONS.map((direction) => ({ ...testCase, ...direction, size })),
    ),
  ),
)(
  '#1186: $size $tag from $from to $to, $when',
  ({ tag, size, from, to, levelMoves }) => {
    it("should have its label's column between closed and open, before and after half of the easing", async () => {
      const width = columnOf(await create(tag, size, 'open'));
      document.body.replaceChildren();

      const columns = readHeld(
        await create(tag, size, from),
        to,
        levelMoves,
        columnOf,
      );

      expect(columns.map((column) => column > 0 && column < width)).toEqual([
        true,
        true,
      ]);
    });
  },
);

describe.each(
  (['mx-fab', 'mx-link-fab'] as const).flatMap((tag) =>
    DIRECTIONS.map((direction) => ({ tag, ...direction })),
  ),
)(
  '#1177: large $tag from $from to $to while the elevation moves',
  ({ tag, from, to }) => {
    it('should have its inline padding between closed and open', async () => {
      const [closed] = paddingOf(await create(tag, 'large', 'closed'));
      const [open] = paddingOf(await create(tag, 'large', 'open'));
      document.body.replaceChildren();

      const paddings = readHeld(
        await create(tag, 'large', from),
        to,
        true,
        paddingOf,
      );

      expect(
        paddings.flat().map((padding) => padding < closed && padding > open),
      ).toEqual([true, true, true, true]);
    });
  },
);
