import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

export type DividerInset = 'full-width' | 'start' | 'middle';

export type DividerOrientation = 'horizontal' | 'vertical';

@trait
export class DividerLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<DividerInset>)
  accessor inset!: DividerInset | null;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<DividerOrientation>)
  accessor orientation!: DividerOrientation | null;
}

export type DividerLikeProps = Props<typeof DividerLike>;
