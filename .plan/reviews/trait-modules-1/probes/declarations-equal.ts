/**
 * The reviewer's proof 3. Copy material-x's built output from `0ffe1c8cb` to
 * `packages/material-x/.review-rd79/before/` and from `4b1e99814` to
 * `.review-rd79/after/`, copy this file and `declarations-equal.tsconfig.json`
 * there as `check.ts` and `tsconfig.json`, and run `aube exec tsc -p
 * .review-rd79/tsconfig.json` from `packages/material-x`. Expected errors:
 * `Neg` (TS2344) and each name in `Gone` (TS2694 or TS2724). TS2717 comes from
 * the two copies' global tag maps.
 */
import type { IsEqual } from 'type-fest';
import type * as AS from './after/button/split-button.js';
import type * as AC from './after/card/card.js';
import type * as AK from './after/checkbox/checkbox.js';
import type * as AD from './after/divider/divider.js';
import type * as AF from './after/fab/fab.js';
import type * as AL from './after/select/select.js';
import type * as AR from './after/slider/slider.js';
import type * as BS from './before/button/split-button.js';
import type * as BC from './before/card/card.js';
import type * as BK from './before/checkbox/checkbox.js';
import type * as BD from './before/divider/divider.js';
import type * as BF from './before/fab/fab.js';
import type * as BL from './before/select/select.js';
import type * as BR from './before/slider/slider.js';

type T<X extends true> = X;
type I<C extends abstract new (...args: any) => any> = InstanceType<C>;

export type Properties = [
  T<IsEqual<BS.SplitButtonProperties, AS.SplitButtonProperties>>,
  T<IsEqual<BC.CardProperties, AC.CardProperties>>,
  T<IsEqual<BC.CardVariant, AC.CardVariant>>,
  T<IsEqual<BK.CheckboxProperties, AK.CheckboxProperties>>,
  T<IsEqual<BD.DividerProperties, AD.DividerProperties>>,
  T<IsEqual<BD.DividerInset, AD.DividerInset>>,
  T<IsEqual<BD.DividerOrientation, AD.DividerOrientation>>,
  T<IsEqual<BF.FABProperties, AF.FABProperties>>,
  T<IsEqual<BF.FABSize, AF.FABSize>>,
  T<IsEqual<BF.FABColor, AF.FABColor>>,
  T<IsEqual<BF.FABExtended, AF.FABExtended>>,
  T<IsEqual<BL.SelectProperties, AL.SelectProperties>>,
  T<IsEqual<BR.SliderProperties, AR.SliderProperties>>,
  T<IsEqual<BR.SliderSize, AR.SliderSize>>,
];

// Each element's instance keys are the same.
export type Keys = [
  T<IsEqual<keyof I<typeof BS.default>, keyof I<typeof AS.default>>>,
  T<IsEqual<keyof I<typeof BC.default>, keyof I<typeof AC.default>>>,
  T<IsEqual<keyof I<typeof BK.default>, keyof I<typeof AK.default>>>,
  T<IsEqual<keyof I<typeof BD.default>, keyof I<typeof AD.default>>>,
  T<IsEqual<keyof I<typeof BF.default>, keyof I<typeof AF.default>>>,
  T<IsEqual<keyof I<typeof BL.default>, keyof I<typeof AL.default>>>,
  T<IsEqual<keyof I<typeof BR.default>, keyof I<typeof AR.default>>>,
];

// The negative control.
export type Neg = T<IsEqual<BF.FABSize, AR.SliderSize>>;

// Each trait, props type and the old checkbox name is gone from its entry.
export type Gone = [
  AS.SplitButtonLike,
  AS.SplitButtonLikeProps,
  AC.CardLike,
  AC.CardLikeProps,
  AK.Indeterminable,
  AK.IndeterminableProps,
  AK.IndeterminatableProps,
  AD.DividerLike,
  AD.DividerLikeProps,
  AF.FABLike,
  AF.FABLikeProps,
  AL.SelectLike,
  AL.SelectLikeProps,
  AR.SliderLike,
  AR.SliderLikeProps,
];
