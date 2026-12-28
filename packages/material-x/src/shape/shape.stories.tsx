import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties, type JSX } from 'react';
import css from '../story.module.css';
import { SHAPE_NAMES, type ShapeName } from './definitions.ts';
import { shapeFile } from './polygon.ts';

// A page imports the files it uses. The stories use all 35, from the same
// generator that writes the files.
const style = document.createElement('style');
style.textContent = SHAPE_NAMES.map((name) => shapeFile(name)).join('\n');
document.head.append(style);

const meta: Meta = {
  title: 'Styles/Shape',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div className={css['layout']}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

const FILL = 'var(--md-sys-color-primary, #6750a4)';

function swatchStyles(name: ShapeName, size: string): CSSProperties {
  return {
    inlineSize: size,
    blockSize: size,
    background: FILL,
    clipPath: `var(--md-shape-${name})`,
  };
}

const GALLERY_STYLES: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(7, 96px)',
  gap: '16px',
  textAlign: 'center',
  font: '12px/16px sans-serif',
};

const CELL_STYLES: CSSProperties = {
  display: 'grid',
  justifyItems: 'center',
  gap: '8px',
};

export const Gallery = (): JSX.Element => (
  <div style={GALLERY_STYLES}>
    {SHAPE_NAMES.map((name) => (
      <div key={name} style={CELL_STYLES}>
        <div style={swatchStyles(name, '64px')} />
        <code>{name}</code>
      </div>
    ))}
  </div>
);

type PlaygroundArgs = Readonly<{ shape: ShapeName }>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { shape: 'cookie-9-sided' },
  argTypes: {
    shape: { control: 'select', options: SHAPE_NAMES },
  },
  render({ shape }) {
    return <div style={swatchStyles(shape, '160px')} />;
  },
};

const ROW_STYLES: CSSProperties = {
  display: 'flex',
  gap: '24px',
  alignItems: 'center',
};

export const Proportions = (): JSX.Element => (
  <div style={ROW_STYLES}>
    <div
      style={{
        ...swatchStyles('cookie-9-sided', '0'),
        inlineSize: '300px',
        blockSize: '200px',
      }}
    />
    <div
      style={{
        ...swatchStyles('cookie-9-sided', '0'),
        blockSize: '200px',
        aspectRatio: '1',
      }}
    />
  </div>
);

type MorphArgs = Readonly<{ from: ShapeName; to: ShapeName }>;

const MorphDemo = ({ from, to }: MorphArgs): JSX.Element => {
  const [morphed, setMorphed] = useState(false);

  return (
    <div style={{ ...ROW_STYLES, flexDirection: 'column' }}>
      <div
        style={{
          ...swatchStyles(morphed ? to : from, '160px'),
          transition: 'clip-path 600ms ease-in-out',
        }}
      />
      <button
        type="button"
        onClick={() => {
          setMorphed(!morphed);
        }}
      >
        Morph
      </button>
    </div>
  );
};

export const Morph: StoryObj<MorphArgs> = {
  args: { from: 'cookie-9-sided', to: 'pixel-circle' },
  argTypes: {
    from: { control: 'select', options: SHAPE_NAMES },
    to: { control: 'select', options: SHAPE_NAMES },
  },
  render(args) {
    return <MorphDemo {...args} />;
  },
};

const RADIO_STYLES: CSSProperties = {
  appearance: 'none',
  margin: 0,
  inlineSize: '48px',
  blockSize: '48px',
  background: FILL,
  clipPath: 'var(--md-shape-clover-4-leaf)',
};

const RING_STYLES: CSSProperties = {
  display: 'inline-grid',
  borderRadius: '8px',
  padding: '2px',
};

export const FocusRing = (): JSX.Element => (
  <div style={ROW_STYLES}>
    <label>
      <input
        type="radio"
        name="ring"
        aria-label="Clipped"
        style={RADIO_STYLES}
      />
    </label>
    <label className="shape-focus-ring" style={RING_STYLES}>
      <input
        type="radio"
        name="ring"
        aria-label="With a ring outside the clip"
        style={RADIO_STYLES}
      />
      <style>
        {
          '.shape-focus-ring:has(:focus-visible) { outline: 2px solid var(--md-sys-color-secondary, #625b71); outline-offset: 2px; }'
        }
      </style>
    </label>
  </div>
);
