import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';

/**
 * The item's own values, which are the same in every container: the motion of
 * the indicator as an item becomes selected, and the point of a badge's bottom
 * leading corner. That point is measured from the icon's top trailing corner,
 * inward along the inline axis and down along the block axis, for a small
 * badge and a large one (`components/badges`, "Measurements"). No token gives
 * it.
 */
export const navigationItemTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set({
      'indicator.duration': motionEffects['expressive.fast-spatial.duration'],
      'indicator.easing': motionEffects['expressive.fast-spatial'],
      'badge.offset.inline': '6px',
      'badge.offset.block': '6px',
      'badge.large.offset.inline': '12px',
      'badge.large.offset.block': '14px',
    })
    .build(),
);
