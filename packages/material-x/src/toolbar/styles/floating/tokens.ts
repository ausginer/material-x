import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { DeclarationBlockRenderer } from '@ydinjs/tproc/TokenPackage.js';
import type { Grouper } from '@ydinjs/tproc/utils.js';
import * as CSSVariable from '@ydinjs/tproc/variable.js';
import { createFullShapeFix } from '../../../core/styles/utils.ts';
import { createColorTokens } from '../color/tokens.ts';

/*
 * The floating set's geometry and elevation, on the host. The external spaces
 * place the toolbar in the window, which the page does (`repo:RD-198`
 * property 6), and the set's deprecated tokens are left out.
 */
const FLOATING_TOKENS: ReadonlySet<string> = new Set([
  'horizontal.container.height',
  'vertical.container.width',
  'container.leading-space',
  'container.trailing-space',
  'container.between-space',
  'container.shape',
  'container.elevation',
]);

const groupFloatingTokens: Grouper = (tokenName) =>
  FLOATING_TOKENS.has(tokenName) ? { path: 'default', tokenName } : null;

export const floatingTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.toolbar.floating')
    .group(groupFloatingTokens)
    .adjustTokens(createFullShapeFix(CSSVariable.ref('shape.full')))
    .build(),
);

/*
 * The FAB's colors and elevation, which its own sheets read (`repo:RD-199`
 * property 3). Its sizes, shapes and icon sizes equal the FAB's own, and the
 * space between the container and the FAB is the host's.
 */
const FAB_SET_NAME = 'md.comp.toolbar.floating.fab';
const FAB = "slot[name='fab']::slotted(*)";
const VIBRANT_FAB = `:host([color='vibrant']) ${FAB}`;
const MEDIUM_FAB = "slot[name='fab']::slotted([size='medium'])";

const groupFABTokens: Grouper = (tokenName) => {
  if (tokenName === 'between-space') {
    return { path: 'default', tokenName: 'fab.between-space' };
  }

  const [, color, token] =
    /^(standard|vibrant)\.(container\.color|icon\.color)$/u.exec(tokenName) ??
    [];

  if (color && token) {
    return { path: color, tokenName: `toolbar.fab.${token}` };
  }

  if (tokenName === 'container.elevation') {
    return { path: 'fab', tokenName: 'toolbar.fab.elevation' };
  }

  if (tokenName === 'medium.container.elevation') {
    return { path: 'medium', tokenName: 'toolbar.fab.elevation' };
  }

  return null;
};

const FAB_SELECTORS: Readonly<Record<string, string>> = {
  default: ':host',
  standard: FAB,
  fab: FAB,
  vibrant: VIBRANT_FAB,
  medium: MEDIUM_FAB,
};

const renderFAB: DeclarationBlockRenderer = (path, declarations) => ({
  path,
  declarations,
  selectors: [FAB_SELECTORS[path]],
});

export const fabTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(FAB_SET_NAME)
    .group(groupFABTokens)
    .renderDeclarations(renderFAB)
    .build(),
);

/*
 * The container's own color is on the host, with its size, shape and
 * elevation, because the toolbar's own sheet reads it. The buttons' colors are
 * on the container, which holds the default slot, so they don't reach the
 * `fab` slot, which takes the FAB set (`repo:RD-199` properties 3 and 4).
 */
const colorTokens = createColorTokens('.container');

/** The standard color set, on the host and the container. */
export const standardColorTokens: ReadonlySignal<TokenPackage> = colorTokens[0];

/** The vibrant color set's differences from the standard one. */
export const vibrantColorTokens: ReadonlySignal<TokenPackage> = colorTokens[1];
