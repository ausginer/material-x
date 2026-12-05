import { Bool } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
export class Indeterminable extends AnyElement {
  @attribute(Bool)
  accessor indeterminate!: boolean;
}
export type IndeterminableProps = Props<typeof Indeterminable>;
