import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import { pseudoClass } from '@ydinjs/tproc/selector.js';
import type { ProcessorAdjuster, TokenSet } from '@ydinjs/tproc/utils.js';
import {
  createTextFieldExtensions,
  createTextFieldScopedDeclarationRenderer,
  disabledTokenSelector,
  errorTokenSelector,
  groupTextFieldTokens,
  notDisabledTokenSelector,
  notErrorTokenSelector,
  textFieldAllowedTokensSelector,
} from '../../../core/styles/field/utils.ts';
import { defaultTokens } from '../default/tokens.ts';

const SPECIAL_OUTLINED_TOKENS: TokenSet = {
  'label.populated.padding': '4px',
  'outline.width.max': 'md.comp.outlined-text-field.focus.outline.width',
  'outline.transition.easing': motionEffects['expressive.fast-effects'],
  'outline.transition.duration':
    motionEffects['expressive.fast-effects.duration'],
};

function createPackage(adjuster: ProcessorAdjuster = (processor) => processor) {
  return adjuster(
    t
      .set('md.comp.outlined-text-field')
      .group(groupTextFieldTokens)
      .select(textFieldAllowedTokensSelector),
  ).build();
}

export const outlinedTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createPackage((processor) =>
    processor
      .select(notDisabledTokenSelector, notErrorTokenSelector)
      .append('default', SPECIAL_OUTLINED_TOKENS)
      .extend(createTextFieldExtensions(defaultTokens.value))
      .renderDeclarations(
        createTextFieldScopedDeclarationRenderer(
          pseudoClass('state', 'outlined'),
        ),
      ),
  ),
);

export const outlinedErrorTokens: ReadonlySignal<TokenPackage> = computed(() =>
  createPackage((processor) =>
    processor
      .select(notDisabledTokenSelector, errorTokenSelector)
      .extend(createTextFieldExtensions(outlinedTokens.value))
      .renderDeclarations(
        createTextFieldScopedDeclarationRenderer(
          pseudoClass('state', 'outlined'),
        ),
      ),
  ),
);

export const outlinedDisabledTokens: ReadonlySignal<TokenPackage> = computed(
  () =>
    createPackage((processor) =>
      processor
        .select(disabledTokenSelector, notErrorTokenSelector)
        .extend(createTextFieldExtensions(outlinedTokens.value))
        .renderDeclarations(
          createTextFieldScopedDeclarationRenderer(
            pseudoClass('state', 'outlined'),
          ),
        ),
    ),
);
