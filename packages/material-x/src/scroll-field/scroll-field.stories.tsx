import type { Meta } from '@storybook/react-vite';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type JSX,
} from 'react';
import '../button/icon-button.ts';
import '../icon/icon.ts';
import { goesOnAfterWheel } from './hooks/useScrolling.ts';
import { onTypedComplete } from './hooks/useTyping.ts';
import type ScrollField from './scroll-field.ts';
// oxlint-disable-next-line import/no-duplicates
import './scroll-field.ts';

/** The fields are white, so the page isn't. */
const SURFACE: CSSProperties = {
  boxSizing: 'border-box',
  inlineSize: '100%',
  minBlockSize: '100vh',
  padding: '24px 16px',
  backgroundColor: 'var(--md-sys-color-surface-container, #eeefe3)',
  font: '16px/24px sans-serif',
};

const meta: Meta = {
  title: 'Scroll field (prototype P1)',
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
const ROW: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '24px',
  alignItems: 'start',
};

/** A field with its label above it, and its value and its events below it. */
function Field({
  label,
  ...props
}: ComponentProps<'mx-scroll-field'> &
  Readonly<{ label: string }>): JSX.Element {
  const id = useId();
  const ref = useRef<ScrollField>(null);
  const [text, setText] = useState('no event yet');

  useEffect(() => {
    const field = ref.current!;
    const controller = new AbortController();
    const { signal } = controller;
    let inputs = 0;
    let changes = 0;

    const show = ({ type }: Event) => {
      if (type === 'input') {
        inputs += 1;
      } else {
        changes += 1;
      }

      setText(`${field.value}: ${inputs} input, ${changes} change`);
    };

    field.addEventListener('input', show, { signal });
    field.addEventListener('change', show, { signal });

    return () => controller.abort();
  }, []);

  return (
    <div>
      <div id={id}>{label}</div>
      <mx-scroll-field ref={ref} aria-labelledby={id} {...props} />
      <div>
        <output>{text}</output>
      </div>
    </div>
  );
}

/** A page's button that changes the mode of the fields beside it. */
function ModeButton({
  fields,
  label,
}: Readonly<{
  fields: () => Iterable<ScrollField>;
  label: string;
}>): JSX.Element {
  const [isInput, setIsInput] = useState(false);

  return (
    <mx-icon-button
      color="standard"
      aria-label={isInput ? `Scroll ${label}` : `Type ${label}`}
      onClick={() => {
        const [...all] = fields();

        for (const field of all) {
          field.mode = isInput ? 'scroll' : 'input';
        }

        all[0]!.focus();
        setIsInput(!isInput);
      }}
    >
      <mx-icon>{isInput ? 'swipe_vertical' : 'keyboard'}</mx-icon>
    </mx-icon-button>
  );
}

/** ArrowUp is the previous, smaller number. Enter or Space types a number. */
export const Weight = (): JSX.Element => (
  <Field label="Weight in kilograms" min={30} max={200} step={0.5} value={72} />
);

/** From −30 to 50. */
export const Temperature = (): JSX.Element => (
  <Field label="Temperature in °C" min={-30} max={50} value={4} />
);

/** Four digits. */
export const Year = (): JSX.Element => (
  <Field label="Year" min={1900} max={2100} value={2026} />
);

/** In steps of 10. */
export const Calories = (): JSX.Element => (
  <Field label="Calories" min={50} max={2000} step={10} value={350} />
);

/** Three fields that loop, with their labels below them. */
export const Timer = (): JSX.Element => (
  <div style={ROW}>
    {[
      ['Hours', 23],
      ['Minutes', 59],
      ['Seconds', 59],
    ].map(([label, max]) => (
      <div key={label} style={{ textAlign: 'center' }}>
        <mx-scroll-field
          aria-label={String(label)}
          max={Number(max)}
          mindigits={2}
          loop
        />
        <div aria-hidden="true">{label}</div>
      </div>
    ))}
  </div>
);

/** The page sets the height and the width. A higher field shows more numbers. */
export const Sizes = (): JSX.Element => (
  <div style={COLUMN}>
    <div style={ROW}>
      <Field label="No size of the page" min={30} max={200} value={72} />
      <Field
        label="200px high"
        min={30}
        max={200}
        value={72}
        style={{ blockSize: '200px' }}
      />
    </div>
    <div>Filling a container of 360px</div>
    <div style={{ display: 'grid', inlineSize: '100%', blockSize: '360px' }}>
      <mx-scroll-field
        aria-label="Filling"
        min={30}
        max={200}
        value={72}
        style={{ inlineSize: '100%', blockSize: '100%' }}
      />
    </div>
  </div>
);

/** A page's button for one field, and one for two fields. */
export const Modes = (): JSX.Element => {
  const one = useRef<HTMLDivElement>(null);
  const two = useRef<HTMLDivElement>(null);

  return (
    <div style={COLUMN}>
      <div ref={one}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          Weight in kilograms
          <ModeButton
            label="the weight"
            fields={() => one.current!.querySelectorAll('mx-scroll-field')}
          />
        </div>
        <Field label="Weight" min={30} max={200} step={0.5} value={72} />
      </div>
      <div ref={two}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          Range of the heating
          <ModeButton
            label="the range"
            fields={() => two.current!.querySelectorAll('mx-scroll-field')}
          />
        </div>
        <div style={ROW}>
          <Field label="From" min={5} max={30} value={18} />
          <Field label="To" min={5} max={30} value={22} />
        </div>
      </div>
    </div>
  );
};

/** A list that ends beside one that loops. */
export const EndAndLoop = (): JSX.Element => (
  <div style={ROW}>
    <Field label="1 to 12, ends" min={1} max={12} value={2} />
    <Field label="1 to 12, loops" min={1} max={12} value={2} loop />
    <Field label="0 to 1, loops" max={1} loop />
  </div>
);

/** German draws a comma. A point and a comma both type it. */
export const German = (): JSX.Element => (
  <div lang="de" style={ROW}>
    <Field label="Gewicht" min={30} max={200} step={0.5} value={72.5} />
    <Field label="Getippt" max={10} step={0.1} value={2.7} mode="input" />
  </div>
);

/** Arabic, right to left. ArrowRight is the next number here too. */
export const RightToLeft = (): JSX.Element => (
  <div lang="ar" dir="rtl" style={ROW}>
    <Field label="الحرارة" min={-30} max={50} value={-4} />
    <Field label="الوزن" min={30} max={200} step={0.5} value={72} />
  </div>
);

/** Every state that the page writes. */
export const States = (): JSX.Element => (
  <div style={ROW}>
    <Field label="Typed" max={59} value={7} mode="input" />
    <Field label="Disabled" max={59} value={7} disabled />
    <Field label="Disabled, typed" max={59} value={7} mode="input" disabled />
    <div>
      <Field
        label="Error, typed"
        max={59}
        value={7}
        mode="input"
        error
        aria-describedby="message"
      />
      <div id="message">The end is before the start</div>
    </div>
    <Field label="Error, scrolled" max={59} value={7} error />
  </div>
);

/** The form's data. */
export const InForm = (): JSX.Element => {
  const [data, setData] = useState('not submitted');

  return (
    <form
      style={COLUMN}
      onSubmit={(event) => {
        event.preventDefault();
        setData(
          JSON.stringify([...new FormData(event.currentTarget).entries()]),
        );
      }}
      // The attribute, and not the property, is what a reset returns to.
      ref={(form) => {
        form?.querySelector('[name=minutes]')?.setAttribute('value', '7');
      }}
    >
      <div style={ROW}>
        <Field label="Minutes" name="minutes" max={59} mindigits={2} />
        <div lang="de">
          <Field
            label="Distance in German"
            name="distance"
            max={10}
            step={0.1}
            value={2.7}
          />
        </div>
        <Field label="Typed" name="typed" max={59} mode="input" />
      </div>
      <div>
        <button type="submit">Submit</button>{' '}
        <button type="reset">Reset</button>
      </div>
      <output id="data">{data}</output>
    </form>
  );
};

/** Scroll the page with the wheel or the finger past the field, and on it. */
export const InLongPage = (): JSX.Element => (
  <div style={COLUMN}>
    <div style={{ blockSize: '80vh' }}>Scroll down, past the field.</div>
    <Field
      label="Weight"
      min={30}
      max={200}
      value={32}
      style={{ inlineSize: 'calc(100vw - 32px)' }}
    />
    <div style={{ blockSize: '150vh' }}>And back up.</div>
  </div>
);

/** A field in a scrolling container. */
export const InScrollingContainer = (): JSX.Element => (
  <div
    id="container"
    style={{ blockSize: '260px', overflow: 'auto', border: '1px solid' }}
  >
    <div style={{ blockSize: '120px' }}>Scroll down.</div>
    <Field label="Weight" min={30} max={200} value={32} />
    <div style={{ blockSize: '400px' }}>And back up.</div>
  </div>
);

/** A button that opens a native modal dialog, and the dialog's events. */
function InDialogRow({
  title,
  ...props
}: ComponentProps<typeof Field> & Readonly<{ title: string }>): JSX.Element {
  const ref = useRef<HTMLDialogElement>(null);
  const [log, setLog] = useState<readonly string[]>([]);

  useEffect(() => {
    const dialog = ref.current!;
    const controller = new AbortController();
    const { signal } = controller;

    for (const type of ['cancel', 'close']) {
      dialog.addEventListener(type, () => setLog((all) => [...all, type]), {
        signal,
      });
    }

    dialog.addEventListener(
      'keydown',
      ({ key, defaultPrevented }) => {
        if (key === 'Enter' || key === 'Escape') {
          setLog((all) => [
            ...all,
            `${key} ${defaultPrevented ? 'taken by the field' : 'left to the dialog'}`,
          ]);
        }
      },
      { signal },
    );

    return () => controller.abort();
  }, []);

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          setLog([]);
          ref.current!.showModal();
        }}
      >
        {title}
      </button>
      <dialog
        ref={ref}
        style={{
          border: 0,
          borderRadius: '28px',
          padding: '24px',
          background: 'var(--md-sys-color-surface-container-high, #e8e9de)',
        }}
      >
        <Field {...props} />
        <output className="log">{log.join(', ') || 'no event yet'}</output>
      </dialog>{' '}
      <output className="log">{log.join(', ')}</output>
    </div>
  );
}

/**
 * Press Enter on the field, type, and press Escape: the number comes back and
 * the dialog stays open. With `mode="input"` Escape closes the dialog.
 */
export const InDialog = (): JSX.Element => (
  <div style={COLUMN}>
    <InDialogRow
      title="Scrolled"
      label="Weight"
      min={50}
      max={250}
      value={72}
    />
    <InDialogRow
      title="Typed"
      label="Weight"
      min={50}
      max={250}
      value={72}
      mode="input"
    />
  </div>
);

/**
 * Stands in for the time picker: a component that has two scroll fields, a
 * separator and a button in its own shadow tree. It uses only what a page can
 * use, a private custom property and the package-internal `onTypedComplete`.
 */
class TimeStandIn extends HTMLElement {
  static readonly formAssociated: boolean = true;
  readonly #fields: readonly ScrollField[];

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open', delegatesFocus: true });
    root.innerHTML = `
      <style>
        :host { display: inline-block; }
        .row { display: flex; align-items: center; gap: 8px; }
        mx-scroll-field { --_items-gap: 24px; inline-size: 120px; block-size: 140px; }
      </style>
      <div class="row">
        <mx-scroll-field id="hour" name="hour" min="1" max="12" value="7" mindigits="2" loop
          aria-label="Hour" aria-describedby="support"></mx-scroll-field>
        <span>:</span>
        <mx-scroll-field id="minute" name="minute" max="59" value="30" mindigits="2" loop
          aria-label="Minute" aria-describedby="support"></mx-scroll-field>
        <button type="button">Type or scroll</button>
      </div>
      <div id="support">The shop opens at 8</div>
    `;
    this.#fields = [...root.querySelectorAll('mx-scroll-field')];
    const [hour, minute] = this.#fields;

    for (const field of this.#fields) {
      field.addEventListener('input', (event) => {
        event.stopPropagation();
        this.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }

    onTypedComplete(hour!, () => {
      if (hour!.mode === 'input') {
        minute!.focus();
      }
    });
    root.querySelector('button')!.addEventListener('click', () => {
      const mode = hour!.mode === 'input' ? 'scroll' : 'input';

      for (const field of this.#fields) {
        field.mode = mode;
      }

      hour!.focus();
    });
  }

  get value(): string {
    return this.#fields
      .map(({ value }) => String(value).padStart(2, '0'))
      .join(':');
  }

  get error(): boolean {
    return this.#fields[0]!.error;
  }

  set error(value: boolean) {
    for (const field of this.#fields) {
      field.error = value;
    }
  }
}

customElements.define('time-stand-in', TimeStandIn);

function TimeInForm(): JSX.Element {
  const ref = useRef<HTMLFormElement>(null);
  const [time, setTime] = useState('07:30');
  const [data, setData] = useState('');

  useEffect(() => {
    const element = document.createElement('time-stand-in') as TimeStandIn;
    element.addEventListener('input', () => setTime(element.value));
    ref.current!.prepend(element);

    return () => element.remove();
  }, []);

  return (
    <form
      ref={ref}
      style={COLUMN}
      onSubmit={(event) => {
        event.preventDefault();
        setData(
          JSON.stringify([...new FormData(event.currentTarget).entries()]),
        );
      }}
    >
      <output id="time">{time}</output>
      <button type="submit">Submit</button>
      <output id="data">{data}</output>
    </form>
  );
}

/** Two fields, a separator and a button in the shadow tree of an element. */
export const InAnotherElement = (): JSX.Element => <TimeInForm />;

/** React writes `value` at each render, and the user's number stays. */
export const InReact = (): JSX.Element => {
  const [renders, setRenders] = useState(1);

  return (
    <div style={COLUMN}>
      <button type="button" onClick={() => setRenders(renders + 1)}>
        Render again ({renders})
      </button>
      <Field label="Weight" min={30} max={200} step={0.5} value={72.5} />
    </div>
  );
};

/** A list of 10,000 numbers, and the time of its first drawing. */
export const LongList = (): JSX.Element => (
  <Field label="0 to 9999" max={9999} value={5000} />
);

/** A field that prints how many numbers each movement went. */
function Fling({
  label,
  hint = 'Fling it',
  goesOn = false,
  ...props
}: ComponentProps<'mx-scroll-field'> &
  Readonly<{
    label: string;
    hint?: string;
    /** Whether the field goes on to the next number after a wheel. */
    goesOn?: boolean;
  }>): JSX.Element {
  const ref = useRef<ScrollField>(null);
  const [lines, setLines] = useState<readonly string[]>([]);

  useEffect(() => {
    const field = ref.current!;
    const controller = new AbortController();
    const { signal } = controller;
    let { value } = field;
    let gone = 0;
    let start = 0;

    if (goesOn) {
      goesOnAfterWheel.add(field);
    }

    field.addEventListener(
      'input',
      () => {
        const count = field.max! + 1;
        const step = field.value - value;
        // In a list that loops, a step past its end is the short way around.
        gone += field.loop ? step - Math.round(step / count) * count : step;
        ({ value } = field);
        start ||= performance.now();
      },
      { signal },
    );
    field.addEventListener(
      'change',
      () => {
        const line = `${Math.abs(gone)} numbers in ${Math.round(performance.now() - start)}ms`;
        gone = 0;
        start = 0;
        setLines((previous) => [line, ...previous].slice(0, 6));
      },
      { signal },
    );

    return () => {
      controller.abort();
      goesOnAfterWheel.delete(field);
    };
  }, [goesOn]);

  return (
    <div>
      <div>{label}</div>
      <mx-scroll-field ref={ref} aria-label={label} {...props} />
      <div>
        <output style={{ whiteSpace: 'pre' }}>
          {lines.join('\n') || hint}
        </output>
      </div>
    </div>
  );
}

/**
 * How far one fling goes, in a long list and in a list that loops. Only the end
 * of the list stops it.
 */
export const HowFarAFlingGoes = (): JSX.Element => (
  <div style={COLUMN}>
    <Fling label="0 to 2000" max={2000} value={1000} />
    <Fling label="0 to 59, loops" max={59} value={30} mindigits={2} loop />
  </div>
);

/**
 * Two ends of a wheel's movement, side by side. Everything else is the same in
 * both fields: the list, a finger, a key and a press.
 */
export const Wheel = (): JSX.Element => (
  <div style={{ ...ROW, gap: '64px' }}>
    <Fling
      label="Stops for a moment, then goes to the nearest number"
      hint="Turn the wheel on it"
      max={2000}
      value={1000}
    />
    <Fling
      label="Goes on to the next number without a stop"
      hint="Turn the wheel on it"
      max={2000}
      value={1000}
      goesOn
    />
  </div>
);
