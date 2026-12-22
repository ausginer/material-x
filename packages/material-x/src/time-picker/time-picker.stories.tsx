import type { Meta } from '@storybook/react-vite';
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type JSX,
  type ReactNode,
} from 'react';
import '../button/button.ts';
import type ModalTimePicker from './modal-time-picker.ts';
// oxlint-disable-next-line import/no-duplicates
import './modal-time-picker.ts';
import type TimePicker from './time-picker.ts';
// oxlint-disable-next-line import/no-duplicates
import './time-picker.ts';

/** The fields are white, so the page isn't. */
const SURFACE: CSSProperties = {
  boxSizing: 'border-box',
  inlineSize: '100%',
  minBlockSize: '100vh',
  padding: '40px 16px 16px',
  backgroundColor: 'var(--md-sys-color-surface-container, #eeefe3)',
};

const meta: Meta = {
  title: 'Time picker (prototype P1)',
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div style={SURFACE}>
        <Component />
      </div>
    ),
  ],
};

export default meta;

const COLUMN: CSSProperties = {
  display: 'grid',
  gap: '24px',
  justifyItems: 'start',
};

function time(hour: number, minute: number): Temporal.PlainTime {
  return new Temporal.PlainTime(hour, minute);
}

/** A picker in the page, with its value and its events below it. */
function InPage({
  width,
  label = 'Alarm',
  ...props
}: ComponentProps<'mx-time-picker'> &
  Readonly<{ width?: string; label?: string }>): JSX.Element {
  const ref = useRef<TimePicker>(null);
  const [text, setText] = useState('no event yet');

  useEffect(() => {
    const picker = ref.current!;
    const controller = new AbortController();
    let inputs = 0;

    const show = ({ type }: Event) => {
      inputs += type === 'input' ? 1 : 0;
      setText(`${type}: ${String(picker.value)}, ${inputs} input events`);
      inputs = type === 'change' ? 0 : inputs;
    };

    picker.addEventListener('input', show, { signal: controller.signal });
    picker.addEventListener('change', show, { signal: controller.signal });

    return () => controller.abort();
  }, []);

  return (
    <div style={{ inlineSize: width ?? 'max-content', maxInlineSize: '100%' }}>
      <mx-time-picker
        ref={ref}
        aria-label={label}
        inputlabel="Type the time"
        pickerlabel="Scroll the time"
        {...props}
      />
      <output>{text}</output>
    </div>
  );
}

/** Scrolled and typed, on a 12-hour clock. */
export const InPage12Hours = (): JSX.Element => (
  <div style={COLUMN}>
    <InPage value={time(7, 30)} hourcycle="h12" />
    <InPage value={time(19, 30)} hourcycle="h12" mode="input" />
  </div>
);

/** Scrolled and typed, on a 24-hour clock. */
export const InPage24Hours = (): JSX.Element => (
  <div style={COLUMN}>
    <InPage value={time(19, 7)} hourcycle="h23" />
    <InPage value={time(19, 7)} hourcycle="h23" mode="input" />
  </div>
);

/** The fields share the width of their container. */
export const NarrowAndWide = (): JSX.Element => (
  <div style={{ ...COLUMN, justifyItems: 'stretch' }}>
    <InPage value={time(7, 30)} hourcycle="h12" width="272px" />
    <InPage value={time(7, 30)} hourcycle="h12" width="100%" />
    <InPage value={time(19, 7)} hourcycle="h23" width="100%" />
  </div>
);

/** The form's data, a reset, an error and a disabled picker. */
export const InForm = (): JSX.Element => {
  const [data, setData] = useState('not submitted');
  const [hasError, setHasError] = useState(false);

  return (
    <form
      style={COLUMN}
      onSubmit={(event) => {
        event.preventDefault();
        setData(
          JSON.stringify([...new FormData(event.currentTarget).entries()]),
        );
      }}
    >
      {/* The attribute, and not the property, is what a reset returns to. */}
      <div
        ref={(element) => {
          element
            ?.querySelector('mx-time-picker')
            ?.setAttribute('value', '07:30');
        }}
      >
        <mx-time-picker
          name="alarm"
          aria-label="Alarm"
          hourcycle="h12"
          inputlabel="Type the time"
          pickerlabel="Scroll the time"
          error={hasError}
        >
          {hasError && <span slot="support">The shop is closed then</span>}
        </mx-time-picker>
      </div>
      <InPage name="untouched" label="Untouched" hourcycle="h23" />
      <InPage name="disabled" label="Disabled" disabled hourcycle="h12" />
      <label>
        <input
          type="checkbox"
          checked={hasError}
          onChange={() => setHasError(!hasError)}
        />{' '}
        Error
      </label>
      <div>
        <button type="submit">Submit</button>{' '}
        <button type="reset">Reset</button>
      </div>
      <output>{data}</output>
    </form>
  );
};

/** Scroll the page with the pointer or the finger past the picker, and on it. */
export const InLongPage = (): JSX.Element => (
  <div style={COLUMN}>
    <div style={{ blockSize: '80vh' }}>Scroll down, past the picker.</div>
    <InPage value={time(7, 30)} hourcycle="h12" width="100%" />
    <div style={{ blockSize: '150vh' }}>And back up.</div>
  </div>
);

/** A picker whose fields have `around` rows above and below the value. */
function Fling({ around }: Readonly<{ around: number }>): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<readonly string[]>([]);

  useEffect(() => {
    const picker = ref.current!.querySelector('mx-time-picker')!;
    const controller = new AbortController();
    const { signal } = controller;

    // The prototype's own probe: a page can't reach the rows.
    for (const scroller of picker.shadowRoot!.querySelectorAll('.scroller')) {
      scroller.replaceChildren(
        ...Array.from({ length: around * 2 + 1 }, () =>
          document.createElement('i'),
        ),
      );
    }

    picker.value = time(7, 31);
    picker.value = time(7, 30);

    let moved = 0;
    let start = 0;
    picker.addEventListener(
      'input',
      () => {
        start ||= performance.now();
        moved += 1;
      },
      { signal },
    );
    picker.addEventListener(
      'change',
      () => {
        const line = `${moved} values of ${around} in ${Math.round(performance.now() - start)}ms, to ${String(picker.value)}`;
        moved = 0;
        start = 0;
        setLines((previous) => [line, ...previous].slice(0, 6));
      },
      { signal },
    );

    return () => controller.abort();
  }, [around]);

  return (
    <div ref={ref}>
      <strong>{around} rows above and below</strong>
      <mx-time-picker
        aria-label={`${around} rows`}
        hourcycle="h23"
        inputlabel="Type the time"
        pickerlabel="Scroll the time"
      />
      <output style={{ whiteSpace: 'pre' }}>
        {lines.join('\n') || 'Fling the minutes hard'}
      </output>
    </div>
  );
}

/**
 * How far one fling goes. A line that says as many values as the field has rows
 * means that the field ended before the fling did.
 */
export const HowFarAFlingGoes = (): JSX.Element => (
  <div style={COLUMN}>
    <Fling around={30} />
    <Fling around={60} />
    <Fling around={120} />
  </div>
);

/** The window's size, and what the open dialog draws in it. */
function WindowLine(): JSX.Element {
  const [text, setText] = useState('');

  useEffect(() => {
    const read = () => {
      const open = [...document.querySelectorAll('mx-modal-time-picker')].find(
        (picker) => picker.open,
      );
      const dialog = open?.shadowRoot!.querySelector('dialog');
      const drawn = !dialog
        ? 'closed'
        : !dialog.classList.contains('dial-view')
          ? 'no dial'
          : dialog.classList.contains('horizontal')
            ? 'horizontal dial'
            : 'vertical dial';

      setText(
        `Window ${innerWidth} × ${innerHeight}, visible ${Math.round(visualViewport!.width)} × ${Math.round(visualViewport!.height)}, dialog: ${drawn}`,
      );
    };
    read();
    const timer = setInterval(read, 250);

    return () => clearInterval(timer);
  }, []);

  return (
    <output
      style={{
        position: 'fixed',
        insetBlockStart: 0,
        insetInlineStart: 0,
        font: '16px/24px sans-serif',
      }}
    >
      {text}
    </output>
  );
}

/** A button that shows the chosen time and opens a dialog to change it. */
function InDialog({
  text = 'Start',
  initial = time(7, 0),
  prepare,
  ...props
}: ComponentProps<'mx-modal-time-picker'> &
  Readonly<{
    text?: ReactNode;
    initial?: Temporal.PlainTime;
    prepare?: (picker: ModalTimePicker) => () => void;
  }>): JSX.Element {
  const ref = useRef<ModalTimePicker>(null);
  const [value, setValue] = useState(initial);
  const [log, setLog] = useState('');

  useEffect(() => {
    const picker = ref.current!;
    const controller = new AbortController();
    const events: string[] = [];

    for (const type of ['change', 'cancel', 'close']) {
      picker.addEventListener(
        type,
        () => {
          events.push(type);

          if (type === 'change') {
            setValue(picker.value);
          } else if (type === 'close') {
            setLog(`${events.join(', ')}, returnValue "${picker.returnValue}"`);
            events.length = 0;
          }
        },
        { signal: controller.signal },
      );
    }

    const dispose = prepare?.(picker);

    return () => {
      controller.abort();
      dispose?.();
    };
  }, [prepare]);

  return (
    <div>
      <mx-button color="tonal" onClick={() => ref.current!.showModal()}>
        {text} {value.toString({ smallestUnit: 'minute' })}
      </mx-button>{' '}
      <output>{log}</output>
      <mx-modal-time-picker
        ref={ref}
        value={value}
        aria-label="Start time"
        inputlabel="Type the time"
        pickerlabel="Choose the time"
        {...props}
      >
        <span slot="confirm">OK</span>
        <span slot="cancel">Cancel</span>
      </mx-modal-time-picker>
    </div>
  );
}

const DIALOGS: CSSProperties = { ...COLUMN, paddingBlockStart: '32px' };

/** The dialog in its three modes, on a 12-hour clock. */
export const InDialog12Hours = (): JSX.Element => (
  <div style={DIALOGS}>
    <WindowLine />
    <InDialog text="Dial" hourcycle="h12" />
    <InDialog text="Scroll" hourcycle="h12" mode="scroll" />
    <InDialog text="Input" hourcycle="h12" mode="input" />
  </div>
);

/** The dialog in its three modes, on a 24-hour clock. */
export const InDialog24Hours = (): JSX.Element => (
  <div style={DIALOGS}>
    <WindowLine />
    <InDialog text="Dial" initial={time(20, 0)} hourcycle="h23" />
    <InDialog
      text="Scroll"
      initial={time(20, 0)}
      hourcycle="h23"
      mode="scroll"
    />
    <InDialog text="Input" initial={time(20, 0)} hourcycle="h23" mode="input" />
  </div>
);

/**
 * Open a dialog and turn the phone. A dial that doesn't fit the window gives way
 * to the scroll fields, and comes back when it fits again.
 */
export const Orientation = (): JSX.Element => (
  <div style={DIALOGS}>
    <WindowLine />
    <InDialog text="Unset" />
    <InDialog text="Vertical" orientation="vertical" />
    <InDialog text="Horizontal" orientation="horizontal" />
  </div>
);

/** The scroll picker in a popover of the page. */
export const InPopover = (): JSX.Element => (
  <>
    <button type="button" popoverTarget="time-popover">
      Open the popover
    </button>
    <div
      id="time-popover"
      popover="auto"
      style={{ border: 0, borderRadius: '16px', padding: '16px' }}
    >
      <InPage value={time(7, 30)} hourcycle="h12" />
    </div>
  </>
);

/** Russian, whose clock has 24 hours, also with the 12-hour clock. */
export const Russian = (): JSX.Element => (
  <div style={DIALOGS} lang="ru">
    <InPage value={time(19, 7)} label="Будильник" />
    <InPage value={time(19, 7)} label="Будильник" hourcycle="h12" />
    <InDialog text="Начало" initial={time(20, 0)} />
  </div>
);

/** Arabic, right to left, whose clock has 12 hours. */
export const RightToLeft = (): JSX.Element => (
  <div style={DIALOGS} lang="ar" dir="rtl">
    <InPage value={time(19, 7)} label="المنبه" />
    <InPage value={time(19, 7)} label="المنبه" mode="input" />
    <InDialog text="البداية" initial={time(20, 0)} />
    <InDialog text="البداية" initial={time(20, 0)} orientation="horizontal" />
  </div>
);

/**
 * React writes `value` as a property. The first picker gets a string. The
 * second gets a new and equal time at each render, which a press on the button
 * causes. The third gets one time, made once.
 */
export const InReact = (): JSX.Element => {
  const [renders, setRenders] = useState(1);
  const [once] = useState(() => time(7, 30));

  return (
    <div style={COLUMN}>
      <button type="button" onClick={() => setRenders(renders + 1)}>
        Render again ({renders})
      </button>
      <InPage
        {...({ value: '07:30' } as unknown as { value: Temporal.PlainTime })}
        hourcycle="h23"
        label="String"
      />
      <InPage value={time(7, 30)} hourcycle="h23" label="New at each render" />
      <InPage value={once} hourcycle="h23" label="Made once" />
    </div>
  );
};

/** Animates the dialog's height when its layout changes. */
function animateHeight(picker: ModalTimePicker): () => void {
  const dialog = picker.shadowRoot!.querySelector('dialog')!;
  let height = 0;
  const sizes = new ResizeObserver(() => {
    if (!dialog.getAnimations().some(({ id }) => id === 'height')) {
      height = dialog.offsetHeight;
    }
  });
  const classes = new MutationObserver(() => {
    const next = dialog.offsetHeight;

    if (dialog.open && height && next !== height) {
      dialog.animate(
        [
          { height: `${height}px`, overflow: 'hidden' },
          { height: `${next}px`, overflow: 'hidden' },
        ],
        { id: 'height', duration: 350, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
      );
      height = next;
    }
  });
  sizes.observe(dialog);
  classes.observe(dialog, { attributeFilter: ['class'] });

  return () => {
    sizes.disconnect();
    classes.disconnect();
  };
}

/**
 * Press the keyboard icon in each. The first dialog takes its new height at
 * once, and the second one in 350ms. The animation is the story's.
 */
export const ChangeOfMode = (): JSX.Element => (
  <div style={DIALOGS}>
    <InDialog text="At once" hourcycle="h12" orientation="vertical" />
    <InDialog
      text="Animated"
      hourcycle="h12"
      orientation="vertical"
      prepare={animateHeight}
    />
  </div>
);

/**
 * The hand's other candidate: no copy of the ring in the handle, and the
 * numbers whose middle the handle covers in the selected colour.
 */
function colorCoveredNumbers(picker: ModalTimePicker): () => void {
  const dial = picker.shadowRoot!.querySelector<HTMLElement>('.dial')!;
  const ring = dial.querySelector<HTMLElement>(':scope > .ring')!;
  const update = () => {
    const angle = Number.parseFloat(dial.style.getPropertyValue('--_angle'));

    for (const [index, number] of Array.from(ring.children).entries()) {
      const away = Math.abs(((((angle - index * 30) % 360) + 540) % 360) - 180);
      // The handle's 24px at the ring's radius of 101px.
      (number as HTMLElement).style.color =
        index < 12 && away < 13.7
          ? 'var(--_dial-hour-selected-label-text-color)'
          : '';
    }
  };
  dial.querySelector<HTMLElement>('.handle .ring')!.style.display = 'none';
  ring.style.zIndex = '1';
  const observer = new MutationObserver(update);
  observer.observe(dial, { attributeFilter: ['style'] });

  return () => observer.disconnect();
}

/** Both start at 07 minutes. Press the minute to see the hand between numbers. */
export const TheHandBetweenNumbers = (): JSX.Element => (
  <div style={DIALOGS}>
    <InDialog
      text="A copy of the ring, clipped"
      initial={time(7, 7)}
      hourcycle="h12"
    />
    <InDialog
      text="The covered numbers, colored"
      initial={time(7, 7)}
      hourcycle="h12"
      prepare={colorCoveredNumbers}
    />
  </div>
);
