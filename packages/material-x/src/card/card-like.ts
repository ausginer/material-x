import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

export type CardVariant = 'filled' | 'elevated' | 'outlined';

@trait
export class CardLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<CardVariant>)
  accessor variant!: CardVariant | null;
}

export type CardLikeProps = Props<typeof CardLike>;
