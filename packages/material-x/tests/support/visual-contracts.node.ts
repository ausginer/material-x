import type { ReadonlySignal } from '@preact/signals-core';
import { defineBrowserCommand } from '@vitest/browser';
import type { TokenPackage } from '@ydinjs/tproc/TokenPackage.js';
import type { BrowserCommand } from 'vitest/node';

export type TokenContractRequest = Readonly<{
  contract: string;
  state: string;
  tokens: readonly string[];
}>;

export type TokenContractResponse = Readonly<{
  profile: 'expressive-web';
  contract: string;
  state: string;
  values: Readonly<Record<string, string | number>>;
}>;

/**
 * Material tokens that a row names, such as
 * `md.comp.checkbox.unselected.hover.outline.color`. A sub-token of a composite
 * token is named by the composite's name, a dot and the sub-token, such as
 * `md.comp.app-bar.small.title.font.font-size`.
 */
export type MaterialTokenRequest = Readonly<{
  tokens: readonly string[];
}>;

export type MaterialTokenResponse = Readonly<{
  values: Readonly<Record<string, string | number>>;
}>;

type ContractRegistry = Readonly<Record<string, ReadonlySignal<TokenPackage>>>;

/*
 * The registry is built lazily. Importing a component's `styles/**\/tokens.ts`
 * pulls in tproc, whose DB performs a top-level async load; doing that at module
 * scope would initialize Material tproc for every project that merely imports
 * the browser-command map (including core). Loading on first use scopes the
 * cost to the Material X projects that actually resolve a contract.
 */
let registry: Promise<ContractRegistry> | undefined;

/**
 * The close button's own set in `color`. The FAB draws the open button from its
 * own sets, so the FAB menu's styles don't have this one.
 */
async function createFABMenuCloseButtonTokens(
  color: string,
): Promise<ReadonlySignal<TokenPackage>> {
  const { computed } = await import('@preact/signals-core');
  const { t } = await import('@ydinjs/tproc/index.js');

  return computed(() =>
    t
      .set(`md.comp.fab-menu.${color}.close-button`)
      .group((tokenName) => {
        const [first, ...rest] = tokenName.split('.');
        const isState = ['hovered', 'focused', 'pressed'].includes(first!);

        return {
          path: isState ? first! : 'default',
          tokenName: `close-button.${isState ? rest.join('.') : tokenName}`,
        };
      })
      .build(),
  );
}

async function loadRegistry(): Promise<ContractRegistry> {
  const [
    size,
    def,
    elevated,
    tonal,
    outlined,
    text,
    standard,
    connected,
    checkbox,
    radio,
    slider,
    sliderSize,
    icon,
    textField,
    outlinedTextField,
    select,
    outlinedSelect,
    listItem,
    listReorder,
    elevation,
    focus,
    fabColor,
    fabExtended,
    card,
    elevatedCard,
    outlinedCard,
    topAppBar,
    divider,
    badge,
    loadingIndicator,
    menu,
    progressIndicator,
    linearProgressIndicator,
    circularProgressIndicator,
    switchDefault,
    split,
    navigationBar,
    searchBar,
    searchView,
    navigationRail,
    dialog,
    plainTooltip,
    richTooltip,
    chip,
    fabDefault,
    fabSize,
    fabTonal,
    snackbar,
    tabs,
    dockedToolbar,
    floatingToolbar,
    bottomSheet,
    carouselItem,
    datePicker,
    fabMenu,
    sideSheet,
    timePicker,
  ] = await Promise.all([
    import('../../src/button/styles/size/tokens.ts'),
    import('../../src/button/styles/default/tokens.ts'),
    import('../../src/button/styles/elevated/tokens.ts'),
    import('../../src/button/styles/tonal/tokens.ts'),
    import('../../src/button/styles/outlined/tokens.ts'),
    import('../../src/button/styles/text/tokens.ts'),
    import('../../src/button-group/styles/standard/tokens.ts'),
    import('../../src/button-group/styles/connected/tokens.ts'),
    import('../../src/checkbox/styles/default/tokens.ts'),
    import('../../src/radio/styles/default/tokens.ts'),
    import('../../src/slider/styles/default/tokens.ts'),
    import('../../src/slider/styles/size/tokens.ts'),
    import('../../src/button/styles/icon/tokens.ts'),
    import('../../src/text-field/styles/default/tokens.ts'),
    import('../../src/text-field/styles/outlined/tokens.ts'),
    import('../../src/select/styles/default/tokens.ts'),
    import('../../src/select/styles/outlined/tokens.ts'),
    import('../../src/list/styles/item/tokens.ts'),
    import('../../src/list/styles/sortable/tokens.ts'),
    import('../../src/core/styles/elevation/tokens.ts'),
    import('../../src/core/styles/focus/tokens.ts'),
    import('../../src/fab/styles/color/tokens.ts'),
    import('../../src/fab/styles/extended/tokens.ts'),
    import('../../src/card/styles/default/tokens.ts'),
    import('../../src/card/styles/elevated/tokens.ts'),
    import('../../src/card/styles/outlined/tokens.ts'),
    import('../../src/top-app-bar/styles/default/tokens.ts'),
    import('../../src/divider/styles/default/tokens.ts'),
    import('../../src/badge/styles/tokens.ts'),
    import('../../src/loading-indicator/styles/default/tokens.ts'),
    import('../../src/menu/styles/default/tokens.ts'),
    import('../../src/progress-indicator/styles/default/tokens.ts'),
    import('../../src/progress-indicator/styles/linear/tokens.ts'),
    import('../../src/progress-indicator/styles/circular/tokens.ts'),
    import('../../src/switch/styles/default/tokens.ts'),
    import('../../src/button/styles/split/tokens.ts'),
    import('../../src/navigation/styles/bar/tokens.ts'),
    import('../../src/search/styles/bar/tokens.ts'),
    import('../../src/search/styles/view/tokens.ts'),
    import('../../src/navigation/styles/rail/tokens.ts'),
    import('../../src/dialog/styles/tokens.ts'),
    import('../../src/tooltip/styles/plain/tokens.ts'),
    import('../../src/tooltip/styles/rich/tokens.ts'),
    import('../../src/chip/styles/tokens.ts'),
    import('../../src/fab/styles/default/tokens.ts'),
    import('../../src/fab/styles/size/tokens.ts'),
    import('../../src/fab/styles/tonal/tokens.ts'),
    import('../../src/snackbar/styles/tokens.ts'),
    import('../../src/tabs/styles/bar/tokens.ts'),
    import('../../src/toolbar/styles/docked/tokens.ts'),
    import('../../src/toolbar/styles/floating/tokens.ts'),
    import('../../src/bottom-sheet/styles/tokens.ts'),
    import('../../src/carousel/styles/item/tokens.ts'),
    import('../../src/date-picker/styles/tokens.ts'),
    import('../../src/fab-menu/styles/default/tokens.ts'),
    import('../../src/side-sheet/styles/tokens.ts'),
    import('../../src/time-picker/styles/tokens.ts'),
  ]);

  // Both group token arrays are indexed by `BUTTON_GROUP_SIZES`:
  // [xsmall, small, medium, large, xlarge]. The extended FAB's array is
  // [small, tertiary-container, tertiary, primary, secondary,
  // primary-container, secondary-container, large, medium]. The FAB's colour
  // array is [primary, secondary], its size array [large, medium], and its
  // tonal array [tertiary, primary, secondary]. The split button's starts
  // with its small size and goes on with xsmall, medium, large and xlarge.
  return {
    'button.size.xsmall': size.mainTokens[0]!,
    'button.size.small': size.defaultSizeMainTokens,
    'button.size.medium': size.mainTokens[1]!,
    'button.size.large': size.mainTokens[2]!,
    'button.size.xlarge': size.mainTokens[3]!,
    'button.color.filled': def.defaultFilledTokens,
    'button.color.elevated': elevated.elevatedTokens,
    'button.color.tonal': tonal.tonalTokens,
    'button.color.outlined': outlined.outlinedTokens,
    'button.color.text': text.textTokens,
    'button-group.standard.xsmall': standard.standardTokens[0]!,
    'button-group.standard.small': standard.standardTokens[1]!,
    'button-group.standard.medium': standard.standardTokens[2]!,
    'button-group.standard.large': standard.standardTokens[3]!,
    'button-group.standard.xlarge': standard.standardTokens[4]!,
    'split-button.xsmall': split.sizeTokens[1]!,
    'split-button.small': split.sizeTokens[0]!,
    'split-button.medium': split.sizeTokens[2]!,
    'split-button.large': split.sizeTokens[3]!,
    'split-button.xlarge': split.sizeTokens[4]!,
    'button-group.connected.xsmall': connected.connectedTokens[0]!,
    'button-group.connected.small': connected.connectedTokens[1]!,
    'button-group.connected.medium': connected.connectedTokens[2]!,
    'button-group.connected.large': connected.connectedTokens[3]!,
    'button-group.connected.xlarge': connected.connectedTokens[4]!,
    'checkbox.default': checkbox.defaultTokens,
    'checkbox.error': checkbox.errorTokens,
    'radio.default': radio.defaultTokens,
    'slider.default': slider.defaultTokens,
    'slider.size.xsmall': sliderSize.defaultSizeTokens,
    'slider.size.small': sliderSize.sizeTokens[0]!,
    'slider.size.medium': sliderSize.sizeTokens[1]!,
    'slider.size.large': sliderSize.sizeTokens[2]!,
    'slider.size.xlarge': sliderSize.sizeTokens[3]!,
    'text-field.default': textField.defaultTokens,
    'text-field.error': textField.defaultErrorTokens,
    'text-field.disabled': textField.defaultDisabledTokens,
    'text-field.outlined': outlinedTextField.outlinedTokens,
    'text-field.outlined.error': outlinedTextField.outlinedErrorTokens,
    'text-field.outlined.disabled': outlinedTextField.outlinedDisabledTokens,
    'select.filled': select.defaultTokens,
    'select.filled.error': select.defaultErrorTokens,
    'select.filled.disabled': select.defaultDisabledTokens,
    'select.outlined': outlinedSelect.outlinedTokens,
    'select.outlined.error': outlinedSelect.outlinedErrorTokens,
    'select.outlined.disabled': outlinedSelect.outlinedDisabledTokens,
    'list-item.default': listItem.listItemTokens,
    'list.reorder': listReorder.reorderTokens,
    elevation: elevation.elevationTokens,
    'focus.default': focus.focusTokens,
    'fab.size.default': fabDefault.defaultTokens,
    'fab.size.medium': fabSize.sizeTokens[1]!,
    'fab.size.large': fabSize.sizeTokens[0]!,
    'fab.color.default': fabColor.defaultColorTokens,
    'fab.color.primary': fabColor.colorTokens[0]!,
    'fab.color.secondary': fabColor.colorTokens[1]!,
    'fab.tonal.tertiary': fabTonal.tonalTokens[0]!,
    'fab.tonal.primary': fabTonal.tonalTokens[1]!,
    'fab.tonal.secondary': fabTonal.tonalTokens[2]!,
    'fab.extended.small': fabExtended.extendedTokens[0]!,
    'fab.extended.medium': fabExtended.extendedTokens.at(-1)!,
    'fab.extended.large': fabExtended.extendedTokens.at(-2)!,
    'fab.extended.tertiary': fabExtended.extendedTokens[2]!,
    'fab.extended.primary': fabExtended.extendedTokens[3]!,
    'fab.extended.secondary': fabExtended.extendedTokens[4]!,
    'fab.extended.tonal.tertiary': fabExtended.extendedTokens[1]!,
    'fab.extended.tonal.primary': fabExtended.extendedTokens[5]!,
    'fab.extended.tonal.secondary': fabExtended.extendedTokens[6]!,
    'carousel-item': carouselItem.itemTokens,
    'card.filled': card.defaultTokens,
    'card.elevated': elevatedCard.elevatedTokens,
    'card.outlined': outlinedCard.outlinedTokens,
    'top-app-bar.default': topAppBar.topAppBarTokens,
    'navigation-bar': navigationBar.navigationBarTokens,
    'navigation-bar.item.vertical': navigationBar.verticalItemTokens,
    'navigation-bar.item.horizontal': navigationBar.horizontalItemTokens,
    'search-bar': searchBar.searchBarTokens,
    'search-view': searchView.searchViewTokens,
    dialog: dialog.dialogTokens,
    'full-screen-dialog': dialog.fullScreenDialogTokens,
    'plain-tooltip': plainTooltip.plainTooltipTokens,
    'rich-tooltip': richTooltip.richTooltipTokens,
    'filter-chip': chip.filterTokens,
    'filter-chip.elevated': chip.filterElevatedTokens,
    'input-chip': chip.inputTokens,
    snackbar: snackbar.snackbarTokens,
    'tabs.primary': tabs.primaryTokens,
    'tabs.secondary': tabs.secondaryTokens,
    'tabs.divider': tabs.dividerTokens,
    'toolbar.docked': dockedToolbar.dockedTokens,
    'toolbar.docked.color.standard': dockedToolbar.standardColorTokens,
    'toolbar.docked.color.vibrant': dockedToolbar.vibrantColorTokens,
    'bottom-sheet': bottomSheet.bottomSheetTokens,
    'date-picker.modal': datePicker.modalTokens,
    'date-picker.modal.input': datePicker.inputTokens,
    'time-picker.inline': timePicker.inlineTokens,
    'time-picker.modal': timePicker.modalTokens,
    'time-picker.toggle': timePicker.toggleTokens,
    'time-picker.support': timePicker.supportTokens,
    'fab-menu': fabMenu.commonTokens,
    // The items' array is in this order of colors.
    ...Object.fromEntries(
      (
        await Promise.all(
          ['tertiary', 'primary', 'secondary'].map(async (color, index) => [
            [
              `fab-menu.close-button.${color}`,
              await createFABMenuCloseButtonTokens(color),
            ],
            [`fab-menu.item.${color}`, fabMenu.itemTokens[index]!],
          ]),
        )
      ).flat(),
    ),
    'side-sheet': sideSheet.sideSheetTokens,
    'toolbar.floating': floatingToolbar.floatingTokens,
    'toolbar.floating.fab': floatingToolbar.fabTokens,
    'toolbar.floating.color.standard': floatingToolbar.standardColorTokens,
    'toolbar.floating.color.vibrant': floatingToolbar.vibrantColorTokens,
    'navigation-rail': navigationRail.navigationRailTokens,
    'navigation-rail.collapsed': navigationRail.collapsedRailTokens,
    'navigation-rail.expanded': navigationRail.expandedRailTokens,
    'navigation-rail.item': navigationRail.railItemTokens,
    'navigation-rail.item.vertical': navigationRail.verticalItemTokens,
    'navigation-rail.item.horizontal': navigationRail.horizontalItemTokens,
    divider: divider.defaultTokens,
    badge: badge.badgeTokens,
    'loading-indicator': loadingIndicator.defaultTokens,
    'menu.common': menu.commonTokens,
    'menu.standard': menu.standardTokens,
    'menu.vibrant': menu.vibrantTokens,
    'progress-indicator': progressIndicator.defaultTokens,
    'progress-indicator.linear': linearProgressIndicator.linearTokens,
    'progress-indicator.circular': circularProgressIndicator.circularTokens,
    switch: switchDefault.defaultTokens,
    'icon-button.color.filled':
      icon.variantTokens[icon.VARIANTS.indexOf('filled')]!,
    'icon-button.color.tonal':
      icon.variantTokens[icon.VARIANTS.indexOf('tonal')]!,
    'icon-button.color.standard':
      icon.variantTokens[icon.VARIANTS.indexOf('standard')]!,
    'switch-button.color.filled': def.defaultSwitchFilledTokens,
    'switch-button.color.elevated': elevated.elevatedSwitchTokens,
    'switch-button.color.tonal': tonal.tonalSwitchTokens,
    'switch-button.color.outlined': outlined.outlinedSwitchTokens,
    'switch-icon-button.color.filled':
      icon.variantSwitchTokens[icon.VARIANTS.indexOf('filled')]!,
    'switch-icon-button.color.tonal':
      icon.variantSwitchTokens[icon.VARIANTS.indexOf('tonal')]!,
    'switch-icon-button.color.standard':
      icon.variantSwitchTokens[icon.VARIANTS.indexOf('standard')]!,
  };
}

export async function resolveTokenContract(
  request: TokenContractRequest,
): Promise<TokenContractResponse> {
  const contracts = await (registry ??= loadRegistry());
  const tokenPackage = contracts[request.contract];

  if (!tokenPackage) {
    throw new Error(`Unknown token contract: ${request.contract}`);
  }

  const state = tokenPackage.value.effective(request.state);

  if (!state) {
    throw new Error(
      `Missing state "${request.state}" in token contract "${request.contract}"`,
    );
  }

  const values = Object.fromEntries(
    request.tokens.map((token) => {
      const value = state[token];

      if (value == null) {
        throw new Error(
          `Missing token "${token}" in state "${request.state}" of contract "${request.contract}"`,
        );
      }

      return [token, value];
    }),
  );

  return {
    profile: 'expressive-web',
    contract: request.contract,
    state: request.state,
    values,
  };
}

/**
 * Resolves each named Material token as a package's `append` resolves the same
 * name: a system color becomes its public custom property with the theme's
 * value as fallback, and a composite token gives each sub-token under
 * `<name>.<sub-token>`. A row whose requirement names its token compares with
 * this rather than with a package's effective value, which comes from the
 * naming under test.
 */
export async function resolveMaterialTokens(
  request: MaterialTokenRequest,
): Promise<MaterialTokenResponse> {
  const { resolveSet } = await import('@ydinjs/tproc/resolve.js');
  // Each name is resolved with the name one segment shorter, its composite if
  // it names a sub-token. `resolveSet` expands a composite into the keys
  // `<composite>.<sub-token>`, so either resolution answers under the requested
  // name. A shorter name that isn't a composite resolves to nothing, or to a
  // key the row didn't request.
  const resolved = resolveSet(
    Object.fromEntries(
      request.tokens.flatMap((token) => {
        const composite = token.slice(0, token.lastIndexOf('.'));
        return [
          [composite, composite],
          [token, token],
        ];
      }),
    ),
  );

  const values = Object.fromEntries(
    request.tokens.map((token) => {
      const value = resolved[token];

      if (value == null) {
        throw new Error(`Unknown Material token "${token}"`);
      }

      return [token, value];
    }),
  );

  return { values };
}

export const tokenContractCommands: Readonly<
  Record<string, BrowserCommand<any[]>>
> = {
  resolveTokenContract: defineBrowserCommand<[TokenContractRequest]>(
    (_context, request): Promise<TokenContractResponse> =>
      resolveTokenContract(request),
  ),
  resolveMaterialTokens: defineBrowserCommand<[MaterialTokenRequest]>(
    (_context, request): Promise<MaterialTokenResponse> =>
      resolveMaterialTokens(request),
  ),
};
