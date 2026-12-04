import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';

/**
 * The item's own values, which are the same in every container: the motion of
 * the indicator as an item becomes selected.
 */
export const navigationItemTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set({
      'indicator.duration': motionEffects['expressive.fast-spatial.duration'],
      'indicator.easing': motionEffects['expressive.fast-spatial'],
    })
    .build(),
);
