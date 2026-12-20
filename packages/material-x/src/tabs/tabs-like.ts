import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

/** The variant of a set of tabs. Without the attribute, `primary`. */
export type TabsVariant = 'primary' | 'secondary';

/** The layout of a set of tabs. Without the attribute, `fixed`. */
export type TabsLayout = 'fixed' | 'scrollable';

@trait
export class TabsLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<TabsVariant>)
  accessor variant!: TabsVariant | null;

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<TabsLayout>)
  accessor layout!: TabsLayout | null;
}

export type TabsLikeProps = Props<typeof TabsLike>;
