/**
 * `drag:DRD-77`, `drag:DRI-8`, `drag:DRI-9` and `drag:DRI-10`: `requestStep` and
 * `use` take a function and call it with no receiver. Steps coalesce by identity,
 * and every `use` call is its own entry.
 */
import { describe, expect, it, vi } from 'vitest';
import type { BehaviorOperation, Drag } from '../src/draggable.ts';
import { Lifter } from '../src/lift.ts';
import type { InsertionGeometry } from '../src/sortable/axis.ts';
import { layoutAnimation } from '../src/sortable/layout-animation.ts';
import { y } from '../src/sortable/y.ts';
import {
  basicSortable,
  dragAndDrop,
  faultMessages,
  grab,
  log,
  makeList,
  managed,
  onCleanup,
  release,
  targetOf,
} from './support/harness.ts';

/** An operation that names its item. */
interface Named extends BehaviorOperation {
  readonly item: HTMLElement;
}

/** One object per name, whose step is one function for its lifetime. */
class Recorder {
  readonly name: string;
  readonly seen: Array<string | null> = [];

  constructor(name: string) {
    this.name = name;
  }

  request(drag: Pick<Drag<Named>, 'requestStep'>): void {
    drag.requestStep(this.#record);
  }

  readonly #record = (operation: Named | null): void => {
    this.seen.push(operation ? operation.item.id : null);
    log.push(this.name);
  };
}

describe('drag:DRI-8 steps', () => {
  it('should run each step once, in request order', async () => {
    const list = makeList(2);
    const a = new Recorder('a');
    const b = new Recorder('b');

    managed<undefined, unknown, Named>(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate: (drag) => ({
        item: drag.item,
        start() {
          a.request(drag);
          b.request(drag);
          a.request(drag);
          b.request(drag);
          log.push('start finished');
        },
      }),
    });

    await grab('#r0');
    expect(log).toEqual(['start finished', 'a', 'b']);
    expect(a.seen).toEqual(['r0']);
    expect(b.seen).toEqual(['r0']);
    await release();
  });

  it('should call a step requested while idle at once', () => {
    const list = makeList(1);
    const a = new Recorder('a');
    const panel = managed<undefined, unknown, Named>(list, {
      admit: () => null,
      activate: () => null,
    });

    a.request(panel);
    expect(a.seen).toEqual([null]);
  });

  it('should call a step with no receiver, idle or from the list', async () => {
    const list = makeList(2);
    const receivers: unknown[] = [];

    function record(this: unknown): void {
      receivers.push(this);
    }

    const panel = managed(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate: (drag) => ({
        start() {
          drag.requestStep(record);
          drag.requestStep(record);
        },
      }),
    });

    panel.requestStep(record);
    await grab('#r0');
    expect(receivers).toEqual([undefined, undefined]);
    await release();
  });

  it('should run a step again when it requests itself, and coalesce a waiting one', async () => {
    const list = makeList(2);
    const other = new Recorder('other');

    /** Requests itself until `left` runs out, and `other` on every run. */
    class Looper {
      readonly drag: Drag<Named>;
      left = 2;

      constructor(drag: Drag<Named>) {
        this.drag = drag;
      }

      request(): void {
        this.drag.requestStep(this.#step);
      }

      readonly #step = (): void => {
        log.push(`loop:${this.left}`);
        this.left -= 1;

        if (this.left > 0) {
          this.request();
        }

        other.request(this.drag);
      };
    }

    managed<undefined, unknown, Named>(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate: (drag) => ({
        item: drag.item,
        start() {
          new Looper(drag).request();
        },
      }),
    });

    await grab('#r0');
    // The running step is off the list, so its own request queues it again,
    // ahead of the `other` it requests next. The second run finds `other` still
    // waiting, so `other` runs once.
    expect(log).toEqual(['loop:2', 'loop:1', 'other']);
    await release();
  });

  it('should keep precedence: destruction before steps, steps before the decision', async () => {
    const list = makeList(2);
    const a = new Recorder('a');
    const b = new Recorder('b');
    const panel = managed<undefined, unknown, Named>(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate: (drag) => ({
        item: drag.item,
        start() {
          panel.requestCancel('decided');
          a.request(drag);
        },
        settle() {
          log.push('settle');
        },
      }),
    });

    await grab('#r0');
    // The step runs before the decision is applied, and receives null behind it.
    expect(log).toEqual(['a', 'settle']);
    expect(a.seen).toEqual([null]);
    await release();

    log.length = 0;
    await grab('#r1');
    panel.requestStep(() => {
      b.request(panel);
      void panel.requestDestroy();
    });
    // Destruction outranks the waiting step, and teardown drops it.
    expect(b.seen).toEqual([]);
    b.request(panel);
    expect(b.seen).toEqual([]);
  });

  it('should scope a step to its operation', async () => {
    const list = makeList(3);
    const a = new Recorder('a');
    const kept: Array<Drag<Named>> = [];

    managed<undefined, unknown, Named>(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate(drag) {
        kept.push(drag);
        return { item: drag.item };
      },
    });

    await dragAndDrop('#r0', 40);
    a.request(kept[0]!);
    expect(a.seen).toEqual([]);
    await grab('#r2');
    a.request(kept[0]!);
    expect(a.seen).toEqual([]);
    a.request(kept[1]!);
    expect(a.seen).toEqual(['r2']);
    await release();
  });

  it('should report a throw from a step as a fault', () => {
    const panel = managed(makeList(1), {
      admit: () => null,
      activate: () => null,
    });

    panel.requestStep(() => {
      throw new Error('from a step');
    });
    expect(faultMessages()).toEqual(['from a step']);
  });
});

/**
 * Records each call under a name, with the outcome of the operation in `drag`
 * when it has one.
 */
class Cleanup {
  readonly name: string;
  drag: Drag | null = null;

  constructor(name: string) {
    this.name = name;
  }

  readonly dispose = (): void => {
    log.push(
      this.drag ? `${this.name}:${this.drag.outcome?.type ?? null}` : this.name,
    );
  };
}

describe('drag:DRI-9 operation cleanup', () => {
  it('should run operation cleanup last in first out, once per call', async () => {
    const list = makeList(2);
    const a = new Cleanup('a');
    const b = new Cleanup('b');

    managed(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate(drag) {
        a.drag = drag;
        b.drag = drag;
        drag.use(a.dispose);
        drag.use(() => {
          log.push('free');
        });
        drag.use(b.dispose);
        // Not coalesced: every registration runs.
        drag.use(a.dispose);
        return {};
      },
    });

    await dragAndDrop('#r0', 40);
    expect(log).toEqual(['a:skipped', 'b:skipped', 'free', 'a:skipped']);
  });

  it('should continue the walk past a throwing disposer', async () => {
    const list = makeList(2);
    const a = new Cleanup('a');
    const receivers: unknown[] = [];

    function thrower(this: unknown): void {
      receivers.push(this);
      throw new Error('from a disposer');
    }

    managed(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate(drag) {
        a.drag = drag;
        drag.use(a.dispose);
        drag.use(thrower);
        return {};
      },
    });

    await dragAndDrop('#r0', 40);
    expect(faultMessages()).toEqual(['from a disposer']);
    expect(log).toEqual(['a:skipped']);
    expect(receivers).toEqual([undefined]);
  });

  it('should run a late disposer at once, inside the walk that adds it', async () => {
    const list = makeList(2);
    const late = new Cleanup('late');
    let kept: Drag | null = null;

    managed(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate(drag) {
        kept = drag;
        late.drag = drag;
        drag.use(() => {
          log.push('first registered');
        });
        drag.use(() => {
          log.push('adder before');
          drag.use(late.dispose);
          log.push('adder after');
        });
        return {};
      },
    });

    await dragAndDrop('#r0', 40);
    expect(log).toEqual([
      'adder before',
      'late:skipped',
      'adder after',
      'first registered',
    ]);
    log.length = 0;
    kept!.use(late.dispose);
    expect(log).toEqual(['late:skipped']);
  });

  it('should call a late disposer with no receiver', async () => {
    const list = makeList(2);
    const receivers: unknown[] = [];
    let kept: Drag | null = null;

    function record(this: unknown): void {
      receivers.push(this);
    }

    managed(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate(drag) {
        kept = drag;
        return {};
      },
    });

    await dragAndDrop('#r0', 40);
    kept!.use(record);
    expect(receivers).toEqual([undefined]);
  });
});

describe('drag:DRI-10 controller cleanup', () => {
  it('should run controller cleanup last in first out at teardown, once per call, and a late one at once', async () => {
    const list = makeList(1);
    const a = new Cleanup('a');
    const b = new Cleanup('b');
    const c = new Cleanup('c');
    const panel = managed(list, { admit: () => null, activate: () => null });

    panel.use(a.dispose);
    panel.use(() => {
      log.push('adder before');
      panel.use(b.dispose);
      log.push('adder after');
    });
    panel.use(c.dispose);
    panel.use(a.dispose);
    await panel.requestDestroy();
    // A controller's disposer receives nothing.
    expect(log).toEqual(['a', 'c', 'adder before', 'b', 'adder after', 'a']);
    log.length = 0;
    panel.use(b.dispose);
    expect(log).toEqual(['b']);
  });

  it('should continue the teardown walk past a throwing disposer, and call each with no receiver', async () => {
    const list = makeList(1);
    const a = new Cleanup('a');
    const receivers: unknown[] = [];

    function thrower(this: unknown): void {
      receivers.push(this);
      throw new Error('from a disposer');
    }

    const panel = managed(list, { admit: () => null, activate: () => null });

    panel.use(a.dispose);
    panel.use(thrower);
    await panel.requestDestroy();
    expect(faultMessages()).toEqual(['from a disposer']);
    expect(log).toEqual(['a']);
    expect(receivers).toEqual([undefined]);
  });

  it('should call a late controller disposer with no receiver', async () => {
    const list = makeList(1);
    const receivers: unknown[] = [];

    function record(this: unknown): void {
      receivers.push(this);
    }

    const panel = managed(list, { admit: () => null, activate: () => null });

    await panel.requestDestroy();
    panel.use(record);
    expect(receivers).toEqual([undefined]);
  });

  it('should cancel the landing before it retires the sink at destruction', async () => {
    const list = makeList(4);
    const sink = layoutAnimation()();
    const cancelLanding = vi
      .spyOn(Lifter.prototype, 'cancelLanding')
      .mockImplementation(() => {
        log.push('cancelLanding');
      });
    const retire = vi.spyOn(sink, 'retire').mockImplementation(() => {
      log.push('retire');
    });

    onCleanup(() => {
      cancelLanding.mockRestore();
      retire.mockRestore();
    });

    const controller = basicSortable(list, { displacement: () => sink });

    await controller.requestDestroy();
    expect(log).toEqual(['cancelLanding', 'retire']);
  });

  it('should leave a step requested from a disposer during teardown unrun', async () => {
    const list = makeList(1);
    const panel = managed(list, { admit: () => null, activate: () => null });

    panel.use(() => {
      panel.requestStep(() => {
        log.push('step');
      });
    });
    await panel.requestDestroy();
    expect(log).toEqual([]);
  });
});

describe('drag:DRD-77 property 6: members of a third party are called on their objects', () => {
  it('should call the axis and the sink on themselves', async () => {
    const list = makeList(4);
    const install = layoutAnimation();
    const geometry = y()();
    const sink = install();
    const invalidate = vi.spyOn(geometry, 'invalidate');
    const retire = vi.spyOn(geometry, 'retire');
    const retireSink = vi.spyOn(sink, 'retire');
    const controller = basicSortable(list, {
      axis: () => geometry,
      displacement: () => sink,
    });

    await grab('#r0');
    const before = invalidate.mock.calls.length;

    window.dispatchEvent(new Event('resize'));
    // The step runs at once: no pass is running.
    expect(invalidate.mock.calls.length).toBe(before + 1);
    await release();
    await controller.requestDestroy();

    expect(faultMessages()).toEqual([]);
    expect(
      invalidate.mock.contexts.every((context) => context === geometry),
    ).toBe(true);
    expect(retire.mock.contexts).toEqual([geometry]);
    expect(retireSink.mock.contexts).toEqual([sink]);
  });

  it('should call an axis that is an object literal on itself', async () => {
    const list = makeList(4);
    const inner = y()();
    // Every member reads `this`, so a detached call would throw.
    const axis: InsertionGeometry & { inner: InsertionGeometry } = {
      inner,
      get isLinear(): boolean {
        return this.inner.isLinear;
      },
      resolve(...args: Parameters<InsertionGeometry['resolve']>) {
        return this.inner.resolve(...args);
      },
      confirm(...args: Parameters<InsertionGeometry['confirm']>): void {
        this.inner.confirm(...args);
      },
      moved(...args: Parameters<InsertionGeometry['moved']>): void {
        this.inner.moved(...args);
      },
      invalidate(): void {
        this.inner.invalidate();
      },
      retire(): void {
        this.inner.retire();
      },
    };
    const invalidate = vi.spyOn(axis, 'invalidate');
    const retire = vi.spyOn(axis, 'retire');
    const controller = basicSortable(list, { axis: () => axis });

    await grab('#r0');
    const before = invalidate.mock.calls.length;

    window.dispatchEvent(new Event('resize'));
    expect(invalidate.mock.calls.length).toBe(before + 1);
    await release();
    await controller.requestDestroy();

    expect(faultMessages()).toEqual([]);
    expect(invalidate.mock.contexts.every((context) => context === axis)).toBe(
      true,
    );
    expect(retire.mock.contexts).toEqual([axis]);
  });
});
