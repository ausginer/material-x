import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, type JSX } from 'react';
import '../button/button.ts';
import '../button/icon-button.ts';
import '../icon/icon.ts';
import type RichTooltip from './rich-tooltip.ts';
import './rich-tooltip.ts';

const meta: Meta = {
  title: 'Communication/Tooltip/Rich',
};

export default meta;

/** A rich tooltip with a subhead, a text and an action, shown on hover. */
export const Transient = (): JSX.Element => (
  <div style={{ paddingBlockEnd: '160px' }}>
    <mx-rich-tooltip>
      <mx-button color="outlined">Storage</mx-button>
      <span slot="subhead">Storage is almost full</span>
      <span slot="supporting-text">
        12 GB of 15 GB used. Large files and photos take the most space.
      </span>
      <mx-button slot="action" color="text">
        Manage storage
      </mx-button>
    </mx-rich-tooltip>
  </div>
);

/** A rich tooltip with a text only. */
export const TextOnly = (): JSX.Element => (
  <div style={{ paddingBlockEnd: '120px' }}>
    <mx-rich-tooltip>
      <mx-button color="text">What's a shared album?</mx-button>
      <span slot="supporting-text">
        Anyone with the link can see the photos, and add their own.
      </span>
    </mx-rich-tooltip>
  </div>
);

/** A persistent rich tooltip, opened by a click on its anchor. */
export const Persistent = (): JSX.Element => (
  <div style={{ paddingBlockEnd: '180px' }}>
    <mx-rich-tooltip persistent>
      <mx-button>Share</mx-button>
      <span slot="subhead">Shared albums</span>
      <span slot="supporting-text">Anyone with the link can add photos.</span>
      <mx-button slot="action" color="text">
        Learn more
      </mx-button>
      <mx-button slot="action" color="text">
        Dismiss
      </mx-button>
    </mx-rich-tooltip>
  </div>
);

/**
 * A persistent rich tooltip that introduces a new feature, opened with
 * `show()` when the page loads, and closed by its action.
 */
export const NewFeature = (): JSX.Element => {
  const tooltip = useRef<RichTooltip>(null);

  useEffect(() => {
    tooltip.current?.show();
  }, []);

  return (
    <div style={{ paddingBlockEnd: '180px' }}>
      <mx-rich-tooltip ref={tooltip} persistent>
        <mx-button color="tonal">Albums</mx-button>
        <span slot="subhead">New: shared albums</span>
        <span slot="supporting-text">
          Share an album with a link, and others can add their photos.
        </span>
        <mx-button
          slot="action"
          color="text"
          onClick={() => tooltip.current?.close()}
        >
          Got it
        </mx-button>
      </mx-rich-tooltip>
    </div>
  );
};

type PlaygroundArgs = Readonly<{
  persistent: boolean;
  subhead: string;
  actions: 0 | 1 | 2;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    persistent: false,
    subhead: 'Rich tooltip',
    actions: 1,
  },
  argTypes: {
    actions: { control: 'inline-radio', options: [0, 1, 2] },
  },
  render: ({ persistent, subhead, actions }) => (
    <div style={{ paddingBlockEnd: '200px' }}>
      <mx-rich-tooltip persistent={persistent}>
        <mx-button>Anchor</mx-button>
        {subhead && <span slot="subhead">{subhead}</span>}
        <span slot="supporting-text">
          Rich tooltips bring attention to a particular element or feature that
          warrants a person’s focus.
        </span>
        {Array.from({ length: actions }, (_, index) => (
          <mx-button key={index} slot="action" color="text">
            Action
          </mx-button>
        ))}
      </mx-rich-tooltip>
    </div>
  ),
};
