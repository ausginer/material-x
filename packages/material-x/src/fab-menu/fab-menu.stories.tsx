import type { Meta, StoryObj } from '@storybook/react-vite';
import { type JSX, useEffect } from 'react';
import '../icon/icon.ts';
// oxlint-disable-next-line import/no-duplicates
import './fab-menu.ts';
import type {
  FABColor,
  FABExtended,
  FABMenuLayout,
  FABSize,
} from './fab-menu.ts';

const meta: Meta = {
  title: 'FAB / Menu',
  parameters: { layout: 'fullscreen' },
};

export default meta;

const ITEMS = [
  ['edit', 'Edit'],
  ['share', 'Share'],
  ['archive', 'Archive'],
  ['label', 'Label'],
  ['schedule', 'Snooze'],
  ['delete', 'Delete'],
] as const;

const TEXT = Array.from(
  { length: 30 },
  (_, index) =>
    `Paragraph ${index + 1}. The page scrolls under the FAB menu, which stays at the window's bottom trailing corner. Open it, scroll, and resize the window: a short window makes the items scroll behind the close button.`,
);

/** Sets the page's direction while the story is shown. */
function usePageDirection(dir: 'ltr' | 'rtl'): void {
  useEffect(() => {
    document.documentElement.dir = dir;
    return () => {
      document.documentElement.removeAttribute('dir');
    };
  }, [dir]);
}

type PlaygroundArgs = Readonly<{
  layout: FABMenuLayout;
  size: FABSize;
  color: FABColor;
  extended: FABExtended;
  label: string;
  tonal: boolean;
  dir: 'ltr' | 'rtl';
  items: 3 | 6;
}>;

function Playground({
  layout,
  size,
  color,
  extended,
  label,
  tonal,
  dir,
  items,
}: PlaygroundArgs): JSX.Element {
  usePageDirection(dir);

  return (
    <div style={{ padding: '16px 16px 120px', maxInlineSize: '640px' }}>
      {TEXT.map((text) => (
        <p key={text}>{text}</p>
      ))}
      <mx-fab-menu
        aria-label="Message actions"
        layout={layout}
        size={size}
        color={color}
        extended={extended}
        tonal={tonal}
        style={{
          position: 'fixed',
          insetBlockEnd: '16px',
          insetInlineEnd: '16px',
        }}
      >
        <mx-icon slot="icon">add</mx-icon>
        <span slot="label">{label}</span>
        {ITEMS.slice(0, items).map(([icon, text]) => (
          <mx-fab-menu-item key={text}>
            <mx-icon slot="icon">{icon}</mx-icon>
            {text}
          </mx-fab-menu-item>
        ))}
      </mx-fab-menu>
    </div>
  );
}

/**
 * PROTOTYPE. The floating layout by default. A short window, such as 360 high
 * in the browser's device toolbar, with six items, shows the items scrolling
 * behind the close button.
 */
export const Default: StoryObj<PlaygroundArgs> = {
  args: {
    layout: 'floating',
    size: 'regular',
    color: 'tertiary',
    extended: 'none',
    label: 'Create',
    tonal: false,
    dir: 'ltr',
    items: 3,
  },
  argTypes: {
    layout: { control: 'inline-radio', options: ['floating', 'menu'] },
    size: { control: 'inline-radio', options: ['regular', 'medium', 'large'] },
    color: {
      control: 'inline-radio',
      options: ['tertiary', 'primary', 'secondary'],
    },
    extended: { control: 'inline-radio', options: ['none', 'open', 'closed'] },
    label: { control: 'text' },
    tonal: { control: 'boolean' },
    dir: { control: 'inline-radio', options: ['ltr', 'rtl'] },
    items: { control: 'inline-radio', options: [3, 6] },
  },
  render: (args) => <Playground {...args} />,
};

/**
 * PROTOTYPE. The spec page's web figure: an extended FAB at the window's top
 * leading corner that opens a menu of four items.
 */
export const WebFigure = (): JSX.Element => (
  <mx-fab-menu
    aria-label="Create"
    layout="menu"
    extended="open"
    style={{
      position: 'fixed',
      insetBlockStart: '16px',
      insetInlineStart: '16px',
    }}
  >
    <mx-icon slot="icon">edit</mx-icon>
    <span slot="label">Compose</span>
    {ITEMS.slice(0, 4).map(([icon, text]) => (
      <mx-fab-menu-item key={text}>
        <mx-icon slot="icon">{icon}</mx-icon>
        {text}
      </mx-fab-menu-item>
    ))}
  </mx-fab-menu>
);
