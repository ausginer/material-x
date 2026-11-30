import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attributes,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

export type CardVariant = 'elevated' | 'outlined';

@trait
@attributes({
  variant: Str as ConverterOf<CardVariant>,
})
export class CardLike extends AnyElement {
  accessor variant!: CardVariant | null;
}

export type CardLikeProps = Props<typeof CardLike>;
