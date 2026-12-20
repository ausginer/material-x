import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

export type MenuColor = 'standard' | 'vibrant';

@trait
export class MenuLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<MenuColor>) accessor color!: MenuColor | null;
}

export type MenuLikeProps = Props<typeof MenuLike>;
