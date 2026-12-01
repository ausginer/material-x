import { Bool } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attributes,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
@attributes({ outlined: Bool })
export class SelectLike extends AnyElement {
  accessor outlined!: boolean;
}

export type SelectLikeProps = Props<typeof SelectLike>;
