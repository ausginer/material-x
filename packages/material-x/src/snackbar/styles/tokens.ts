import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { TokenSet } from '@ydinjs/tproc/utils.js';

/**
 * The snackbar's tokens. Its slotted buttons draw their own type, size and
 * state layers, from the colour roles that the container defines.
 */
const TOKENS: ReadonlySet<string> = new Set([
  'container.color',
  'container.shape',
  'container.elevation',
  'supporting-text.color',
  'supporting-text.font',
  'supporting-text.weight',
  'supporting-text.size',
  'supporting-text.line-height',
  'supporting-text.tracking',
  'with-single-line.container.height',
  'with-two-lines.container.height',
  'action.label-text.color',
  'icon.color',
]);

/*
 * Values that no token of `md.comp.snackbar` gives:
 * - the entry's and the exit's fade, `md.sys.motion`'s expressive default
 *   and fast effects curves, as the dialog's;
 * - the measurements (`components/snackbar`, "Specs", "Measurements", figure
 *   `specs-3`): the supporting text 16dp from the start edge, the action's
 *   box 8dp from the end edge, and the close icon 12dp from the end edge and
 *   after the action's box, which a 40dp icon button draws with its box 4dp
 *   from them;
 * - the distance from the window's edges, the layout's margins
 *   (`foundations/layout/breakpoints`): 24dp, and 16dp in a compact window;
 * - the text's longest line in the layout that follows its content, the
 *   ideal line length's upper end (`components/snackbar`, "Guidelines",
 *   "Responsive layout").
 */
const NAMED_TOKENS: TokenSet = {
  'enter.easing': motionEffects['expressive.default-effects'],
  'enter.duration': motionEffects['expressive.default-effects.duration'],
  'exit.easing': motionEffects['expressive.fast-effects'],
  'exit.duration': motionEffects['expressive.fast-effects.duration'],
  'supporting-text.padding-inline': '16px',
  'supporting-text.max-width': '60ch',
  'action.trailing-space': '8px',
  'close.space': '4px',
  'window.margin': '24px',
  'stretch.window.margin': '16px',
};

/** `md.comp.snackbar`, on `:host`. */
export const snackbarTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.snackbar')
    .group((tokenName) =>
      TOKENS.has(tokenName) ? { path: 'default', tokenName } : null,
    )
    .append('default', NAMED_TOKENS)
    .build(),
);
