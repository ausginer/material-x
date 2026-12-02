import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import store from '@ydinjs/tproc/store/index.js';
import type { TokenSet } from '@ydinjs/tproc/utils.js';

const SET_NAME = 'md.comp.progress-indicator.circular';

/**
 * MDC-Android's `retreat`, from `CircularIndeterminateRetreatAnimatorDelegate`:
 * `TOTAL_DURATION_IN_MS`, `CONSTANT_ROTATION_DEGREES` and
 * `SPIN_ROTATION_DEGREES`, on its default interpolator, `FAST_OUT_SLOW_IN`,
 * which is standard. The spins' timing and `END_FRACTION_RANGE` are in
 * `main.css.ts`, which turns them into keyframes.
 */
const SPECIAL_CIRCULAR_TOKENS: TokenSet = {
  'indeterminate.duration': '6000ms',
  'indeterminate.easing': 'md.sys.motion.easing.standard',
  'indeterminate.rotation': '1080deg',
  'indeterminate.spin.rotation': '90deg',
};

/** The circular indicator's sizes, without the deprecated thick ones. */
export const circularTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(SET_NAME)
    .select(
      (_, tokenName) =>
        !store.isTokenDeprecated(store.getToken(`${SET_NAME}.${tokenName}`)!),
    )
    .append('default', SPECIAL_CIRCULAR_TOKENS)
    .build(),
);
