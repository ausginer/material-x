import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  useEffect,
  useRef,
  useState,
  type JSX,
  type ReactNode,
  type RefObject,
} from 'react';
import '../button/button.ts';
import type {
  DatePickerMode,
  DateRangePickerLayout,
} from './date-dialog-like.ts';
import type DockedDatePicker from './docked-date-picker.ts';
import './docked-date-picker.ts';
import type ModalDatePicker from './modal-date-picker.ts';
import './modal-date-picker.ts';
import type ModalDateRangePicker from './modal-date-range-picker.ts';
import './modal-date-range-picker.ts';

const LANGUAGES = ['en-US', 'de', 'ru', 'ja', 'ar-EG', 'fa', 'th'] as const;

type Language = (typeof LANGUAGES)[number];

type LanguageArgs = Readonly<{ lang: Language }>;

const meta: Meta = {
  title: 'Date picker',
  argTypes: { lang: { control: 'select', options: LANGUAGES } },
  args: { lang: 'en-US' },
};

export default meta;

type PageProps = Readonly<{ lang: Language; children: ReactNode }>;

/** The part of a page that is in `lang`, in the language's direction. */
function Page({ lang, children }: PageProps): JSX.Element {
  return (
    <div
      // The pickers read the language when they connect.
      key={lang}
      lang={lang}
      dir={lang === 'ar-EG' || lang === 'fa' ? 'rtl' : 'ltr'}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        alignItems: 'start',
      }}
    >
      {children}
    </div>
  );
}

/** The texts that a dialog takes from the page. */
const TEXTS = (
  <>
    <span slot="error">Enter a date that you can choose</span>
    <span slot="cancel">Cancel</span>
    <span slot="confirm">OK</span>
  </>
);

type Picker = ModalDatePicker | ModalDateRangePicker;

/** Lists the events of the picker, and what it gives after each. */
function usePickerLog(
  picker: RefObject<Picker | null>,
  read: () => string,
): string {
  const [log, setLog] = useState('');

  useEffect(() => {
    const element = picker.current!;
    const controller = new AbortController();
    const add = ({ type }: Event) =>
      setLog((previous) => `${previous}${type}: ${read()}\n`);

    for (const type of ['change', 'cancel', 'close']) {
      element.addEventListener(type, add, { signal: controller.signal });
    }

    return () => controller.abort();
  }, []);

  return log;
}

const isWeekend = ({ dayOfWeek }: Temporal.PlainDate): boolean => dayOfWeek > 5;

type DockedArgs = LanguageArgs &
  Readonly<{
    /** Compares the menu's entry with the search view's. */
    entry: 'menu' | 'search';
    clearable: boolean;
    disabled: boolean;
    readonly: boolean;
  }>;

function DockedForm({
  lang,
  entry,
  clearable,
  disabled,
  readonly,
}: DockedArgs): JSX.Element {
  const picker = useRef<DockedDatePicker>(null);
  const [error, setError] = useState<string>();
  const [submitted, setSubmitted] = useState<string>();
  const today = Temporal.Now.plainDateISO();
  const min = today.subtract({ months: 2 });
  const max = today.add({ years: 2 });

  // The page states what is wrong. The element sets no error itself.
  const validate = () => {
    const { value, text } = picker.current!;

    if (!value) {
      setError(text ? `“${text}” isn’t a date` : 'Enter a date');
    } else if (
      Temporal.PlainDate.compare(value, min) < 0 ||
      Temporal.PlainDate.compare(value, max) > 0
    ) {
      setError(`Choose a date from ${min.toString()} to ${max.toString()}`);
    } else {
      setError(isWeekend(value) ? 'No departures at weekends' : undefined);
    }
  };

  return (
    <Page lang={lang}>
      <form
        style={{ display: 'grid', gap: '16px', inlineSize: '320px' }}
        onSubmit={(event) => {
          event.preventDefault();
          validate();
          setSubmitted(JSON.stringify([...new FormData(event.currentTarget)]));
        }}
        onReset={() => setError(undefined)}
      >
        <mx-docked-date-picker
          ref={picker}
          name="departure"
          pickerlabel="Choose a date"
          min={min}
          max={max}
          isDateDisabled={isWeekend}
          error={error !== undefined}
          disabled={disabled}
          readonly={readonly}
          data-motion={entry}
          onchange={validate}
        >
          <span slot="label">Departure</span>
          {error !== undefined && <span slot="support">{error}</span>}
          {clearable && <span slot="clear">Clear</span>}
          <span slot="cancel">Cancel</span>
          <span slot="confirm">OK</span>
        </mx-docked-date-picker>
        <div style={{ display: 'flex', gap: '8px' }}>
          <mx-button
            onClick={(event) =>
              event.currentTarget.closest('form')!.requestSubmit()
            }
          >
            Submit
          </mx-button>
          <mx-button
            color="text"
            onClick={(event) => event.currentTarget.closest('form')!.reset()}
          >
            Reset
          </mx-button>
        </div>
      </form>
      <output>Submitted: {submitted ?? 'nothing yet'}</output>
    </Page>
  );
}

/** A form with a docked picker: two months back to two years on, no weekends. */
export const Docked: StoryObj<DockedArgs> = {
  args: { entry: 'menu', clearable: true, disabled: false, readonly: false },
  argTypes: { entry: { control: 'inline-radio', options: ['menu', 'search'] } },
  render: (args) => <DockedForm {...args} />,
};

type ModalArgs = LanguageArgs & Readonly<{ mode: DatePickerMode }>;

function ModalOpener({ lang, mode }: ModalArgs): JSX.Element {
  const picker = useRef<ModalDatePicker>(null);
  const log = usePickerLog(picker, () => String(picker.current!.value));

  return (
    <Page lang={lang}>
      <mx-button onClick={() => picker.current!.showModal()}>
        Choose a date
      </mx-button>
      <mx-modal-date-picker
        ref={picker}
        mode={mode}
        pickerlabel="Show the calendar"
        inputlabel="Type the date"
      >
        <span slot="label">Select date</span>
        <span slot="empty">Selected date</span>
        {TEXTS}
      </mx-modal-date-picker>
      <pre>{log}</pre>
    </Page>
  );
}

/** A dialog for one date, and the events that it fired. */
export const Modal: StoryObj<ModalArgs> = {
  args: { mode: 'calendar' },
  argTypes: {
    mode: { control: 'inline-radio', options: ['calendar', 'input'] },
  },
  render: (args) => <ModalOpener {...args} />,
};

type RangeArgs = ModalArgs & Readonly<{ layout: DateRangePickerLayout }>;

function RangeOpener({ lang, mode, layout }: RangeArgs): JSX.Element {
  const picker = useRef<ModalDateRangePicker>(null);
  const log = usePickerLog(picker, () => {
    const { start, end } = picker.current!;

    return `${String(start)} – ${String(end)}`;
  });

  return (
    <Page lang={lang}>
      <mx-button onClick={() => picker.current!.showModal()}>
        Choose a range
      </mx-button>
      <mx-modal-date-range-picker
        ref={picker}
        mode={mode}
        layout={layout}
        pickerlabel="Show the calendar"
        inputlabel="Type the dates"
        closelabel="Close"
      >
        <span slot="label">Depart – return</span>
        <span slot="empty">Start date – end date</span>
        <span slot="start">Start date</span>
        <span slot="end">End date</span>
        {TEXTS}
      </mx-modal-date-range-picker>
      <pre>{log}</pre>
    </Page>
  );
}

/** A dialog for a first and a last date. */
export const ModalRange: StoryObj<RangeArgs> = {
  args: { mode: 'calendar', layout: 'full-screen' },
  argTypes: {
    mode: { control: 'inline-radio', options: ['calendar', 'input'] },
    layout: { control: 'inline-radio', options: ['full-screen', 'basic'] },
  },
  render: (args) => <RangeOpener {...args} />,
};
