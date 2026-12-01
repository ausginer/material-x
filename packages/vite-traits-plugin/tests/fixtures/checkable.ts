import { Bool } from '@ydinjs/core/attribute.js';
import { attribute, AnyElement } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

// A layer (b) trait with one attribute.
@trait
export class Checkable extends AnyElement {
  @attribute(Bool) accessor checked!: boolean;
}
