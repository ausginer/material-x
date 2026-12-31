import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { ResolveAdjuster } from '@ydinjs/tproc/resolve.js';
import type { Grouper } from '@ydinjs/tproc/utils.js';
import * as CSSVariable from '@ydinjs/tproc/variable.js';
import { createFullShapeFix } from '../../../core/styles/utils.ts';

const SET_NAME = 'md.comp.search-view';

/*
 * The contained style's tokens, for both layouts. The view draws no shadow,
 * and the divided style's shape and divider are left out.
 */
const VIEW_TOKENS: ReadonlySet<string> = new Set([
  'container.color',
  'header.input-text.color',
  'header.input-text.font',
  'header.input-text.weight',
  'header.input-text.size',
  'header.input-text.line-height',
  'header.input-text.tracking',
  'header.supporting-text.color',
  'header.supporting-text.font',
  'header.supporting-text.weight',
  'header.supporting-text.size',
  'header.supporting-text.tracking',
  'header.leading-icon.color',
  'header.trailing-icon.color',
  'leading-space',
  'trailing-space',
  'leading-icon.leading-icon-label-space',
  'trailing-icon.label-trailing-icon-space',
  'contained.leading-margin',
  'contained.trailing-margin',
  'contained.background.color',
  'full-screen.container.shape',
  'full-screen.header.container.height',
  'contained.full-screen.bar.container.height',
  'docked.header.container.height',
  'contained.docked.bar.shape',
  'contained.docked.bar-results.gap',
  'contained.docked.results.shape',
]);

const groupTokens: Grouper = (tokenName) =>
  VIEW_TOKENS.has(tokenName) ? { path: 'default', tokenName } : null;

/*
 * Values of other sets, named by hand:
 * - the full-screen bar's shape, which `components/search`, "Specs", "Search
 *   bar container", says stays the bar's when focused;
 * - the bar's margin, from which the header widens to the view's;
 * - the icon column's width, the bar's icon size;
 * - the scrim's colour;
 * - the motion's times and curves, from `md.sys.motion`'s expressive scheme:
 *   the fast spatial spring, which
 *   `md.comp.search-bar.contained.motion.spring` names, for what moves, and the
 *   default and the fast effects springs for the fades of the entry and of the
 *   exit.
 *
 * And literals that no token gives:
 * - the docked container's width and minimum height (`components/search`,
 *   "Measurements", "Focused search", the Docked container rows);
 * - the scrim's opacity, which no page of the spec copy states and no set of
 *   the store has. It is the value commonly used for Material's scrim.
 */
const NAMED_TOKENS = {
  'bar.container.shape': 'md.comp.search-bar.container.shape',
  'bar.contained.leading-margin': 'md.comp.search-bar.contained.leading-margin',
  'icon.size': 'md.comp.search-bar.icon.size',
  'scrim.color': 'md.sys.color.scrim',
  'spatial.easing': motionEffects['expressive.fast-spatial'],
  'spatial.duration': motionEffects['expressive.fast-spatial.duration'],
  'enter.easing': motionEffects['expressive.default-effects'],
  'enter.duration': motionEffects['expressive.default-effects.duration'],
  'exit.easing': motionEffects['expressive.fast-effects'],
  'exit.duration': motionEffects['expressive.fast-effects.duration'],
  'docked.container.min-width': '360px',
  'docked.container.max-width': '720px',
  'docked.container.min-height': '240px',
  'scrim.opacity': 0.32,
};

const fixFullShape: ResolveAdjuster = createFullShapeFix(
  CSSVariable.ref('shape.full'),
  (entry) => entry.includes('shape'),
);

export const searchViewTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(SET_NAME)
    .group(groupTokens)
    .adjustTokens(fixFullShape)
    .append('default', NAMED_TOKENS)
    .build(),
);
