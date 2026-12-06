import type { Meta, StoryObj } from '@storybook/react-vite';
import type { JSX } from 'react';
import '../icon/icon.ts';
import css from '../story.module.css';
import type { FABColor, FABExtended, FABSize } from './fab-like.ts';
import './link-fab.ts';

const meta: Meta = {
  title: 'FAB / Link',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div className={css['layout']}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

const HREF =
  'https://m3.material.io/components/floating-action-button/overview';

type PlaygroundArgs = Readonly<{
  color: FABColor | 'tertiary';
  size: FABSize | 'small';
  tonal: boolean;
  extended: FABExtended | 'no';
  icon: string;
  label: string;
  href: string;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    color: 'tertiary',
    size: 'small',
    tonal: false,
    extended: 'open',
    icon: 'arrow_forward',
    label: 'Get started',
    href: '#',
  },
  argTypes: {
    color: {
      control: 'inline-radio',
      options: ['tertiary', 'primary', 'secondary'],
    },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    tonal: { control: 'boolean' },
    extended: { control: 'inline-radio', options: ['no', 'closed', 'open'] },
    icon: { control: 'text' },
    label: { control: 'text' },
    href: { control: 'text' },
  },
  render({ color, size, tonal, extended, icon, label, href }) {
    return (
      <mx-link-fab
        aria-label={extended === 'open' ? undefined : label}
        color={color === 'tertiary' ? undefined : color}
        size={size === 'small' ? undefined : size}
        tonal={tonal}
        extended={extended === 'no' ? undefined : extended}
        href={href}
      >
        <mx-icon slot="icon">{icon}</mx-icon>
        {label}
      </mx-link-fab>
    );
  },
};

export const Color = (): JSX.Element => (
  <>
    {([undefined, 'primary', 'secondary'] as const).map((color) => (
      <mx-link-fab
        aria-label="Open the Material page"
        color={color}
        href={HREF}
        key={color ?? 'tertiary'}
      >
        <mx-icon slot="icon">open_in_new</mx-icon>
      </mx-link-fab>
    ))}
  </>
);

export const Extended = (): JSX.Element => (
  <mx-link-fab extended="open" href={HREF}>
    <mx-icon slot="icon">arrow_forward</mx-icon>
    Get started
  </mx-link-fab>
);
