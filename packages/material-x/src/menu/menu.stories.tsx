import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, JSX } from 'react';
import '../divider/divider.ts';
import '../icon/icon.ts';
import css from '../story.module.css';
// oxlint-disable-next-line import/no-duplicates
import './menu.ts';
import type { MenuColor } from './menu.ts';

const meta: Meta = {
  title: 'Menu',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div className={css['layout']}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

const MENU_STYLES: CSSProperties = { inlineSize: '280px' };

type PlaygroundArgs = Readonly<{
  color: MenuColor | 'standard';
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { color: 'standard' },
  argTypes: {
    color: { control: 'inline-radio', options: ['standard', 'vibrant'] },
  },
  render({ color }) {
    return (
      <>
        <button popoverTarget="playground-menu">Edit</button>
        <mx-menu
          id="playground-menu"
          color={color === 'standard' ? undefined : color}
          style={MENU_STYLES}
        >
          <mx-menu-item>
            <mx-icon slot="lead">content_cut</mx-icon>
            Cut
            <span slot="trail">⌘X</span>
          </mx-menu-item>
          <mx-menu-item>
            <mx-icon slot="lead">content_copy</mx-icon>
            Copy
            <span slot="trail">⌘C</span>
          </mx-menu-item>
          <mx-menu-item>
            <mx-icon slot="lead">content_paste</mx-icon>
            Paste
            <span slot="trail">⌘V</span>
          </mx-menu-item>
          <mx-divider role="separator" />
          <mx-menu-item disabled>
            <mx-icon slot="lead">delete</mx-icon>
            Delete
          </mx-menu-item>
        </mx-menu>
      </>
    );
  },
};

export const SupportingText = (): JSX.Element => (
  <>
    <button popoverTarget="support-menu">Share</button>
    <mx-menu id="support-menu" style={MENU_STYLES}>
      <mx-menu-item>
        <mx-icon slot="lead">link</mx-icon>
        Copy link
        <span slot="support">Anyone with the link can view</span>
      </mx-menu-item>
      <mx-menu-item>
        <mx-icon slot="lead">mail</mx-icon>
        Email
        <span slot="support">Send to your contacts</span>
      </mx-menu-item>
    </mx-menu>
  </>
);

export const Vibrant = (): JSX.Element => (
  <>
    <button popoverTarget="vibrant-menu">Sort</button>
    <mx-menu id="vibrant-menu" color="vibrant" style={MENU_STYLES}>
      <mx-menu-item>Name</mx-menu-item>
      <mx-menu-item>Date modified</mx-menu-item>
      <mx-menu-item>Size</mx-menu-item>
    </mx-menu>
  </>
);
