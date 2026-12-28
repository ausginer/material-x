import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState, type CSSProperties, type JSX } from 'react';
import '../button/icon-button.ts';
import '../icon/icon.ts';
// oxlint-disable-next-line import/no-duplicates
import type ScrollField from './scroll-field.ts';
// oxlint-disable-next-line import/no-duplicates
import './scroll-field.ts';
import type { ScrollFieldMode } from './scroll-field.ts';

/** The fields are white, so the page isn't. */
const SURFACE_STYLES: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '24px',
  alignItems: 'start',
  padding: '24px',
  backgroundColor: 'var(--md-sys-color-surface-container, #eeefe3)',
  color: 'var(--md-sys-color-on-surface, #1a1c16)',
  font: '16px/24px sans-serif',
};

const meta: Meta = {
  title: 'Selection/Scroll field',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div style={SURFACE_STYLES}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

type PlaygroundArgs = Readonly<{
  value: number;
  min: number;
  max: number;
  step: number;
  mode: ScrollFieldMode;
  mindigits: number;
  loop: boolean;
  disabled: boolean;
  error: boolean;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    value: 40,
    min: 0,
    max: 100,
    step: 1,
    mode: 'scroll',
    mindigits: 1,
    loop: false,
    disabled: false,
    error: false,
  },
  argTypes: {
    value: { control: 'number' },
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    mode: { control: 'inline-radio', options: ['scroll', 'input'] },
    mindigits: { control: 'number' },
    loop: { control: 'boolean' },
    disabled: { control: 'boolean' },
    error: { control: 'boolean' },
  },
  render: (args) => <mx-scroll-field aria-label="Number" {...args} />,
};

type ModeButtonProps = Readonly<{
  /** What the fields choose, after the button's verb. */
  subject: string;
  mode: ScrollFieldMode;
  onToggle: (mode: ScrollFieldMode) => void;
}>;

/** The page's button that changes the mode of the fields beside it. */
const ModeButton = ({
  subject,
  mode,
  onToggle,
}: ModeButtonProps): JSX.Element => (
  <mx-icon-button
    color="standard"
    aria-label={`${mode === 'input' ? 'Scroll' : 'Type'} ${subject}`}
    onClick={() => onToggle(mode === 'input' ? 'scroll' : 'input')}
  >
    <mx-icon>{mode === 'input' ? 'swipe_vertical' : 'keyboard'}</mx-icon>
  </mx-icon-button>
);

const LABEL_STYLES: CSSProperties = { display: 'flex', alignItems: 'center' };
const ROW_STYLES: CSSProperties = { display: 'flex', gap: '16px' };

/** A decimal step, with the page's label and button. */
export const Weight = (): JSX.Element => {
  const ref = useRef<ScrollField>(null);
  const [mode, setMode] = useState<ScrollFieldMode>('scroll');

  return (
    <div>
      <div style={LABEL_STYLES}>
        <span id="weight">Weight in kilograms</span>
        <ModeButton
          subject="the weight"
          mode={mode}
          onToggle={(next) => {
            // The control of the new mode takes the focus.
            ref.current!.mode = next;
            ref.current!.focus();
            setMode(next);
          }}
        />
      </div>
      <mx-scroll-field
        ref={ref}
        aria-labelledby="weight"
        mode={mode}
        min={30}
        max={200}
        step={0.5}
        value={72}
      />
    </div>
  );
};

/** Two fields with their labels, and one button for both. */
export const TwoFields = (): JSX.Element => {
  const ref = useRef<ScrollField>(null);
  const [mode, setMode] = useState<ScrollFieldMode>('scroll');

  return (
    <div>
      <div style={LABEL_STYLES}>
        Heating in °C
        <ModeButton subject="the range" mode={mode} onToggle={setMode} />
      </div>
      <div style={ROW_STYLES}>
        <div>
          <mx-scroll-field
            ref={ref}
            aria-labelledby="from"
            mode={mode}
            min={5}
            max={30}
            value={18}
          />
          <div id="from">From</div>
        </div>
        <div>
          <mx-scroll-field
            aria-labelledby="to"
            mode={mode}
            min={5}
            max={30}
            value={22}
          />
          <div id="to">To</div>
        </div>
      </div>
    </div>
  );
};

/** Lists that repeat, with two digits each. */
export const Timer = (): JSX.Element => (
  <>
    {[
      { label: 'Hours', max: 23, value: 1 },
      { label: 'Minutes', max: 59, value: 30 },
      { label: 'Seconds', max: 59, value: 0 },
    ].map(({ label, max, value }) => (
      <div key={label}>
        <mx-scroll-field
          aria-labelledby={label}
          max={max}
          value={value}
          mindigits={2}
          loop
        />
        <div id={label}>{label}</div>
      </div>
    ))}
  </>
);

/** The width follows the longest number of the list. */
export const Widths = (): JSX.Element => (
  <>
    <mx-scroll-field aria-label="Two digits" max={99} value={40} />
    <mx-scroll-field aria-label="Three digits" max={999} value={400} />
    <mx-scroll-field
      aria-label="Four digits"
      min={1900}
      max={2100}
      value={2026}
    />
  </>
);

/** The page sets a height and a width. A higher field shows more numbers. */
export const PageSize = (): JSX.Element => (
  <mx-scroll-field
    aria-label="Heart rate"
    min={40}
    max={200}
    value={120}
    style={{ blockSize: '240px', inlineSize: '320px' }}
  />
);

export const Typed = (): JSX.Element => (
  <mx-scroll-field
    aria-label="Minutes"
    mode="input"
    max={59}
    value={7}
    mindigits={2}
  />
);

export const Disabled = (): JSX.Element => (
  <>
    <mx-scroll-field aria-label="Scrolled" max={59} value={7} disabled />
    <mx-scroll-field
      aria-label="Typed"
      mode="input"
      max={59}
      value={7}
      disabled
    />
  </>
);

/** The page writes the message. */
export const Error = (): JSX.Element => (
  <div>
    <mx-scroll-field
      aria-label="End"
      aria-describedby="message"
      mode="input"
      max={23}
      value={7}
      error
    />
    <div id="message">The end is before the start</div>
  </div>
);

/** German draws a comma. A point and a comma both type it. */
export const German = (): JSX.Element => (
  <div lang="de">
    <mx-scroll-field
      aria-label="Gewicht"
      min={30}
      max={200}
      step={0.5}
      value={72.5}
    />
  </div>
);

export const RightToLeft = (): JSX.Element => (
  <div lang="ar" dir="rtl">
    <mx-scroll-field aria-label="الحرارة" min={-30} max={50} value={-4} />
  </div>
);

/** The form submits the number, with a point in every language. */
export const InForm = (): JSX.Element => {
  const [data, setData] = useState('');

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        // Only a file isn't a string, and the form has none.
        setData(new FormData(event.currentTarget).get('minutes') as string);
      }}
    >
      <mx-scroll-field
        aria-label="Minutes"
        name="minutes"
        max={59}
        value={7}
        mindigits={2}
      />
      <div>
        <button type="submit">Submit</button>{' '}
        <button type="reset">Reset</button> <output>{data}</output>
      </div>
    </form>
  );
};

/** A list of 2,000 numbers, and a page that scrolls around it. */
export const LongList = (): JSX.Element => (
  <div style={{ blockSize: '150vh' }}>
    <mx-scroll-field aria-label="Calories" max={2000} value={1000} />
  </div>
);
