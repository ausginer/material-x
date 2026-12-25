import { Bool, Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';
import type { FABColor, FABSize } from '../fab/fab-like.ts';

@trait
export class FABMenuLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<FABSize>)
  accessor size!: FABSize | null;

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<FABColor>)
  accessor color!: FABColor | null;

  @attribute(Bool)
  accessor tonal!: boolean;
}

export type FABMenuLikeProps = Props<typeof FABMenuLike>;
