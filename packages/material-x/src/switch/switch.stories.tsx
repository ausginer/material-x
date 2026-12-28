import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type JSX } from 'react';
import { useArgs } from 'storybook/preview-api';
import css from '../story.module.css';
import '../icon/icon.ts';
import './switch.ts';

const meta: Meta = {
  title: 'Selection/Switch',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div className={css['layout']}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

type SwitchProps = JSX.IntrinsicElements['mx-switch'] &
  Readonly<{ icons?: boolean }>;

function Icons(): JSX.Element {
  return (
    <>
      <mx-icon slot="selected-icon">check</mx-icon>
      <mx-icon slot="unselected-icon">close</mx-icon>
    </>
  );
}

function ControlledSwitch({
  icons,
  children,
  ...props
}: SwitchProps): JSX.Element {
  const [checked, setChecked] = useState(props.checked ?? false);

  return (
    <mx-switch
      aria-label="Wi-Fi"
      {...props}
      checked={checked}
      onChange={() => {
        setChecked((value) => !value);
      }}
    >
      {icons ? <Icons /> : children}
    </mx-switch>
  );
}

const PLAYGROUND_ID = 'mx-playground-switch';

type PlaygroundArgs = Readonly<{
  label: string;
  checked: boolean;
  icons: boolean;
  disabled: boolean;
  error: boolean;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    label: 'Wi-Fi',
    checked: false,
    icons: false,
    disabled: false,
    error: false,
  },
  argTypes: {
    label: { control: 'text' },
    checked: { control: 'boolean' },
    icons: { control: 'boolean' },
    disabled: { control: 'boolean' },
    error: { control: 'boolean' },
  },
  render({ label, checked, icons, disabled, error }) {
    const [, updateArgs] = useArgs<PlaygroundArgs>();

    return (
      <>
        <label htmlFor={PLAYGROUND_ID}>{label}</label>
        <mx-switch
          id={PLAYGROUND_ID}
          checked={checked}
          disabled={disabled}
          error={error}
          onChange={() => {
            updateArgs({ checked: !checked });
          }}
        >
          {icons ? <Icons /> : null}
        </mx-switch>
      </>
    );
  },
};

export const Selection = (): JSX.Element => (
  <>
    <ControlledSwitch />
    <ControlledSwitch checked />
  </>
);

export const WithIcons = (): JSX.Element => (
  <>
    <ControlledSwitch icons />
    <ControlledSwitch icons checked />
  </>
);

export const WithSelectedIconOnly = (): JSX.Element => (
  <>
    <ControlledSwitch />
    <ControlledSwitch checked>
      <mx-icon slot="selected-icon">check</mx-icon>
    </ControlledSwitch>
  </>
);

export const Disabled = (): JSX.Element => (
  <>
    <mx-switch aria-label="Wi-Fi" disabled />
    <mx-switch aria-label="Wi-Fi" disabled checked />
    <mx-switch aria-label="Wi-Fi" disabled>
      <Icons />
    </mx-switch>
    <mx-switch aria-label="Wi-Fi" disabled checked>
      <Icons />
    </mx-switch>
  </>
);

export const WithLabel = (): JSX.Element => (
  <>
    <label>
      Wi-Fi <ControlledSwitch aria-label={undefined} />
    </label>
    <label htmlFor="mx-with-label-switch">Bluetooth</label>
    <ControlledSwitch id="mx-with-label-switch" aria-label={undefined} />
  </>
);

export const RightToLeft = (): JSX.Element => (
  <div dir="rtl" className={css['layout']}>
    <ControlledSwitch icons />
    <ControlledSwitch icons checked />
  </div>
);
