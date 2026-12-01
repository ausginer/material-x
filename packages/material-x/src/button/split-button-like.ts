import { Bool, Str } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
export class SplitButtonLike extends AnyElement {
  @attribute(Bool) accessor open!: boolean;
  @attribute(Str) accessor secondarylabel!: string | null;
}

export type SplitButtonLikeProps = Props<typeof SplitButtonLike>;
