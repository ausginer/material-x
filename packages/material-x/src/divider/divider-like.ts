import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attributes,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

export type DividerInset = 'start' | 'middle';

export type DividerOrientation = 'horizontal' | 'vertical';

@trait
@attributes({
  inset: Str as ConverterOf<DividerInset>,
  orientation: Str as ConverterOf<DividerOrientation>,
})
export class DividerLike extends AnyElement {
  accessor inset!: DividerInset | null;
  accessor orientation!: DividerOrientation | null;
}

export type DividerLikeProps = Props<typeof DividerLike>;
