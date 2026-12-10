import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t } from '@ydinjs/tproc/index.js';
import type { TokenPackage } from '@ydinjs/tproc/TokenPackage.js';
import { defaultFilledTokens, defaultTokens } from '../default/tokens.ts';
import {
  buttonAllowedTokensSelector,
  mainTokenSelector,
  createButtonExtensions,
  createScopedDeclarationRenderer,
  fixFullShape,
  groupButtonTokens,
  omitBaseSpacing,
} from '../utils.ts';

const SET_NAME = 'md.comp.button.text';

const specialTokens = {
  'container.color': 'transparent',
  'state-layer.color': `${SET_NAME}.pressed.state-layer.color`,
  'press-layer.opacity': `${SET_NAME}.pressed.state-layer.opacity`,
  'focus-layer.color': `${SET_NAME}.focused.state-layer.color`,
};

const renderer = createScopedDeclarationRenderer({
  name: 'color',
  value: 'text',
});

export const textTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(SET_NAME)
    .group(groupButtonTokens)
    .select(buttonAllowedTokensSelector, omitBaseSpacing)
    .select(mainTokenSelector)
    .append('default', specialTokens)
    .extend(
      createButtonExtensions(defaultTokens.value, defaultFilledTokens.value),
    )
    .adjustTokens(fixFullShape)
    .renderDeclarations(renderer)
    .build(),
);
