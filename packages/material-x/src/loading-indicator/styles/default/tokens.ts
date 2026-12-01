import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { TokenSet } from '@ydinjs/tproc/utils.js';
import * as CSSVariable from '@ydinjs/tproc/variable.js';
import { createFullShapeFix } from '../../../core/styles/utils.ts';

/** Values the indicator's motion needs that no token of the set carries. */
const SPECIAL_LOADING_INDICATOR_TOKENS: TokenSet = {
  // Compose's `GlobalRotationDurationMillis`. The spec video closes the seven
  // shapes in one rotation, so a shape's tick is this duration over 7.
  'rotation.duration': '4666ms',
  // The turn and the morph run on this curve over each tick. Its spring has
  // Compose's damping ratio, so it overshoots each turn as Compose's does.
  'morph.easing': motionEffects['expressive.fast-spatial'],
  // The peak of the scale pulse that the spec video shows on each tick.
  'pulse.scale': '1.04',
};

/**
 * The container's size and shape, the three colors, and the motion's values.
 * `container.color` is deprecated, and the contained container takes
 * `contained.container.color`.
 */
export const defaultTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.loading-indicator')
    .select((_, tokenName) => tokenName !== 'container.color')
    .append('default', SPECIAL_LOADING_INDICATOR_TOKENS)
    .adjustTokens(createFullShapeFix(CSSVariable.ref('shape.full')))
    .build(),
);
