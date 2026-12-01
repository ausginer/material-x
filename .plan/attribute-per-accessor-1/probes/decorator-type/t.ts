import { Bool, Num, Str, type ConverterOf } from '../src/attribute.ts';
import type { ConverterFor } from '../src/traits/attribute-traits.ts';

// The naive signature: the accessor's type is inferred from the converter.
declare function attribute<V>(
  converter: ConverterFor<V>,
): <This extends HTMLElement>(
  target: ClassAccessorDecoratorTarget<This, V>,
  context: ClassAccessorDecoratorContext<This, V>,
) => void;

type SliderSize = 'small' | 'large';

export class Ok extends HTMLElement {
  @attribute(Num) accessor value!: number | null;
  @attribute(Bool) accessor indicator!: boolean;
  @attribute(Str) accessor valuetext!: string | null;
  @attribute(Str as ConverterOf<SliderSize>) accessor size!: SliderSize | null;
}

export class Bad extends HTMLElement {
  @attribute(Bool) accessor value!: number | null; // wrong type
  @attribute(Str) accessor size!: SliderSize | null; // wider converter
  @attribute(Num) accessor indicator!: boolean; // wrong type
  @attribute(Bool) plain!: boolean; // not an accessor
}
