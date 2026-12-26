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
import '../checkbox/checkbox.ts';
import '../dialog/dialog.ts';
import '../icon/icon.ts';
import '../list/list-button-item.ts';
import '../list/list-item.ts';
import '../list/list.ts';
import '../text-field/text-field.ts';
import type Dialog from '../dialog/dialog.ts';
import type SideSheet from './side-sheet.ts';
import './side-sheet.ts';

const meta: Meta = {
  title: 'Containment/Side sheet',
  parameters: {
    layout: 'fullscreen',
    // A frame of its own in the docs page, because the modal sheet takes its
    // place from the window, and one of the stories opens the sheet on load.
    docs: { story: { inline: false, height: '560px' } },
  },
};

export default meta;

type SheetRef = RefObject<SideSheet | null>;

const ARTICLES = Array.from(
  { length: 20 },
  (_, index) => `Article ${index + 1}`,
);

/*
 * The page's rules for a list in the sheet: it reaches the sheet's edges, on
 * the sheet's color. The page's own list, beside the sheet, keeps its items'
 * color.
 */
const SHEET_LIST_STYLE = `
  mx-side-sheet mx-list { margin-inline: -24px; }
  mx-side-sheet :is(mx-list-item, mx-list-button-item):not([selected]) { --md-list-item-container-color: transparent; }
`;

type PageProps = Readonly<{
  /** The controls above the page's list. */
  children: ReactNode;
  /** The sheet, after the page's body. */
  sheet: ReactNode;
}>;

/** A layout as tall as the window: a body that scrolls, and then the sheet. */
function Page({ children, sheet }: PageProps): JSX.Element {
  return (
    <div style={{ display: 'flex', inlineSize: '100%', blockSize: '100vh' }}>
      <style>{SHEET_LIST_STYLE}</style>
      <main
        style={{
          flex: 1,
          minInlineSize: 0,
          overflow: 'auto',
          padding: '16px',
        }}
      >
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
      </main>
      {sheet}
    </div>
  );
}

/** The value that the sheet last closed with, read at `close`. */
function Report({ sheet }: Readonly<{ sheet: SheetRef }>): JSX.Element {
  const [report, setReport] = useState('');

  useEffect(() => {
    const element = sheet.current!;
    const controller = new AbortController();
    element.addEventListener(
      'close',
      ({ target }) => {
        // An element in the sheet can fire a `close` that reaches the sheet.
        if (target === element) {
          setReport(`Closed with “${element.returnValue}”`);
        }
      },
      { signal: controller.signal },
    );
    return () => controller.abort();
  }, [sheet]);

  return <output>{report}</output>;
}

/** The close button, which Material requires in each sheet. */
function CloseButton({ sheet }: Readonly<{ sheet: SheetRef }>): JSX.Element {
  return (
    <mx-icon-button
      slot="close"
      color="standard"
      aria-label="Close"
      onClick={() => sheet.current?.requestClose()}
    >
      <mx-icon>close</mx-icon>
    </mx-icon-button>
  );
}

const TOPICS = ['Design', 'Development', 'Research', 'Accessibility', 'Motion'];

function Topics(): JSX.Element {
  return (
    <>
      {TOPICS.map((topic) => (
        <label
          key={topic}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <mx-checkbox />
          {topic}
        </label>
      ))}
    </>
  );
}

function FiltersStory(): JSX.Element {
  const sheet = useRef<SideSheet>(null);

  return (
    <Page
      sheet={
        <mx-side-sheet ref={sheet} divider>
          <h2 slot="headline">Filters</h2>
          <CloseButton sheet={sheet} />
          <Topics />
        </mx-side-sheet>
      }
    >
      <mx-button
        onClick={() => {
          const element = sheet.current!;

          if (element.open) {
            element.close();
          } else {
            element.show();
          }
        }}
      >
        Filters
      </mx-button>
      <Report sheet={sheet} />
    </Page>
  );
}

/** A standard sheet with filters, beside a list that makes room for it. */
export const Filters: StoryObj = { render: () => <FiltersStory /> };

const WIDE = '(width >= 840px)';

/** Opens the sheet as the variant for the window's width. */
function openFor(sheet: SideSheet): void {
  if (matchMedia(WIDE).matches) {
    sheet.show();
  } else {
    sheet.showModal();
  }
}

function ResponsiveStory(): JSX.Element {
  const sheet = useRef<SideSheet>(null);

  useEffect(() => {
    const controller = new AbortController();
    matchMedia(WIDE).addEventListener(
      'change',
      () => {
        if (sheet.current!.open) {
          openFor(sheet.current!);
        }
      },
      { signal: controller.signal },
    );
    return () => controller.abort();
  }, []);

  return (
    <Page
      sheet={
        <mx-side-sheet ref={sheet}>
          <h2 slot="headline">Filters</h2>
          <CloseButton sheet={sheet} />
          <Topics />
        </mx-side-sheet>
      }
    >
      <mx-button onClick={() => openFor(sheet.current!)}>Filters</mx-button>
      <Report sheet={sheet} />
    </Page>
  );
}

/**
 * The same filters, standard in a window at least 840px wide and modal in a
 * narrower one. The open sheet changes when the window does.
 */
export const Responsive: StoryObj = { render: () => <ResponsiveStory /> };

function ModalStory(): JSX.Element {
  const sheet = useRef<SideSheet>(null);

  return (
    <Page
      sheet={
        <mx-side-sheet ref={sheet} divider>
          <mx-icon-button
            slot="back"
            color="standard"
            aria-label="Back"
            onClick={() => sheet.current?.requestClose('back')}
          >
            <mx-icon>arrow_back</mx-icon>
          </mx-icon-button>
          <h2 slot="headline">Topics</h2>
          <CloseButton sheet={sheet} />
          <Topics />
          <mx-button
            slot="actions"
            onClick={() => sheet.current?.close('save')}
          >
            Save
          </mx-button>
          <mx-button
            slot="actions"
            color="outlined"
            onClick={() => sheet.current?.requestClose()}
          >
            Cancel
          </mx-button>
        </mx-side-sheet>
      }
    >
      <mx-button onClick={() => sheet.current?.showModal()}>
        Choose topics
      </mx-button>
      <Report sheet={sheet} />
    </Page>
  );
}

/** A modal sheet with a back button and actions. */
export const Modal: StoryObj = { render: () => <ModalStory /> };

const FILE_ACTIONS = [
  ['link', 'Copy link'],
  ['mail', 'Send by email'],
  ['edit', 'Rename'],
  ['delete', 'Delete'],
] as const;

function ListStory(): JSX.Element {
  const sheet = useRef<SideSheet>(null);

  return (
    <Page
      sheet={
        <mx-side-sheet ref={sheet} detached>
          <h2 slot="headline">File actions</h2>
          <CloseButton sheet={sheet} />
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
        </mx-side-sheet>
      }
    >
      <mx-button onClick={() => sheet.current?.showModal()}>
        File actions
      </mx-button>
      <Report sheet={sheet} />
    </Page>
  );
}

/** A detached modal sheet, whose list reaches the sheet's edges. */
export const List: StoryObj = { render: () => <ListStory /> };

/**
 * The page loads with the sheet open. Nothing had focus before it opened, so
 * the page moves focus to _Details_ when a press in the sheet closes it.
 */
function OpenOnLoadStory(): JSX.Element {
  const sheet = useRef<SideSheet>(null);
  const details = useRef<HTMLElementTagNameMap['mx-button']>(null);

  useEffect(() => {
    sheet.current?.show({ initial: true });
  }, []);

  return (
    <Page
      sheet={
        <mx-side-sheet ref={sheet} divider>
          <h2 slot="headline">Details</h2>
          <mx-icon-button
            slot="close"
            color="standard"
            aria-label="Close"
            onClick={() => {
              sheet.current?.close();
              details.current?.focus();
            }}
          >
            <mx-icon>close</mx-icon>
          </mx-icon-button>
          <p>20 articles, last changed today.</p>
        </mx-side-sheet>
      }
    >
      <mx-button ref={details} onClick={() => sheet.current?.show()}>
        Details
      </mx-button>
    </Page>
  );
}

/** A standard sheet that is open when the page loads. */
export const OpenOnLoad: StoryObj = { render: () => <OpenOnLoadStory /> };

/**
 * A sheet with a form. The page prevents `cancel` while the form has edits, and
 * asks in a dialog over the sheet. When `cancel` isn't cancelable, the sheet
 * closes whatever the page does, so the page doesn't ask, and the form keeps
 * its edits.
 */
function UnsavedInputStory(): JSX.Element {
  const sheet = useRef<SideSheet>(null);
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
    <Page
      sheet={
        <>
          <mx-side-sheet ref={sheet}>
            <h2 slot="headline">Note</h2>
            <CloseButton sheet={sheet} />
            <mx-text-field
              style={{ inlineSize: '100%' }}
              onInput={() => {
                edited.current = true;
              }}
            >
              <span slot="label">Note</span>
            </mx-text-field>
            <mx-button
              slot="actions"
              onClick={() => sheet.current?.close('save')}
            >
              Save
            </mx-button>
          </mx-side-sheet>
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
        </>
      }
    >
      <mx-button onClick={() => sheet.current?.showModal()}>
        Add a note
      </mx-button>
      <Report sheet={sheet} />
    </Page>
  );
}

/** A modal sheet that asks before it discards edits. */
export const UnsavedInput: StoryObj = { render: () => <UnsavedInputStory /> };

const TERMS = Array.from({ length: 16 }, (_, index) => index + 1);

function LongTextStory(): JSX.Element {
  const sheet = useRef<SideSheet>(null);

  return (
    <Page
      sheet={
        <mx-side-sheet ref={sheet}>
          <h2 slot="headline">Terms of use</h2>
          <CloseButton sheet={sheet} />
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the keyboard scrolls the text from it */}
          <div tabIndex={0}>
            {TERMS.map((number) => (
              <p key={number}>
                {number}. You may use the service for as long as you keep to
                these terms, which can change with notice.
              </p>
            ))}
          </div>
        </mx-side-sheet>
      }
    >
      <mx-button onClick={() => sheet.current?.showModal()}>
        Read the terms
      </mx-button>
      <Report sheet={sheet} />
    </Page>
  );
}

/** A long text in which nothing takes focus. */
export const LongText: StoryObj = { render: () => <LongTextStory /> };

type PlaygroundArgs = Readonly<{
  modal: boolean;
  detached: boolean;
  divider: boolean;
}>;

function PlaygroundStory({
  modal,
  detached,
  divider,
}: PlaygroundArgs): JSX.Element {
  const sheet = useRef<SideSheet>(null);

  return (
    <Page
      sheet={
        <mx-side-sheet ref={sheet} detached={detached} divider={divider}>
          <h2 slot="headline">Filters</h2>
          <CloseButton sheet={sheet} />
          <Topics />
          <mx-button
            slot="actions"
            onClick={() => sheet.current?.close('apply')}
          >
            Apply
          </mx-button>
        </mx-side-sheet>
      }
    >
      <mx-button
        onClick={() => {
          if (modal) {
            sheet.current?.showModal();
          } else {
            sheet.current?.show();
          }
        }}
      >
        Open
      </mx-button>
      <Report sheet={sheet} />
    </Page>
  );
}

/** `modal` applies to the next opening, or to the next press of _Open_. */
export const Playground: StoryObj<PlaygroundArgs> = {
  args: { modal: false, detached: false, divider: true },
  render: (args) => <PlaygroundStory {...args} />,
};
