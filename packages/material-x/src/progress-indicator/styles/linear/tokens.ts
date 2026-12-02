import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import store from '@ydinjs/tproc/store/index.js';
import type { TokenSet } from '@ydinjs/tproc/utils.js';

const SET_NAME = 'md.comp.progress-indicator.linear';

const SPECIAL_LINEAR_TOKENS: TokenSet = {
  // Compose's `LinearIndeterminateProgressIndicator`: two lines in a cycle of
  // 1750 ms, on emphasized accelerate.
  'indeterminate.duration': '1750ms',
  'indeterminate.easing': 'md.sys.motion.easing.emphasized.accelerate',
};

/** The linear indicator's sizes, without the deprecated thick ones. */
export const linearTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(SET_NAME)
    .select(
      (_, tokenName) =>
        !store.isTokenDeprecated(store.getToken(`${SET_NAME}.${tokenName}`)!),
    )
    .append('default', SPECIAL_LINEAR_TOKENS)
    .build(),
);
