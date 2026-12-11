import { computed, type ReadonlySignal } from '@preact/signals-core';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';

/**
 * The tab's own values, which are the same in both variants: the motion of the
 * indicator as the page selects another tab, which no token of the tab sets
 * names and which `mx-navigation-item` shares, and the spaces that
 * `components/tabs` gives and no token does. The inline padding is figure
 * `specs-7`'s _16_ at each active tab's content. The primary indicator's inset
 * and minimum length, the space between an inline icon and the label, between
 * an inline label and the badge, and the badge's overlap of a stacked icon are
 * the rows of _Measurements_ of those names.
 */
export const tabTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set({
      'indicator.duration': motionEffects['expressive.fast-spatial.duration'],
      'indicator.easing': motionEffects['expressive.fast-spatial'],
      'padding-inline': '16px',
      'active-indicator.inset': '2px',
      'active-indicator.min-length': '24px',
      'icon-label-space': '8px',
      'label-badge-space': '4px',
      'badge.overlap': '6px',
    })
    .build(),
);
