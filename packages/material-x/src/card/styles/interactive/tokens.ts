import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import { pseudoClass, selector, type Param } from '@ydinjs/tproc/selector.js';
import type { DeclarationBlockRenderer } from '@ydinjs/tproc/TokenPackage.js';
import { createAllowedTokensSelector } from '@ydinjs/tproc/utils.js';
import * as CSSVariable from '@ydinjs/tproc/variable.js';
import { groupCardTokens } from '../utils.ts';

/**
 * The states that the host's selector holds. The focused group is the keyboard
 * focus's, and the stylesheet reads it on `.host:focus-visible`, because the
 * host matches `:focus` and never `:focus-visible`.
 */
const STATE_MAP: Readonly<Record<string, Param>> = {
  hovered: pseudoClass('hover'),
  pressed: pseudoClass('active'),
};

const allowedTokens = createAllowedTokensSelector([
  'container.elevation',
  'outline.color',
  'state-layer.color',
  'state-layer.opacity',
]);

function createRenderer(variant?: string): DeclarationBlockRenderer {
  return (path, declarations) => ({
    path,
    declarations,
    selectors: [
      selector(
        ':host',
        variant ? pseudoClass('state', variant) : null,
        STATE_MAP[path],
      ),
    ],
  });
}

function createPackage(set: string, variant?: string): TokenPackage {
  return t
    .set(set)
    .group(groupCardTokens)
    .select((path) => path in STATE_MAP, allowedTokens)
    .renderDeclarations(createRenderer(variant))
    .append('default', {
      'state-layer.color': `${set}.pressed.state-layer.color`,
      'state-layer.opacity': `${set}.pressed.state-layer.opacity`,
      'ripple.color': CSSVariable.ref('state-layer.color'),
      'ripple.opacity': CSSVariable.ref('state-layer.opacity'),
      'focus-layer.color': `${set}.focus.state-layer.color`,
      'focus-layer.opacity': `${set}.focus.state-layer.opacity`,
      'focus.indicator.color': `${set}.focus.indicator.color`,
      'focus.indicator.thickness': `${set}.focus.indicator.thickness`,
      'focus.indicator.outline.offset': `${set}.focus.indicator.outline.offset`,
      ...(variant === 'outlined'
        ? { 'focus.outline.color': `${set}.focus.outline.color` }
        : {}),
    })
    .build();
}

export const interactiveDefaultTokens: ReadonlySignal<TokenPackage> = computed(
  () => createPackage('md.comp.filled-card'),
);

export const interactiveElevatedTokens: ReadonlySignal<TokenPackage> = computed(
  () => createPackage('md.comp.elevated-card', 'elevated'),
);

export const interactiveOutlinedTokens: ReadonlySignal<TokenPackage> = computed(
  () => createPackage('md.comp.outlined-card', 'outlined'),
);
