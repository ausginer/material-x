import { Bool } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
export class LoadingIndicatorLike extends AnyElement {
  @attribute(Bool) accessor contained!: boolean;
}

export type LoadingIndicatorLikeProps = Props<typeof LoadingIndicatorLike>;
