import type { Meta } from '@storybook/react-vite';
import { useState, type JSX } from 'react';
import '../icon/icon.ts';
import css from '../story.module.css';
import './chip-set.ts';
import './filter-chip.ts';
import './input-chip.ts';

const meta: Meta = {
  title: 'Selection/Chip/Set',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div className={`${css['layout']} ${css['vertical']}`}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

/**
 * A set of filter and input chips: Tab enters it at one chip, and the arrows move
 * through the chips' actions, the input chip's two buttons included.
 */
export const Playground = (): JSX.Element => {
  const [isFlights, setFlights] = useState(true);
  const [isHotels, setHotels] = useState(false);
  const [people, setPeople] = useState(['Ping Qiang', 'Alex Rivera']);

  return (
    <>
      <p id="trip-label">Plan your trip</p>
      <mx-chip-set aria-labelledby="trip-label">
        <mx-filter-chip
          selected={isFlights}
          onChange={() => {
            setFlights(!isFlights);
          }}
        >
          <mx-icon slot="icon" aria-hidden="true">
            flight
          </mx-icon>
          Flights
        </mx-filter-chip>
        {people.map((name) => (
          <mx-input-chip
            key={name}
            removelabel={`Remove ${name}`}
            onremove={() => {
              setPeople(people.filter((other) => other !== name));
            }}
          >
            {name}
          </mx-input-chip>
        ))}
        <mx-filter-chip disabled>Trains</mx-filter-chip>
        <mx-filter-chip
          selected={isHotels}
          onChange={() => {
            setHotels(!isHotels);
          }}
        >
          Hotels
        </mx-filter-chip>
      </mx-chip-set>
    </>
  );
};

const CATEGORIES = [
  'Restaurants',
  'Cafés',
  'Museums',
  'Parks',
  'Hotels',
  'Shopping',
  'Nightlife',
  'Beaches',
];

/** A filter chip for each category, any number of them selected. */
const Categories = (): JSX.Element => {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  return (
    <>
      {CATEGORIES.map((category) => (
        <mx-filter-chip
          key={category}
          selected={selected.has(category)}
          onChange={() => {
            const next = new Set(selected);

            if (!next.delete(category)) {
              next.add(category);
            }

            setSelected(next);
          }}
        >
          {category}
        </mx-filter-chip>
      ))}
    </>
  );
};

/** Rows that wrap: 8px between chips, and 16px between rows. */
export const Wrapping = (): JSX.Element => (
  <div style={{ inlineSize: '320px' }}>
    <mx-chip-set aria-label="Filter places">
      <Categories />
    </mx-chip-set>
  </div>
);

/** One row that scrolls, through the page's CSS on the host. */
export const Scrolling = (): JSX.Element => (
  <div style={{ inlineSize: '320px' }}>
    <mx-chip-set
      aria-label="Filter places"
      style={{
        flexWrap: 'nowrap',
        overflowX: 'auto',
        paddingBlock: '8px',
      }}
    >
      <Categories />
    </mx-chip-set>
  </div>
);
