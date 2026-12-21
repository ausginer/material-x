import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { DeclarationBlockRenderer } from '@ydinjs/tproc/TokenPackage.js';
import type { Grouper } from '@ydinjs/tproc/utils.js';
import { toolbarColorProperty } from '../../../button/styles/utils.ts';

const STANDARD_SET_NAME = 'md.comp.toolbar.standard';
const VIBRANT_SET_NAME = 'md.comp.toolbar.vibrant';
const CONTAINER_COLOR = 'container.color';
const HOST = ':host';
const VIBRANT_HOST = ":host([color='vibrant'])";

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
      tokenName === CONTAINER_COLOR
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
 * The standard and the vibrant color sets. The host declares the surface's
 * color. The element that `container` selects in the shadow tree declares the
 * buttons' colors, or the host does without it. The vibrant set declares only
 * what differs from the standard one.
 */
export function createColorTokens(
  container?: string,
): readonly [ReadonlySignal<TokenPackage>, ReadonlySignal<TokenPackage>] {
  const render =
    (host: string, buttons: string): DeclarationBlockRenderer =>
    (path, declarations) => {
      if (host === buttons) {
        return { path, declarations, selectors: [host] };
      }

      const { [CONTAINER_COLOR]: containerColor, ...buttonColors } =
        declarations;

      return [
        {
          path,
          declarations: { [CONTAINER_COLOR]: containerColor! },
          selectors: [host],
        },
        { path, declarations: buttonColors, selectors: [buttons] },
      ];
    };

  const standard = computed(() =>
    t
      .set(STANDARD_SET_NAME)
      .group(groupColorTokens)
      .append('default', DISABLED_TOKENS)
      .renderDeclarations(render(HOST, container ?? HOST))
      .build(),
  );

  const vibrant = computed(() =>
    t
      .set(VIBRANT_SET_NAME)
      .group(groupColorTokens)
      .extend((m) => {
        m.state('default').extends(standard.value.effective('default'));
      })
      .renderDeclarations(
        render(
          VIBRANT_HOST,
          container ? `${VIBRANT_HOST} ${container}` : VIBRANT_HOST,
        ),
      )
      .build(),
  );

  return [standard, vibrant];
}
