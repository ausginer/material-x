import { Bool, Num, Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

export type ScrollFieldMode = 'scroll' | 'input';

@trait
export class ScrollFieldLike extends AnyElement {
  @attribute(Num) accessor value!: number | null;
  @attribute(Num) accessor min!: number | null;
  @attribute(Num) accessor max!: number | null;
  @attribute(Num) accessor step!: number | null;
  @attribute(Bool) accessor loop!: boolean;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<ScrollFieldMode>)
  accessor mode!: ScrollFieldMode | null;
  @attribute(Num) accessor mindigits!: number | null;
}

export type ScrollFieldLikeProps = Props<typeof ScrollFieldLike>;
