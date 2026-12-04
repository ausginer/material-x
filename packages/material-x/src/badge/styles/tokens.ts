import { computed, type ReadonlySignal } from '@preact/signals-core';
import { t, type TokenPackage } from '@ydinjs/tproc/index.js';
import type { ResolveAdjuster } from '@ydinjs/tproc/resolve.js';
import * as CSSVariable from '@ydinjs/tproc/variable.js';
import { createFullShapeFix } from '../../core/styles/utils.ts';

// The set gives the label's type twice, as the composite `label-text.type` and
// as `label-text.font` and its siblings. The styles read the second.
const TYPE_COMPOSITE = 'large.label-text.type';

/** `corner.full` is half of the variant's height, which `--_shape-full` holds. */
const fixFullShape: ResolveAdjuster = createFullShapeFix(
  CSSVariable.ref('shape.full'),
  (entry) => entry.includes('shape'),
);

/** `md.comp.badge`: both variants' size, shape and colour, and the large one's label. */
export const badgeTokens: ReadonlySignal<TokenPackage> = computed(() =>
  t
    .set('md.comp.badge')
    .select((_, tokenName) => tokenName !== TYPE_COMPOSITE)
    .adjustTokens(fixFullShape)
    .build(),
);
