import { Bool, Num, Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attributes,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

export type SliderSize = 'small' | 'medium' | 'large' | 'xlarge';

@trait
@attributes({
  value: Num,
  min: Num,
  max: Num,
  step: Num,
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  size: Str as ConverterOf<SliderSize>,
  indicator: Bool,
  valuetext: Str,
})
export class SliderLike extends AnyElement {
  accessor value!: number | null;
  accessor min!: number | null;
  accessor max!: number | null;
  accessor step!: number | null;
  accessor size!: SliderSize | null;
  accessor indicator!: boolean;
  accessor valuetext!: string | null;
}

export type SliderLikeProps = Props<typeof SliderLike>;
