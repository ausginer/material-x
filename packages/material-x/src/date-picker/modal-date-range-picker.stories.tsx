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
} from './date-picker-like.ts';
import type ModalDateRangePicker from './modal-date-range-picker.ts';
// oxlint-disable-next-line import/no-duplicates
import type { ModalDateRangePickerProperties } from './modal-date-range-picker.ts';
import './modal-date-range-picker.ts';

const meta: Meta = {
  title: 'Selection/Date picker/Modal range',
};

export default meta;

/** Lists the events of the picker, and its dates after each. */
function usePickerLog(picker: RefObject<ModalDateRangePicker | null>): string {
  const [log, setLog] = useState('');

  useEffect(() => {
    const element = picker.current!;
    const controller = new AbortController();

    for (const name of ['change', 'cancel', 'close']) {
      element.addEventListener(
        name,
        ({ type }) => {
          setLog(
            (previous) =>
              `${previous}${type}: ${String(element.start)} to ${String(element.end)}\n`,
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
  ModalDateRangePickerProperties;

/** A button that opens a picker, and what the picker fired. */
function Opener({ label, children, ...props }: OpenerProps): JSX.Element {
  const picker = useRef<ModalDateRangePicker>(null);
  const log = usePickerLog(picker);

  return (
    <div>
      <mx-button onClick={() => picker.current?.showModal()}>{label}</mx-button>
      <mx-modal-date-range-picker ref={picker} {...props}>
        {children}
      </mx-modal-date-range-picker>
      <pre>{log}</pre>
    </div>
  );
}

/** The texts of a page in English. */
const TEXTS = (
  <>
    <span slot="label">Select your stay</span>
    <span slot="empty">No dates</span>
    <span slot="start">Arrival</span>
    <span slot="end">Departure</span>
    <span slot="error">Enter a date that you can choose</span>
    <span slot="cancel">Cancel</span>
    <span slot="confirm">Save</span>
  </>
);

/** The names of the three buttons that show only an icon. */
const NAMES = {
  pickerlabel: 'Show the calendar',
  inputlabel: 'Type the dates',
  closelabel: 'Close',
} as const;

/** The dialog fills the window, as on a phone. */
export const FullScreen = (): JSX.Element => (
  <Opener label="Choose your stay" {...NAMES}>
    {TEXTS}
  </Opener>
);

/** A dialog in the middle of a larger window. */
export const Basic = (): JSX.Element => (
  <Opener label="Choose your stay" layout="basic" {...NAMES}>
    {TEXTS}
  </Opener>
);

/** The dialog opens with the two text fields. */
export const TextEntry = (): JSX.Element => (
  <Opener label="Type your stay" mode="input" layout="basic" {...NAMES}>
    {TEXTS}
  </Opener>
);

function isSunday({ dayOfWeek }: Temporal.PlainDate): boolean {
  return dayOfWeek === 7;
}

/** The next six months, in which no stay starts or ends on a Sunday. */
export const Bounds = (): JSX.Element => {
  const today = Temporal.Now.plainDateISO();

  return (
    <Opener
      label="Choose your stay"
      layout="basic"
      min={today}
      max={today.add({ months: 6 })}
      isDateDisabled={isSunday}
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
      label="Zeitraum wählen"
      layout="basic"
      pickerlabel="Kalender anzeigen"
      inputlabel="Daten eingeben"
      closelabel="Schließen"
    >
      <span slot="label">Zeitraum auswählen</span>
      <span slot="empty">Kein Zeitraum</span>
      <span slot="start">Anreise</span>
      <span slot="end">Abreise</span>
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
      layout="basic"
      pickerlabel="نمایش تقویم"
      inputlabel="وارد کردن تاریخ"
      closelabel="بستن"
    >
      <span slot="label">انتخاب تاریخ</span>
      <span slot="empty">بدون تاریخ</span>
      <span slot="start">ورود</span>
      <span slot="end">خروج</span>
      <span slot="error">تاریخی وارد کنید که بتوانید انتخاب کنید</span>
      <span slot="cancel">لغو</span>
      <span slot="confirm">تأیید</span>
    </Opener>
  </div>
);

type PlaygroundArgs = Readonly<{
  lang: string;
  layout: DateRangePickerLayout;
  mode: DatePickerMode;
  min: string;
  max: string;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    lang: 'en-US',
    layout: 'full-screen',
    mode: 'calendar',
    min: '',
    max: '',
  },
  argTypes: {
    lang: {
      control: 'select',
      options: ['en-US', 'de', 'ru', 'ja', 'ar-EG', 'fa', 'th'],
    },
    layout: { control: 'inline-radio', options: ['full-screen', 'basic'] },
    mode: { control: 'inline-radio', options: ['calendar', 'input'] },
    min: { control: 'text' },
    max: { control: 'text' },
  },
  render: ({ lang, ...args }) => (
    <div lang={lang} dir={lang === 'ar-EG' || lang === 'fa' ? 'rtl' : 'ltr'}>
      <Opener label="Choose your stay" {...args} {...NAMES}>
        {TEXTS}
      </Opener>
    </div>
  ),
};
