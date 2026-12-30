import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties, type JSX } from 'react';
import '../icon/icon.ts';
import type Option from './option.ts';
// oxlint-disable-next-line import/no-duplicates
import './select.ts';
// oxlint-disable-next-line import/no-duplicates
import type { MenuColor } from './select.ts';

const STACK_STYLES: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '24px',
  alignItems: 'start',
};

const FIELD_STYLES: CSSProperties = { inlineSize: '240px' };

const meta: Meta = {
  title: 'Selection/Select',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div style={STACK_STYLES}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

const FRUITS = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry', 'Fig'];

type ControlledSelectProps = Readonly<{
  initial?: string;
  label?: string;
  outlined?: boolean;
  disabled?: boolean;
  error?: boolean;
  required?: boolean;
  support?: string;
  lead?: string;
  options?: readonly string[];
  disabledOptions?: readonly string[];
  color?: MenuColor;
  style?: CSSProperties;
}>;

/** A select whose `change` handler sets its value, as a consumer's does. */
function ControlledSelect({
  initial,
  label = 'Fruit',
  outlined,
  disabled,
  error,
  required,
  support,
  lead,
  options = FRUITS,
  disabledOptions = [],
  color,
  style = FIELD_STYLES,
}: ControlledSelectProps): JSX.Element {
  const [value, setValue] = useState(initial);

  return (
    <mx-select
      value={value}
      outlined={outlined}
      disabled={disabled}
      error={error}
      required={required}
      color={color}
      style={style}
      onchange={(event: Event) => {
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        setValue((event.target as Option).value);
      }}
    >
      <span slot="label">{label}</span>
      {lead ? <mx-icon slot="lead">{lead}</mx-icon> : null}
      {support ? <span slot="support">{support}</span> : null}
      {options.map((option) => (
        <mx-option key={option} disabled={disabledOptions.includes(option)}>
          {option}
        </mx-option>
      ))}
    </mx-select>
  );
}

type PlaygroundArgs = Readonly<{
  label: string;
  outlined: boolean;
  disabled: boolean;
  error: boolean;
  required: boolean;
  support: string;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    label: 'Fruit',
    outlined: false,
    disabled: false,
    error: false,
    required: false,
    support: 'Supporting text',
  },
  argTypes: {
    label: { control: 'text' },
    outlined: { control: 'boolean' },
    disabled: { control: 'boolean' },
    error: { control: 'boolean' },
    required: { control: 'boolean' },
    support: { control: 'text' },
  },
  render: (args) => <ControlledSelect {...args} />,
};

export const FilledAndOutlined = (): JSX.Element => (
  <>
    <ControlledSelect label="Filled" initial="Banana" />
    <ControlledSelect label="Outlined" initial="Banana" outlined />
  </>
);

export const States = (): JSX.Element => (
  <>
    <ControlledSelect label="Empty" />
    <ControlledSelect label="Populated" initial="Cherry" />
    <ControlledSelect label="Disabled" initial="Cherry" disabled />
    <ControlledSelect
      label="Error"
      initial="Cherry"
      error
      support="Pick another fruit"
    />
    <ControlledSelect label="Required" required support="*Required" />
  </>
);

export const LeadingIconAndDisabledOptions = (): JSX.Element => (
  <ControlledSelect
    label="Search"
    lead="search"
    initial="Banana"
    disabledOptions={['Cherry', 'Date']}
  />
);

export const Vibrant = (): JSX.Element => (
  <>
    <ControlledSelect label="Standard" initial="Banana" />
    <ControlledSelect label="Vibrant" initial="Banana" color="vibrant" />
  </>
);

const MANY = Array.from({ length: 40 }, (_, index) => `Option ${index + 1}`);

export const LongList = (): JSX.Element => (
  <ControlledSelect label="Long list" options={MANY} initial="Option 25" />
);

const BOTTOM_STYLES: CSSProperties = {
  display: 'grid',
  alignContent: 'end',
  blockSize: '90vh',
};

/** At the bottom of the frame, the menu opens above the field. */
export const AtTheBottom = (): JSX.Element => (
  <div style={BOTTOM_STYLES}>
    <ControlledSelect label="Opens above" initial="Banana" />
  </div>
);

export const RightToLeft = (): JSX.Element => (
  <div dir="rtl">
    <ControlledSelect label="Right to left" initial="Banana" />
  </div>
);

const CLIPPING_STYLES: CSSProperties = {
  blockSize: '160px',
  inlineSize: '300px',
  overflow: 'auto',
  padding: '16px',
  outline: '1px dashed currentColor',
};

/** The menu is in the top layer, so the container doesn't clip it. */
export const InAClippingContainer = (): JSX.Element => (
  <div style={CLIPPING_STYLES}>
    <ControlledSelect label="Inside" initial="Banana" />
    <div style={{ blockSize: '400px' }} />
  </div>
);
