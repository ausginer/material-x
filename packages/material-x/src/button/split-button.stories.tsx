import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState, type JSX, type PropsWithChildren } from 'react';
import '../icon/icon.ts';
import '../menu/menu-item.ts';
import type Menu from '../menu/menu.ts';
import '../menu/menu.ts';
import css from '../story.module.css';
import type { ButtonColor, ButtonShape, ButtonSize } from './ButtonCore.ts';
// oxlint-disable-next-line import/no-duplicates
import './split-button.ts';
import type SplitButton from './split-button.ts';
import type { SplitButtonProperties } from './split-button.ts';

const meta: Meta = {
  title: 'Button/Split',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div className={css['layout']}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

function ControlledSplitButton(
  props: PropsWithChildren<SplitButtonProperties>,
) {
  const [open, setOpen] = useState(false);

  return (
    <mx-split-button
      secondarylabel="More actions"
      open={open}
      onsecondaryaction={() => setOpen(!open)}
      {...props}
    />
  );
}

type PlaygroundArgs = Readonly<{
  color: ButtonColor | 'filled';
  size: ButtonSize | 'small';
  shape: ButtonShape | 'round';
  icon: string;
  label: string;
  secondarylabel: string;
  open: boolean;
  disabled: boolean;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    color: 'filled',
    size: 'small',
    shape: 'round',
    icon: '',
    label: 'Submit',
    secondarylabel: 'More actions',
    open: false,
    disabled: false,
  },
  argTypes: {
    color: {
      control: 'inline-radio',
      options: ['filled', 'elevated', 'outlined', 'tonal', 'text'],
    },
    size: {
      control: 'inline-radio',
      options: ['xsmall', 'small', 'medium', 'large', 'xlarge'],
    },
    shape: {
      control: 'inline-radio',
      options: ['round', 'square'],
    },
    icon: {
      control: 'text',
    },
    label: {
      control: 'text',
    },
    secondarylabel: {
      control: 'text',
    },
    open: {
      control: 'boolean',
    },
    disabled: {
      control: 'boolean',
    },
  },
  render({ color, size, shape, icon, label, secondarylabel, open, disabled }) {
    return (
      <mx-split-button
        color={color === 'filled' ? undefined : color}
        size={size === 'small' ? undefined : size}
        shape={shape === 'round' ? undefined : shape}
        secondarylabel={secondarylabel}
        open={open}
        disabled={disabled}
      >
        {icon && <mx-icon slot="icon">{icon}</mx-icon>}
        {label}
      </mx-split-button>
    );
  },
};

export const States = (): JSX.Element => (
  <>
    <mx-split-button secondarylabel="More actions">Default</mx-split-button>
    <mx-split-button secondarylabel="More actions" data-force="hovered">
      Hovered
    </mx-split-button>
    <mx-split-button secondarylabel="More actions" data-force="focused">
      Focused
    </mx-split-button>
    <mx-split-button secondarylabel="More actions" data-force="pressed">
      Pressed
    </mx-split-button>
    <mx-split-button secondarylabel="More actions" disabled>
      Disabled
    </mx-split-button>
  </>
);

export const Sizes = (): JSX.Element => (
  <>
    <ControlledSplitButton size="xsmall">Extra small</ControlledSplitButton>
    <ControlledSplitButton>Small</ControlledSplitButton>
    <ControlledSplitButton size="medium">Medium</ControlledSplitButton>
    <ControlledSplitButton size="large">Large</ControlledSplitButton>
    <ControlledSplitButton size="xlarge">Extra large</ControlledSplitButton>
  </>
);

export const Shape = (): JSX.Element => (
  <>
    <ControlledSplitButton>Round</ControlledSplitButton>
    <ControlledSplitButton shape="square">Square</ControlledSplitButton>
  </>
);

export const Color = (): JSX.Element => (
  <>
    <ControlledSplitButton>Filled</ControlledSplitButton>
    <ControlledSplitButton color="elevated">Elevated</ControlledSplitButton>
    <ControlledSplitButton color="tonal">Tonal</ControlledSplitButton>
    <ControlledSplitButton color="outlined">Outlined</ControlledSplitButton>
    <ControlledSplitButton color="text">Text</ControlledSplitButton>
  </>
);

export const WithIcon = (): JSX.Element => (
  <>
    <ControlledSplitButton>
      <mx-icon slot="icon">edit</mx-icon>
      Filled
    </ControlledSplitButton>
    <ControlledSplitButton color="elevated">
      <mx-icon slot="icon">edit</mx-icon>
      Elevated
    </ControlledSplitButton>
    <ControlledSplitButton color="tonal">
      <mx-icon slot="icon">edit</mx-icon>
      Tonal
    </ControlledSplitButton>
    <ControlledSplitButton color="outlined">
      <mx-icon slot="icon">edit</mx-icon>
      Outlined
    </ControlledSplitButton>
    <ControlledSplitButton color="text">
      <mx-icon slot="icon">edit</mx-icon>
      Text
    </ControlledSplitButton>
  </>
);

/*
 * The page's rule that anchors the menu on the split button's part `impl`: the
 * split button's host has no box, so the menu's `source` alone doesn't anchor
 * it.
 */
const MENU_STYLE = `
  .split-button-menu-story mx-split-button::part(impl) { anchor-name: --save; }
  .split-button-menu-story mx-menu { position-anchor: --save; }
`;

/**
 * A split button whose trailing button opens a menu from `secondaryaction`,
 * with the split button as its source, at the anchor that the page's rule names
 * on the part `impl`. A press closes an open menu before its
 * `secondaryaction`, so the split button notes whether the menu was open, and a
 * second press leaves it closed. `open` follows the menu's `toggle`.
 */
export const WithMenu = (): JSX.Element => {
  const splitButton = useRef<SplitButton>(null);
  const menu = useRef<Menu>(null);
  const wasOpen = useRef(false);
  const [open, setOpen] = useState(false);
  const noteOpen = () => {
    wasOpen.current = menu.current!.matches(':popover-open');
  };

  return (
    <div className="split-button-menu-story">
      <style>{MENU_STYLE}</style>
      <mx-split-button
        ref={splitButton}
        secondarylabel="More ways to save"
        open={open}
        onPointerDown={noteOpen}
        onKeyDown={noteOpen}
        onsecondaryaction={() => {
          if (!wasOpen.current) {
            menu.current!.togglePopover({ source: splitButton.current! });
          }
          wasOpen.current = false;
        }}
      >
        Save
      </mx-split-button>
      <mx-menu
        ref={menu}
        aria-label="More ways to save"
        ontoggle={(event) => {
          setOpen(event.newState === 'open');
        }}
      >
        <mx-menu-item>Save as…</mx-menu-item>
        <mx-menu-item>Save a copy</mx-menu-item>
      </mx-menu>
    </div>
  );
};
