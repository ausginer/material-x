import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';

/**
 * The scrim of a dialog in a layer: its colour, its opacity, `mx-dialog`'s
 * value, which no page of the spec copy states and no set of the store has, and
 * its fade in and out on `md.sys.motion`'s expressive default and fast effects.
 */
export const dialogLayerTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set({
      'scrim.color': 'md.sys.color.scrim',
      'scrim.opacity': 0.32,
      'scrim.enter.easing': motionEffects['expressive.default-effects'],
      'scrim.enter.duration':
        motionEffects['expressive.default-effects.duration'],
      'scrim.exit.easing': motionEffects['expressive.fast-effects'],
      'scrim.exit.duration': motionEffects['expressive.fast-effects.duration'],
    })
    .build(),
);
