import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';
import { Time, type HourCycle } from './utils.ts';

@trait
export class TimePickerLike extends AnyElement {
  // Core's attribute types admit only primitives.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Time as never)
  accessor value!: Temporal.PlainTime | null;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<HourCycle>)
  accessor hourcycle!: HourCycle | null;
  @attribute(Str) accessor inputlabel!: string | null;
  @attribute(Str) accessor pickerlabel!: string | null;
}

export type TimePickerLikeProps = Props<typeof TimePickerLike>;
