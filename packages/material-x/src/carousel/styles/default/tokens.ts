import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';

/** The spring that moves the items to their new places. */
export const rearrangementTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set({
      'rearrange.stiffness': 'md.sys.motion.spring.default.spatial.stiffness',
      'rearrange.damping': 'md.sys.motion.spring.default.spatial.damping',
    })
    .build(),
);
