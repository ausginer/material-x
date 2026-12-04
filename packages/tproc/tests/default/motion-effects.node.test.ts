import { springTransition } from '@ydinjs/core/utils/spring.js';
import { describe, expect, it } from 'vitest';
import { loadStore } from '../../src/store/Store.ts';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';

/*
 * The rows read the built table, which is what material-x imports, and the
 * committed store, not the in-memory one that the other rows use.
 */
const store = await loadStore(new URL('../../tokens/', import.meta.url));

const SPRINGS = (['expressive', 'standard'] as const).flatMap((scheme) =>
  (['spatial', 'effects'] as const).flatMap((kind) =>
    (['fast', 'default', 'slow'] as const).map(
      (speed) => [scheme, speed, kind] as const,
    ),
  ),
);

function parameter(
  scheme: string,
  speed: string,
  kind: string,
  name: string,
): number {
  const token = store.getToken(
    `md.sys.motion.spring.${speed}.${kind}.${name}`,
  )!;

  return store.select(token, { 'motion.scheme': scheme })!.value.numeric!;
}

describe('motionEffects', () => {
  it('should keep its keys', () => {
    expect(Object.keys(motionEffects)).toEqual(
      SPRINGS.flatMap(([scheme, speed, kind]) => [
        `${scheme}.${speed}-${kind}`,
        `${scheme}.${speed}-${kind}.duration`,
      ]),
    );
  });

  it.each(SPRINGS)(
    'should derive the %s %s %s spring from its tokens',
    (scheme, speed, kind) => {
      const { easing, duration } = springTransition({
        stiffness: parameter(scheme, speed, kind, 'stiffness'),
        damping: parameter(scheme, speed, kind, 'damping'),
      });
      const key = `${scheme}.${speed}-${kind}` as const;

      expect(motionEffects[key]).toBe(easing);
      expect(motionEffects[`${key}.duration`]).toBe(`${duration}ms`);
    },
  );
});
