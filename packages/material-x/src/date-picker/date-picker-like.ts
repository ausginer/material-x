import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';
import type { DateRule } from './CalendarState.ts';
import type { DateInput } from './ISODate.ts';

export type DatePickerMode = 'calendar' | 'input';
export type DateRangePickerLayout = 'full-screen' | 'basic';

/**
 * The text attributes of the dialogs. Each element has its dates itself, because
 * a page writes a date or its text and reads a date.
 */
@trait
export class DatePickerLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<DatePickerMode>)
  accessor mode!: DatePickerMode | null;
  @attribute(Str) accessor pickerlabel!: string | null;
  @attribute(Str) accessor inputlabel!: string | null;
}

export type DatePickerLikeProps = Props<typeof DatePickerLike> &
  Readonly<{
    min?: DateInput;
    max?: DateInput;
    isDateDisabled?: DateRule | null;
  }>;

/** What the dialog for a range has beside {@link DatePickerLike}. */
@trait
export class DateRangePickerLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<DateRangePickerLayout>)
  accessor layout!: DateRangePickerLayout | null;
  @attribute(Str) accessor closelabel!: string | null;
}

export type DateRangePickerLikeProps = Props<typeof DateRangePickerLike>;
