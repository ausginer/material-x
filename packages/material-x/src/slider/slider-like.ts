import { Bool, Num, Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

export type SliderSize = 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge';

@trait
export class SliderLike extends AnyElement {
  @attribute(Num) accessor value!: number | null;
  @attribute(Num) accessor min!: number | null;
  @attribute(Num) accessor max!: number | null;
  @attribute(Num) accessor step!: number | null;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<SliderSize>) accessor size!: SliderSize | null;
  @attribute(Bool) accessor indicator!: boolean;
  @attribute(Str) accessor valuetext!: string | null;
}

export type SliderLikeProps = Props<typeof SliderLike>;
