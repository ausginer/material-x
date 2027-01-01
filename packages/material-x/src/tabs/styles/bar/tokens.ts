import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { DeclarationBlockRenderer } from '@ydinjs/tproc/TokenPackage.js';
import type { Grouper } from '@ydinjs/tproc/utils.js';

const PRIMARY = 'md.comp.primary-navigation-tab';
const SECONDARY = 'md.comp.secondary-navigation-tab';

const TABS = ':is(mx-tab, mx-link-tab)';

/*
 * The deprecated divider tokens give way to `md.comp.divider`, and the tabs
 * draw no shadow at elevation level 0.
 */
const OMITTED = /^(?:divider\.|container\.(?:elevation|shadow-color)$)/u;

/*
 * A secondary tab's hovered, focused and pressed colours are the same
 * selected or not. They are given to the tab under the primary set's names
 * for both, so the tab's sheet reads one name for each.
 */
const SECONDARY_STATE =
  /^(?:with-icon\.)?(hover|focus|pressed)\.(?!indicator)/u;

/**
 * Each set's tokens under the names that the tab's sheet reads: without the
 * `with-label-text.` and `with-icon.` prefixes, which only tell a tab's parts
 * apart, and with the container's colour on the bar.
 */
const groupTokens: Grouper = (tokenName) => {
  if (OMITTED.test(tokenName) || SECONDARY_STATE.test(tokenName)) {
    return null;
  }

  if (tokenName === 'container.color') {
    return { path: 'bar', tokenName };
  }

  return {
    path: 'tab',
    tokenName: tokenName
      .replace(/^with-icon-and-label-text\./u, 'icon-and-label.')
      .replace(/^with-(?:label-text|icon)\./u, ''),
  };
};

/** The secondary set's state tokens, for a tab selected or not. */
function secondaryStateTokens(): Readonly<Record<string, string>> {
  const tokens: Record<string, string> = {};

  for (const state of ['hover', 'focus', 'pressed']) {
    for (const selection of ['active', 'inactive']) {
      tokens[`${selection}.${state}.label-text.color`] =
        `${SECONDARY}.${state}.label-text.color`;
      tokens[`${selection}.${state}.icon.color`] =
        `${SECONDARY}.with-icon.${state}.icon.color`;
      tokens[`${selection}.${state}.state-layer.color`] =
        `${SECONDARY}.${state}.state-layer.color`;
      tokens[`${selection}.${state}.state-layer.opacity`] =
        `${SECONDARY}.${state}.state-layer.opacity`;
    }
  }

  return tokens;
}

/*
 * A secondary tab with an icon is as tall as one without (`components/tabs`,
 * figure `specs-7`), which the set doesn't give.
 */
const SECONDARY_TAB_TOKENS = {
  'icon-and-label.container.height': `${SECONDARY}.container.height`,
};

function createRenderer(host: string): DeclarationBlockRenderer {
  return (path, declarations) => ({
    path,
    declarations,
    selectors: [path === 'bar' ? `${host} .bar` : `${host} ::slotted(${TABS})`],
  });
}

/** The primary set, which a container with no `variant` gives its tabs. */
export const primaryTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(PRIMARY)
    .group(groupTokens)
    .renderDeclarations(createRenderer(":host(:not([variant='secondary']))"))
    .build(),
);

/** The secondary set, which a secondary container gives its tabs. */
export const secondaryTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set(SECONDARY)
    .group(groupTokens)
    .append('tab', { ...secondaryStateTokens(), ...SECONDARY_TAB_TOKENS })
    .renderDeclarations(createRenderer(":host([variant='secondary'])"))
    .build(),
);

/**
 * The divider's colour and thickness, on the bar, and on the tabs, whose height
 * leaves the thickness to the divider.
 */
export const dividerTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.divider')
    .group((tokenName) => ({ path: 'bar', tokenName: `divider.${tokenName}` }))
    .renderDeclarations((path, declarations) => ({
      path,
      declarations,
      selectors: ['.bar', `::slotted(${TABS})`],
    }))
    .build(),
);
