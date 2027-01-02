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
import type ModalTimePicker from './modal-time-picker.ts';
// oxlint-disable-next-line import/no-duplicates
import type {
  DialOrientation,
  HourCycle,
  ModalTimePickerMode,
  ModalTimePickerProperties,
} from './modal-time-picker.ts';
import './modal-time-picker.ts';

const meta: Meta = {
  title: 'Selection/Time picker/Modal',
};

export default meta;

/** Lists the events of the picker, and its time after each. */
function usePickerLog(picker: RefObject<ModalTimePicker | null>): string {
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
              `${previous}${type}: ${String(element.value)}, returnValue "${element.returnValue}"\n`,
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
  ModalTimePickerProperties;

/** A button that opens a picker, and what the picker fired. */
function Opener({ label, children, ...props }: OpenerProps): JSX.Element {
  const picker = useRef<ModalTimePicker>(null);
  const log = usePickerLog(picker);

  return (
    <div>
      <mx-button onClick={() => picker.current?.showModal()}>{label}</mx-button>
      <mx-modal-time-picker ref={picker} {...props}>
        {children}
      </mx-modal-time-picker>
      <pre>{log}</pre>
    </div>
  );
}

/** The texts of a page in English. */
const TEXTS = (
  <>
    <span slot="cancel">Cancel</span>
    <span slot="confirm">OK</span>
  </>
);

const NAMES = {
  'aria-label': 'Alarm',
  inputlabel: 'Type the time',
  pickerlabel: 'Choose the time',
} as const;

/** The dial below the hour and the minute, or beside them in a wide window. */
export const Dial = (): JSX.Element => (
  <div lang="en-US">
    <Opener label="Set the alarm" value="07:30" {...NAMES}>
      {TEXTS}
    </Opener>
  </div>
);

/** A dial of 24 hours has two rings. */
export const Clock24Hours = (): JSX.Element => (
  <Opener label="Set the alarm" hourcycle="h23" value="19:30" {...NAMES}>
    {TEXTS}
  </Opener>
);

export const Scrolled = (): JSX.Element => (
  <div lang="en-US">
    <Opener label="Set the alarm" mode="scroll" value="07:30" {...NAMES}>
      {TEXTS}
    </Opener>
  </div>
);

/** The Enter key of an on-screen keyboard is the confirm action. */
export const Typed = (): JSX.Element => (
  <div lang="en-US">
    <Opener label="Type the alarm" mode="input" value="07:30" {...NAMES}>
      {TEXTS}
    </Opener>
  </div>
);

/** AM and PM are as wide as the longer text needs. */
export const LongPeriods = (): JSX.Element => (
  <div lang="lt">
    <Opener
      label="Nustatyti žadintuvą"
      hourcycle="h12"
      value="07:30"
      aria-label="Žadintuvas"
      inputlabel="Įvesti laiką"
      pickerlabel="Pasirinkti laiką"
    >
      <span slot="cancel">Atšaukti</span>
      <span slot="confirm">Gerai</span>
    </Opener>
  </div>
);

/** The hour stays before the minute. */
export const RightToLeft = (): JSX.Element => (
  <div lang="ar" dir="rtl">
    <Opener
      label="ضبط المنبه"
      value="07:30"
      aria-label="المنبه"
      inputlabel="كتابة الوقت"
      pickerlabel="اختيار الوقت"
    >
      <span slot="cancel">إلغاء</span>
      <span slot="confirm">موافق</span>
    </Opener>
  </div>
);

type PlaygroundArgs = Readonly<{
  lang: string;
  value: string;
  mode: ModalTimePickerMode;
  hourcycle: HourCycle;
  orientation: DialOrientation;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    lang: 'en-US',
    value: '07:30',
    mode: 'dial',
    hourcycle: 'auto',
    orientation: 'auto',
  },
  argTypes: {
    lang: { control: 'select', options: ['en-US', 'de', 'lt', 'ja', 'ar'] },
    value: { control: 'text' },
    mode: { control: 'inline-radio', options: ['dial', 'scroll', 'input'] },
    hourcycle: { control: 'inline-radio', options: ['auto', 'h12', 'h23'] },
    orientation: {
      control: 'inline-radio',
      options: ['auto', 'vertical', 'horizontal'],
    },
  },
  render: ({ lang, ...args }) => (
    <div lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Opener label="Set the alarm" {...args} {...NAMES}>
        {TEXTS}
      </Opener>
    </div>
  ),
};
