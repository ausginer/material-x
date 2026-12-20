import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

/**
 * The axis of a floating toolbar's items. Without the attribute,
 * `horizontal`.
 */
export type ToolbarLayout = 'horizontal' | 'vertical';

@trait
export class FloatingToolbarLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<ToolbarLayout>)
  accessor layout!: ToolbarLayout | null;
}

export type FloatingToolbarLikeProps = Props<typeof FloatingToolbarLike>;
