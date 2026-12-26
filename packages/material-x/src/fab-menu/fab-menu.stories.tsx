import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  type CSSProperties,
  type JSX,
  useEffect,
  useRef,
  useState,
} from 'react';
import '../fab/fab.ts';
import '../icon/icon.ts';
import '../menu/menu.ts';
import type Menu from '../menu/menu.ts';
// oxlint-disable-next-line import/no-duplicates
import './fab-menu.ts';
import type { FABColor, FABSize } from './fab-menu.ts';

const meta: Meta = {
  title: 'FAB / Menu',
  parameters: {
    layout: 'fullscreen',
    // A frame of its own, because the stories place the FAB in the window.
    docs: { story: { inline: false, height: '420px' } },
  },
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
 * With six items in a short window, the items scroll behind the close button,
 * and each opening starts at the items next to it.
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

const CREATE_ITEMS = [
  ['description', 'Document'],
  ['table', 'Spreadsheet'],
  ['slideshow', 'Presentation'],
  ['folder', 'Folder'],
] as const;

/**
 * The FAB's host has no box, so its part `impl` names the anchor. The margin is
 * at both block edges, because a menu with no room below opens above.
 */
const CREATE_STYLE = `
  .fab-with-menu-story { position: fixed; inset-block-start: 16px; inset-inline-start: 16px; }
  .fab-with-menu-story mx-fab::part(impl) { anchor-name: --create; }
  .fab-with-menu-story mx-menu { position-anchor: --create; margin-block: 4px; }
`;

function FABWithMenuExample(): JSX.Element {
  const menu = useRef<Menu>(null);
  const wasOpen = useRef(false);
  const [isOpen, setOpen] = useState(false);
  const noteOpen = () => {
    wasOpen.current = menu.current!.matches(':popover-open');
  };

  return (
    <div className="fab-with-menu-story">
      <style>{CREATE_STYLE}</style>
      <mx-fab
        extended="open"
        aria-haspopup="menu"
        // React writes `true` on a custom element as an empty string.
        aria-expanded={isOpen ? 'true' : 'false'}
        onPointerDown={noteOpen}
        onKeyDown={noteOpen}
        onClick={(event) => {
          if (!wasOpen.current) {
            menu.current!.togglePopover({ source: event.currentTarget });
          }
          wasOpen.current = false;
        }}
      >
        <mx-icon slot="icon" aria-hidden="true">
          add
        </mx-icon>
        Create
      </mx-fab>
      <mx-menu
        ref={menu}
        aria-label="Create"
        ontoggle={(event) => {
          setOpen(event.newState === 'open');
        }}
      >
        {CREATE_ITEMS.map(([icon, label]) => (
          <mx-menu-item key={label}>
            <mx-icon slot="lead" aria-hidden="true">
              {icon}
            </mx-icon>
            {label}
          </mx-menu-item>
        ))}
      </mx-menu>
    </div>
  );
}

/**
 * Material's FAB menu for the web in a large window: an extended `mx-fab` that
 * opens an `mx-menu` from its `click`. A press closes an open menu before its
 * `click`, so the FAB notes whether the menu was open, and a second press
 * leaves it closed.
 */
export const FABWithMenu: StoryObj = {
  name: 'FAB with a Menu',
  render: () => <FABWithMenuExample />,
};
