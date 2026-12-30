import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, JSX } from 'react';
import '../icon/icon.ts';
import css from '../story.module.css';
import './badge.ts';

const meta: Meta = {
  title: 'Communication/Badge',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div className={css['layout']}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

/**
 * The story's own wrapper for an icon and its badge. A host component, such as
 * a navigation item, places the badge in its slot. The offsets are the badges
 * page's _Measurements_: the badge's bottom leading corner is 6dp below and
 * 6dp inside the icon's top trailing corner for a small badge, and 14dp below
 * and 12dp inside it for a large one.
 */
const ICON_WRAPPER_STYLES: CSSProperties = {
  position: 'relative',
  display: 'inline-flex',
  fontSize: '24px',
};

const SMALL_ON_ICON_STYLES: CSSProperties = {
  position: 'absolute',
  insetBlockStart: '0',
  insetInlineStart: '18px',
};

const LARGE_ON_ICON_STYLES: CSSProperties = {
  position: 'absolute',
  insetBlockStart: '-2px',
  insetInlineStart: '12px',
};

type PlaygroundArgs = Readonly<{
  text: string;
  label: string;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    text: '3',
    label: '',
  },
  argTypes: {
    text: {
      control: 'text',
    },
    label: {
      control: 'text',
    },
  },
  render({ text, label }) {
    return <mx-badge label={label || undefined}>{text}</mx-badge>;
  },
};

export const Variants: StoryObj = {
  render() {
    return (
      <>
        <mx-badge label="New notification" />
        <mx-badge>3</mx-badge>
        <mx-badge>999+</mx-badge>
      </>
    );
  },
};

export const OnAnIcon: StoryObj = {
  render() {
    return (
      <>
        <span style={ICON_WRAPPER_STYLES}>
          <mx-icon>mail</mx-icon>
          <mx-badge label="New notification" style={SMALL_ON_ICON_STYLES} />
        </span>
        <span style={ICON_WRAPPER_STYLES}>
          <mx-icon>mail</mx-icon>
          <mx-badge label="3 unread" style={LARGE_ON_ICON_STYLES}>
            3
          </mx-badge>
        </span>
        <span style={ICON_WRAPPER_STYLES}>
          <mx-icon>mail</mx-icon>
          <mx-badge style={LARGE_ON_ICON_STYLES}>999+</mx-badge>
        </span>
      </>
    );
  },
};

const PRIMARY_SMALL_STYLES: CSSProperties = {
  '--md-badge-color': 'var(--md-sys-color-primary)',
};

const PRIMARY_LARGE_STYLES: CSSProperties = {
  '--md-badge-color': 'var(--md-sys-color-primary)',
  '--md-badge-label-text-color': 'var(--md-sys-color-on-primary)',
};

export const CustomColors: StoryObj = {
  render() {
    return (
      <>
        <mx-badge label="New notification" style={PRIMARY_SMALL_STYLES} />
        <mx-badge style={PRIMARY_LARGE_STYLES}>3</mx-badge>
      </>
    );
  },
};
