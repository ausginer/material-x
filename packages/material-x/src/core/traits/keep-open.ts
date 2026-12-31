import { Bool } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

/** An item whose `click` can leave its menu open. */
@trait
export class KeepOpen extends AnyElement {
  @attribute(Bool) accessor keepopen!: boolean;
}

export type KeepOpenProps = Props<typeof KeepOpen>;
