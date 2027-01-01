import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';
import type { HourCycle } from './getClock.ts';
import type { TimeInput } from './utils.ts';

/**
 * The attributes that every time picker has. Each element has `value` itself,
 * because a page writes a time or its text and reads a time, and its own
 * keywords of `mode`.
 */
@trait
export class TimePickerLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<HourCycle>)
  accessor hourcycle!: HourCycle | null;
  @attribute(Str) accessor inputlabel!: string | null;
  @attribute(Str) accessor pickerlabel!: string | null;
}

export type TimePickerLikeProps = Props<typeof TimePickerLike> &
  Readonly<{ value?: TimeInput }>;
