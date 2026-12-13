import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type JSX } from 'react';
import '../badge/badge.ts';
import '../icon/icon.ts';
import './link-tab.ts';
import './link-tabs.ts';
import './tab-panel.ts';
import './tab.ts';
import './tabs.ts';

const meta: Meta = {
  title: 'Tabs',
};

export default meta;

const DESTINATIONS = [
  ['flight', 'Flights'],
  ['luggage', 'Trips'],
  ['explore', 'Explore'],
] as const;

type TabsProps = Readonly<{
  variant?: 'secondary';
  layout?: 'scrollable';
  icons?: boolean;
  inlineSize: string;
}>;

/** Tabs whose page selects the tab that the user activates. */
function Tabs({ variant, layout, icons, inlineSize }: TabsProps): JSX.Element {
  const [selected, setSelected] = useState(0);

  return (
    <mx-tabs
      aria-label="Travel"
      variant={variant}
      layout={layout}
      style={{ inlineSize }}
    >
      {DESTINATIONS.map(([icon, label], index) => (
        <mx-tab
          key={icon}
          selected={index === selected}
          onClick={() => setSelected(index)}
        >
          {icons && <mx-icon slot="icon">{icon}</mx-icon>}
          {label}
        </mx-tab>
      ))}
      {DESTINATIONS.map(([icon, label]) => (
        <mx-tab-panel key={icon} slot="panel" tabIndex={0}>
          <p>{label}</p>
        </mx-tab-panel>
      ))}
    </mx-tabs>
  );
}

type PlaygroundArgs = Readonly<{
  variant: 'primary' | 'secondary';
  layout: 'fixed' | 'scrollable';
  icons: boolean;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    variant: 'primary',
    layout: 'fixed',
    icons: false,
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['primary', 'secondary'],
    },
    layout: {
      control: 'inline-radio',
      options: ['fixed', 'scrollable'],
    },
  },
  render: ({ variant, layout, icons }) => (
    <Tabs
      variant={variant === 'secondary' ? variant : undefined}
      layout={layout === 'scrollable' ? layout : undefined}
      icons={icons}
      inlineSize="412px"
    />
  ),
};

export const Primary = (): JSX.Element => <Tabs icons inlineSize="412px" />;

export const Secondary = (): JSX.Element => (
  <Tabs variant="secondary" icons inlineSize="412px" />
);

/** Secondary tabs below primary ones, as Material places them. */
export const PrimaryAndSecondary = (): JSX.Element => (
  <div style={{ inlineSize: '600px' }}>
    <mx-tabs aria-label="Travel">
      {DESTINATIONS.map(([icon, label], index) => (
        <mx-tab key={icon} selected={index === 0}>
          {label}
        </mx-tab>
      ))}
    </mx-tabs>
    <mx-tabs aria-label="Flights" variant="secondary">
      <mx-tab selected>Overview</mx-tab>
      <mx-tab>Specifications</mx-tab>
    </mx-tabs>
  </div>
);

export const Scrollable = (): JSX.Element => (
  <mx-tabs
    aria-label="Package manager"
    layout="scrollable"
    style={{ inlineSize: '320px' }}
  >
    {['npm', 'pnpm', 'Yarn', 'Bun', 'Deno', 'aube'].map((label, index) => (
      <mx-tab key={label} selected={index === 0}>
        {label}
      </mx-tab>
    ))}
  </mx-tabs>
);

/** A large badge on the first tab, which overlaps its icon. */
export const Badges = (): JSX.Element => (
  <mx-tabs aria-label="Travel" style={{ inlineSize: '412px' }}>
    {DESTINATIONS.map(([icon, label], index) => (
      <mx-tab key={icon} selected={index === 1}>
        <mx-icon slot="icon">{icon}</mx-icon>
        {label}
        {index === 0 && (
          <mx-badge slot="badge" label="3 new">
            3
          </mx-badge>
        )}
      </mx-tab>
    ))}
  </mx-tabs>
);

/** Link tabs that lead to the sections of a page. */
export const LinkTabs = (): JSX.Element => (
  <mx-link-tabs
    aria-label="Sections"
    layout="scrollable"
    style={{ inlineSize: '600px' }}
  >
    {['Playground', 'Colours, sizes and shapes', 'Tokens', 'Accessibility'].map(
      (label, index) => (
        <mx-link-tab
          key={label}
          href={`#${label.toLowerCase().replaceAll(/\W+/gu, '-')}`}
          aria-current={index === 0 ? 'true' : undefined}
          selected={index === 0}
        >
          {label}
        </mx-link-tab>
      ),
    )}
  </mx-link-tabs>
);
