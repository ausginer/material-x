import { commands } from 'vitest/browser';
import { nextFrame } from '../browser.ts';

/** A viewport point. */
export type Point = readonly [x: number, y: number];

/** A real mouse press that starts at `from` and is released at `to`. */
export async function pressAcross(from: Point, to: Point): Promise<void> {
  await commands.pointerPress(...from);
  await commands.pointerMove(...to, 4);
  await commands.pointerRelease();
  await nextFrame();
}

/**
 * What a page hears of `host`'s presses from now on: the types of the events
 * that reach a listener on `host`, and the target of each `click` that reaches
 * one on `document.body`, which is above `host`'s parent.
 */
export function recordPresses(
  host: HTMLElement,
  types: readonly string[],
): Readonly<{ host: string[]; above: Array<EventTarget | null> }> {
  const log = { host: [] as string[], above: [] as Array<EventTarget | null> };
  const listeners = new AbortController();

  for (const type of types) {
    host.addEventListener(type, () => {
      log.host.push(type);
    });
  }

  document.body.addEventListener(
    'click',
    (event) => {
      // The body outlives the row, and the host doesn't.
      if (host.isConnected) {
        log.above.push(event.target);
      } else {
        listeners.abort();
      }
    },
    { signal: listeners.signal },
  );

  return log;
}

/**
 * Puts `host`'s parent in the `<summary>` of a closed `<details>`, and with
 * `isCancelled` cancels each `click` in a capture listener above it.
 */
export async function putInSummary(
  host: HTMLElement,
  isCancelled: boolean,
): Promise<HTMLDetailsElement> {
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  const parent = document.createElement('div');
  parent.append(host);
  summary.append(parent);
  details.append(summary);
  document.body.append(details);

  if (isCancelled) {
    details.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
      },
      { capture: true },
    );
  }

  await nextFrame();

  return details;
}
