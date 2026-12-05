import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, JSX } from 'react';
import '../button/button.ts';
import css from '../story.module.css';
import './button-card.ts';
import type { CardVariant } from './card.ts';
import './link-card.ts';

const meta: Meta = {
  title: 'Interactive card',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div className={css['layout']}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

const HEADING_STYLES: CSSProperties = { margin: 0 };
const TEXT_STYLES: CSSProperties = { marginBlockEnd: 0 };
const TILE_STYLES: CSSProperties = { inlineSize: '200px' };

type PlaygroundArgs = Readonly<{
  element: 'mx-link-card' | 'mx-button-card';
  variant: CardVariant | 'filled';
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    element: 'mx-link-card',
    variant: 'filled',
  },
  argTypes: {
    element: {
      control: 'inline-radio',
      options: ['mx-link-card', 'mx-button-card'],
    },
    variant: {
      control: 'inline-radio',
      options: ['filled', 'elevated', 'outlined'],
    },
  },
  render({ element, variant }) {
    const content = (
      <>
        <h3 style={HEADING_STYLES}>Buttons</h3>
        <p style={TEXT_STYLES}>Seven kinds of button, and their sizes.</p>
      </>
    );
    const shared = { variant: variant === 'filled' ? undefined : variant };

    // The card has no box of its own, so its width is its container's.
    return (
      <div style={TILE_STYLES}>
        {element === 'mx-link-card' ? (
          <mx-link-card {...shared} href="#buttons">
            {content}
          </mx-link-card>
        ) : (
          <mx-button-card {...shared}>{content}</mx-button-card>
        )}
      </div>
    );
  },
};

export const Variants = (): JSX.Element => (
  <>
    <mx-link-card href="#filled">Filled</mx-link-card>
    <mx-link-card variant="elevated" href="#elevated">
      Elevated
    </mx-link-card>
    <mx-link-card variant="outlined" href="#outlined">
      Outlined
    </mx-link-card>
  </>
);

const INSTANCE_STYLES: CSSProperties = {
  display: 'grid',
  placeItems: 'center',
  blockSize: '96px',
};

const LABEL_STYLES: CSSProperties = { margin: '8px 0 0' };

const GRID_STYLES = `
  .coverage-grid {
    display: grid;
    grid-template-columns: repeat(3, 160px);
    gap: 8px;
  }
`;

/**
 * Coverage tiles: each live instance is presentation, so it is `inert`. The
 * card's name is then its label.
 */
export const CoverageTiles = (): JSX.Element => (
  <div className="coverage-grid">
    <style>{GRID_STYLES}</style>
    <mx-link-card variant="outlined" href="#buttons">
      <div inert style={INSTANCE_STYLES}>
        <mx-button>Get started</mx-button>
      </div>
      <p style={LABEL_STYLES}>Buttons</p>
    </mx-link-card>
    <mx-link-card variant="outlined" href="#tonal">
      <div inert style={INSTANCE_STYLES}>
        <mx-button color="tonal">Save</mx-button>
      </div>
      <p style={LABEL_STYLES}>Tonal buttons</p>
    </mx-link-card>
    <mx-link-card variant="outlined" href="#outlined">
      <div inert style={INSTANCE_STYLES}>
        <mx-button color="outlined">Cancel</mx-button>
      </div>
      <p style={LABEL_STYLES}>Outlined buttons</p>
    </mx-link-card>
  </div>
);

const MEDIA_STYLES: CSSProperties = {
  '--md-card-padding-inline': '0',
  '--md-card-padding-block': '0',
};

const IMAGE_STYLES: CSSProperties = {
  blockSize: '140px',
  borderStartStartRadius: 'inherit',
  borderStartEndRadius: 'inherit',
  background: 'linear-gradient(135deg, #b2dfdb, #004d40)',
};

const BODY_STYLES: CSSProperties = { padding: '16px' };

const MEDIA_PART_STYLES = `
  .media-card::part(impl) {
    inline-size: 280px;
  }
`;

export const FullBleedMedia = (): JSX.Element => (
  <>
    <style>{MEDIA_PART_STYLES}</style>
    <mx-link-card
      className="media-card"
      variant="elevated"
      href="#article"
      style={MEDIA_STYLES}
    >
      <div style={IMAGE_STYLES} />
      <div style={BODY_STYLES}>
        <h3 style={HEADING_STYLES}>Heading</h3>
        <p style={TEXT_STYLES}>Supporting text about the article.</p>
      </div>
    </mx-link-card>
  </>
);

export const ButtonCard = (): JSX.Element => (
  <div style={TILE_STYLES}>
    <mx-button-card variant="outlined">
      <h3 style={HEADING_STYLES}>Light theme</h3>
      <p style={TEXT_STYLES}>Use the light color scheme.</p>
    </mx-button-card>
  </div>
);
