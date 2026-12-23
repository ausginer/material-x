import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

/** The layout of a bar's items. Without the attribute, `vertical`. */
export type NavigationLayout = 'vertical' | 'horizontal';

@trait
export class NavigationBarLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<NavigationLayout>)
  accessor layout!: NavigationLayout | null;
}

export type NavigationBarLikeProps = Props<typeof NavigationBarLike>;
