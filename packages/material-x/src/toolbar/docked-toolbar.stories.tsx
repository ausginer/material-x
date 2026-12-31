import type { Meta, StoryObj } from '@storybook/react-vite';
import type { JSX } from 'react';
import '../button/icon-button.ts';
import '../icon/icon.ts';
import type { ToolbarArrangement, ToolbarColor } from './docked-toolbar.ts';
import './docked-toolbar.ts';

const meta: Meta = {
  title: 'Actions/Toolbar/Docked',
};

export default meta;

const ACTIONS = [
  ['reply', 'Reply'],
  ['forward', 'Forward'],
  ['archive', 'Archive'],
  ['label', 'Label'],
  ['delete', 'Delete'],
] as const;

type ToolbarProps = Readonly<{
  color?: ToolbarColor;
  arrangement?: ToolbarArrangement;
  inlineSize: string;
}>;

/** Five actions, the third a filled square icon button. */
function Toolbar({
  color,
  arrangement,
  inlineSize,
}: ToolbarProps): JSX.Element {
  return (
    <mx-docked-toolbar
      aria-label="Message"
      color={color}
      arrangement={arrangement}
      style={{ inlineSize }}
    >
      {ACTIONS.map(([icon, label], index) => (
        <mx-icon-button
          key={icon}
          aria-label={label}
          color={index === 2 ? 'filled' : undefined}
          shape={index === 2 ? 'square' : undefined}
        >
          <mx-icon>{icon}</mx-icon>
        </mx-icon-button>
      ))}
    </mx-docked-toolbar>
  );
}

type PlaygroundArgs = Readonly<{
  color: ToolbarColor;
  arrangement: ToolbarArrangement;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    color: 'standard',
    arrangement: 'spaced',
  },
  argTypes: {
    color: { control: 'inline-radio', options: ['standard', 'vibrant'] },
    arrangement: { control: 'inline-radio', options: ['spaced', 'centered'] },
  },
  render: ({ color, arrangement }) => (
    <Toolbar
      color={color}
      arrangement={arrangement}
      inlineSize={arrangement === 'centered' ? '900px' : '412px'}
    />
  ),
};

export const Spaced = (): JSX.Element => <Toolbar inlineSize="412px" />;

export const CenteredVibrant = (): JSX.Element => (
  <Toolbar color="vibrant" arrangement="centered" inlineSize="900px" />
);
