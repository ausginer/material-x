/**
 * `drag:DRI-15`, `drag:DRI-22`: the placeholder takes the lifted visual's size and
 * its four computed margins, so the rows of a list whose rows have margins hold
 * still at a lift, a key move, a drop and `Escape` (#289). Rows animate for an
 * hour, so a change of 1 px or more in a row's center between two frames is a
 * jump. No `[data-drag-placeholder]` rule is installed.
 */
import { describe, expect, it } from 'vitest';
import { layoutAnimation } from '../src/sortable/layout-animation.ts';
import { xy } from '../src/sortable/xy.ts';
import { y } from '../src/sortable/y.ts';
import {
  ReorderResolution,
  sortable,
  type SortableConfig,
} from '../src/sortable.ts';
import {
  commands,
  equivalenceChecks,
  frames,
  onCleanup,
  takeMismatches,
  wait,
} from './support/harness.ts';

const HOUR = 3_600_000;

/** A list of six rows, each styled by `row`, or holding a visual styled by `visual`. */
type ListStyle = Readonly<{
  axis: 'y' | 'xy';
  row?: string;
  /** With it, each row holds a child of no footprint of its own, the visual. */
  visual?: string;
}>;

const LISTS: ReadonlyArray<readonly [string, ListStyle]> = [
  [
    'a block column whose rows have margin-bottom: 8px',
    { axis: 'y', row: 'margin-bottom:8px' },
  ],
  [
    'a block column whose rows have margin: 8px 0',
    { axis: 'y', row: 'margin:8px 0' },
  ],
  [
    'a wrapping xy() list whose rows have margin: 4px',
    { axis: 'xy', row: 'margin:4px' },
  ],
  [
    'a block column whose visual, a child with margin: 8px 0, is inside an item with no footprint',
    { axis: 'y', visual: 'margin:8px 0' },
  ],
];

const WIDTHS = [60, 90, 70, 60, 80, 50];
const HEIGHTS = [40, 60, 30, 50, 40, 36];

/** The rows of `list`, without the placeholder. */
const rowsIn = (list: HTMLElement): HTMLElement[] =>
  [...list.children].filter(
    (element): element is HTMLElement =>
      !element.hasAttribute('data-drag-placeholder'),
  );

const center = (element: Element): readonly [number, number] => {
  const { left, top, width, height } = element.getBoundingClientRect();

  return [left + width / 2, top + height / 2];
};

const byId = (id: string): HTMLElement =>
  document.querySelector<HTMLElement>(`#${id}`)!;

/** Builds the list under a sortable with displacement, and returns it. */
function mount(
  style: ListStyle,
  extra: Partial<SortableConfig> = {},
): HTMLElement {
  const list = document.createElement('div');

  list.style.cssText = `position:absolute;top:30px;left:60px;${
    style.axis === 'xy'
      ? 'display:flex;flex-wrap:wrap;width:330px;align-content:flex-start'
      : 'width:120px'
  }`;

  for (let i = 0; i < 6; i += 1) {
    const row = document.createElement('div');
    const width = style.axis === 'xy' ? WIDTHS[i]! : 100;
    const height = style.axis === 'xy' ? 40 : HEIGHTS[i]!;

    row.id = `r${i}`;
    row.tabIndex = 0;
    row.style.cssText = `touch-action:none;user-select:none;box-sizing:border-box;${style.row ?? ''}`;

    if (style.visual === undefined) {
      row.style.width = `${width}px`;
      row.style.height = `${height}px`;
    } else {
      const visual = document.createElement('div');
      visual.style.cssText = `width:${width}px;height:${height}px;${style.visual}`;
      row.append(visual);
    }

    list.append(row);
  }

  document.body.append(list);

  const controller = sortable(list, {
    items: () => rowsIn(list),
    axis: style.axis === 'xy' ? xy() : y(),
    displacement: layoutAnimation({
      timing: () => ({ duration: HOUR, easing: 'linear' }),
    }),
    ...(style.visual === undefined
      ? {}
      : {
          visual: (item: HTMLElement) => item.firstElementChild as HTMLElement,
        }),
    onReorder({ item, next }) {
      list.insertBefore(item, next);
      return ReorderResolution.accept();
    },
    ...extra,
  });

  // Last in, first out: the controller is destroyed before the list goes.
  onCleanup(() => {
    list.remove();
  });
  onCleanup(() => controller.requestDestroy());

  return list;
}

/** Ends every row animation of `list` at its end state. */
function finishRows(list: HTMLElement): void {
  for (const animation of [...list.children].flatMap((element) =>
    element.getAnimations(),
  )) {
    animation.finish();
  }
}

/**
 * Samples the centers of the rows of `list` but `item` at each frame, and
 * returns a stop that gives the largest move of a row between two samples.
 */
function traceJumps(list: HTMLElement, item: HTMLElement): () => number {
  const rows = rowsIn(list).filter((row) => row !== item);
  const last = new Map(rows.map((row) => [row, center(row)]));
  let jump = 0;
  let live = true;

  const sample = (): void => {
    for (const row of rows) {
      const [x, y_] = center(row);
      const [lastX, lastY] = last.get(row)!;

      jump = Math.max(jump, Math.hypot(x - lastX, y_ - lastY));
      last.set(row, [x, y_]);
    }
  };

  const step = (): void => {
    if (live) {
      sample();
      requestAnimationFrame(step);
    }
  };

  requestAnimationFrame(step);

  return () => {
    sample();
    live = false;
    return jump;
  };
}

/** Presses `id`, drags it past its threshold and holds it over `to`. */
async function hold(list: HTMLElement, id: string, to: string): Promise<void> {
  const [startX, startY] = center(byId(id));
  const [toX, toY] = center(byId(to));

  await commands.pointerMove(startX, startY);
  await commands.pointerDown();
  await commands.pointerMove(startX + 6, startY + 6, 2);
  await frames();
  await commands.pointerMove(toX + 3, toY + 3, 3);
  await frames(3);
  finishRows(list);
}

type Case = readonly [string, (style: ListStyle) => Promise<number>];

const CASES: readonly Case[] = [
  [
    'a key move committed at once',
    async (style) => {
      const list = mount(style);
      const stop = traceJumps(list, byId('r1'));

      byId('r1').focus();
      await commands.keyPress('ArrowDown');
      await wait(60);
      await frames(3);
      return stop();
    },
  ],
  [
    'the first frames of a pointer lift',
    async (style) => {
      const list = mount(style);
      const [x, y_] = center(byId('r1'));

      await commands.pointerMove(x, y_);
      await frames(2);

      const stop = traceJumps(list, byId('r1'));

      await frames(2);
      await commands.pointerDown();
      await commands.pointerMove(x + 6, y_ + 6, 2);
      await frames(4);

      const jump = stop();

      await commands.keyPress('Escape');
      await commands.pointerUp();
      await frames(2);
      return jump;
    },
  ],
  [
    'a committed pointer drop',
    async (style) => {
      const list = mount(style);

      await hold(list, 'r0', 'r3');

      const stop = traceJumps(list, byId('r0'));

      await commands.pointerUp();
      await wait(60);
      await frames(3);
      return stop();
    },
  ],
  [
    'Escape at rest',
    async (style) => {
      const list = mount(style);

      await hold(list, 'r0', 'r3');

      const stop = traceJumps(list, byId('r0'));

      await commands.keyPress('Escape');
      await wait(60);
      await frames(3);

      const jump = stop();

      await commands.pointerUp();
      return jump;
    },
  ],
];

describe('drag:DRI-22 the placeholder takes the visual margins (#289)', () => {
  describe.each(LISTS)('in %s', (_, style) => {
    it.each(CASES)(
      'should move no row by 1 px or more between two frames at %s',
      async (_case, run) => {
        expect(await run(style)).toBeLessThan(1);
      },
    );
  });
});

describe('drag:DRI-15 the placeholder margins (#289)', () => {
  it("should write the visual's four computed margins inline on a factory's placeholder, over its own", async () => {
    const list = mount(
      { axis: 'y', row: 'margin:3px 5px 8px 2px' },
      {
        placeholder() {
          const element = document.createElement('div');
          element.style.margin = '30px';
          return element;
        },
      },
    );

    await hold(list, 'r0', 'r2');

    const placeholder = list.querySelector<HTMLElement>(
      '[data-drag-placeholder]',
    )!;
    const { marginTop, marginRight, marginBottom, marginLeft } =
      placeholder.style;

    await commands.keyPress('Escape');
    await commands.pointerUp();
    expect([marginTop, marginRight, marginBottom, marginLeft]).toEqual([
      '3px',
      '5px',
      '8px',
      '2px',
    ]);
  });
});

describe('drag:DRI-14 y() term in a block column whose margins collapse (#289)', () => {
  it('should resolve a pointer drop as a fresh measurement does, with no placeholder rule', async () => {
    const list = mount({ axis: 'y', row: 'margin:8px 0' });
    const checked = equivalenceChecks();

    await hold(list, 'r0', 'r3');
    await commands.pointerUp();
    await frames(2);
    expect({
      checked: equivalenceChecks() > checked,
      mismatches: takeMismatches(),
    }).toEqual({ checked: true, mismatches: [] });
  });
});
