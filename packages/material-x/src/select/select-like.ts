import { Bool } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
export class SelectLike extends AnyElement {
  @attribute(Bool) accessor outlined!: boolean;
}

export type SelectLikeProps = Props<typeof SelectLike>;
