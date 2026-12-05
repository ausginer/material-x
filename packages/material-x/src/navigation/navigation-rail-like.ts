import { Bool } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
export class NavigationRailLike extends AnyElement {
  @attribute(Bool) accessor expanded!: boolean;
}

export type NavigationRailLikeProps = Props<typeof NavigationRailLike>;
