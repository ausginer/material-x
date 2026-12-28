/**
 * How the box of an extended FAB moves between closed and open: its label's
 * column (#1186) and its inline padding (#1177), under a CSS `zoom` too, and
 * from which padding a FAB that becomes extended starts (#1177). The transitions are held at a time, so
 * a row reads what an engine draws there and not a frame.
 */
import { afterEach, describe, expect, it } from 'vitest';
import '../../src/fab/fab.ts';
import '../../src/fab/link-fab.ts';
import '../../src/icon/icon.ts';
import { nextFrame } from '../browser.ts';

type Form = 'open' | 'closed';

/** The times, in ms, at which the easing is before and after half of its progress. */
const HELD = [30, 80] as const;

/** A time, in ms, at which a motion has just started. */
const STARTED = 20;

const ZOOM = 1.5;

afterEach(() => {
  document.body.replaceChildren();
  document.body.style.removeProperty('zoom');
});

async function create(
  tag: 'mx-fab' | 'mx-link-fab',
  size: string,
  extended?: Form,
  zoomed?: 'ancestor' | 'FAB',
): Promise<HTMLElement> {
  const fab = document.createElement(tag);

  if (zoomed) {
    const target = zoomed === 'FAB' ? fab : document.body;
    target.style.setProperty('zoom', String(ZOOM));
  }

  fab.innerHTML =
    '<mx-icon slot="icon" aria-hidden="true">add</mx-icon>Compose';
  fab.setAttribute('size', size);

  if (extended) {
    fab.setAttribute('extended', extended);
  }

  fab.style.setProperty('--md-fab-level', '3');
  document.body.append(fab);
  await nextFrame();
  return fab;
}

/** The width of the label's column, which the label fills. */
function columnOf(fab: HTMLElement): number {
  return fab.shadowRoot!.querySelector('.label')!.getBoundingClientRect().width;
}

/** The width of the FAB's box. */
function widthOf(fab: HTMLElement): number {
  return fab.shadowRoot!.querySelector('.host')!.getBoundingClientRect().width;
}

function paddingOf(fab: HTMLElement): readonly [left: number, right: number] {
  const { paddingLeft, paddingRight } = getComputedStyle(
    fab.shadowRoot!.querySelector('.host')!,
  );

  return [Number.parseFloat(paddingLeft), Number.parseFloat(paddingRight)];
}

/**
 * The FAB's inline padding before its icon and its width, as they are drawn.
 * A computed length leaves the `zoom` out.
 */
function drawnOf(fab: HTMLElement): readonly [padding: number, width: number] {
  return [
    fab.querySelector('mx-icon')!.getBoundingClientRect().left -
      fab.shadowRoot!.querySelector('.host')!.getBoundingClientRect().left,
    widthOf(fab),
  ];
}

/**
 * Changes `extended` to `to`, together with the elevation's level when
 * `levelMoves`, and returns what `read` gives at each of `times`.
 */
function readHeld<T>(
  fab: HTMLElement,
  to: Form,
  levelMoves: boolean,
  read: (fab: HTMLElement) => T,
  times: readonly number[] = HELD,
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

  return times.map((time) => {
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

describe.each(
  (['mx-fab', 'mx-link-fab'] as const).flatMap((tag) =>
    ['regular', 'medium', 'large'].map((size) => ({ tag, size })),
  ),
)('#1177: drawn $size $tag that gets `extended`', ({ tag, size }) => {
  it('should keep its inline padding and its width when it becomes a closed one', async () => {
    const fab = await create(tag, size);
    const read = () => [...paddingOf(fab), widthOf(fab)];
    const before = read();

    expect(readHeld(fab, 'closed', false, read, [STARTED])).toEqual([before]);
  });

  it('should have its inline padding between the one that it had and the open one when it becomes an open one', async () => {
    const open = paddingOf(await create(tag, size, 'open'));
    document.body.replaceChildren();
    const fab = await create(tag, size);
    const before = paddingOf(fab);

    const [paddings] = readHeld(fab, 'open', false, paddingOf, [STARTED]);

    expect(
      paddings!.map(
        (padding, side) =>
          padding >= Math.min(before[side]!, open[side]!) &&
          padding <= Math.max(before[side]!, open[side]!),
      ),
    ).toEqual([true, true]);
  });
});

describe('#1177: large mx-fab from closed to open under a zoom', () => {
  it.each(['ancestor', 'FAB'] as const)(
    'should have its inline padding and its width at each time multiplied once by a zoom on the %s',
    async (zoomed) => {
      const [closed] = drawnOf(await create('mx-fab', 'large', 'closed'));
      document.body.replaceChildren();
      const [open] = drawnOf(await create('mx-fab', 'large', 'open'));
      document.body.replaceChildren();
      const unzoomed = readHeld(
        await create('mx-fab', 'large', 'closed'),
        'open',
        false,
        drawnOf,
      );
      document.body.replaceChildren();

      const drawn = readHeld(
        await create('mx-fab', 'large', 'closed', zoomed),
        'open',
        false,
        drawnOf,
      );

      // The row's condition: the padding is on its way at each time.
      expect(
        unzoomed.map(([padding]) => padding < closed && padding > open),
      ).toEqual([true, true]);
      expect(drawn).toEqual(
        unzoomed.map(([padding, width]): unknown => [
          expect.closeTo(padding * ZOOM, 1),
          expect.closeTo(width * ZOOM, 0),
        ]),
      );
    },
  );
});
