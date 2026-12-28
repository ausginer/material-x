import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState, type CSSProperties, type JSX } from 'react';
import css from '../story.module.css';
import './circular-progress-indicator.ts';

const meta: Meta = {
  title: 'Communication/Progress indicator/Circular',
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
  alignItems: 'center',
  gap: '24px',
};

type PlaygroundArgs = Readonly<{
  indeterminate: boolean;
  value: number;
  max: number;
  wavy: boolean;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    indeterminate: false,
    value: 0.4,
    max: 1,
    wavy: false,
  },
  render({ indeterminate, value, max, wavy }) {
    return (
      <mx-circular-progress-indicator
        aria-label="Progress"
        value={indeterminate ? undefined : value}
        max={max}
        wavy={wavy}
      />
    );
  },
};

export const Forms = (): JSX.Element => (
  <div style={ROW_STYLES}>
    <mx-circular-progress-indicator aria-label="Determinate" value={0.4} />
    <mx-circular-progress-indicator
      aria-label="Determinate, wavy"
      value={0.4}
      wavy
    />
    <mx-circular-progress-indicator aria-label="Indeterminate" />
    <mx-circular-progress-indicator aria-label="Indeterminate, wavy" wavy />
  </div>
);

/** A progress that runs from 0 to 1 in steps, and starts again. */
function useProgressLoop(): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setValue((current) => (current >= 1 ? 0 : Math.min(current + 0.15, 1)));
    }, 1200);

    return () => clearInterval(timer);
  }, []);

  return value;
}

export const ProgressLoop = (): JSX.Element => {
  const value = useProgressLoop();

  return (
    <div style={ROW_STYLES}>
      <mx-circular-progress-indicator
        aria-label="Copying files"
        value={value}
      />
      <mx-circular-progress-indicator
        aria-label="Copying files"
        value={value}
        wavy
      />
    </div>
  );
};

export const InALoadingRegion = (): JSX.Element => (
  <section aria-busy="true" aria-labelledby="results-heading">
    <h3 id="results-heading">Search results</h3>
    <mx-circular-progress-indicator aria-label="Loading search results" />
  </section>
);
