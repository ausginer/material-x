import { springTransition } from '@ydinjs/core/utils/spring.js';
import store from '../store/index.ts';

type MotionScheme = 'expressive' | 'standard';
type Speed = 'fast' | 'default' | 'slow';
type Kind = 'spatial' | 'effects';
type MotionEffect = `${MotionScheme}.${Speed}-${Kind}`;

type MotionEffects = Readonly<
  Record<MotionEffect | `${MotionEffect}.duration`, string>
>;

function parameter(
  scheme: MotionScheme,
  speed: Speed,
  kind: Kind,
  name: 'stiffness' | 'damping',
): number {
  const token = store.getToken(
    `md.sys.motion.spring.${speed}.${kind}.${name}`,
  )!;

  return store.select(token, { 'motion.scheme': scheme })!.value.numeric!;
}

/**
 * Each Material 3 spring as a CSS transition, in each motion scheme: a
 * `linear()` easing under `<scheme>.<speed>-<kind>`, and its duration under
 * `<scheme>.<speed>-<kind>.duration`. The values are derived from the spring
 * tokens' stiffness and damping at build time, and the built module holds them
 * as literals, so it reads no store.
 */
const motionEffects: MotionEffects = Object.fromEntries(
  (['expressive', 'standard'] as const).flatMap((scheme) =>
    (['spatial', 'effects'] as const).flatMap((kind) =>
      (['fast', 'default', 'slow'] as const).flatMap((speed) => {
        const { easing, duration } = springTransition({
          stiffness: parameter(scheme, speed, kind, 'stiffness'),
          damping: parameter(scheme, speed, kind, 'damping'),
        });
        const key = `${scheme}.${speed}-${kind}`;

        return [
          [key, easing],
          [`${key}.duration`, `${duration}ms`],
        ];
      }),
    ),
  ),
) as MotionEffects;

export default motionEffects;
