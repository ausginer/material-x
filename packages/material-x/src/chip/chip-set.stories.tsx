import type { Meta } from '@storybook/react-vite';
import { useState, type JSX } from 'react';
import '../icon/icon.ts';
import css from '../story.module.css';
import './assist-chip.ts';
import './chip-set.ts';
import './filter-chip.ts';
import './input-chip.ts';
import './suggestion-chip.ts';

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
 * A set of every kind of chip: Tab enters it at one chip, and the arrows move
 * through the chips' actions, the input chip's two buttons included.
 */
export const Playground = (): JSX.Element => {
  const [isFlights, setFlights] = useState(true);
  const [people, setPeople] = useState(['Ping Qiang', 'Alex Rivera']);

  return (
    <>
      <p id="trip-label">Plan your trip</p>
      <mx-chip-set aria-labelledby="trip-label">
        <mx-assist-chip>
          <mx-icon slot="icon" aria-hidden="true">
            event
          </mx-icon>
          Add to calendar
        </mx-assist-chip>
        <mx-filter-chip
          selected={isFlights}
          onChange={() => {
            setFlights(!isFlights);
          }}
        >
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
        <mx-assist-chip disabled>Share trip</mx-assist-chip>
        <mx-suggestion-chip>Hotels nearby</mx-suggestion-chip>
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

/** Rows that wrap: 8px between chips, and 16px between rows. */
export const Wrapping = (): JSX.Element => (
  <div style={{ inlineSize: '320px' }}>
    <mx-chip-set aria-label="Suggested places">
      {CATEGORIES.map((category) => (
        <mx-suggestion-chip key={category}>{category}</mx-suggestion-chip>
      ))}
    </mx-chip-set>
  </div>
);

/** One row that scrolls, through the page's CSS on the host. */
export const Scrolling = (): JSX.Element => (
  <div style={{ inlineSize: '320px' }}>
    <mx-chip-set
      aria-label="Suggested places"
      style={{
        flexWrap: 'nowrap',
        overflowX: 'auto',
        paddingBlock: '8px',
      }}
    >
      {CATEGORIES.map((category) => (
        <mx-suggestion-chip key={category}>{category}</mx-suggestion-chip>
      ))}
    </mx-chip-set>
  </div>
);
