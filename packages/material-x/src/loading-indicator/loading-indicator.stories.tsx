import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, JSX } from 'react';
import css from '../story.module.css';
import './loading-indicator.ts';

const meta: Meta = {
  title: 'Communication/Loading indicator',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div className={css['layout']}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

const ROW_STYLES: CSSProperties = {
  display: 'flex',
  gap: '24px',
  alignItems: 'center',
};

type PlaygroundArgs = Readonly<{
  contained: boolean;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    contained: false,
  },
  render({ contained }) {
    return <mx-loading-indicator aria-label="Loading" contained={contained} />;
  },
};

export const Forms = (): JSX.Element => (
  <div style={ROW_STYLES}>
    <mx-loading-indicator aria-label="Loading" />
    <mx-loading-indicator aria-label="Loading" contained />
  </div>
);

const SMALL_STYLES: CSSProperties = { inlineSize: '24px', blockSize: '24px' };
const LARGE_STYLES: CSSProperties = { inlineSize: '96px', blockSize: '96px' };

export const Sizes = (): JSX.Element => (
  <div style={ROW_STYLES}>
    <mx-loading-indicator aria-label="Loading" style={SMALL_STYLES} />
    <mx-loading-indicator aria-label="Loading" />
    <mx-loading-indicator aria-label="Loading" style={LARGE_STYLES} />
  </div>
);

const REGION_STYLES: CSSProperties = {
  display: 'grid',
  justifyItems: 'center',
  gap: '8px',
  inlineSize: '280px',
};

export const InALoadingRegion = (): JSX.Element => (
  <section
    aria-busy="true"
    aria-labelledby="results-heading"
    style={REGION_STYLES}
  >
    <h3 id="results-heading">Search results</h3>
    <mx-loading-indicator aria-label="Loading search results" />
  </section>
);
