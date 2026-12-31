import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type JSX } from 'react';
import { useArgs } from 'storybook/preview-api';
import '../icon/icon.ts';
import css from '../story.module.css';
import './chip-set.ts';
import './filter-chip.ts';

const meta: Meta = {
  title: 'Selection/Chip/Filter',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div className={`${css['layout']} ${css['vertical']}`}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

type PlaygroundArgs = Readonly<{
  icon: string;
  label: string;
  selected: boolean;
  elevated: boolean;
  disabled: boolean;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    icon: '',
    label: 'Images',
    selected: false,
    elevated: false,
    disabled: false,
  },
  argTypes: {
    icon: { control: 'text' },
    label: { control: 'text' },
    selected: { control: 'boolean' },
    elevated: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render({ icon, label, selected, elevated, disabled }) {
    const [, updateArgs] = useArgs<PlaygroundArgs>();

    return (
      <mx-chip-set aria-label="Filter by type">
        <mx-filter-chip
          selected={selected}
          elevated={elevated}
          disabled={disabled}
          onChange={() => {
            updateArgs({ selected: !selected });
          }}
        >
          {icon && (
            <mx-icon slot="icon" aria-hidden="true">
              {icon}
            </mx-icon>
          )}
          {label}
        </mx-filter-chip>
      </mx-chip-set>
    );
  },
};

const TYPES = ['Images', 'Videos', 'Documents', 'Audio'];

/** Any number of chips selected: each `change` toggles its own chip. */
export const MultiSelect = (): JSX.Element => {
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    new Set(['Images']),
  );

  return (
    <>
      <p id="type-label">Filter results by type</p>
      <mx-chip-set aria-labelledby="type-label">
        {TYPES.map((type) => (
          <mx-filter-chip
            key={type}
            selected={selected.has(type)}
            onChange={() => {
              const next = new Set(selected);

              if (!next.delete(type)) {
                next.add(type);
              }

              setSelected(next);
            }}
          >
            {type}
          </mx-filter-chip>
        ))}
      </mx-chip-set>
    </>
  );
};

/**
 * One chip selected at most: the page's `change` handler selects the chip and
 * unselects the others.
 */
export const SingleSelect = (): JSX.Element => {
  const [selected, setSelected] = useState<string | null>('Any time');

  return (
    <>
      <p id="date-label">Select a date range</p>
      <mx-chip-set aria-labelledby="date-label">
        {['Any time', 'Past week', 'Past month', 'Past year'].map((range) => (
          <mx-filter-chip
            key={range}
            selected={selected === range}
            onChange={() => {
              setSelected(selected === range ? null : range);
            }}
          >
            {range}
          </mx-filter-chip>
        ))}
      </mx-chip-set>
    </>
  );
};

/** A leading icon, which a selected chip replaces with its checkmark. */
export const WithIcon = (): JSX.Element => {
  const [selected, setSelected] = useState(false);

  return (
    <mx-chip-set aria-label="Filter by place">
      <mx-filter-chip
        selected={selected}
        onChange={() => {
          setSelected(!selected);
        }}
      >
        <mx-icon slot="icon" aria-hidden="true">
          restaurant
        </mx-icon>
        Restaurants
      </mx-filter-chip>
    </mx-chip-set>
  );
};

export const Elevated = (): JSX.Element => (
  <div
    style={{
      padding: '24px',
      background: 'linear-gradient(135deg, #b2dfdb, #d1c4e9)',
    }}
  >
    <mx-chip-set aria-label="Filter by type">
      <mx-filter-chip elevated selected>
        Images
      </mx-filter-chip>
      <mx-filter-chip elevated>Videos</mx-filter-chip>
    </mx-chip-set>
  </div>
);

export const Disabled = (): JSX.Element => (
  <mx-chip-set aria-label="Filter by type">
    <mx-filter-chip disabled selected>
      Images
    </mx-filter-chip>
    <mx-filter-chip disabled>Videos</mx-filter-chip>
  </mx-chip-set>
);
