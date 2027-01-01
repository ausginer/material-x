import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type JSX,
} from 'react';
// oxlint-disable-next-line import/no-duplicates
import type TimePicker from './time-picker.ts';
// oxlint-disable-next-line import/no-duplicates
import './time-picker.ts';
import type { HourCycle, TimePickerMode } from './time-picker.ts';

/** The fields are white, so the page isn't. */
const SURFACE_STYLES: CSSProperties = {
  display: 'grid',
  gap: '24px',
  maxInlineSize: '360px',
  padding: '24px',
  backgroundColor: 'var(--md-sys-color-surface-container, #eeefe3)',
  color: 'var(--md-sys-color-on-surface, #1a1c16)',
  font: '16px/24px sans-serif',
};

const meta: Meta = {
  title: 'Selection/Time picker/In the page',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div lang="en-US" style={SURFACE_STYLES}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

const NAMES = {
  'aria-label': 'Alarm',
  inputlabel: 'Type the time',
  pickerlabel: 'Scroll the time',
} as const;

type PlaygroundArgs = Readonly<{
  value: string;
  mode: TimePickerMode;
  hourcycle: HourCycle;
  disabled: boolean;
  error: boolean;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    value: '07:30',
    mode: 'scroll',
    hourcycle: 'auto',
    disabled: false,
    error: false,
  },
  argTypes: {
    value: { control: 'text' },
    mode: { control: 'inline-radio', options: ['scroll', 'input'] },
    hourcycle: { control: 'inline-radio', options: ['auto', 'h12', 'h23'] },
    disabled: { control: 'boolean' },
    error: { control: 'boolean' },
  },
  render: (args) => <mx-time-picker {...NAMES} {...args} />,
};

/** The page reads the time at each event. */
export const Events = (): JSX.Element => {
  const ref = useRef<TimePicker>(null);
  const [log, setLog] = useState('');

  useEffect(() => {
    const picker = ref.current!;
    const controller = new AbortController();

    for (const name of ['input', 'change']) {
      picker.addEventListener(
        name,
        ({ type }) => {
          setLog(`${type}: ${picker.value.toString()}`);
        },
        { signal: controller.signal },
      );
    }

    return () => controller.abort();
  }, []);

  return (
    <>
      <mx-time-picker ref={ref} {...NAMES} value="07:30" />
      <output>{log}</output>
    </>
  );
};

export const Clock24Hours = (): JSX.Element => (
  <mx-time-picker {...NAMES} hourcycle="h23" value="19:30" />
);

export const Typed = (): JSX.Element => (
  <mx-time-picker {...NAMES} mode="input" value="07:30" />
);

export const Disabled = (): JSX.Element => (
  <mx-time-picker {...NAMES} value="07:30" disabled />
);

/** The page writes the message. */
export const Error = (): JSX.Element => (
  <mx-time-picker {...NAMES} mode="input" value="07:30" error>
    <span slot="support">Choose a time after 08:00</span>
  </mx-time-picker>
);

/** AM and PM are as wide as the longer text needs. */
export const LongPeriods = (): JSX.Element => (
  <mx-time-picker {...NAMES} lang="lt" hourcycle="h12" value="07:30" />
);

/** The hour stays before the minute. */
export const RightToLeft = (): JSX.Element => (
  <div lang="ar" dir="rtl">
    <mx-time-picker
      aria-label="المنبه"
      inputlabel="كتابة الوقت"
      pickerlabel="تمرير الوقت"
      value="07:30"
    />
  </div>
);

/** The page sets a height. A higher picker shows more numbers. */
export const PageSize = (): JSX.Element => (
  <mx-time-picker {...NAMES} value="07:30" style={{ blockSize: '260px' }} />
);

/** Enter in a typed field submits the form, in 24 hours. */
export const InForm = (): JSX.Element => {
  const [data, setData] = useState('');

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        // Only a file isn't a string, and the form has none.
        setData(new FormData(event.currentTarget).get('alarm') as string);
      }}
    >
      <mx-time-picker {...NAMES} name="alarm" mode="input" value="19:30" />
      <button type="submit">Save</button> <button type="reset">Reset</button>{' '}
      <output>{data}</output>
    </form>
  );
};
