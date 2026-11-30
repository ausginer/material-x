import { Bool, Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attributes,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

export type FABSize = 'medium' | 'large';
export type FABColor = 'primary' | 'secondary';
export type FABExtended = 'open' | 'closed';

@trait
@attributes({
  size: Str as ConverterOf<FABSize>,
  color: Str as ConverterOf<FABColor>,
  extended: Str as ConverterOf<FABExtended>,
  tonal: Bool,
})
export class FABLike extends AnyElement {
  accessor size!: FABSize | null;
  accessor color!: FABColor | null;
  accessor extended!: FABExtended | null;
  accessor tonal!: boolean;
}

export type FABLikeProps = Props<typeof FABLike>;
