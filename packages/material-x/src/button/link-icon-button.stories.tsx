import type { Meta, StoryObj } from '@storybook/react-vite';
import type { JSX } from 'react';
import '../icon/icon.ts';
import css from '../story.module.css';
import type { ButtonShape, ButtonSize } from './ButtonCore.ts';
import type { IconButtonColor, IconButtonWidth } from './IconButtonCore.ts';
import './link-icon-button.ts';

const meta: Meta = {
  title: 'Button/Link Icon',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div className={css['layout']}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

const HREF = 'https://m3.material.io/components/icon-buttons/overview';

type PlaygroundArgs = Readonly<{
  color: IconButtonColor | 'filled';
  size: ButtonSize | 'small';
  shape: ButtonShape | 'round';
  width: IconButtonWidth | 'default';
  icon: string;
  href: string;
  download: boolean;
  disabled: boolean;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    color: 'filled',
    size: 'small',
    shape: 'round',
    width: 'default',
    icon: 'open_in_new',
    href: '#',
    download: false,
    disabled: false,
  },
  argTypes: {
    color: {
      control: 'inline-radio',
      options: ['filled', 'elevated', 'outlined', 'tonal', 'standard'],
    },
    size: {
      control: 'inline-radio',
      options: ['xsmall', 'small', 'medium', 'large', 'xlarge'],
    },
    shape: { control: 'inline-radio', options: ['round', 'square'] },
    width: {
      control: 'inline-radio',
      options: ['default', 'narrow', 'wide'],
    },
    icon: { control: 'text' },
    href: { control: 'text' },
    download: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render({ color, size, shape, width, icon, href, download, disabled }) {
    return (
      <mx-link-icon-button
        aria-label="Open the page"
        color={color === 'filled' ? undefined : color}
        size={size === 'small' ? undefined : size}
        shape={shape === 'round' ? undefined : shape}
        width={width === 'default' ? undefined : width}
        href={href}
        download={download ? '' : undefined}
        disabled={disabled}
      >
        <mx-icon>{icon}</mx-icon>
      </mx-link-icon-button>
    );
  },
};

export const Color = (): JSX.Element => (
  <>
    {([undefined, 'elevated', 'tonal', 'outlined', 'standard'] as const).map(
      (color) => (
        <mx-link-icon-button
          aria-label="Open the Material page"
          color={color}
          href={HREF}
          key={color ?? 'filled'}
        >
          <mx-icon>open_in_new</mx-icon>
        </mx-link-icon-button>
      ),
    )}
  </>
);

export const Sizes = (): JSX.Element => (
  <>
    {(['xsmall', undefined, 'medium', 'large', 'xlarge'] as const).map(
      (size) => (
        <mx-link-icon-button
          aria-label="Open the Material page"
          href={HREF}
          key={size ?? 'small'}
          size={size}
        >
          <mx-icon>open_in_new</mx-icon>
        </mx-link-icon-button>
      ),
    )}
  </>
);

export const Download = (): JSX.Element => (
  <mx-link-icon-button
    aria-label="Download the page as Markdown"
    download="buttons.md"
    href="#"
  >
    <mx-icon>download</mx-icon>
  </mx-link-icon-button>
);
