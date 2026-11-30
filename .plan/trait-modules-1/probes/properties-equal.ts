/**
 * Proof 3: each entry's `*Properties`, and the accessor types it re-exports,
 * are the same type before and after the move.
 *
 * Copy material-x's built output from the base into
 * `packages/material-x/.proof-rd79/before/` and from the branch into
 * `.proof-rd79/after/`, copy this file and `properties-equal.tsconfig.json`
 * there as `check.ts` and `tsconfig.json`, and run `aube exec tsc -p
 * .proof-rd79/tsconfig.json` from `packages/material-x`. The only `check.ts`
 * error is the negative control's. The two copies both declare the global tag
 * map, so each `HTMLElementTagNameMap` entry also reports TS2717.
 */
import type { IsEqual } from 'type-fest';
import type * as A1 from './after/button/split-button.js';
import type * as A4 from './after/card/card.js';
import type * as A2 from './after/checkbox/checkbox.js';
import type * as A5 from './after/divider/divider.js';
import type * as A3 from './after/fab/fab.js';
import type * as A7 from './after/select/select.js';
import type * as A6 from './after/slider/slider.js';
import type * as B1 from './before/button/split-button.js';
import type * as B4 from './before/card/card.js';
import type * as B2 from './before/checkbox/checkbox.js';
import type * as B5 from './before/divider/divider.js';
import type * as B3 from './before/fab/fab.js';
import type * as B7 from './before/select/select.js';
import type * as B6 from './before/slider/slider.js';

type Assert<T extends true> = T;

export type Checks = [
  Assert<IsEqual<B1.SplitButtonProperties, A1.SplitButtonProperties>>,
  Assert<IsEqual<B2.CheckboxProperties, A2.CheckboxProperties>>,
  Assert<IsEqual<B3.FABProperties, A3.FABProperties>>,
  Assert<
    IsEqual<
      [B3.FABSize, B3.FABColor, B3.FABExtended],
      [A3.FABSize, A3.FABColor, A3.FABExtended]
    >
  >,
  Assert<IsEqual<B4.CardProperties, A4.CardProperties>>,
  Assert<IsEqual<B4.CardVariant, A4.CardVariant>>,
  Assert<IsEqual<B5.DividerProperties, A5.DividerProperties>>,
  Assert<
    IsEqual<
      [B5.DividerInset, B5.DividerOrientation],
      [A5.DividerInset, A5.DividerOrientation]
    >
  >,
  Assert<IsEqual<B6.SliderProperties, A6.SliderProperties>>,
  Assert<IsEqual<B6.SliderSize, A6.SliderSize>>,
  Assert<IsEqual<B7.SelectProperties, A7.SelectProperties>>,
  // The negative control: two different `*Properties` aren't equal.
  Assert<IsEqual<B4.CardProperties, A5.DividerProperties>>,
];
