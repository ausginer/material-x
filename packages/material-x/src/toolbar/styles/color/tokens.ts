import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { DeclarationBlockRenderer } from '@ydinjs/tproc/TokenPackage.js';
import type { Grouper } from '@ydinjs/tproc/utils.js';
import { toolbarColorProperty } from '../../../button/styles/utils.ts';

const STANDARD_SET_NAME = 'md.comp.toolbar.standard';
const VIBRANT_SET_NAME = 'md.comp.toolbar.vibrant';

/*
 * The set's `container.color` is the toolbar's surface. Every other token
 * colors the button family, and is declared under the name that a button's
 * sheets read (`repo:RD-199`). Each toolbar takes its corners from its own
 * set.
 */
const groupColorTokens: Grouper = (tokenName) => {
  if (tokenName === 'container.shape') {
    return null;
  }

  return {
    path: 'default',
    tokenName:
      tokenName === 'container.color'
        ? tokenName
        : toolbarColorProperty(tokenName),
  };
};

/*
 * A disabled button in a toolbar draws no container (`repo:RD-199`
 * property 2), and the set has no token for it.
 */
const DISABLED_TOKENS = {
  [toolbarColorProperty('disabled.container.opacity')]: '0',
};

/**
 * The two color sets, each rendered on `selector` for `standard` and on
 * `vibrantSelector` for `vibrant`. The vibrant set declares only what
 * differs from the standard one.
 */
export function createColorTokens(
  selector: string,
  vibrantSelector: string,
): readonly [ReadonlySignal<TokenPackage>, ReadonlySignal<TokenPackage>] {
  const render =
    (on: string): DeclarationBlockRenderer =>
    (path, declarations) => ({ path, declarations, selectors: [on] });

  const standard = computed(() =>
    t
      .set(STANDARD_SET_NAME)
      .group(groupColorTokens)
      .append('default', DISABLED_TOKENS)
      .renderDeclarations(render(selector))
      .build(),
  );

  const vibrant = computed(() =>
    t
      .set(VIBRANT_SET_NAME)
      .group(groupColorTokens)
      .extend((m) => {
        m.state('default').extends(standard.value.effective('default'));
      })
      .renderDeclarations(render(vibrantSelector))
      .build(),
  );

  return [standard, vibrant];
}
