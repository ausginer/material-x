import { Bool, Str } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attributes,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
@attributes({ open: Bool, secondarylabel: Str })
export class SplitButtonLike extends AnyElement {
  accessor open!: boolean;
  accessor secondarylabel!: string | null;
}

export type SplitButtonLikeProps = Props<typeof SplitButtonLike>;
