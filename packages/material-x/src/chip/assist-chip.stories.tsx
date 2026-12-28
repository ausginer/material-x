import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, type JSX } from 'react';
import '../icon/icon.ts';
import '../menu/menu-item.ts';
import type Menu from '../menu/menu.ts';
import '../menu/menu.ts';
import css from '../story.module.css';
import './assist-chip.ts';
import './chip-set.ts';

const meta: Meta = {
  title: 'Selection/Chip/Assist',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div className={css['layout']}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

type PlaygroundArgs = Readonly<{
  icon: string;
  label: string;
  elevated: boolean;
  disabled: boolean;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    icon: 'event',
    label: 'Add to calendar',
    elevated: false,
    disabled: false,
  },
  argTypes: {
    icon: { control: 'text' },
    label: { control: 'text' },
    elevated: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: ({ icon, label, elevated, disabled }) => (
    <mx-chip-set aria-label="Actions">
      <mx-assist-chip elevated={elevated} disabled={disabled}>
        {icon && (
          <mx-icon slot="icon" aria-hidden="true">
            {icon}
          </mx-icon>
        )}
        {label}
      </mx-assist-chip>
      <mx-assist-chip elevated={elevated} disabled={disabled}>
        <mx-icon slot="icon" aria-hidden="true">
          map
        </mx-icon>
        Get directions
      </mx-assist-chip>
    </mx-chip-set>
  ),
};

export const Flat = (): JSX.Element => (
  <mx-chip-set aria-label="Trip actions">
    <mx-assist-chip>
      <mx-icon slot="icon" aria-hidden="true">
        event
      </mx-icon>
      Add to calendar
    </mx-assist-chip>
    <mx-assist-chip>
      <mx-icon slot="icon" aria-hidden="true">
        map
      </mx-icon>
      Get directions
    </mx-assist-chip>
    <mx-assist-chip>Share trip</mx-assist-chip>
  </mx-chip-set>
);

export const Elevated = (): JSX.Element => (
  <div
    style={{
      padding: '24px',
      background: 'linear-gradient(135deg, #b2dfdb, #d1c4e9)',
    }}
  >
    <mx-chip-set aria-label="Photo actions">
      <mx-assist-chip elevated>
        <mx-icon slot="icon" aria-hidden="true">
          share
        </mx-icon>
        Share
      </mx-assist-chip>
      <mx-assist-chip elevated>
        <mx-icon slot="icon" aria-hidden="true">
          print
        </mx-icon>
        Print
      </mx-assist-chip>
    </mx-chip-set>
  </div>
);

export const Disabled = (): JSX.Element => (
  <mx-chip-set aria-label="Trip actions">
    <mx-assist-chip disabled>
      <mx-icon slot="icon" aria-hidden="true">
        event
      </mx-icon>
      Add to calendar
    </mx-assist-chip>
    <mx-assist-chip elevated disabled>
      Get directions
    </mx-assist-chip>
  </mx-chip-set>
);

/*
 * The page's rule that anchors the menu on the chip's part `impl`: the chip's
 * host has no box, so the menu's `source` alone doesn't anchor it.
 */
const MENU_STYLE = `
  .assist-chip-menu-story mx-assist-chip::part(impl) { anchor-name: --remind-me; }
  .assist-chip-menu-story mx-menu { position-anchor: --remind-me; }
`;

/**
 * A chip that opens a menu from its `click`, with the chip as its source, at
 * the anchor that the page's rule names on the chip's part `impl`. A press
 * closes an open menu before its `click`, so the chip notes whether the menu
 * was open, and a second press leaves it closed.
 */
export const WithMenu = (): JSX.Element => {
  const menu = useRef<Menu>(null);
  const wasOpen = useRef(false);
  const noteOpen = () => {
    wasOpen.current = menu.current!.matches(':popover-open');
  };

  return (
    <div className="assist-chip-menu-story">
      <style>{MENU_STYLE}</style>
      <mx-chip-set aria-label="Event actions">
        <mx-assist-chip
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
            schedule
          </mx-icon>
          Remind me
        </mx-assist-chip>
      </mx-chip-set>
      <mx-menu ref={menu} aria-label="Remind me">
        <mx-menu-item>In 1 hour</mx-menu-item>
        <mx-menu-item>Tomorrow</mx-menu-item>
        <mx-menu-item>Next week</mx-menu-item>
      </mx-menu>
    </div>
  );
};
