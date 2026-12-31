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
import '../list/list.ts';
import '../text-field/text-field.ts';
import type Dialog from './dialog.ts';
// oxlint-disable-next-line import/no-duplicates
import type { DialogClosedBy, DialogLayout } from './dialog.ts';
import './dialog.ts';

const meta: Meta = {
  title: 'Containment/Dialog',
};

export default meta;

type OpenerProps = Readonly<{
  label: string;
  /** The ref of the dialog that the opener opens, if the caller holds it. */
  dialog?: RefObject<Dialog | null>;
  /** The dialog, given the ref that the opener opens. */
  children: (dialog: RefObject<Dialog | null>) => ReactNode;
}>;

/**
 * A button that opens a dialog, and the value that the dialog last closed
 * with, read at `close`.
 */
function Opener({ label, dialog: held, children }: OpenerProps): JSX.Element {
  const own = useRef<Dialog>(null);
  const dialog = held ?? own;
  const [value, setValue] = useState<string | null>(null);

  useEffect(() => {
    const element = dialog.current!;
    const controller = new AbortController();
    element.addEventListener('close', () => setValue(element.returnValue), {
      signal: controller.signal,
    });
    return () => controller.abort();
  }, [dialog]);

  return (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
      <mx-button onClick={() => dialog.current?.showModal()}>{label}</mx-button>
      {value !== null && <output>Closed with “{value}”</output>}
      {children(dialog)}
    </div>
  );
}

/** An action that closes the dialog it is slotted into with `value`. */
function Action({
  value,
  children,
}: Readonly<{ value: string; children: ReactNode }>): JSX.Element {
  return (
    <mx-button
      slot="actions"
      color="text"
      onClick={(event) =>
        event.currentTarget.closest('mx-dialog')!.close(value)
      }
    >
      {children}
    </mx-button>
  );
}

/** A basic dialog that confirms an action. */
export const Confirm = (): JSX.Element => (
  <Opener label="Discard draft">
    {(dialog) => (
      <mx-dialog ref={dialog}>
        <h2 slot="headline">Discard draft?</h2>
        Your changes to this draft will be lost.
        <Action value="cancel">Cancel</Action>
        <Action value="discard">Discard</Action>
      </mx-dialog>
    )}
  </Opener>
);

/** A basic dialog that acknowledges, with one action. */
export const Acknowledge = (): JSX.Element => (
  <Opener label="Show update">
    {(dialog) => (
      <mx-dialog ref={dialog}>
        <h2 slot="headline">Update installed</h2>
        The app restarts the next time you open it.
        <Action value="ok">OK</Action>
      </mx-dialog>
    )}
  </Opener>
);

/** A basic dialog with an icon above its headline. */
export const WithIcon = (): JSX.Element => (
  <Opener label="Delete files">
    {(dialog) => (
      <mx-dialog ref={dialog}>
        <mx-icon slot="icon">delete</mx-icon>
        <h2 slot="headline">Delete 3 files?</h2>
        The files move to the trash, which empties after 30 days.
        <Action value="cancel">Cancel</Action>
        <Action value="delete">Delete</Action>
      </mx-dialog>
    )}
  </Opener>
);

const RINGTONES = ['Callisto', 'Ganymede', 'Luna', 'Oberon', 'Phobos'];

/** A basic dialog whose content is a list to choose from. */
export const ChooseFromList = (): JSX.Element => (
  <Opener label="Choose a ringtone">
    {(dialog) => (
      <mx-dialog ref={dialog}>
        <h2 slot="headline">Ringtone</h2>
        <mx-list>
          {RINGTONES.map((name) => (
            <mx-list-button-item
              key={name}
              onClick={() => dialog.current?.close(name)}
            >
              {name}
            </mx-list-button-item>
          ))}
        </mx-list>
        <Action value="">Cancel</Action>
      </mx-dialog>
    )}
  </Opener>
);

/** A basic dialog that a click on the scrim closes. */
export const LightDismiss = (): JSX.Element => (
  <Opener label="Show details">
    {(dialog) => (
      <mx-dialog ref={dialog} closedby="any">
        <h2 slot="headline">Storage</h2>
        12 GB of 15 GB used. A click outside the dialog closes it.
        <Action value="ok">OK</Action>
      </mx-dialog>
    )}
  </Opener>
);

type EventFormProps = Readonly<{
  layout?: 'full-screen';
  /** Whether the page asks before it discards edits. */
  guarded?: boolean;
}>;

/**
 * A dialog with a form: a close button that requests the close, and a Save
 * button that closes it with `save`. Guarded, the page prevents `cancel`
 * while the form has edits, and asks in a basic dialog over it. When `cancel`
 * isn't cancelable, the dialog closes whatever the page does, so the page
 * doesn't ask, and the form keeps its edits.
 */
function EventForm({
  layout = 'full-screen',
  guarded = false,
}: EventFormProps): JSX.Element {
  const form = useRef<Dialog>(null);
  const confirm = useRef<Dialog>(null);
  const edited = useRef(false);

  useEffect(() => {
    const element = form.current!;
    const controller = new AbortController();
    const { signal } = controller;
    element.addEventListener(
      'cancel',
      (event) => {
        if (guarded && edited.current && event.cancelable) {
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
  }, [guarded]);

  return (
    <Opener label="New event" dialog={form}>
      {(dialog) => (
        <>
          <mx-dialog ref={dialog} layout={layout}>
            <mx-icon-button
              slot="close"
              color="standard"
              aria-label="Close"
              onClick={() => dialog.current?.requestClose()}
            >
              <mx-icon>close</mx-icon>
            </mx-icon-button>
            <h2 slot="headline">New event</h2>
            <form
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                paddingBlock: '16px',
              }}
              onInput={() => {
                edited.current = true;
              }}
            >
              {['Title', 'Location', 'Starts', 'Ends'].map((label) => (
                <mx-text-field key={label}>
                  <span slot="label">{label}</span>
                </mx-text-field>
              ))}
            </form>
            <Action value="save">Save</Action>
          </mx-dialog>
          <mx-dialog ref={confirm}>
            <h2 slot="headline">Discard changes?</h2>
            The event isn’t saved.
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
                dialog.current?.close('discard');
              }}
            >
              Discard
            </mx-button>
          </mx-dialog>
        </>
      )}
    </Opener>
  );
}

/** A full-screen dialog with a form. */
export const FullScreen = (): JSX.Element => <EventForm />;

/** A full-screen dialog that asks before it discards edits. */
export const UnsavedChanges = (): JSX.Element => <EventForm guarded />;

/**
 * The layout that the window size class chooses: full-screen in a compact
 * window, basic from 600px. The open dialog follows a change of the window.
 */
export const Adaptive = (): JSX.Element => {
  const query = '(width < 600px)';
  const [compact, setCompact] = useState(() => matchMedia(query).matches);

  useEffect(() => {
    const list = matchMedia(query);
    const update = () => setCompact(list.matches);
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, []);

  return <EventForm layout={compact ? 'full-screen' : undefined} />;
};

type PlaygroundArgs = Readonly<{
  layout: DialogLayout;
  alert: boolean;
  closedby: DialogClosedBy;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    layout: 'basic',
    alert: false,
    closedby: 'closerequest',
  },
  argTypes: {
    layout: { control: 'inline-radio', options: ['basic', 'full-screen'] },
    closedby: { control: 'inline-radio', options: ['closerequest', 'any'] },
  },
  render: ({ layout, alert, closedby }) => (
    <Opener label="Open">
      {(dialog) => (
        <mx-dialog
          ref={dialog}
          layout={layout}
          alert={alert}
          closedby={closedby}
        >
          <mx-icon-button
            slot="close"
            color="standard"
            aria-label="Close"
            onClick={() => dialog.current?.requestClose()}
          >
            <mx-icon>close</mx-icon>
          </mx-icon-button>
          <mx-icon slot="icon">info</mx-icon>
          <h2 slot="headline">Headline</h2>
          Supporting text that explains what the dialog asks.
          <Action value="cancel">Cancel</Action>
          <Action value="ok">OK</Action>
        </mx-dialog>
      )}
    </Opener>
  ),
};
