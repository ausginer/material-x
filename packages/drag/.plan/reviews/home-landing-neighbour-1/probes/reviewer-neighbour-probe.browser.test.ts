/**
 * The reviewer's probe for #632 r0: which neighbor of the home gap, removed in
 * `onReorder` before a rejection, skips the home landing. Copied into
 * `packages/drag/tests/` only while it runs.
 */
import { describe, expect, it } from 'vitest';
import { landing } from '../src/sortable/landing.ts';
import { ReorderResolution } from '../src/sortable.ts';
import {
  basicSortable,
  faultMessages,
  grab,
  frames,
  makeList,
  release,
  row,
} from './support/harness.ts';

describe('probe #632', () => {
  for (const [name, dragged, dy, removed] of [
    ['middle item, row before removed', 'r1', 60, 'r0'],
    ['middle item, row after removed', 'r1', 60, 'r2'],
    ['last item, row before removed', 'r3', -60, 'r2'],
  ] as const) {
    it(`reject: ${name}`, async () => {
      const list = makeList(4);
      const outcomes: string[] = [];

      basicSortable(list, {
        landing: landing({ duration: 1000 }),
        onReorder() {
          row(removed).remove();
          return ReorderResolution.reject('no');
        },
        onEnd(result) {
          outcomes.push(result.type);
        },
      });
      await grab(`#${dragged}`, 0, dy);
      await release();
      await frames(2);

      const placeholder = list.querySelector('[data-drag-placeholder]');
      console.log(
        `PROBE reject ${name}:`,
        JSON.stringify({
          outcomes,
          faults: faultMessages(),
          animations: row(dragged).getAnimations().length,
          placeholderNext: placeholder?.nextElementSibling?.id ?? null,
          order: [...list.children].map((c) => c.id || 'ph'),
        }),
      );
      expect(true).toBe(true);
    });
  }
});
