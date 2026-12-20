import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

/** The FAB menu's form. Without the attribute, `floating`. */
export type FABMenuLayout = 'floating' | 'menu';

@trait
export class FABMenuLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<FABMenuLayout>)
  accessor layout!: FABMenuLayout | null;
}

export type FABMenuLikeProps = Props<typeof FABMenuLike>;
