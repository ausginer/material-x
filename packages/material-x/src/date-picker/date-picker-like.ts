import { Bool, Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';
import { ISODate } from './ISODate.ts';

/** Whether a page's rule disables a date. */
export type DateRule = (date: Temporal.PlainDate) => boolean;

/** What the three pickers have in common. */
@trait
export class DatePickerLike extends AnyElement {
  @attribute(ISODate) accessor min!: Temporal.PlainDate | null;
  @attribute(ISODate) accessor max!: Temporal.PlainDate | null;
  @attribute(Str) accessor pickerlabel!: string | null;
}

/** A picker of one date. */
@trait
export class SingleDateLike extends AnyElement {
  @attribute(ISODate) accessor value!: Temporal.PlainDate | null;
}

export type DatePickerLayout = 'auto' | 'docked' | 'modal';

/** The date field. */
@trait
export class DateFieldLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<DatePickerLayout>)
  accessor layout!: DatePickerLayout | null;
  @attribute(Bool) accessor readonly!: boolean;
  @attribute(Str) accessor inputlabel!: string | null;
}

/** The properties of each picker that no attribute has. */
export type DateRuleProps = Readonly<{ isDateDisabled?: DateRule | null }>;

export type DatePickerLikeProps = Props<typeof DatePickerLike> & DateRuleProps;
export type SingleDateLikeProps = Props<typeof SingleDateLike>;
export type DateFieldLikeProps = Props<typeof DateFieldLike>;
