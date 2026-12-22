import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { Grouper, TokenSet } from '@ydinjs/tproc/utils.js';

const SET_NAME = 'md.comp.scroll-field';

/**
 * The field is 120px high, its least height, and not the 200px of
 * `container.height`. The transition is a spring, which `NAMED_TOKENS` gives.
 */
const group: Grouper = (tokenName) =>
  tokenName === 'container.height' || tokenName === 'selection.transition'
    ? null
    : { path: 'default', tokenName };

/** What `md.comp.scroll-field` doesn't give: the error, and the transition. */
const NAMED_TOKENS: TokenSet = {
  'error.container.color': 'md.sys.color.error-container',
  'error.item.color': 'md.sys.color.on-error-container',
  'error.outline.color': 'md.sys.color.error',
  'selection.easing': motionEffects['expressive.fast-spatial'],
  'selection.duration': motionEffects['expressive.fast-spatial.duration'],
};

export const defaultTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t.set(SET_NAME).group(group).append('default', NAMED_TOKENS).build(),
);
