import { Bool } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attributes,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
@attributes({ indeterminate: Bool })
export class Indeterminable extends AnyElement {
  accessor indeterminate!: boolean;
}
export type IndeterminableProps = Props<typeof Indeterminable>;
