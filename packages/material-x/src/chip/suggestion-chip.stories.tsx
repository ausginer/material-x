import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type JSX } from 'react';
import '../icon/icon.ts';
import css from '../story.module.css';
import './chip-set.ts';
import './suggestion-chip.ts';

const meta: Meta = {
  title: 'Selection/Chip/Suggestion',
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
  elevated: boolean;
  disabled: boolean;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    icon: '',
    label: 'Sounds good',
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
    <mx-chip-set aria-label="Suggested replies">
      <mx-suggestion-chip elevated={elevated} disabled={disabled}>
        {icon && (
          <mx-icon slot="icon" aria-hidden="true">
            {icon}
          </mx-icon>
        )}
        {label}
      </mx-suggestion-chip>
      <mx-suggestion-chip elevated={elevated} disabled={disabled}>
        See you then
      </mx-suggestion-chip>
    </mx-chip-set>
  ),
};

/** Suggested replies under a message: a press sends the suggestion. */
export const QuickReplies = (): JSX.Element => {
  const [reply, setReply] = useState<string | null>(null);
  const suggestions = ['Sounds good', 'See you then', 'Can we move it?'];

  return (
    <>
      <p>Lunch at noon tomorrow?</p>
      <p id="replies-label">Suggested replies</p>
      <mx-chip-set aria-labelledby="replies-label">
        {suggestions.map((text) => (
          <mx-suggestion-chip
            key={text}
            onClick={() => {
              setReply(text);
            }}
          >
            {text}
          </mx-suggestion-chip>
        ))}
      </mx-chip-set>
      {reply && <output>Sent “{reply}”</output>}
    </>
  );
};

export const WithIcon = (): JSX.Element => (
  <mx-chip-set aria-label="Suggested searches">
    <mx-suggestion-chip>
      <mx-icon slot="icon" aria-hidden="true">
        search
      </mx-icon>
      Hotels nearby
    </mx-suggestion-chip>
    <mx-suggestion-chip>
      <mx-icon slot="icon" aria-hidden="true">
        search
      </mx-icon>
      Flights to Lisbon
    </mx-suggestion-chip>
  </mx-chip-set>
);

export const Elevated = (): JSX.Element => (
  <div
    style={{
      padding: '24px',
      background: 'linear-gradient(135deg, #b2dfdb, #d1c4e9)',
    }}
  >
    <mx-chip-set aria-label="Suggested replies">
      <mx-suggestion-chip elevated>Sounds good</mx-suggestion-chip>
      <mx-suggestion-chip elevated>See you then</mx-suggestion-chip>
    </mx-chip-set>
  </div>
);

export const Disabled = (): JSX.Element => (
  <mx-chip-set aria-label="Suggested replies">
    <mx-suggestion-chip disabled>Sounds good</mx-suggestion-chip>
    <mx-suggestion-chip elevated disabled>
      See you then
    </mx-suggestion-chip>
  </mx-chip-set>
);
