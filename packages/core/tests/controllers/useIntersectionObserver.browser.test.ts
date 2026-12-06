import { afterEach, describe, expect, it, vi } from 'vitest';
import { useIntersectionObserver } from '../../src/controllers/useIntersectionObserver.ts';
import { cleanupDOM, host } from '../browser.ts';

/** Waits until an `IntersectionObserver` has had a frame to deliver. */
async function nextFrames(): Promise<void> {
  for (let i = 0; i < 2; i += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one frame per step
    await new Promise((resolve) => {
      requestAnimationFrame(() => {
        resolve(undefined);
      });
    });
  }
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
    await nextFrames();

    expect(targetsOf(callback)).toEqual([el]);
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
    await nextFrames();

    expect(targetsOf(callback)).toEqual([target]);
  });

  it('should observe nothing while the host is disconnected', async () => {
    const callback = vi.fn<IntersectionObserverCallback>();
    const target = document.createElement('div');
    target.style.blockSize = '10px';
    document.body.append(target);
    host((h) => {
      useIntersectionObserver(h, callback, undefined, target);
    });

    await nextFrames();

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
    await nextFrames();

    target.style.translate = '0 -100vh';
    await nextFrames();

    expect(
      callback.mock.calls.map(([[entry]]) => entry!.isIntersecting),
    ).toEqual([true, false]);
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
    await nextFrames();
    callback.mockClear();

    el.remove();
    target.style.translate = '0 -100vh';
    await nextFrames();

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
