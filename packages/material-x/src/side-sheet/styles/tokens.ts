import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { Grouper, TokenSet } from '@ydinjs/tproc/utils.js';

/**
 * The tokens of `md.comp.sheet.side` that the sheet draws. The page's buttons
 * draw their own, the sheet has no control that takes the focus indicator, and
 * the deprecated tokens aren't read.
 */
const TOKENS: ReadonlySet<string> = new Set([
  'docked.container.width',
  'docked.container.height',
  'docked.container.shape',
  'docked.standard.container.color',
  'docked.standard.container.elevation',
  'docked.modal.container.color',
  'docked.modal.container.elevation',
  'docked.modal.container.shape',
  'detached.container.shape',
  'docked.headline.color',
  'docked.headline.font',
  'docked.headline.weight',
  'docked.headline.size',
  'docked.headline.line-height',
  'docked.headline.tracking',
  'docked.divider.color',
]);

/** Both variants and forms are on the host, and the names drop `docked.`. */
const grouper: Grouper = (tokenName) =>
  TOKENS.has(tokenName)
    ? { path: 'default', tokenName: tokenName.replace(/^docked\./u, '') }
    : null;

/*
 * Values that no token of `md.comp.sheet.side` gives:
 * - the slide and the change of width, on `md.sys.motion`'s expressive default
 *   spatial spring;
 * - the divider's thickness, `md.comp.divider`'s;
 * - the measurements (`components/side-sheets`, "Specs", "Standard side sheet
 *   measurements" and "Modal side sheet measurements", and figures `specs-3`,
 *   `specs-4` and `specs-6`): the maximum width and the detached sheet's margin;
 *   the header, whose first line starts 24px below the sheet's top and which is
 *   72px tall with one line; the back and close buttons' 48px targets, 4px and
 *   12px from the sheet's edges, which put a 24px icon 16px and 24px from them,
 *   and 12px from the headline; the padding at the sides; and the actions'
 *   height, padding and space.
 */
const NAMED_TOKENS: TokenSet = {
  'spatial.easing': motionEffects['expressive.default-spatial'],
  'spatial.duration': motionEffects['expressive.default-spatial.duration'],
  'divider.thickness': 'md.comp.divider.thickness',
  'container.max-width': '400px',
  'container.margin': '16px',
  'container.padding': '24px',
  'header.height': '72px',
  'header.target-size': '48px',
  'header.back.leading-space': '4px',
  'header.close.trailing-space': '12px',
  'actions.height': '72px',
  'actions.top-space': '16px',
  'actions.space': '8px',
};

/** `md.comp.sheet.side`, on `:host`. */
export const sideSheetTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.sheet.side')
    .group(grouper)
    .append('default', NAMED_TOKENS)
    .build(),
);
