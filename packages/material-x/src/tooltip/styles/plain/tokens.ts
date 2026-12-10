import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { TokenSet } from '@ydinjs/tproc/utils.js';

/**
 * The plain tooltip's tokens. The set also gives the supporting text's type
 * as deprecated `supporting-text.font` and its siblings, which aren't read.
 */
const TOKENS: ReadonlySet<string> = new Set([
  'container.color',
  'container.shape',
  'supporting-text.color',
  'supporting-text.type',
  'padding.horizontal',
  'padding.vertical',
  'gap.trigger-tooltip',
  'min-width',
  'min-height',
  'max-width',
  'max-height',
]);

/*
 * The scale and the fade of the opening and the closing, `md.sys.motion`'s
 * expressive fast spatial and fast effects springs, as Compose's tooltip
 * (`material3/Tooltip.kt` at `androidx-main` `601f27cca030`) has them. No
 * token of the set gives them.
 */
export const TOOLTIP_MOTION_TOKENS: TokenSet = {
  'spatial.easing': motionEffects['expressive.fast-spatial'],
  'spatial.duration': motionEffects['expressive.fast-spatial.duration'],
  'effects.easing': motionEffects['expressive.fast-effects'],
  'effects.duration': motionEffects['expressive.fast-effects.duration'],
};

/** `md.comp.plain-tooltip`, on `:host`. */
export const plainTooltipTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.plain-tooltip')
    .group((tokenName) =>
      TOKENS.has(tokenName) ? { path: 'default', tokenName } : null,
    )
    .append('default', TOOLTIP_MOTION_TOKENS)
    .build(),
);
