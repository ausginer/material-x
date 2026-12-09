import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import { attribute, selector } from '@ydinjs/tproc/selector.js';
import type { Grouper, TokenSet } from '@ydinjs/tproc/utils.js';

/** The basic dialog's tokens. Its actions draw their own. */
const BASIC_TOKENS: ReadonlySet<string> = new Set([
  'container.color',
  'container.shape',
  'container.elevation',
  'headline.color',
  'headline.font',
  'headline.weight',
  'headline.size',
  'headline.line-height',
  'headline.tracking',
  'supporting-text.color',
  'supporting-text.font',
  'supporting-text.weight',
  'supporting-text.size',
  'supporting-text.line-height',
  'supporting-text.tracking',
  'with-icon.icon.color',
  'with-icon.icon.size',
]);

/** The full-screen dialog's tokens. Its actions draw their own. */
const FULL_SCREEN_TOKENS: ReadonlySet<string> = new Set([
  'container.color',
  'container.shape',
  'container.elevation',
  'header.container.color',
  'header.container.elevation',
  'header.container.height',
  'header.on-scroll.container.color',
  'header.on-scroll.container.elevation',
  'header.headline.color',
  'header.headline.font',
  'header.headline.weight',
  'header.headline.size',
  'header.headline.line-height',
  'header.headline.tracking',
  'header.icon.color',
  'header.icon.size',
]);

function createGrouper(tokens: ReadonlySet<string>): Grouper {
  return (tokenName) =>
    tokens.has(tokenName) ? { path: 'default', tokenName } : null;
}

/*
 * Values that no token of `md.comp.dialog` gives, for both layouts:
 * - the scrim's colour, and its opacity, which no page of the spec copy
 *   states and no set of the store has. It is the search view's value, the
 *   one commonly used for Material's scrim;
 * - the entry's and the exit's fade, `md.sys.motion`'s expressive default
 *   and fast effects curves (`components/dialogs`, "Behavior", "Enter and
 *   exit", whose video is a fade);
 * - the basic dialog's measurements (`components/dialogs`, "Specs", "Basic
 *   dialog measurements"): its width, its padding, the space between the icon
 *   and the headline and between the headline and the content, the space
 *   between the content and the actions, and between the buttons;
 * - the basic dialog's distance from the window's edges (`components/dialogs`,
 *   "Guidelines", "Adaptive design", figure `guidelines-33`).
 */
const BASIC_NAMED_TOKENS: TokenSet = {
  'scrim.color': 'md.sys.color.scrim',
  'scrim.opacity': 0.32,
  'enter.easing': motionEffects['expressive.default-effects'],
  'enter.duration': motionEffects['expressive.default-effects.duration'],
  'exit.easing': motionEffects['expressive.fast-effects'],
  'exit.duration': motionEffects['expressive.fast-effects.duration'],
  'container.min-width': '280px',
  'container.max-width': '560px',
  'container.padding': '24px',
  'icon.headline-space': '16px',
  'headline.content-space': '16px',
  'content.actions-space': '24px',
  'actions.space': '8px',
  'window.margin': '56px',
};

/*
 * The full-screen dialog's measurements that no token gives
 * (`components/dialogs`, "Specs", "Full-screen dialog measurements", and
 * figures `specs-4` and `specs-6`): the content's inline padding; the close
 * button's 48px target 4px from the start edge, which puts its 24px icon 16px
 * from the edge; the headline's start, 56px from the start edge with a close
 * button and 24px without; the actions' end, 12px from the end edge; and the
 * space between the headline and the actions.
 */
const FULL_SCREEN_NAMED_TOKENS: TokenSet = {
  'content.padding-inline': '24px',
  'header.close.leading-space': '4px',
  'header.close.target-size': '48px',
  'header.headline.leading-space': '24px',
  'header.headline.leading-space.with-close': '56px',
  'header.actions.trailing-space': '12px',
  'header.headline-actions-space': '8px',
};

/** `md.comp.dialog`, the basic layout, on `:host`. */
export const dialogTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.dialog')
    .group(createGrouper(BASIC_TOKENS))
    .append('default', BASIC_NAMED_TOKENS)
    .build(),
);

/** `md.comp.full-screen-dialog`, on `:host([layout='full-screen'])`. */
export const fullScreenDialogTokens: ReadonlySignal<TokenPackage> = computed(
  () =>
    t
      .set('md.comp.full-screen-dialog')
      .group(createGrouper(FULL_SCREEN_TOKENS))
      .append('default', FULL_SCREEN_NAMED_TOKENS)
      .renderDeclarations((path, declarations) => ({
        path,
        declarations,
        selectors: [selector(':host', attribute('layout', 'full-screen'))],
      }))
      .build(),
);
