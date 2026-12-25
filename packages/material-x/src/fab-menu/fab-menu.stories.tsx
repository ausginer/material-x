import type { Meta, StoryObj } from '@storybook/react-vite';
import { type CSSProperties, type JSX, useEffect } from 'react';
import '../icon/icon.ts';
// oxlint-disable-next-line import/no-duplicates
import './fab-menu.ts';
import type { FABColor, FABSize } from './fab-menu.ts';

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

const PARAGRAPHS = Array.from(
  { length: 24 },
  (_, index) =>
    `Paragraph ${index + 1}. The FAB menu opens above this text and closes above it, wherever the page puts its FAB.`,
);

/** The corner of the window, where a page usually has its FAB. */
const WINDOW_CORNER: CSSProperties = {
  position: 'fixed',
  insetBlockEnd: '16px',
  insetInlineEnd: '16px',
};

/** The corner of a box, 16px from its edges. */
const BOX_CORNER: CSSProperties = { ...WINDOW_CORNER, position: 'absolute' };

/**
 * A box that clips what overflows it. Its transform makes it the containing
 * block of fixed content, so it clips that too.
 */
const CLIPPING_BOX: CSSProperties = {
  position: 'relative',
  inlineSize: '320px',
  blockSize: '180px',
  marginBlockStart: '320px',
  marginInlineStart: '160px',
  overflow: 'hidden',
  transform: 'translate(0)',
  border: '2px dashed currentColor',
};

/** A bar of the page that covers the lower half of the box above it. */
const COVERING_BAR: CSSProperties = {
  position: 'relative',
  zIndex: 1,
  blockSize: '48px',
  marginBlockStart: '-96px',
  background: 'color-mix(in srgb, currentColor 20%, transparent)',
  pointerEvents: 'none',
};

type PlaygroundArgs = Readonly<{
  size: FABSize;
  color: FABColor;
  tonal: boolean;
  items: number;
  place: 'window' | 'clipping box';
  dir: 'ltr' | 'rtl';
}>;

function Playground({
  size,
  color,
  tonal,
  items,
  place,
  dir,
}: PlaygroundArgs): JSX.Element {
  useEffect(() => {
    document.documentElement.dir = dir;
    return () => {
      document.documentElement.removeAttribute('dir');
    };
  }, [dir]);

  const isClipped = place === 'clipping box';
  const menu = (
    <mx-fab-menu
      aria-label="Message actions"
      size={size}
      color={color}
      tonal={tonal}
      style={isClipped ? BOX_CORNER : WINDOW_CORNER}
    >
      <mx-icon slot="icon">add</mx-icon>
      {ITEMS.slice(0, items).map(([icon, label]) => (
        <mx-fab-menu-item key={label}>
          <mx-icon slot="icon">{icon}</mx-icon>
          {label}
        </mx-fab-menu-item>
      ))}
    </mx-fab-menu>
  );

  return (
    <div style={{ padding: '16px', maxInlineSize: '640px' }}>
      {isClipped ? (
        <>
          <div style={CLIPPING_BOX}>{menu}</div>
          <div style={COVERING_BAR} />
        </>
      ) : (
        <>
          {PARAGRAPHS.map((text) => (
            <p key={text}>{text}</p>
          ))}
          {menu}
        </>
      )}
    </div>
  );
}

/**
 * The FAB menu at the window's corner or in a box that clips its content and
 * has a bar of the page above it. In both places it opens and closes whole,
 * above everything.
 *
 * With six items in a short window, the items scroll behind the close button.
 */
export const Default: StoryObj<PlaygroundArgs> = {
  args: {
    size: 'regular',
    color: 'tertiary',
    tonal: false,
    items: 3,
    place: 'window',
    dir: 'ltr',
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['regular', 'medium', 'large'] },
    color: {
      control: 'inline-radio',
      options: ['tertiary', 'primary', 'secondary'],
    },
    tonal: { control: 'boolean' },
    items: { control: { type: 'range', min: 2, max: 6, step: 1 } },
    place: { control: 'inline-radio', options: ['window', 'clipping box'] },
    dir: { control: 'inline-radio', options: ['ltr', 'rtl'] },
  },
  render: (args) => <Playground {...args} />,
};
