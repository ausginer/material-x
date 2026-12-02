import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { TokenSet } from '@ydinjs/tproc/utils.js';
import {
  createMenuDeclarationRenderer,
  groupMenuTokens,
  menuTokenSelector,
} from '../utils.ts';

/**
 * The menu's values that no token of `md.comp.menus` gives. The container's
 * block padding is 2px at each block edge, from the expressive menus spec
 * page's redline (`repo:RD-91` property 10). The entry and exit are
 * `md.sys.motion`'s expressive fast spatial curve for the growth and its fast
 * effects curve for the fade.
 */
const SPECIAL_TOKENS: TokenSet = {
  'menu.container.padding.block': '2px',
  'menu.spatial.easing': motionEffects['expressive.fast-spatial'],
  'menu.spatial.duration': motionEffects['expressive.fast-spatial.duration'],
  'menu.effects.easing': motionEffects['expressive.fast-effects'],
  'menu.effects.duration': motionEffects['expressive.fast-effects.duration'],
};

/** `md.comp.menus`, the tokens that both colour styles share, on `:host`. */
export const commonTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.menus')
    .group(groupMenuTokens)
    .select(menuTokenSelector)
    .append('default', SPECIAL_TOKENS)
    .renderDeclarations(createMenuDeclarationRenderer())
    .build(),
);

/** The standard colour style's set, on `:host`. */
export const standardTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.menus.standard')
    .group(groupMenuTokens)
    .select(menuTokenSelector)
    .renderDeclarations(createMenuDeclarationRenderer())
    .build(),
);

/**
 * The vibrant colour style's set, on `:host(:state(vibrant))`. A token that
 * only the standard set gives keeps its standard value.
 */
export const vibrantTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.menus.vibrant')
    .group(groupMenuTokens)
    .select(menuTokenSelector)
    .renderDeclarations(createMenuDeclarationRenderer('vibrant'))
    .extend((m) => {
      m.state('default').extends(standardTokens.value.effective('default'));
    })
    .build(),
);
