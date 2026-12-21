import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

/**
 * How a docked toolbar places its items. Without the attribute, `spaced`.
 */
export type ToolbarArrangement = 'spaced' | 'centered';

@trait
export class DockedToolbarLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<ToolbarArrangement>)
  accessor arrangement!: ToolbarArrangement | null;
}

export type DockedToolbarLikeProps = Props<typeof DockedToolbarLike>;
