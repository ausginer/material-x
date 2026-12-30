import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState, type JSX, type ReactNode } from 'react';
import '../button/button.ts';
import '../button/icon-button.ts';
import '../icon/icon.ts';
import type Snackbar from './snackbar.ts';
// oxlint-disable-next-line import/no-duplicates
import type { SnackbarLayout } from './snackbar.ts';
import './snackbar.ts';

const meta: Meta = {
  title: 'Communication/Snackbar',
};

export default meta;

/** A text button that closes the snackbar it is slotted into. */
function Action({ children }: Readonly<{ children: ReactNode }>): JSX.Element {
  return (
    <mx-button
      slot="action"
      color="text"
      onClick={(event) => event.currentTarget.closest('mx-snackbar')!.close()}
    >
      {children}
    </mx-button>
  );
}

/** An icon button that closes the snackbar it is slotted into. */
function Close(): JSX.Element {
  return (
    <mx-icon-button
      slot="close"
      color="standard"
      aria-label="Close"
      onClick={(event) => event.currentTarget.closest('mx-snackbar')!.close()}
    >
      <mx-icon>close</mx-icon>
    </mx-icon-button>
  );
}

type ShowProps = Readonly<{
  label: string;
  children: ReactNode;
  layout?: SnackbarLayout;
  timeout?: number;
}>;

/** A button of the page that shows a snackbar. */
function Show({ label, children, layout, timeout }: ShowProps): JSX.Element {
  const snackbar = useRef<Snackbar>(null);

  return (
    <div>
      <mx-button onClick={() => snackbar.current?.show()}>{label}</mx-button>
      <mx-snackbar ref={snackbar} layout={layout} timeout={timeout}>
        {children}
      </mx-snackbar>
    </div>
  );
}

/** One line of text, which the close button dismisses. */
export const SingleLine = (): JSX.Element => (
  <Show label="Save">
    Draft saved
    <Close />
  </Show>
);

/** One line with an action. */
export const WithAction = (): JSX.Element => (
  <Show label="Archive">
    Email archived
    <Action>Undo</Action>
  </Show>
);

/** Two lines with an action, in Material's compact snackbar. */
export const TwoLines = (): JSX.Element => (
  <Show label="Archive" layout="stretch">
    Your photo has been archived to the album that your team shares
    <Action>Undo</Action>
  </Show>
);

/** An action and a close button. */
export const WithActionAndClose = (): JSX.Element => (
  <Show label="Delete">
    Photo deleted
    <Action>Undo</Action>
    <Close />
  </Show>
);

/** An action wider than half the snackbar goes on its own line. */
export const LongAction = (): JSX.Element => (
  <Show label="Archive" layout="stretch">
    Your photo has been archived to the album that your team shares
    <Action>Open the album of archived photos</Action>
  </Show>
);

/**
 * With a close button, the action and the close button go below the text
 * together when the two are wider than half the snackbar.
 */
export const LongActionAndClose = (): JSX.Element => (
  <Show label="Archive" layout="stretch">
    Your photo has been archived to the album that your team shares
    <Action>Open the archived album</Action>
    <Close />
  </Show>
);

/**
 * A snackbar that closes itself, without an action, while the page also shows
 * the message inline, by the control that triggered it.
 */
export const Timed = (): JSX.Element => {
  const snackbar = useRef<Snackbar>(null);
  const [saved, setSaved] = useState(false);

  return (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
      <mx-button
        onClick={() => {
          setSaved(true);
          snackbar.current?.show();
        }}
      >
        Save
      </mx-button>
      {saved && <output>Saved</output>}
      <mx-snackbar ref={snackbar} timeout={4000}>
        Draft saved
      </mx-snackbar>
    </div>
  );
};

/** One element, whose message the page changes before it shows it again. */
export const Reused = (): JSX.Element => {
  const snackbar = useRef<Snackbar>(null);
  const [message, setMessage] = useState('Email archived');

  const show = (text: string): void => {
    setMessage(text);
    snackbar.current?.show();
  };

  return (
    <div style={{ display: 'flex', gap: '16px' }}>
      <mx-button onClick={() => show('Email archived')}>Archive</mx-button>
      <mx-button onClick={() => show('Email deleted')}>Delete</mx-button>
      <mx-snackbar ref={snackbar}>
        {message}
        <Action>Undo</Action>
      </mx-snackbar>
    </div>
  );
};

type PlaygroundArgs = Readonly<{
  layout: SnackbarLayout;
  text: string;
  action: boolean;
  close: boolean;
  timeout: number;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    layout: 'fit-content',
    text: 'Photo archived',
    action: true,
    close: false,
    timeout: 0,
  },
  argTypes: {
    layout: { control: 'inline-radio', options: ['fit-content', 'stretch'] },
    timeout: { control: { type: 'number', min: 0, step: 1000 } },
  },
  render: ({ layout, text, action, close, timeout }) => (
    <Show
      label="Show"
      layout={layout}
      timeout={timeout > 0 ? timeout : undefined}
    >
      {text}
      {action && <Action>Undo</Action>}
      {close && <Close />}
    </Show>
  ),
};
