import { afterEach, describe, expect, it, vi } from 'vitest';
import { useIntersectionObserver } from '../../src/controllers/useIntersectionObserver.ts';
import { cleanupDOM, host } from '../browser.ts';

function targetsOf(callback: ReturnType<typeof vi.fn>): Element[] {
  return callback.mock.calls.flatMap(([entries]) =>
    (entries as IntersectionObserverEntry[]).map((entry) => entry.target),
  );
}

/**
 * Waits until `observer` has delivered every report that was due for its
 * targets, and returns the targets of the reports other than its own. It has
 * the observer observe a new element. An observer queues its reports in the
 * order of its rendering updates and delivers them in that order, so the new
 * element's first report comes after each report that was already due. When
 * the engine delivers them is the engine's choice.
 */
async function reportsBeforeDue(
  observer: IntersectionObserver,
  callback: ReturnType<typeof vi.fn>,
): Promise<Element[]> {
  const due = document.createElement('div');
  due.style.blockSize = '10px';
  document.body.append(due);
  observer.observe(due);

  await expect.poll(() => targetsOf(callback)).toContain(due);
  observer.unobserve(due);

  return targetsOf(callback).filter((target) => target !== due);
}

afterEach(() => {
  cleanupDOM();
});

describe('useIntersectionObserver', () => {
  it('should observe the host by default once it connects', async () => {
    const callback = vi.fn<IntersectionObserverCallback>();
    const el = host((h) => {
      useIntersectionObserver(h, callback);
    });
    el.style.display = 'block';
    el.style.blockSize = '10px';

    document.body.append(el);

    await expect.poll(() => targetsOf(callback)).toEqual([el]);
  });

  it('should observe a provided target instead of the host', async () => {
    const callback = vi.fn<IntersectionObserverCallback>();
    const target = document.createElement('div');
    target.style.blockSize = '10px';
    document.body.append(target);
    const el = host((h) => {
      useIntersectionObserver(h, callback, undefined, target);
    });

    document.body.append(el);

    await expect.poll(() => targetsOf(callback)).toEqual([target]);
  });

  it('should observe nothing while the host is disconnected', async () => {
    const callback = vi.fn<IntersectionObserverCallback>();
    const target = document.createElement('div');
    target.style.blockSize = '10px';
    document.body.append(target);
    let observer!: IntersectionObserver;
    host((h) => {
      observer = useIntersectionObserver(h, callback, undefined, target);
    });

    expect(await reportsBeforeDue(observer, callback)).toEqual([]);
  });

  it('should report a change of the intersection', async () => {
    const callback = vi.fn<IntersectionObserverCallback>();
    const target = document.createElement('div');
    target.style.blockSize = '10px';
    document.body.append(target);
    const el = host((h) => {
      useIntersectionObserver(h, callback, undefined, target);
    });
    document.body.append(el);
    await expect.poll(() => callback.mock.calls.length).toBe(1);

    target.style.translate = '0 -100vh';

    await expect
      .poll(() => callback.mock.calls.map(([[entry]]) => entry!.isIntersecting))
      .toEqual([true, false]);
  });

  it('should report nothing after the host disconnects', async () => {
    const callback = vi.fn<IntersectionObserverCallback>();
    const target = document.createElement('div');
    target.style.blockSize = '10px';
    document.body.append(target);
    let observer!: IntersectionObserver;
    const el = host((h) => {
      observer = useIntersectionObserver(h, callback, undefined, target);
    });
    document.body.append(el);
    await expect.poll(() => callback.mock.calls.length).toBe(1);
    callback.mockClear();

    el.remove();
    target.style.translate = '0 -100vh';

    expect(await reportsBeforeDue(observer, callback)).toEqual([]);
  });

  it('should return its observer', () => {
    let observer: IntersectionObserver | undefined;
    host((h) => {
      observer = useIntersectionObserver(
        h,
        vi.fn<IntersectionObserverCallback>(),
      );
    });

    expect(observer).toBeInstanceOf(IntersectionObserver);
  });
});
