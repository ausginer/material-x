import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  useEffect,
  useRef,
  useState,
  type JSX,
  type ReactNode,
  type RefObject,
} from 'react';
import '../button/button.ts';
import '../button/icon-button.ts';
import '../dialog/dialog.ts';
import '../icon/icon.ts';
import '../list/list-button-item.ts';
import '../list/list-item.ts';
import '../list/list.ts';
import '../text-field/text-field.ts';
import type Dialog from '../dialog/dialog.ts';
import type BottomSheet from './bottom-sheet.ts';
import './bottom-sheet.ts';

const meta: Meta = {
  title: 'Containment/Bottom sheet',
  parameters: {
    layout: 'fullscreen',
    // A frame of its own in the docs page, because the sheet takes its place and
    // its heights from the window, and one of the stories opens it on load.
    docs: { story: { inline: false, height: '560px' } },
  },
};

export default meta;

const ARTICLES = Array.from(
  { length: 20 },
  (_, index) => `Article ${index + 1}`,
);

/*
 * The page's rule that puts a list in the sheet on the sheet's color. The
 * page's own list, behind the sheet, keeps its items' color.
 */
const SHEET_LIST_STYLE = `
  mx-bottom-sheet :is(mx-list-item, mx-list-button-item):not([selected]) { --md-list-item-container-color: transparent; }
`;

/** The page behind the sheet: its controls, and a list that scrolls. */
function Page({ children }: Readonly<{ children: ReactNode }>): JSX.Element {
  return (
    <div style={{ inlineSize: '100%', padding: '16px' }}>
      <style>{SHEET_LIST_STYLE}</style>
      <div
        style={{
          display: 'flex',
          gap: '16px',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        {children}
      </div>
      <mx-list>
        {ARTICLES.map((title) => (
          <mx-list-item key={title}>{title}</mx-list-item>
        ))}
      </mx-list>
    </div>
  );
}

/** What the sheet last reported: its height at `change`, its value at `close`. */
function Report({
  sheet,
}: Readonly<{ sheet: RefObject<BottomSheet | null> }>): JSX.Element {
  const [report, setReport] = useState('');

  useEffect(() => {
    const element = sheet.current!;
    const controller = new AbortController();
    const { signal } = controller;
    element.addEventListener(
      'close',
      () => setReport(`Closed with “${element.returnValue}”`),
      { signal },
    );
    element.addEventListener(
      'change',
      ({ target }) => {
        // A field in the sheet fires its own `change`, which reaches the sheet.
        if (target === element) {
          setReport(element.expanded ? 'Expanded' : 'Collapsed');
        }
      },
      { signal },
    );
    return () => controller.abort();
  }, [sheet]);

  return <output>{report}</output>;
}

const FILE_ACTIONS = [
  ['link', 'Copy link'],
  ['mail', 'Send by email'],
  ['edit', 'Rename'],
  ['delete', 'Delete'],
] as const;

function ActionsStory(): JSX.Element {
  const sheet = useRef<BottomSheet>(null);

  return (
    <Page>
      <mx-button onClick={() => sheet.current?.showModal()}>
        File actions
      </mx-button>
      <Report sheet={sheet} />
      <mx-bottom-sheet ref={sheet} aria-label="File actions">
        <mx-list>
          {FILE_ACTIONS.map(([icon, label]) => (
            <mx-list-button-item
              key={icon}
              onClick={() => sheet.current?.close(icon)}
            >
              <mx-icon slot="lead">{icon}</mx-icon>
              {label}
            </mx-list-button-item>
          ))}
        </mx-list>
      </mx-bottom-sheet>
    </Page>
  );
}

/** A modal sheet of actions, each of which closes it with its own value. */
export const Actions: StoryObj = { render: () => <ActionsStory /> };

const PLACES = Array.from({ length: 30 }, (_, index) => `Place ${index + 1}`);

/** A list of places, each of which closes the sheet with its name. */
function Places({
  sheet,
}: Readonly<{ sheet: RefObject<BottomSheet | null> }>): JSX.Element {
  return (
    <mx-list>
      {PLACES.map((place) => (
        <mx-list-button-item
          key={place}
          onClick={() => sheet.current?.close(place)}
        >
          <mx-icon slot="lead">place</mx-icon>
          {place}
        </mx-list-button-item>
      ))}
    </mx-list>
  );
}

function LongListStory(): JSX.Element {
  const sheet = useRef<BottomSheet>(null);

  return (
    <Page>
      <mx-button onClick={() => sheet.current?.showModal()}>
        Choose a place
      </mx-button>
      <Report sheet={sheet} />
      <mx-bottom-sheet
        ref={sheet}
        handle
        handlelabel="Resize"
        aria-label="Places"
      >
        <Places sheet={sheet} />
      </mx-bottom-sheet>
    </Page>
  );
}

/** A modal sheet of a long list, whose handle changes its height. */
export const LongList: StoryObj = { render: () => <LongListStory /> };

/** The player's content: the song, its controls and what is up next. */
function Song({ onStop }: Readonly<{ onStop: () => void }>): JSX.Element {
  return (
    <mx-list>
      <mx-list-item>
        <mx-icon slot="lead">album</mx-icon>
        Song title
        <span slot="support">Artist</span>
        <mx-icon-button slot="actions" color="standard" aria-label="Pause">
          <mx-icon>pause</mx-icon>
        </mx-icon-button>
        <mx-icon-button
          slot="actions"
          color="standard"
          aria-label="Stop"
          onClick={onStop}
        >
          <mx-icon>stop</mx-icon>
        </mx-icon-button>
      </mx-list-item>
    </mx-list>
  );
}

function PlayerStory(): JSX.Element {
  const sheet = useRef<BottomSheet>(null);

  return (
    <Page>
      <mx-button onClick={() => sheet.current?.show()}>Play</mx-button>
      <Report sheet={sheet} />
      <mx-bottom-sheet ref={sheet} aria-label="Now playing">
        <Song onStop={() => sheet.current?.close()} />
      </mx-bottom-sheet>
    </Page>
  );
}

/** A standard sheet with a player, beside the page, which still scrolls. */
export const Player: StoryObj = { render: () => <PlayerStory /> };

/**
 * The page loads with the player open. Nothing had focus before it opened, so
 * the page moves focus to _Play_ when a press in the sheet closes it.
 */
function OpenOnLoadStory(): JSX.Element {
  const sheet = useRef<BottomSheet>(null);
  const play = useRef<HTMLElementTagNameMap['mx-button']>(null);

  useEffect(() => {
    sheet.current?.show({ initial: true });
  }, []);

  return (
    <Page>
      <mx-button ref={play} onClick={() => sheet.current?.show()}>
        Play
      </mx-button>
      <mx-bottom-sheet ref={sheet} aria-label="Now playing">
        <Song
          onStop={() => {
            sheet.current?.close();
            play.current?.focus();
          }}
        />
      </mx-bottom-sheet>
    </Page>
  );
}

/** A standard sheet that is open when the page loads. */
export const OpenOnLoad: StoryObj = { render: () => <OpenOnLoadStory /> };

/**
 * A sheet without a handle. A button in a header of the page's own expands and
 * collapses it, and another one closes it.
 */
function PageControlsStory(): JSX.Element {
  const sheet = useRef<BottomSheet>(null);
  const [expanded, setExpanded] = useState(false);
  const setHeight = (value: boolean) => {
    sheet.current!.expanded = value;
    setExpanded(value);
  };

  return (
    <Page>
      <mx-button
        onClick={() => {
          setHeight(false);
          sheet.current?.showModal();
        }}
      >
        Open
      </mx-button>
      <mx-button
        color="outlined"
        onClick={() => {
          setHeight(true);
          sheet.current?.showModal();
        }}
      >
        Open expanded
      </mx-button>
      <Report sheet={sheet} />
      <mx-bottom-sheet ref={sheet} aria-labelledby="places-title">
        <div
          style={{
            position: 'sticky',
            insetBlockStart: 0,
            zIndex: 1,
            display: 'flex',
            alignItems: 'center',
            padding: '8px 8px 8px 24px',
            background: 'var(--md-sys-color-surface-container-low)',
          }}
        >
          <h2 id="places-title" style={{ flex: 1, margin: 0 }}>
            Places
          </h2>
          <mx-icon-button
            color="standard"
            aria-label={expanded ? 'Collapse' : 'Expand'}
            onClick={() => setHeight(!expanded)}
          >
            <mx-icon>
              {expanded ? 'keyboard_arrow_down' : 'keyboard_arrow_up'}
            </mx-icon>
          </mx-icon-button>
          <mx-icon-button
            color="standard"
            aria-label="Close"
            onClick={() => sheet.current?.requestClose()}
          >
            <mx-icon>close</mx-icon>
          </mx-icon-button>
        </div>
        <Places sheet={sheet} />
      </mx-bottom-sheet>
    </Page>
  );
}

/** A sheet whose height the page changes, from a button of its own. */
export const PageControls: StoryObj = { render: () => <PageControlsStory /> };

/**
 * A sheet with a form. The page prevents `cancel` while the form has edits, and
 * asks in a dialog over the sheet. When `cancel` isn't cancelable, the sheet
 * closes whatever the page does, so the page doesn't ask, and the form keeps
 * its edits.
 */
function UnsavedInputStory(): JSX.Element {
  const sheet = useRef<BottomSheet>(null);
  const confirm = useRef<Dialog>(null);
  const edited = useRef(false);

  useEffect(() => {
    const element = sheet.current!;
    const controller = new AbortController();
    const { signal } = controller;
    element.addEventListener(
      'cancel',
      (event) => {
        if (edited.current && event.cancelable) {
          event.preventDefault();
          confirm.current?.showModal();
        }
      },
      { signal },
    );
    element.addEventListener(
      'close',
      () => {
        // Only an answer, to save or to discard, ends the edits.
        if (element.returnValue) {
          edited.current = false;
        }
      },
      { signal },
    );
    return () => controller.abort();
  }, []);

  return (
    <Page>
      <mx-button onClick={() => sheet.current?.showModal()}>
        Add a note
      </mx-button>
      <Report sheet={sheet} />
      <mx-bottom-sheet ref={sheet} aria-label="Note">
        <mx-text-field
          style={{ margin: '24px 24px 0' }}
          onInput={() => {
            edited.current = true;
          }}
        >
          <span slot="label">Note</span>
        </mx-text-field>
        <div style={{ padding: '16px 24px 24px', textAlign: 'end' }}>
          <mx-button onClick={() => sheet.current?.close('save')}>
            Save
          </mx-button>
        </div>
      </mx-bottom-sheet>
      <mx-dialog ref={confirm}>
        <h2 slot="headline">Discard the note?</h2>
        The note isn’t saved.
        <mx-button
          slot="actions"
          color="text"
          onClick={() => confirm.current?.close()}
        >
          Keep editing
        </mx-button>
        <mx-button
          slot="actions"
          color="text"
          onClick={() => {
            confirm.current?.close();
            sheet.current?.close('discard');
          }}
        >
          Discard
        </mx-button>
      </mx-dialog>
    </Page>
  );
}

/** A modal sheet that asks before it discards edits. */
export const UnsavedInput: StoryObj = { render: () => <UnsavedInputStory /> };

const TERMS = Array.from({ length: 16 }, (_, index) => index + 1);

function LongTextStory(): JSX.Element {
  const sheet = useRef<BottomSheet>(null);

  return (
    <Page>
      <mx-button onClick={() => sheet.current?.showModal()}>
        Read the terms
      </mx-button>
      <Report sheet={sheet} />
      <mx-bottom-sheet
        ref={sheet}
        handle
        handlelabel="Resize"
        aria-label="Terms of use"
      >
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the keyboard scrolls the text from it */}
        <div tabIndex={0} style={{ padding: '0 24px 24px' }}>
          {TERMS.map((number) => (
            <p key={number}>
              {number}. You may use the service for as long as you keep to these
              terms, which can change with notice.
            </p>
          ))}
        </div>
      </mx-bottom-sheet>
    </Page>
  );
}

/** A long text in which nothing takes focus. */
export const LongText: StoryObj = { render: () => <LongTextStory /> };

type PlaygroundArgs = Readonly<{
  modal: boolean;
  handle: boolean;
  expanded: boolean;
}>;

function PlaygroundStory({
  modal,
  handle,
  expanded,
}: PlaygroundArgs): JSX.Element {
  const sheet = useRef<BottomSheet>(null);

  return (
    <Page>
      <mx-button
        onClick={() => {
          const element = sheet.current!;

          if (element.open) {
            return;
          }

          element.expanded = expanded;

          if (modal) {
            element.showModal();
          } else {
            element.show();
          }
        }}
      >
        Open
      </mx-button>
      <Report sheet={sheet} />
      <mx-bottom-sheet
        ref={sheet}
        handle={handle}
        handlelabel="Resize"
        aria-label="Places"
      >
        <Places sheet={sheet} />
      </mx-bottom-sheet>
    </Page>
  );
}

/** `modal` and `expanded` apply to the next opening. */
export const Playground: StoryObj<PlaygroundArgs> = {
  args: { modal: true, handle: true, expanded: false },
  render: (args) => <PlaygroundStory {...args} />,
};
