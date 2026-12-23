import { Bool, Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

export type FABSize = 'regular' | 'medium' | 'large';
export type FABColor = 'tertiary' | 'primary' | 'secondary';
export type FABExtended = 'none' | 'open' | 'closed';

@trait
export class FABLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<FABSize>)
  accessor size!: FABSize | null;

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<FABColor>)
  accessor color!: FABColor | null;

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<FABExtended>)
  accessor extended!: FABExtended | null;

  @attribute(Bool)
  accessor tonal!: boolean;
}

export type FABLikeProps = Props<typeof FABLike>;
