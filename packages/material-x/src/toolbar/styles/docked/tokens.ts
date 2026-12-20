import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import { createColorTokens } from '../color/tokens.ts';

/** The docked set's geometry, on the host. */
export const dockedTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t.set('md.comp.toolbar.docked').build(),
);

const colorTokens = createColorTokens(':host', ":host([color='vibrant'])");

/** The standard color set, on the host, which is the docked toolbar's surface. */
export const standardColorTokens: ReadonlySignal<TokenPackage> = colorTokens[0];

/** The vibrant color set's differences from the standard one. */
export const vibrantColorTokens: ReadonlySignal<TokenPackage> = colorTokens[1];
