import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { TokenSet } from '@ydinjs/tproc/utils.js';
import { TOOLTIP_MOTION_TOKENS } from '../plain/tokens.ts';

/**
 * The rich tooltip's tokens. Its slotted text button draws the set's
 * `action.*` tokens itself, and the shared elevation gives the shadow's
 * colour.
 */
const TOKENS: ReadonlySet<string> = new Set([
  'container.color',
  'container.shape',
  'container.elevation',
  'subhead.color',
  'subhead.type',
  'supporting-text.color',
  'supporting-text.type',
]);

/*
 * Values that no token of `md.comp.rich-tooltip` gives:
 * - the padding and the spaces (`components/tooltips`, "Specs", "Rich tooltip
 *   measurements", figure `specs-6`, and figure `specs-7`'s configurations 3
 *   and 4): 12px above, 16px at each side, 12px below the supporting text and
 *   8px below the actions; 4px between the subhead and the supporting text,
 *   and 12px between the supporting text and the actions;
 * - the width, at most 320px, Compose's `richTooltipMaxWidth`, and the
 *   distance from the anchor, 4px, Compose's `SpacingBetweenTooltipAndAnchor`
 *   (`material3/Tooltip.kt` at `androidx-main` `601f27cca030`).
 */
const NAMED_TOKENS: TokenSet = {
  'container.padding-top': '12px',
  'container.padding-inline': '16px',
  'container.padding-bottom': '12px',
  'with-action.container.padding-bottom': '8px',
  'subhead.supporting-text-space': '4px',
  'supporting-text.action-space': '12px',
  'container.max-width': '320px',
  'gap.trigger-tooltip': '4px',
  ...TOOLTIP_MOTION_TOKENS,
};

/** `md.comp.rich-tooltip`, on `:host`. */
export const richTooltipTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.rich-tooltip')
    .group((tokenName) =>
      TOKENS.has(tokenName) ? { path: 'default', tokenName } : null,
    )
    .append('default', NAMED_TOKENS)
    .build(),
);
