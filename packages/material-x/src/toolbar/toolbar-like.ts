import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

/** A toolbar's color set. Without the attribute, `standard`. */
export type ToolbarColor = 'standard' | 'vibrant';

@trait
export class ToolbarLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<ToolbarColor>)
  accessor color!: ToolbarColor | null;
}

export type ToolbarLikeProps = Props<typeof ToolbarLike>;
