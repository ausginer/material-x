import { Str } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
export class BadgeLike extends AnyElement {
  @attribute(Str)
  accessor label!: string | null;
}

export type BadgeLikeProps = Props<typeof BadgeLike>;
