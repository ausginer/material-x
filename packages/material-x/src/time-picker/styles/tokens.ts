import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { Grouper, TokenSet } from '@ydinjs/tproc/utils.js';

/** The tokens of the modal picker, its dial and its container. */
const MODAL_TOKEN = /^(?:modal|dial|gap\.actions|padding)\b/u;
/** The tokens that no part of the modal picker draws. */
const NOT_MODAL_TOKEN = /^(?:inline|dial)\b/u;
const SUPPORT_TOKENS: ReadonlySet<string> = new Set([
  'supporting-text.type',
  'supporting-text.color',
  'supporting-text.padding.horizontal',
  'error.supporting-text.color',
  'gap.container-supporting-text',
]);

/*
 * Values that `md.comp.time-pickers` doesn't give: the motion of a period's
 * corners and of its state layer, and the opacity of a disabled period, which
 * the page's _States_ image shows with no number.
 */
const NAMED_TOKENS: TokenSet = {
  'disabled.opacity': 'md.sys.state.disabled.state-layer-opacity',
  'spatial.easing': motionEffects['expressive.fast-spatial'],
  'spatial.duration': motionEffects['expressive.fast-spatial.duration'],
};

/*
 * The fade of the dialog is `mx-dialog`'s, `md.sys.motion`'s expressive default
 * and fast effects, and so is its elevation, which `md.comp.time-pickers`
 * doesn't give.
 */
const NAMED_MODAL_TOKENS: TokenSet = {
  'container.elevation': 'md.comp.dialog.container.elevation',
  'enter.easing': motionEffects['expressive.default-effects'],
  'enter.duration': motionEffects['expressive.default-effects.duration'],
  'exit.easing': motionEffects['expressive.fast-effects'],
  'exit.duration': motionEffects['expressive.fast-effects.duration'],
  'spatial.easing': motionEffects['expressive.fast-spatial'],
  'spatial.duration': motionEffects['expressive.fast-spatial.duration'],
};

const groupInline: Grouper = (tokenName) =>
  MODAL_TOKEN.test(tokenName) ? null : { path: 'default', tokenName };

const groupModal: Grouper = (tokenName) =>
  NOT_MODAL_TOKEN.test(tokenName) ? null : { path: 'default', tokenName };

const groupSupport: Grouper = (tokenName) =>
  SUPPORT_TOKENS.has(tokenName) ? { path: 'default', tokenName } : null;

/** `md.comp.time-pickers`: the picker in the page. */
export const inlineTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.time-pickers')
    .group(groupInline)
    .append('default', NAMED_TOKENS)
    .build(),
);

/** `md.comp.time-pickers`: the dialog with the scroll fields. */
export const modalTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.time-pickers')
    .group(groupModal)
    .append('default', NAMED_MODAL_TOKENS)
    .build(),
);

/** `md.comp.text-fields`: the text below the picker, as below a text field. */
export const supportTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t.set('md.comp.text-fields').group(groupSupport).build(),
);
