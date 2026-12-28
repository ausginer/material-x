import { Num, Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

/** The layout of a carousel. Without the attribute, `multi-browse`. */
export type CarouselLayout =
  | 'multi-browse'
  | 'uncontained'
  | 'hero'
  | 'center-aligned-hero'
  | 'full-screen';

@trait
export class CarouselLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<CarouselLayout>)
  accessor layout!: CarouselLayout | null;
  @attribute(Num) accessor largemaxwidth!: number | null;
}

export type CarouselLikeProps = Props<typeof CarouselLike>;
