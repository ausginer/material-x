import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { ResolveAdjuster } from '@ydinjs/tproc/resolve.js';
import { pseudoClass, selector } from '@ydinjs/tproc/selector.js';
import type { DeclarationBlockRenderer } from '@ydinjs/tproc/TokenPackage.js';
import type { Grouper } from '@ydinjs/tproc/utils.js';
import * as CSSVariable from '@ydinjs/tproc/variable.js';
import { createFullShapeFix } from '../../../core/styles/utils.ts';

const SET_NAME = 'md.comp.search-bar';

/*
 * The bar has no actions of its own, so the contained style's spaces are its
 * `no-actions` ones. It draws no shadow, and has no field or avatar yet. The
 * search view runs the contained style's motion, in which the bar grows.
 */
const BAR_TOKENS: ReadonlySet<string> = new Set([
  'container.color',
  'container.height',
  'container.shape',
  'icon.size',
  'leading-icon.color',
  'trailing-icon.color',
  'supporting-text.color',
  'supporting-text.font',
  'supporting-text.weight',
  'supporting-text.size',
  'supporting-text.line-height',
  'supporting-text.tracking',
  'contained.no-actions.leading-space',
  'contained.no-actions.trailing-space',
  'leading-icon.leading-icon-label-space',
  'trailing-icon.label-trailing-icon-space',
  'state-layer.color',
  'state-layer.opacity',
  'focus.indicator.thickness',
  'focus.indicator.outline.offset',
  'focus.indicator.color',
]);

const STATES: Readonly<Record<string, string>> = {
  'hover.': 'hovered',
  'pressed.': 'pressed',
};

const groupTokens: Grouper = (tokenName) => {
  for (const [prefix, path] of Object.entries(STATES)) {
    if (tokenName.startsWith(prefix)) {
      const name = tokenName.slice(prefix.length);
      return BAR_TOKENS.has(name) ? { path, tokenName: name } : null;
    }
  }

  return BAR_TOKENS.has(tokenName) ? { path: 'default', tokenName } : null;
};

/*
 * The ripple draws the hovered and the pressed state layer, with the state's
 * colour and opacity.
 */
const SPECIAL_TOKENS = {
  'ripple.color': CSSVariable.ref('state-layer.color'),
  'ripple.opacity': CSSVariable.ref('state-layer.opacity'),
};

/*
 * The store gives the pressed state before the hovered one, so the hovered
 * selector leaves the pressed state out rather than rely on the order.
 */
const STATE_SELECTORS: Readonly<Record<string, string>> = {
  default: selector(':host'),
  hovered: selector(
    ':host',
    pseudoClass('hover'),
    pseudoClass('not', ':active'),
  ),
  pressed: selector(':host', pseudoClass('active')),
};

const renderer: DeclarationBlockRenderer = (path, declarations) => ({
  path,
  declarations,
  selectors: [STATE_SELECTORS[path]!],
});

const fixFullShape: ResolveAdjuster = createFullShapeFix(
  CSSVariable.ref('shape.full'),
  (entry) => entry.includes('shape'),
);

export const searchBarTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(SET_NAME)
    .group(groupTokens)
    .adjustTokens(fixFullShape)
    .append('default', SPECIAL_TOKENS)
    .renderDeclarations(renderer)
    .build(),
);
