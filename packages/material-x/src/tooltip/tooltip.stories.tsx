import type { Meta, StoryObj } from '@storybook/react-vite';
import type { JSX } from 'react';
import '../button/icon-button.ts';
import '../icon/icon.ts';
import '../top-app-bar/top-app-bar.ts';
import './tooltip.ts';

const meta: Meta = {
  title: 'Communication/Tooltip/Plain',
};

export default meta;

type IconButtonTooltipProps = Readonly<{
  icon: string;
  label: string;
}>;

/**
 * An icon button with a plain tooltip that repeats its label. The empty
 * `aria-describedby` keeps a screen reader from reading the label twice.
 */
function IconButtonTooltip({
  icon,
  label,
}: IconButtonTooltipProps): JSX.Element {
  return (
    <mx-tooltip>
      <mx-icon-button color="standard" aria-label={label} aria-describedby="">
        <mx-icon>{icon}</mx-icon>
      </mx-icon-button>
      <span slot="supporting-text">{label}</span>
    </mx-tooltip>
  );
}

/** A toolbar of icon buttons, each with a plain tooltip. */
export const Toolbar = (): JSX.Element => (
  <div style={{ display: 'flex', gap: '8px', paddingBlockStart: '48px' }}>
    <IconButtonTooltip icon="undo" label="Undo" />
    <IconButtonTooltip icon="redo" label="Redo" />
    <IconButtonTooltip icon="content_copy" label="Copy" />
    <IconButtonTooltip icon="delete" label="Delete" />
  </div>
);

/** A plain tooltip on a native button, whose text adds to its label. */
export const NativeAnchor = (): JSX.Element => (
  <div style={{ paddingBlockStart: '48px' }}>
    <mx-tooltip>
      <button type="button">Save</button>
      <span slot="supporting-text">Saves a copy to your drive</span>
    </mx-tooltip>
  </div>
);

/**
 * Plain tooltips below the icon buttons of a top app bar, moved there through
 * their `impl` part.
 */
export const BelowAnAppBar = (): JSX.Element => (
  <>
    <style>{`
      .below::part(impl) {
        position-area: bottom;
        margin-block: 4px 0;
      }
    `}</style>
    <mx-top-app-bar>
      <h1>Inbox</h1>
      <mx-tooltip slot="trail" className="below">
        <mx-icon-button
          color="standard"
          aria-label="Search"
          aria-describedby=""
        >
          <mx-icon>search</mx-icon>
        </mx-icon-button>
        <span slot="supporting-text">Search</span>
      </mx-tooltip>
    </mx-top-app-bar>
  </>
);

type PlaygroundArgs = Readonly<{
  text: string;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    text: 'Settings',
  },
  render: ({ text }) => (
    <div style={{ paddingBlockStart: '72px' }}>
      <mx-tooltip>
        <mx-icon-button
          color="standard"
          aria-label="Settings"
          aria-describedby=""
        >
          <mx-icon>settings</mx-icon>
        </mx-icon-button>
        <span slot="supporting-text">{text}</span>
      </mx-tooltip>
    </div>
  ),
};
