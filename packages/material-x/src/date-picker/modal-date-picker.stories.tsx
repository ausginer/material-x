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
import type { DatePickerMode } from './date-picker-like.ts';
import type ModalDatePicker from './modal-date-picker.ts';
// oxlint-disable-next-line import/no-duplicates
import type { ModalDatePickerProperties } from './modal-date-picker.ts';
import './modal-date-picker.ts';

const meta: Meta = {
  title: 'Selection/Date picker/Modal',
};

export default meta;

/** Lists the events of the picker, and its date after each. */
function usePickerLog(picker: RefObject<ModalDatePicker | null>): string {
  const [log, setLog] = useState('');

  useEffect(() => {
    const element = picker.current!;
    const controller = new AbortController();

    for (const name of ['change', 'cancel', 'close']) {
      element.addEventListener(
        name,
        ({ type }) => {
          setLog(
            (previous) => `${previous}${type}: ${String(element.value)}\n`,
          );
        },
        { signal: controller.signal },
      );
    }

    return () => controller.abort();
  }, [picker]);

  return log;
}

type OpenerProps = Readonly<{
  label: string;
  /** The slotted texts, in the language of the page. */
  children: ReactNode;
}> &
  ModalDatePickerProperties;

/** A button that opens a picker, and what the picker fired. */
function Opener({ label, children, ...props }: OpenerProps): JSX.Element {
  const picker = useRef<ModalDatePicker>(null);
  const log = usePickerLog(picker);

  return (
    <div>
      <mx-button onClick={() => picker.current?.showModal()}>{label}</mx-button>
      <mx-modal-date-picker ref={picker} {...props}>
        {children}
      </mx-modal-date-picker>
      <pre>{log}</pre>
    </div>
  );
}

/** The texts of a page in English. */
const TEXTS = (
  <>
    <span slot="label">Select date</span>
    <span slot="empty">Selected date</span>
    <span slot="error">Enter a date that you can choose</span>
    <span slot="cancel">Cancel</span>
    <span slot="confirm">OK</span>
  </>
);

/** The names of the two buttons that show only an icon. */
const NAMES = {
  pickerlabel: 'Show the calendar',
  inputlabel: 'Type the date',
} as const;

/** A dialog for one date. */
export const Calendar = (): JSX.Element => (
  <Opener label="Choose a date" {...NAMES}>
    {TEXTS}
  </Opener>
);

/** The dialog opens with the text field. */
export const TextEntry = (): JSX.Element => (
  <Opener
    label="Type your birthday"
    mode="input"
    max={Temporal.Now.plainDateISO()}
    {...NAMES}
  >
    {TEXTS}
  </Opener>
);

function isWeekend({ dayOfWeek }: Temporal.PlainDate): boolean {
  return dayOfWeek > 5;
}

/** The next three months, without their weekends. */
export const Bounds = (): JSX.Element => {
  const today = Temporal.Now.plainDateISO();

  return (
    <Opener
      label="Choose a working day"
      min={today}
      max={today.add({ months: 3 })}
      isDateDisabled={isWeekend}
      {...NAMES}
    >
      {TEXTS}
    </Opener>
  );
};

/** A page in German: the picker's formats follow the page's `lang`. */
export const German = (): JSX.Element => (
  <div lang="de">
    <Opener
      label="Datum wählen"
      pickerlabel="Kalender anzeigen"
      inputlabel="Datum eingeben"
    >
      <span slot="label">Datum auswählen</span>
      <span slot="empty">Kein Datum</span>
      <span slot="error">Gib ein Datum ein, das du wählen kannst</span>
      <span slot="cancel">Abbrechen</span>
      <span slot="confirm">OK</span>
    </Opener>
  </div>
);

/** A page in Persian: right to left, with the Persian calendar. */
export const Persian = (): JSX.Element => (
  <div lang="fa" dir="rtl">
    <Opener
      label="انتخاب تاریخ"
      pickerlabel="نمایش تقویم"
      inputlabel="وارد کردن تاریخ"
    >
      <span slot="label">انتخاب تاریخ</span>
      <span slot="empty">بدون تاریخ</span>
      <span slot="error">تاریخی وارد کنید که بتوانید انتخاب کنید</span>
      <span slot="cancel">لغو</span>
      <span slot="confirm">تأیید</span>
    </Opener>
  </div>
);

type PlaygroundArgs = Readonly<{
  lang: string;
  mode: DatePickerMode;
  min: string;
  max: string;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { lang: 'en-US', mode: 'calendar', min: '', max: '' },
  argTypes: {
    lang: {
      control: 'select',
      options: ['en-US', 'de', 'ru', 'ja', 'ar-EG', 'fa', 'th'],
    },
    mode: { control: 'inline-radio', options: ['calendar', 'input'] },
    min: { control: 'text' },
    max: { control: 'text' },
  },
  render: ({ lang, ...args }) => (
    <div lang={lang} dir={lang === 'ar-EG' || lang === 'fa' ? 'rtl' : 'ltr'}>
      <Opener label="Choose a date" {...args} {...NAMES}>
        {TEXTS}
      </Opener>
    </div>
  ),
};
