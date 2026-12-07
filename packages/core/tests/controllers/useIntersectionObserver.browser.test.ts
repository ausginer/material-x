import { afterEach, describe, expect, it, vi } from 'vitest';
import { useIntersectionObserver } from '../../src/controllers/useIntersectionObserver.ts';
import { cleanupDOM, host } from '../browser.ts';

/**
 * Waits until every report that is due for `target` has been delivered. The
 * engine notifies a document's intersection observers together, in the order
 * in which they were created, so an observer created now reports `target` for
 * the first time after each older observer has had its due report. When the
 * engine delivers that report is the engine's choice.
 */
async function dueReports(target: Element): Promise<void> {
  await new Promise<void>((resolve) => {
    const observer = new IntersectionObserver(() => {
      observer.disconnect();
      resolve();
    });
    observer.observe(target);
  });
}

function targetsOf(callback: ReturnType<typeof vi.fn>): Element[] {
  return callback.mock.calls.flatMap(([entries]) =>
    (entries as IntersectionObserverEntry[]).map((entry) => entry.target),
  );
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
    host((h) => {
      useIntersectionObserver(h, callback, undefined, target);
    });

    await dueReports(target);

    expect(callback).not.toHaveBeenCalled();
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
    const el = host((h) => {
      useIntersectionObserver(h, callback, undefined, target);
    });
    document.body.append(el);
    await expect.poll(() => callback.mock.calls.length).toBe(1);
    callback.mockClear();

    el.remove();
    target.style.translate = '0 -100vh';
    await dueReports(target);

    expect(callback).not.toHaveBeenCalled();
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
