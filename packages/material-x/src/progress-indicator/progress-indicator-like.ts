import { Bool, Num } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
export class ProgressIndicatorLike extends AnyElement {
  @attribute(Num) accessor value!: number | null;
  @attribute(Num) accessor max!: number | null;
  @attribute(Bool) accessor wavy!: boolean;
}

export type ProgressIndicatorLikeProps = Props<typeof ProgressIndicatorLike>;
