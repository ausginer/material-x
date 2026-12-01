import { Str } from '@ydinjs/core/attribute.js';
import { attribute, AnyElement } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

// A layer (b) trait with one nullable attribute.
@trait
export class Nameable extends AnyElement {
  @attribute(Str) accessor name!: string | null;
}
