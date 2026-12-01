/**
 * Recheck probe for #387: how long the replacement of a descendant's running
 * `color` transition runs, against what was left of the original at the grab.
 */
import { expect, it } from 'vitest';
import {
  basicSortable,
  commands,
  grab,
  makeList,
  onCleanup,
  row,
} from './support/harness.ts';

it('probe: the replacement of a running descendant color transition', async () => {
  const style = document.createElement('style');
  style.textContent =
    '.probe-child { transition: color 2s linear; } #list.warm { color: rgb(200, 0, 0); }';
  document.head.append(style);
  onCleanup(() => style.remove());
  const list = makeList(3);
  const child = document.createElement('span');
  child.className = 'probe-child';
  child.textContent = 'x';
  row('r0').append(child);
  basicSortable(list);
  getComputedStyle(child).color;
  list.classList.add('warm');
  getComputedStyle(child).color;
  const [original] = child.getAnimations();
  const t0 = performance.now();

  await grab('#r0');
  const tGrab = performance.now();
  const [replacement] = child.getAnimations();
  const timing = replacement!.effect!.getComputedTiming();
  const originalEndsAt = t0 + 2000;
  const replacementEndsAt =
    (replacement!.startTime ?? (document.timeline.currentTime as number)) +
    Number(timing.endTime);
  console.log(
    `PROBE ${JSON.stringify({
      same: replacement === original,
      elapsedAtGrabMs: Math.round(tGrab - t0),
      replacementDurationMs: Math.round(Number(timing.duration)),
      replacementProgress: timing.progress,
      endsLaterThanOriginalByMs: Math.round(replacementEndsAt - originalEndsAt),
      colorNow: getComputedStyle(child).color,
    })}`,
  );
  await commands.keyPress('Escape');
  expect(row('r0').isConnected).toBe(true);
});
