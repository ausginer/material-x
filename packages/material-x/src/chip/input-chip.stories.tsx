import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState, type JSX } from 'react';
import '../icon/icon.ts';
import css from '../story.module.css';
import './chip-set.ts';
import './input-chip.ts';

const meta: Meta = {
  title: 'Selection/Chip/Input',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div className={`${css['layout']} ${css['vertical']}`}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

/** A person's picture, drawn in the page so that the story needs no network. */
function avatar(color: string): string {
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="${color}"/><circle cx="12" cy="10" r="5" fill="#fff"/></svg>`,
  )}`;
}

type PlaygroundArgs = Readonly<{
  label: string;
  removelabel: string;
  avatar: boolean;
  removeonly: boolean;
  disabled: boolean;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    label: 'Ping Qiang',
    removelabel: 'Remove Ping Qiang',
    avatar: true,
    removeonly: false,
    disabled: false,
  },
  argTypes: {
    label: { control: 'text' },
    removelabel: { control: 'text' },
    avatar: { control: 'boolean' },
    removeonly: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: ({ label, removelabel, avatar: hasAvatar, removeonly, disabled }) => (
    <mx-chip-set aria-label="Recipients">
      <mx-input-chip
        removelabel={removelabel}
        removeonly={removeonly}
        disabled={disabled}
      >
        {hasAvatar && <img slot="avatar" alt="" src={avatar('#00796b')} />}
        {label}
      </mx-input-chip>
    </mx-chip-set>
  ),
};

/** A document with `ariaNotify()`, which not every engine has. */
type AriaNotifyingDocument = Document & {
  ariaNotify?(message: string): void;
};

const PEOPLE = [
  { name: 'Ping Qiang', color: '#00796b' },
  { name: 'Alex Rivera', color: '#6750a4' },
  { name: 'Sam Okafor', color: '#b3261e' },
];

/**
 * Recipients that the page removes at `remove`, with an announcement of the
 * removal. The set moves focus to the chip that takes the removed one's place.
 */
export const Recipients = (): JSX.Element => {
  const [people, setPeople] = useState(PEOPLE);
  const status = useRef<HTMLParagraphElement>(null);

  return (
    <>
      <p id="recipients-label">To</p>
      <mx-chip-set aria-labelledby="recipients-label">
        {people.map(({ name, color }) => (
          <mx-input-chip
            key={name}
            removelabel={`Remove ${name}`}
            onremove={() => {
              setPeople(people.filter((person) => person.name !== name));

              const page = document as AriaNotifyingDocument;

              if (page.ariaNotify) {
                page.ariaNotify(`Removed ${name}`);
              } else {
                status.current!.textContent = `Removed ${name}`;
              }
            }}
          >
            <img slot="avatar" alt="" src={avatar(color)} />
            {name}
          </mx-input-chip>
        ))}
      </mx-chip-set>
      <p
        ref={status}
        role="status"
        style={{
          position: 'absolute',
          inlineSize: '1px',
          blockSize: '1px',
          overflow: 'hidden',
          clipPath: 'inset(50%)',
        }}
      />
    </>
  );
};

/** Tags whose only action is removal: each chip is one focus stop. */
export const RemoveOnly = (): JSX.Element => {
  const [tags, setTags] = useState(['Travel', 'Food', 'Lisbon']);

  return (
    <>
      <p id="tags-label">Tags</p>
      <mx-chip-set aria-labelledby="tags-label">
        {tags.map((tag) => (
          <mx-input-chip
            key={tag}
            removeonly
            removelabel={`Remove ${tag}`}
            onremove={() => {
              setTags(tags.filter((other) => other !== tag));
            }}
          >
            {tag}
          </mx-input-chip>
        ))}
      </mx-chip-set>
    </>
  );
};

export const WithIcon = (): JSX.Element => (
  <mx-chip-set aria-label="Places">
    <mx-input-chip removelabel="Remove Lisbon">
      <mx-icon slot="icon" aria-hidden="true">
        location_on
      </mx-icon>
      Lisbon
    </mx-input-chip>
  </mx-chip-set>
);

export const Disabled = (): JSX.Element => (
  <mx-chip-set aria-label="Recipients">
    <mx-input-chip disabled removelabel="Remove Ping Qiang">
      <img slot="avatar" alt="" src={avatar('#00796b')} />
      Ping Qiang
    </mx-input-chip>
  </mx-chip-set>
);
