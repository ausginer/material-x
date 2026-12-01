import { Bool } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attributes,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
@attributes({
  contained: Bool,
})
export class LoadingIndicatorLike extends AnyElement {
  accessor contained!: boolean;
}

export type LoadingIndicatorLikeProps = Props<typeof LoadingIndicatorLike>;
