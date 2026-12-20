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
import '../icon/icon.ts';
import '../list/list-button-item.ts';
import '../list/list-item.ts';
import '../list/list.ts';
import '../menu/menu-item.ts';
import '../menu/menu.ts';
import type BottomSheet from './bottom-sheet.ts';
import './bottom-sheet.ts';

type HandleArgs = Readonly<{ handle: boolean }>;

const meta: Meta<HandleArgs> = {
  title: 'Bottom sheet',
  args: { handle: true },
  parameters: { layout: 'fullscreen' },
};

export default meta;

const ARTICLES = Array.from(
  { length: 40 },
  (_, index) => `Article ${index + 1}`,
);

/** The page behind the sheet: a list long enough to scroll the window. */
function Page({ children }: Readonly<{ children: ReactNode }>): JSX.Element {
  return (
    <div style={{ padding: '16px' }}>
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
          <mx-list-item key={title}>
            <mx-icon slot="lead">article</mx-icon>
            {title}
            <span slot="support">A line of the page behind the sheet</span>
          </mx-list-item>
        ))}
      </mx-list>
    </div>
  );
}

/** The value that the sheet last closed with and its height, read at events. */
function useSheetLog(sheet: RefObject<BottomSheet | null>): string | null {
  const [log, setLog] = useState<string | null>(null);

  useEffect(() => {
    const element = sheet.current!;
    const controller = new AbortController();
    const { signal } = controller;
    element.addEventListener(
      'close',
      () => setLog(`Closed with “${element.returnValue}”`),
      { signal },
    );
    element.addEventListener(
      'change',
      () => setLog(element.expanded ? 'Expanded' : 'Collapsed'),
      { signal },
    );
    return () => controller.abort();
  }, [sheet]);

  return log;
}

const SHARE_TARGETS = [
  ['link', 'Copy link'],
  ['mail', 'Email'],
  ['chat', 'Messages'],
  ['print', 'Print'],
] as const;

/** A modal sheet of a few actions, which has one height. */
function ModalShortDemo({ handle }: HandleArgs): JSX.Element {
  const sheet = useRef<BottomSheet>(null);
  const log = useSheetLog(sheet);

  return (
    <Page>
      <mx-button onClick={() => sheet.current?.showModal()}>Share</mx-button>
      {log && <output>{log}</output>}
      <mx-bottom-sheet
        ref={sheet}
        handle={handle}
        handlelabel="Resize"
        aria-label="Share"
      >
        <mx-list>
          {SHARE_TARGETS.map(([icon, label]) => (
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

export const ModalShort: StoryObj<HandleArgs> = {
  render: (args) => <ModalShortDemo {...args} />,
};

const PLACES = Array.from({ length: 30 }, (_, index) => `Place ${index + 1}`);

type LongArgs = HandleArgs & Readonly<{ expanded: boolean; guarded: boolean }>;

/**
 * A modal sheet of a long list, which has both heights: the handle, a drag
 * and the page's `expanded` change them. Guarded, the page prevents
 * `cancel`, so Escape, the scrim and a drag down keep the sheet open.
 */
function ModalLongDemo({ handle, expanded, guarded }: LongArgs): JSX.Element {
  const sheet = useRef<BottomSheet>(null);
  const log = useSheetLog(sheet);

  useEffect(() => {
    const element = sheet.current!;
    const controller = new AbortController();
    element.addEventListener(
      'cancel',
      (event) => {
        if (guarded && event.cancelable) {
          event.preventDefault();
        }
      },
      { signal: controller.signal },
    );
    return () => controller.abort();
  }, [guarded]);

  return (
    <Page>
      <mx-button
        onClick={() => {
          const element = sheet.current!;
          element.expanded = expanded;
          element.showModal();
        }}
      >
        Choose a place
      </mx-button>
      {log && <output>{log}</output>}
      <mx-bottom-sheet
        ref={sheet}
        handle={handle}
        handlelabel="Resize"
        aria-label="Places"
      >
        <div
          style={{
            display: 'flex',
            gap: '8px',
            padding: '8px 16px',
            justifyContent: 'flex-end',
          }}
        >
          {!handle && (
            <mx-button
              color="text"
              onClick={() => {
                const element = sheet.current!;
                element.expanded = !element.expanded;
              }}
            >
              Expand or collapse
            </mx-button>
          )}
          <mx-button color="text" onClick={() => sheet.current?.close()}>
            Done
          </mx-button>
        </div>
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
      </mx-bottom-sheet>
    </Page>
  );
}

export const ModalLong: StoryObj<LongArgs> = {
  args: { expanded: false, guarded: false },
  render: (args) => <ModalLongDemo {...args} />,
};

/** The long modal sheet, opened expanded. */
export const ModalLongExpanded: StoryObj<LongArgs> = {
  ...ModalLong,
  args: { expanded: true, guarded: false },
};

/**
 * A standard sheet with a player, beside the page, which stays interactive
 * and scrolls. The red bar is a positioned element of the page, with
 * `z-index: 10`, under the sheet, and the page's menu opens over the sheet.
 */
function StandardDemo({ handle }: HandleArgs): JSX.Element {
  const sheet = useRef<BottomSheet>(null);
  const log = useSheetLog(sheet);

  return (
    <Page>
      <mx-button onClick={() => sheet.current?.show()}>Play</mx-button>
      <mx-button color="outlined" onClick={() => sheet.current?.close()}>
        Stop
      </mx-button>
      <button popoverTarget="standard-sheet-menu">Menu</button>
      <mx-menu id="standard-sheet-menu" style={{ inlineSize: '200px' }}>
        <mx-menu-item>Queue</mx-menu-item>
        <mx-menu-item>Lyrics</mx-menu-item>
        <mx-menu-item>Settings</mx-menu-item>
      </mx-menu>
      {log && <output>{log}</output>}
      <div
        style={{
          position: 'fixed',
          insetInline: 0,
          bottom: '40px',
          zIndex: 10,
          padding: '8px 16px',
          background: '#c62828',
          color: 'white',
        }}
      >
        A positioned element of the page
      </div>
      <mx-bottom-sheet
        ref={sheet}
        handle={handle}
        handlelabel="Resize"
        aria-label="Now playing"
      >
        <mx-list>
          <mx-list-item>
            <mx-icon slot="lead">album</mx-icon>
            Song title
            <span slot="support">Artist</span>
            <mx-icon-button slot="actions" aria-label="Play">
              <mx-icon>play_arrow</mx-icon>
            </mx-icon-button>
            <mx-icon-button slot="actions" aria-label="Next">
              <mx-icon>skip_next</mx-icon>
            </mx-icon-button>
          </mx-list-item>
        </mx-list>
        <p style={{ margin: 0, padding: '16px' }}>
          Up next: the queue, the lyrics and the song’s details, shown when the
          sheet is expanded.
        </p>
        {['Next song', 'Another song', 'Last song'].map((title) => (
          <mx-list-item key={title}>
            <mx-icon slot="lead">music_note</mx-icon>
            {title}
          </mx-list-item>
        ))}
      </mx-bottom-sheet>
    </Page>
  );
}

export const Standard: StoryObj<HandleArgs> = {
  render: (args) => <StandardDemo {...args} />,
};
