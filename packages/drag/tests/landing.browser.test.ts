/** `drag:DRI-13`: landing and elevation. */
import { afterEach, describe, expect, it } from 'vitest';
import { bounds } from '../src/free-drag/bounds.ts';
import {
  freeDrag,
  type FreeDragConfig,
  type FreeDragController,
  FreeDragResolution,
} from '../src/free-drag.ts';
import { Lifter } from '../src/lift.ts';
import { landing } from '../src/sortable/landing.ts';
import { layoutAnimation } from '../src/sortable/layout-animation.ts';
import { xy } from '../src/sortable/xy.ts';
import { y } from '../src/sortable/y.ts';
import { ReorderResolution } from '../src/sortable.ts';
import {
  basicSortable,
  canEmulateReducedMotion,
  centerOf,
  commands,
  dragAndDrop,
  faultMessages,
  faults,
  frames,
  grab,
  log,
  makeList,
  managed,
  onCleanup,
  release,
  row,
  rowsOf,
  targetOf,
} from './support/harness.ts';

const rejecting = {
  landing: landing({ duration: 1000, easing: 'linear' }),
  onReorder: () => ReorderResolution.reject('no'),
};

async function finished(element: HTMLElement): Promise<void> {
  await Promise.all(
    element.getAnimations().map((animation) => animation.finished),
  );
}

function topAtCenter(element: HTMLElement): Element | null {
  const { left, top, width, height } = element.getBoundingClientRect();

  return document.elementFromPoint(left + width / 2, top + height / 2);
}

describe('drag:DRI-13 landing', () => {
  afterEach(async () => {
    if (canEmulateReducedMotion) {
      await commands.emulateReducedMotion(false);
    }
  });

  it('should land additively from where it was dropped', async () => {
    const list = makeList(4);

    basicSortable(list, {
      ...rejecting,
      landing: landing({ duration: 200, easing: 'linear' }),
    });

    const home = centerOf('#r0');

    await grab('#r0', 0, 90);
    await commands.pointerUp();

    const composites = row('r0')
      .getAnimations()
      .map((animation) => (animation.effect as KeyframeEffect).composite);

    expect(composites).toContain('add');
    expect(row('r0').getBoundingClientRect().top).toBeGreaterThan(home.top + 5);
    await finished(row('r0'));
    expect(centerOf('#r0').y).toBeCloseTo(home.y, 0);
    expect(log).toEqual(['start', 'end:rejected']);
  });

  it('should start nothing when the visual is already where it lands', async () => {
    const list = makeList(3);

    const lifter = new Lifter(window);

    managed(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate(drag) {
        const lift = lifter.acquire(drag);

        return {
          settle() {
            lift.land(lift.rect.x, lift.rect.y, landing());
          },
        };
      },
    }).use(() => lifter.cancelLanding());
    await grab('#r0', 0, 20);
    await commands.pointerUp();
    expect(row('r0').getAnimations()).toEqual([]);
  });

  it('should start nothing without a landing composed', async () => {
    const list = makeList(3);

    basicSortable(list, { onReorder: () => ReorderResolution.reject('no') });
    await grab('#r0', 0, 45);
    await commands.pointerUp();
    expect(row('r0').getAnimations()).toEqual([]);
  });

  it('should report a landing that cannot run, and let the outcome stand', async () => {
    const list = makeList(3);
    const outcomes: unknown[] = [];

    const lifter = new Lifter(window);

    managed(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate(drag) {
        const lift = lifter.acquire(drag);

        return {
          move: () => {
            lift.translate(drag.x - drag.originX, drag.y - drag.originY);
          },
          settle() {
            lift.land(0, 0, landing({ duration: -5 }));
          },
          end(outcome) {
            outcomes.push(outcome);
          },
        };
      },
    }).use(() => lifter.cancelLanding());
    await dragAndDrop('#r1', 30);
    expect(outcomes).toEqual([{ type: 'skipped' }]);
    expect(faultMessages()).toHaveLength(1);
  });

  it('should keep the landing through a press that never activates, and cancel at the next activation', async () => {
    const list = makeList(4);

    basicSortable(list, {
      ...rejecting,
      landing: landing({ duration: 5000 }),
    });
    await dragAndDrop('#r0', 90);

    const running = (): number => row('r0').getAnimations().length;

    expect(running()).toBeGreaterThan(0);

    const { x, y } = centerOf('#r3');

    await commands.pointerMove(x, y);
    await commands.pointerDown();
    await commands.pointerUp();
    expect(running()).toBeGreaterThan(0);
    await grab('#r2');
    expect(running()).toBe(0);
    await commands.keyPress('Escape');
  });

  it.each([
    ['static siblings', ''],
    ['relative siblings', 'position:relative'],
    ['z-index siblings', 'position:relative;z-index:5'],
  ])('should stay above %s for the whole flight', async (_name, css) => {
    const list = makeList(4);

    for (const each of rowsOf(list)) {
      each.style.cssText += `;background:#ccd;${css}`;
    }

    basicSortable(list, rejecting);
    await grab('#r0', 0, 90);
    await commands.pointerUp();
    await frames(5);
    expect(row('r0').getAnimations().length).toBeGreaterThan(0);
    expect(topAtCenter(row('r0'))).toBe(row('r0'));
  });

  it('should keep an item with its own z-index on top, in every engine', async () => {
    const list = makeList(4);

    for (const each of rowsOf(list)) {
      each.style.cssText += ';background:#ccd;position:relative;z-index:5';
    }

    basicSortable(list, rejecting);
    await grab('#r0', 0, 90);
    await commands.pointerUp();
    await frames(5);
    expect(topAtCenter(row('r0'))).toBe(row('r0'));
  });

  it('should keep an absolutely positioned item on top', async () => {
    const list = makeList(4, document.body, 'position:relative;height:160px');

    rowsOf(list).forEach((each, index) => {
      each.style.cssText += `;background:#ccd;position:absolute;left:0;right:0;top:${index * 40}px;z-index:${index}`;
    });
    basicSortable(list, {
      ...rejecting,
      onReorder: () => ReorderResolution.reject('no'),
    });

    await grab('#r0', 0, 60);
    await commands.pointerUp();
    await frames(5);
    expect(topAtCenter(row('r0'))).toBe(row('r0'));
  });

  it('should leave no inline style from elevation', async () => {
    const list = makeList(3);

    basicSortable(list, {
      ...rejecting,
      landing: landing({ duration: 100 }),
    });

    const before = row('r0').getAttribute('style');

    await grab('#r0', 0, 45);
    await commands.pointerUp();
    expect(row('r0').getAttribute('style')).toBe(before);
    await finished(row('r0'));
    expect(row('r0').getAttribute('style')).toBe(before);
    expect(getComputedStyle(row('r0')).position).toBe('static');
    expect(getComputedStyle(row('r0')).zIndex).toBe('auto');
  });

  it('should start no animation when no landing is composed', async () => {
    const box = document.createElement('div');

    box.style.cssText =
      'position:absolute;left:20px;top:20px;width:40px;height:40px;background:#ccd;touch-action:none;user-select:none';
    document.body.append(box);

    const controller = freeDrag(box, {
      onDrop: () => FreeDragResolution.reject(),
    });

    onCleanup(() => controller.requestDestroy());
    await grab(box, 60, 40);
    await commands.pointerUp();
    expect(box.getAnimations()).toEqual([]);
    expect(centerOf(box).x).toBeCloseTo(40, 0);
  });

  it.runIf(canEmulateReducedMotion)(
    'should give a landing that `landing()` starts zero duration with reduced motion',
    async () => {
      await commands.emulateReducedMotion(true);

      const list = makeList(3);
      const durations: unknown[] = [];

      const lifter = new Lifter(window);

      managed(list, {
        admit: (event) => ({ item: targetOf(event) }),
        activate(drag) {
          const lift = lifter.acquire(drag);

          return {
            move: () => {
              lift.translate(drag.x - drag.originX, drag.y - drag.originY);
            },
            settle() {
              lift.land(lift.rect.x, lift.rect.y, landing());
            },
          };
        },
      }).use(() => lifter.cancelLanding());

      // oxlint-disable-next-line typescript/unbound-method -- the native method, restored afterwards and called with `.call`
      const { animate: nativeAnimate } = Element.prototype;

      Element.prototype.animate = function animate(keyframes, options) {
        durations.push((options as KeyframeAnimationOptions).duration);
        return nativeAnimate.call(this, keyframes, options);
      };

      try {
        await grab('#r0', 0, 45);
        await release();
      } finally {
        Element.prototype.animate = nativeAnimate;
      }

      expect(durations).toEqual([0]);
    },
  );

  it.runIf(canEmulateReducedMotion)(
    'should call a duration function with reduced motion, and still land at once',
    async () => {
      await commands.emulateReducedMotion(true);

      const list = makeList(3);
      let calls = 0;

      basicSortable(list, {
        landing: landing({
          duration() {
            calls += 1;
            return 400;
          },
        }),
        onReorder: () => ReorderResolution.reject('no'),
      });
      await grab('#r0', 0, 45);
      await release();
      expect(calls).toBe(1);
      expect(row('r0').getAnimations()).toEqual([]);
    },
  );

  it('should land an accepted drop at its new slot', async () => {
    const list = makeList(4);
    const seen: number[] = [];

    basicSortable(list, {
      landing: landing({
        duration(context) {
          seen.push(context.toY);
          return 100;
        },
      }),
    });
    await grab('#r0', 20, 90);
    await commands.pointerUp();
    expect(seen).toEqual([80]);
    expect(row('r0').getAnimations().length).toBeGreaterThan(0);
    await finished(row('r0'));
    expect(row('r0').getBoundingClientRect().top).toBeCloseTo(80, 0);
  });

  it('should skip a landing with no report when the consumer unmounted the item, and stay usable (#200)', async () => {
    const list = makeList(4);
    const outcomes: string[] = [];

    basicSortable(list, {
      landing: landing({ duration: 100 }),
      onReorder({ item }) {
        item.remove();
        return ReorderResolution.accept();
      },
      onEnd(result) {
        outcomes.push(result.type);
      },
    });
    await grab('#r0', 0, 60);
    await release();
    expect(outcomes).toEqual(['accepted']);
    expect(faultMessages()).toEqual([]);
    expect(list.querySelector('[data-drag-placeholder]')).toBeNull();
    await grab('#r1', 0, 45);
    await release();
    expect(outcomes).toEqual(['accepted', 'accepted']);
  });

  it('should keep timing a custom landing named', async () => {
    const list = makeList(3);

    const lifter = new Lifter(window);

    managed(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate(drag) {
        const lift = lifter.acquire(drag);

        return {
          move: () => {
            lift.translate(drag.x - drag.originX, drag.y - drag.originY);
          },
          settle() {
            lift.land(
              lift.rect.x,
              lift.rect.y,
              landing({ duration: 321, easing: 'linear' }),
            );
          },
        };
      },
    }).use(() => lifter.cancelLanding());
    await grab('#r0', 0, 45);
    await commands.pointerUp();

    const [flight] = row('r0').getAnimations();
    const timing = flight!.effect!.getTiming();

    expect(timing.duration).toBe(321);
    expect(timing.easing).toBe('linear');
  });

  it('should keep the timing values returned at the land call when the timing reuses its object', async () => {
    const list = makeList(3);
    const lifter = new Lifter(window);
    const reused = { duration: 321, easing: 'linear' };
    const timing = (): typeof reused => reused;

    managed(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate(drag) {
        const lift = lifter.acquire(drag);
        // Added after the lift's, so it runs before the lift's release.
        drag.use(() => {
          reused.duration = 4321;
          reused.easing = 'ease-in';
        });
        return {
          move: () => {
            lift.translate(drag.x - drag.originX, drag.y - drag.originY);
          },
          settle() {
            lift.land(lift.rect.x, lift.rect.y, { ...landing(), timing });
          },
        };
      },
    }).use(() => lifter.cancelLanding());
    await grab('#r0', 0, 45);
    await commands.pointerUp();

    const [flight] = row('r0').getAnimations();
    const flightTiming = flight!.effect!.getTiming();

    expect([flightTiming.duration, flightTiming.easing]).toEqual([
      321,
      'linear',
    ]);
  });

  it('should start a named landing when releasing the top layer throws, and let the outcome stand', async () => {
    const list = makeList(3);
    const hidden = new Error('hide');
    const ended: Array<{ outcome: unknown; animations: number }> = [];
    const lifter = new Lifter(window);

    row('r0').hidePopover = () => {
      throw hidden;
    };
    managed(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate(drag) {
        const lift = lifter.acquire(drag);

        return {
          move: () => {
            lift.translate(drag.x - drag.originX, drag.y - drag.originY);
          },
          settle() {
            lift.land(lift.rect.x, lift.rect.y, landing({ duration: 5000 }));
          },
          end(outcome) {
            ended.push({
              outcome,
              animations: row('r0').getAnimations().length,
            });
          },
        };
      },
    }).use(() => lifter.cancelLanding());
    await grab('#r0', 0, 45);
    await release();
    expect(faults.map((fault) => fault.cause)).toEqual([hidden]);
    expect(ended).toEqual([{ outcome: { type: 'skipped' }, animations: 2 }]);
  });
});

/** A rejecting free drag whose landing barely moves before the assertion. */
function mountRejectingFreeDrag(
  parent: HTMLElement,
  config: Partial<FreeDragConfig> = {},
): { box: HTMLElement; controller: FreeDragController } {
  const box = document.createElement('div');

  box.style.cssText =
    'position:absolute;left:40px;top:40px;width:50px;height:50px;background:#ccd;touch-action:none;user-select:none';
  parent.append(box);

  const controller = freeDrag(box, {
    landing: landing({ duration: 100_000, easing: 'linear' }),
    onDrop: () => FreeDragResolution.reject('no'),
    ...config,
  });

  onCleanup(() => controller.requestDestroy());
  return { box, controller };
}

/** The visual's top-left just before and just after the release. */
async function aroundRelease(
  box: HTMLElement,
): Promise<{ before: DOMRect; after: DOMRect }> {
  const before = box.getBoundingClientRect();

  await commands.pointerUp();
  expect(box.getAnimations().length).toBeGreaterThan(0);
  return { before, after: box.getBoundingClientRect() };
}

describe('drag:DRI-13 free-drag landing origin', () => {
  it('should start the landing from the axis-locked position, not the pointer', async () => {
    const { box } = mountRejectingFreeDrag(document.body, { axis: 'x' });

    await grab(box, 60, 40);

    const { before, after } = await aroundRelease(box);

    expect(after.left).toBeCloseTo(before.left, 0);
    expect(after.top).toBeCloseTo(before.top, 0);
  });

  it('should start the landing from the clamped position, not the pointer', async () => {
    const arena = document.createElement('div');

    arena.style.cssText = 'position:relative;width:300px;height:200px';
    document.body.append(arena);

    const { box } = mountRejectingFreeDrag(arena, { bounds: bounds(arena) });

    await grab(box, 800, 600);

    const { before, after } = await aroundRelease(box);

    expect(after.left).toBeCloseTo(before.left, 0);
    expect(after.top).toBeCloseTo(before.top, 0);
  });

  it('should start the landing from the moveTo position, not the pointer', async () => {
    const { box, controller } = mountRejectingFreeDrag(document.body);

    await grab(box, 60, 40);
    controller.moveTo({ x: 200, y: 150 });

    const { after } = await aroundRelease(box);

    expect(after.left).toBeCloseTo(200, 0);
    expect(after.top).toBeCloseTo(150, 0);
  });
});

describe('drag:DRI-13 sortable landing after the commit', () => {
  /** A sortable whose landing records its target, committed by `commit`. */
  function mountCommitting(
    list: HTMLElement,
    commit: (item: HTMLElement, desired: HTMLElement[]) => void,
  ): number[] {
    const targets: number[] = [];

    basicSortable(list, {
      landing: landing({
        duration(context) {
          targets.push(context.toY);
          return 100;
        },
      }),
      onReorder({ item, next }) {
        const desired = rowsOf(list).filter((each) => each !== item);

        desired.splice(next ? desired.indexOf(next) : desired.length, 0, item);
        commit(item, desired);
        return ReorderResolution.accept();
      },
    });
    return targets;
  }

  const placeholderIndex = (list: HTMLElement): number =>
    [...list.children].findIndex((each) =>
      each.hasAttribute('data-drag-placeholder'),
    );

  it('should land on the final rect when an append loop leaves the placeholder at the head', async () => {
    const list = makeList(4);
    let left = -1;
    const targets = mountCommitting(list, (_item, desired) => {
      for (const each of desired) {
        list.append(each);
      }

      left = placeholderIndex(list);
    });

    await grab('#r0', 0, 90);
    await commands.pointerUp();
    await finished(row('r0'));
    // The grab rect's top is 0, so the target is the final top.
    expect({
      left,
      targets,
      final: row('r0').getBoundingClientRect().top,
    }).toEqual({ left: 0, targets: [80], final: 80 });
  });

  it('should land on the final rect when a morphdom-style patch strands the placeholder at the tail', async () => {
    const list = makeList(4);
    let left = -1;
    const targets = mountCommitting(list, (item, desired) => {
      const at = desired.indexOf(item);

      for (const each of desired) {
        if (each !== item) {
          each.remove();
        }
      }

      item.before(...desired.slice(0, at));
      item.after(...desired.slice(at + 1));
      left = placeholderIndex(list);
    });

    await grab('#r0', 0, 90);
    await commands.pointerUp();
    await finished(row('r0'));
    expect({
      left,
      targets,
      final: row('r0').getBoundingClientRect().top,
    }).toEqual({ left: 4, targets: [80], final: 80 });
  });

  it('should skip the landing with no report when the commit moves the item to another container, and let the outcome stand (#200)', async () => {
    const list = makeList(4);
    const other = document.createElement('div');
    const outcomes: string[] = [];

    document.body.append(other);
    basicSortable(list, {
      landing: landing({ duration: 1000 }),
      onReorder({ item }) {
        other.append(item);
        return ReorderResolution.accept();
      },
      onEnd(result) {
        outcomes.push(result.type);
      },
    });
    await grab('#r0', 0, 90);
    await commands.pointerUp();
    // Within the 1000 ms that a landing of the item would still be running.
    await frames();
    expect({
      outcomes,
      faults: faultMessages(),
      animations: row('r0').getAnimations().length,
      parent: row('r0').parentElement,
    }).toEqual({
      outcomes: ['accepted'],
      faults: [],
      animations: 0,
      parent: other,
    });
  });

  it.each([
    ['accepted', () => ReorderResolution.accept()],
    ['rejected', () => ReorderResolution.reject('no')],
  ] as const)(
    'should skip the landing with no report when the commit moves the item to another container and removes the placeholder, %s (#200)',
    async (outcome, verdict) => {
      const list = makeList(4);
      const other = document.createElement('div');
      const outcomes: string[] = [];

      document.body.append(other);
      basicSortable(list, {
        landing: landing({ duration: 1000 }),
        onReorder({ item }) {
          other.append(item);
          list.querySelector('[data-drag-placeholder]')!.remove();
          return verdict();
        },
        onEnd(result) {
          outcomes.push(result.type);
        },
      });
      await grab('#r0', 0, 60);
      await release();

      expect({
        outcomes,
        faults: faultMessages(),
        animations: row('r0').getAnimations().length,
      }).toEqual({ outcomes: [outcome], faults: [], animations: 0 });
    },
  );

  it.each([
    ['accepted', () => ReorderResolution.accept()],
    ['rejected', () => ReorderResolution.reject('no')],
  ] as const)(
    'should skip the landing with no report when the commit removes the placeholder and the item stays, %s (#200)',
    async (outcome, verdict) => {
      const list = makeList(4);
      const outcomes: string[] = [];

      basicSortable(list, {
        landing: landing({ duration: 1000 }),
        onReorder() {
          list.querySelector('[data-drag-placeholder]')!.remove();
          return verdict();
        },
        onEnd(result) {
          outcomes.push(result.type);
        },
      });
      await grab('#r0', 0, 60);
      await release();

      // Within the 1000 ms that a landing of the item would still be running.
      expect({
        outcomes,
        faults: faultMessages(),
        parent: row('r0').parentElement,
        animations: row('r0').getAnimations().length,
      }).toEqual({
        outcomes: [outcome],
        faults: [],
        parent: list,
        animations: 0,
      });
    },
  );

  it('should skip the home landing with no report when the consumer removes the item and rejects (#200)', async () => {
    const list = makeList(4);
    const outcomes: string[] = [];

    basicSortable(list, {
      landing: landing({ duration: 100 }),
      onReorder({ item }) {
        item.remove();
        return ReorderResolution.reject('gone');
      },
      onEnd(result) {
        outcomes.push(result.type);
      },
    });
    await grab('#r0', 0, 60);
    await release();

    expect([outcomes, faultMessages()]).toEqual([['rejected'], []]);
  });

  // The home gap's neighbor that the placeholder is moved against: the row
  // after the item's place, or the row before it for the last item.
  const neighbors = [
    ['removes the row before the last item', 'r3', -60, 'r2', false],
    ['removes the row after the first item', 'r0', 60, 'r1', false],
    [
      'moves the row after the first item to another list',
      'r0',
      60,
      'r1',
      true,
    ],
  ] as const;

  it.each(neighbors)(
    'should skip the home landing with no report when the consumer %s and rejects (#632)',
    async (_name, dragged, dy, neighbor, moved) => {
      const list = makeList(4);
      const other = document.createElement('div');
      const outcomes: string[] = [];

      document.body.append(other);
      basicSortable(list, {
        landing: landing({ duration: 1000 }),
        onReorder() {
          if (moved) {
            other.append(row(neighbor));
          } else {
            row(neighbor).remove();
          }

          return ReorderResolution.reject('no');
        },
        onEnd(result) {
          outcomes.push(result.type);
        },
      });
      await grab(`#${dragged}`, 0, dy);
      await release();

      // Within the 1000 ms that a landing of the item would still be running.
      expect({
        outcomes,
        faults: faultMessages(),
        animations: row(dragged).getAnimations().length,
      }).toEqual({ outcomes: ['rejected'], faults: [], animations: 0 });
    },
  );

  // The row before a middle item's home gap isn't the neighbor that the
  // placeholder is moved against, so the gap keeps its place.
  it('should run the home landing with no report when the consumer removes the row before a middle item and rejects (#632)', async () => {
    const list = makeList(4);
    const outcomes: string[] = [];

    basicSortable(list, {
      landing: landing({ duration: 1000 }),
      onReorder() {
        row('r0').remove();
        return ReorderResolution.reject('no');
      },
      onEnd(result) {
        outcomes.push(result.type);
      },
    });
    await grab('#r1', 0, 60);
    await release();

    // Within the 1000 ms that the landing of the item runs.
    expect({
      outcomes,
      faults: faultMessages(),
      lands: row('r1').getAnimations().length > 0,
    }).toEqual({ outcomes: ['rejected'], faults: [], lands: true });
  });

  it.each(neighbors)(
    'should skip the home landing with no report when the consumer %s and the verdict is canceled (#632)',
    async (_name, dragged, dy, neighbor, moved) => {
      const list = makeList(4);
      const other = document.createElement('div');
      const outcomes: string[] = [];

      document.body.append(other);
      const controller = basicSortable(list, {
        landing: landing({ duration: 1000 }),
        onReorder() {
          if (moved) {
            other.append(row(neighbor));
          } else {
            row(neighbor).remove();
          }

          return new Promise<never>(() => {});
        },
        onEnd(result) {
          outcomes.push(result.type);
        },
      });
      await grab(`#${dragged}`, 0, dy);
      await release();
      controller.requestCancel();
      await frames();

      expect({
        outcomes,
        faults: faultMessages(),
        animations: row(dragged).getAnimations().length,
      }).toEqual({ outcomes: ['canceled'], faults: [], animations: 0 });
    },
  );

  it('should skip the home landing with no report when a cancel is requested after the root left the document (#200)', async () => {
    const list = makeList(4);
    const outcomes: string[] = [];
    const controller = basicSortable(list, {
      landing: landing({ duration: 100 }),
      onEnd(result) {
        outcomes.push(result.type);
      },
    });
    await grab('#r0', 0, 60);

    list.remove();
    controller.requestCancel();
    await frames();

    expect([outcomes, faultMessages()]).toEqual([['canceled'], []]);
  });
});

describe("drag:DRI-13 sortable landing of a drop on the item's own gap", () => {
  type Path = ReadonlyArray<readonly [number, number]>;

  const PATHS: ReadonlyArray<readonly [string, Path]> = [
    [
      'sideways',
      [
        [30, 0],
        [60, 0],
      ],
    ],
    [
      'into another slot and back',
      [
        [0, 30],
        [0, 90],
        [0, 4],
      ],
    ],
    [
      'within its slot',
      [
        [0, 10],
        [6, 14],
      ],
    ],
  ];
  const LONG = 100_000;
  const VARIANTS: ReadonlyArray<
    readonly [string, Partial<Parameters<typeof basicSortable>[1]>]
  > = [
    ['y()', {}],
    [
      'y() with a displacement',
      {
        displacement: layoutAnimation({
          timing: () => ({ duration: LONG, easing: 'linear' }),
        }),
      },
    ],
    ['xy()', { axis: xy() }],
  ];

  const topLeft = (element: HTMLElement): string => {
    const { left, top } = element.getBoundingClientRect();
    return `${Math.round(left)},${Math.round(top)}`;
  };
  const flights = (element: HTMLElement): number =>
    element
      .getAnimations()
      .filter(
        (animation) => (animation.effect as KeyframeEffect).composite === 'add',
      ).length;

  for (const [variant, extra] of VARIANTS) {
    for (const [name, path] of PATHS) {
      it(`should land home from the drop position after a drag ${name}, with ${variant}`, async () => {
        const list = makeList(4);
        let asked = 0;

        basicSortable(list, {
          ...extra,
          landing: landing({ duration: LONG, easing: 'linear' }),
          onReorder() {
            asked += 1;
            return ReorderResolution.accept();
          },
        });

        const item = row('r1');
        const home = topLeft(item);
        const { left, top } = item.getBoundingClientRect();
        const x = left + 20;
        const y = top + 20;

        await commands.pointerMove(x, y);
        await commands.pointerDown();

        for (const [dx, dy] of path) {
          // oxlint-disable-next-line no-await-in-loop -- one move at a time
          await commands.pointerMove(x + dx, y + dy, 3);
          // oxlint-disable-next-line no-await-in-loop -- one move at a time
          await frames();
        }

        const dropped = topLeft(item);

        await commands.pointerUp();

        expect({
          dropped: dropped === home,
          released: topLeft(item),
          flights: flights(item),
        }).toEqual({ dropped: false, released: dropped, flights: 1 });
        expect([asked, log]).toEqual([0, ['start', 'end:noop']]);

        for (const animation of item.getAnimations()) {
          animation.finish();
        }

        expect(topLeft(item)).toBe(home);
      });
    }
  }

  it('should land a command on its own gap at the rebased home', async () => {
    const list = makeList(3);
    let asked = 0;

    for (const element of rowsOf(list)) {
      element.tabIndex = 0;
    }

    const controller = basicSortable(list, {
      landing: landing({ duration: LONG, easing: 'linear' }),
      onStart(_, kind) {
        log.push(`start:${kind}`);
        // r1 goes before r0, so r0's ArrowDown gap is its own gap.
        list.insertBefore(row('r1'), row('r0'));
        controller.invalidate();
      },
      onReorder() {
        asked += 1;
        return ReorderResolution.accept();
      },
    });
    const item = row('r0');
    const before = item.getBoundingClientRect().top;

    item.focus();
    await commands.keyPress('ArrowDown');

    expect([asked, log]).toEqual([0, ['start:command', 'end:noop']]);
    expect(flights(item)).toBe(1);
    expect(Math.abs(item.getBoundingClientRect().top - before)).toBeLessThan(1);

    for (const animation of item.getAnimations()) {
      animation.finish();
    }

    expect(item.getBoundingClientRect().top).toBeCloseTo(
      row('r1').getBoundingClientRect().bottom,
      0,
    );
  });

  it('should still skip the landing for a fault', async () => {
    const list = makeList(4);

    basicSortable(list, {
      landing: landing({ duration: LONG, easing: 'linear' }),
      onReorder() {
        throw new Error('thrown');
      },
    });
    await grab('#r0', 0, 90);
    await commands.pointerUp();

    expect(flights(row('r0'))).toBe(0);
    expect([log, faults.length]).toEqual([['start', 'end:canceled'], 1]);
  });
});

describe('drag:DRI-13 sortable landing of an item that left the collection and stays in its list (#276)', () => {
  // Each duration tells its animations apart: a displacement's row moves and
  // the drop's flight.
  const DISPLACEMENT = 3_600_000;
  const LANDING = 100_000;
  const AXES = [
    ['y()', y],
    ['xy()', xy],
  ] as const;
  // r1 goes down past r2 and r3, and r3 up past r2.
  const ITEMS = [
    ['r1', 90],
    ['r3', -70],
  ] as const;

  const finishAll = (list: HTMLElement, duration: number): void => {
    for (const element of rowsOf(list)) {
      for (const animation of element.getAnimations()) {
        if (animation.effect!.getTiming().duration === duration) {
          animation.finish();
        }
      }
    }
  };
  const tops = (list: HTMLElement): string =>
    rowsOf(list)
      .map(
        (element) =>
          `${element.id}:${Math.round(element.getBoundingClientRect().top)}`,
      )
      .join(' ');

  for (const [axisName, axis] of AXES) {
    for (const displaced of [false, true]) {
      for (const [id, dy] of ITEMS) {
        it(`should land ${id} at its own place from where it was drawn, with ${axisName}${displaced ? ' and a displacement' : ''}`, async () => {
          let present = true;
          const list = makeList(
            5,
            document.body,
            'position:absolute;top:0;left:0;',
          );

          for (const element of rowsOf(list)) {
            element.style.width = '100px';
            element.textContent = '';
          }

          const controller = basicSortable(list, {
            axis: axis(),
            ...(displaced
              ? {
                  displacement: layoutAnimation({
                    timing: () => ({
                      duration: DISPLACEMENT,
                      easing: 'linear',
                    }),
                  }),
                }
              : {}),
            landing: landing({ duration: LANDING, easing: 'linear' }),
            items: () =>
              rowsOf(list).filter((element) => present || element.id !== id),
          });
          const item = row(id);
          const { left, top } = item.getBoundingClientRect();

          await commands.pointerMove(left + 20, top + 10);
          await commands.pointerDown();
          await commands.pointerMove(left + 20, top + 22, 2);
          await frames();
          await commands.pointerMove(left + 20, top + 10 + dy, 2);
          await frames(3);
          finishAll(list, DISPLACEMENT);

          const drawn = item.getBoundingClientRect().top;

          present = false;
          controller.invalidate();

          // The first frame after the cancel draws the visual where it was.
          expect(item.getBoundingClientRect().top).toBeCloseTo(drawn, 0);
          expect([log, faultMessages()]).toEqual([
            ['start', 'end:canceled'],
            [],
          ]);

          finishAll(list, DISPLACEMENT);
          finishAll(list, LANDING);

          expect(tops(list)).toBe('r0:0 r1:40 r2:80 r3:120 r4:160');
        });
      }
    }
  }
});
