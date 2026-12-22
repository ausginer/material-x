import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';
import { ISODate } from './ISODate.ts';

export type DatePickerMode = 'calendar' | 'input';
export type DateRangePickerLayout = 'full-screen' | 'basic';

/** What the two dialogs have in common. */
@trait
export class DateDialogLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<DatePickerMode>)
  accessor mode!: DatePickerMode | null;
  @attribute(Str) accessor inputlabel!: string | null;
}

@trait
export class DateRangeLike extends AnyElement {
  @attribute(ISODate) accessor start!: Temporal.PlainDate | null;
  @attribute(ISODate) accessor end!: Temporal.PlainDate | null;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<DateRangePickerLayout>)
  accessor layout!: DateRangePickerLayout | null;
  @attribute(Str) accessor closelabel!: string | null;
}

export type DateDialogLikeProps = Props<typeof DateDialogLike>;
export type DateRangeLikeProps = Props<typeof DateRangeLike>;
