/** `drag:DRI-18`: what importing an entry brings, and the size ceilings. */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  ceilingViolations,
  COMPOSITIONS,
  graphViolations,
  measure,
  type Measurement,
} from '../bench/size/measure.ts';

describe('drag:DRI-18 module graphs and size', () => {
  const measured = new Map<string, Measurement>();

  beforeAll(async () => {
    await Promise.all(
      COMPOSITIONS.map(async (composition) => {
        measured.set(composition.name, await measure(composition));
      }),
    );
  });

  const names = COMPOSITIONS.map((composition) => composition.name);

  it.each(names)('should satisfy the declared graph of %s', (name) => {
    expect(graphViolations(measured.get(name)!)).toEqual([]);
  });

  it.each(names)(
    'should satisfy the ceiling and control of %s',
    { tags: ['measurement'] },
    (name) => {
      expect(ceilingViolations(measured.get(name)!)).toEqual([]);
    },
  );

  it('should bring no lift, box-quad, sortable, cache or landing code with draggable alone', () => {
    const { modules } = measured.get('draggable alone')!;

    expect(modules.toSorted()).toEqual([
      'draggable.js',
      'fault.js',
      'kernel/disposable-drag-stack.js',
      'kernel/disposable-stack-polyfill.js',
      'kernel/gesture.js',
      'kernel/session.js',
      'shared/focus.js',
    ]);
  });
});
