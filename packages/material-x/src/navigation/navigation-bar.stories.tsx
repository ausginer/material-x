import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type JSX } from 'react';
import '../badge/badge.ts';
import '../icon/icon.ts';
import type { NavigationLayout } from './navigation-bar-like.ts';
import './navigation-bar.ts';
import './navigation-item.ts';

const meta: Meta = {
  title: 'Navigation/Navigation bar',
};

export default meta;

const DESTINATIONS = [
  ['home', 'Home'],
  ['inbox', 'Inbox'],
  ['favorite', 'Favorites'],
  ['settings', 'Settings'],
] as const;

type BarProps = Readonly<{
  layout?: NavigationLayout;
  inlineSize: string;
}>;

/** A bar whose page selects the item that the user activates. */
function Bar({ layout, inlineSize }: BarProps): JSX.Element {
  const [selected, setSelected] = useState(0);

  return (
    <mx-navigation-bar aria-label="Main" layout={layout} style={{ inlineSize }}>
      {DESTINATIONS.map(([icon, label], index) => (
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
    </mx-navigation-bar>
  );
}

type PlaygroundArgs = Readonly<{
  layout: NavigationLayout;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    layout: 'vertical',
  },
  argTypes: {
    layout: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal'],
    },
  },
  render: ({ layout }) => (
    <Bar
      layout={layout}
      inlineSize={layout === 'horizontal' ? '720px' : '400px'}
    />
  ),
};

export const Vertical = (): JSX.Element => <Bar inlineSize="400px" />;

export const Horizontal = (): JSX.Element => (
  <Bar layout="horizontal" inlineSize="720px" />
);

/**
 * A small badge on the third item, and a large one, with a label, on the
 * fourth.
 */
export const Badges = (): JSX.Element => (
  <mx-navigation-bar aria-label="Main" style={{ inlineSize: '400px' }}>
    {DESTINATIONS.map(([icon, label], index) => (
      <mx-navigation-item key={icon} href={`#${icon}`} selected={index === 0}>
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
  </mx-navigation-bar>
);

/**
 * A selected icon that takes a weight in place of the fill, as for an icon font
 * with no fill axis.
 */
export const SelectedIconVariation = (): JSX.Element => (
  <mx-navigation-bar aria-label="Main" style={{ inlineSize: '400px' }}>
    {DESTINATIONS.map(([icon, label], index) => (
      <mx-navigation-item
        key={icon}
        href={`#${icon}`}
        selected={index === 0}
        style={{
          '--md-navigation-item-selected-icon-variation': "'wght' 700",
        }}
      >
        <mx-icon slot="icon">{icon}</mx-icon>
        {label}
      </mx-navigation-item>
    ))}
  </mx-navigation-bar>
);
