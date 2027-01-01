import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { Grouper, TokenSet } from '@ydinjs/tproc/utils.js';

/**
 * The tokens of `md.comp.sheet.bottom` that the sheet draws. The page
 * describes no minimized sheet, so `docked.minimized.container.shape` isn't
 * read, nor are the deprecated tokens.
 */
const TOKENS: ReadonlySet<string> = new Set([
  'docked.container.color',
  'docked.container.shape',
  'docked.standard.container.elevation',
  'docked.modal.container.elevation',
  'docked.drag-handle.width',
  'docked.drag-handle.height',
  'docked.drag-handle.color',
  'focus.indicator.color',
  'focus.indicator.thickness',
  'focus.indicator.outline.offset',
]);

/** Every token read is the docked sheet's, so the names drop `docked.`. */
const grouper: Grouper = (tokenName) =>
  TOKENS.has(tokenName)
    ? { path: 'default', tokenName: tokenName.replace(/^docked\./u, '') }
    : null;

/*
 * Values that no token of `md.comp.sheet.bottom` gives:
 * - the slide and the change of height, on `md.sys.motion`'s expressive
 *   default spatial spring;
 * - the measurements (`components/bottom-sheets`, "Specs", "Measurements"):
 *   the maximum width, the top margin, and the top and side margins in a
 *   window wider than 640px; the drag handle's padding above and below its
 *   visible part;
 * - the height of the drag handle's target, from the sheet's top edge
 *   (`components/bottom-sheets`, "Accessibility", "Touch target area");
 * - the collapsed height's limit, half the window's height
 *   (`components/bottom-sheets`, "Guidelines", "Visibility": "capped at 50%
 *   of the screen height").
 */
const NAMED_TOKENS: TokenSet = {
  'spatial.easing': motionEffects['expressive.default-spatial'],
  'spatial.duration': motionEffects['expressive.default-spatial.duration'],
  'container.max-width': '640px',
  'container.top-margin': '72px',
  'container.wide.top-margin': '56px',
  'container.wide.side-margin': '56px',
  'drag-handle.padding': '16px',
  'drag-handle.target-height': '48px',
  'container.collapsed.max-height': '50%',
};

/** `md.comp.sheet.bottom`, on `:host`. */
export const bottomSheetTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.sheet.bottom')
    .group(grouper)
    .append('default', NAMED_TOKENS)
    .build(),
);
