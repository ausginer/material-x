import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type JSX } from 'react';
import '../badge/badge.ts';
import '../button/icon-button.ts';
import '../fab/fab.ts';
import '../icon/icon.ts';
import './navigation-item.ts';
import './navigation-rail.ts';

const meta: Meta = {
  title: 'Navigation/Navigation rail',
};

export default meta;

const DESTINATIONS = [
  ['home', 'Home'],
  ['inbox', 'Inbox'],
  ['favorite', 'Favorites'],
  ['settings', 'Settings'],
] as const;

/** The destinations that the page adds while the rail is expanded. */
const MORE_DESTINATIONS = [
  ['description', 'Documents'],
  ['photo', 'Photos'],
] as const;

type RailProps = Readonly<{
  /** Whether the rail starts expanded. */
  initiallyExpanded?: boolean;
  menu?: boolean;
  fab?: boolean;
}>;

/**
 * A rail whose page owns its state: the menu button's handler sets
 * `expanded`, the button's `aria-expanded` and icon, and the FAB's
 * `extended`. The page also selects the item that the user activates, and
 * adds destinations while the rail is expanded.
 */
function Rail({
  initiallyExpanded = false,
  menu = true,
  fab = true,
}: RailProps): JSX.Element {
  const [expanded, setExpanded] = useState(initiallyExpanded);
  const [selected, setSelected] = useState(0);
  const destinations = expanded
    ? [...DESTINATIONS, ...MORE_DESTINATIONS]
    : DESTINATIONS;

  return (
    <div style={{ blockSize: '640px', display: 'flex' }}>
      {/* The page mirrors `menu_open`, a directional icon, right to left. */}
      <style>
        {`mx-navigation-rail[expanded] [slot='menu'] mx-icon:dir(rtl) { scale: -1 1; }`}
      </style>
      <mx-navigation-rail
        aria-label="Main"
        expanded={expanded}
        style={{ blockSize: '100%' }}
      >
        {menu && (
          <mx-icon-button
            slot="menu"
            color="standard"
            aria-label="Navigation menu"
            aria-expanded={expanded ? 'true' : 'false'}
            onClick={() => setExpanded(!expanded)}
          >
            <mx-icon>{expanded ? 'menu_open' : 'menu'}</mx-icon>
          </mx-icon-button>
        )}
        {fab && (
          <mx-fab
            slot="fab"
            aria-label="Compose"
            extended={expanded ? 'open' : 'closed'}
          >
            <mx-icon slot="icon">edit</mx-icon>
            Compose
          </mx-fab>
        )}
        {destinations.map(([icon, label], index) => (
          <mx-navigation-item
            key={icon}
            href={`#${icon}`}
            selected={index === selected}
            onClick={() => setSelected(index)}
          >
            <mx-icon slot="icon">{icon}</mx-icon>
            {label}
          </mx-navigation-item>
        ))}
      </mx-navigation-rail>
    </div>
  );
}

type PlaygroundArgs = Readonly<{
  expanded: boolean;
  menu: boolean;
  fab: boolean;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    expanded: false,
    menu: true,
    fab: true,
  },
  render: ({ expanded, menu, fab }) => (
    <Rail
      key={String(expanded)}
      initiallyExpanded={expanded}
      menu={menu}
      fab={fab}
    />
  ),
};

export const Collapsed = (): JSX.Element => <Rail />;

export const Expanded = (): JSX.Element => <Rail initiallyExpanded />;

export const MenuOnly = (): JSX.Element => <Rail fab={false} />;

export const FABOnly = (): JSX.Element => <Rail menu={false} />;

/** An expanded rail made wider by the page's `inline-size`. */
export const Wider = (): JSX.Element => (
  <mx-navigation-rail
    aria-label="Main"
    expanded
    style={{ inlineSize: '300px' }}
  >
    {DESTINATIONS.map(([icon, label], index) => (
      <mx-navigation-item key={icon} href={`#${icon}`} selected={index === 0}>
        <mx-icon slot="icon">{icon}</mx-icon>
        {label}
      </mx-navigation-item>
    ))}
  </mx-navigation-rail>
);

/**
 * A small badge on the third item, and a large one, with a label, on the
 * fourth, in each rail.
 */
export const Badges = (): JSX.Element => (
  <div style={{ display: 'flex', gap: '48px' }}>
    {[false, true].map((expanded) => (
      <mx-navigation-rail
        key={String(expanded)}
        aria-label={expanded ? 'Main, expanded' : 'Main'}
        expanded={expanded}
      >
        {DESTINATIONS.map(([icon, label], index) => (
          <mx-navigation-item
            key={icon}
            href={`#${icon}`}
            selected={index === 0}
          >
            <mx-icon slot="icon">{icon}</mx-icon>
            {label}
            {index === 2 && (
              <mx-badge slot="badge" label="New notification"></mx-badge>
            )}
            {index === 3 && (
              <mx-badge slot="badge" label="3 unread">
                3
              </mx-badge>
            )}
          </mx-navigation-item>
        ))}
      </mx-navigation-rail>
    ))}
  </div>
);
