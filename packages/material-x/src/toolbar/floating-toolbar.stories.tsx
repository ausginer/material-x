import type { Meta, StoryObj } from '@storybook/react-vite';
import type { JSX } from 'react';
import '../button/icon-button.ts';
import '../button/switch-icon-button.ts';
import '../fab/fab.ts';
import '../icon/icon.ts';
import type { ToolbarColor, ToolbarLayout } from './floating-toolbar.ts';
import './floating-toolbar.ts';

const meta: Meta = {
  title: 'Actions/Toolbar/Floating',
};

export default meta;

type ToolbarProps = Readonly<{
  color?: ToolbarColor;
  layout?: ToolbarLayout;
}>;

/** Four actions, the third a checked toggle, and a FAB. */
function Toolbar({ color, layout }: ToolbarProps): JSX.Element {
  return (
    <mx-floating-toolbar aria-label="Formatting" color={color} layout={layout}>
      <mx-icon-button aria-label="Undo">
        <mx-icon>undo</mx-icon>
      </mx-icon-button>
      <mx-icon-button aria-label="Redo">
        <mx-icon>redo</mx-icon>
      </mx-icon-button>
      <mx-switch-icon-button aria-label="Bold" checked>
        <mx-icon>format_bold</mx-icon>
      </mx-switch-icon-button>
      <mx-icon-button aria-label="Share">
        <mx-icon>share</mx-icon>
      </mx-icon-button>
      <mx-fab slot="fab" aria-label="Add">
        <mx-icon slot="icon">add</mx-icon>
      </mx-fab>
    </mx-floating-toolbar>
  );
}

type PlaygroundArgs = Readonly<{
  color: ToolbarColor;
  layout: ToolbarLayout;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    color: 'standard',
    layout: 'horizontal',
  },
  argTypes: {
    color: { control: 'inline-radio', options: ['standard', 'vibrant'] },
    layout: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  render: ({ color, layout }) => <Toolbar color={color} layout={layout} />,
};

export const Horizontal = (): JSX.Element => <Toolbar />;

export const VerticalVibrant = (): JSX.Element => (
  <Toolbar color="vibrant" layout="vertical" />
);
