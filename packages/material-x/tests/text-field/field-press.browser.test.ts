/**
 * A press on a text field beside its value (#1370): it focuses the field,
 * selects nothing, and puts the caret where a native control with a padding
 * does. Each row presses for real, types a key and reads the value.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/button/icon-button.ts';
import '../../src/icon/icon.ts';
import '../../src/text-field/multiline-text-field.ts';
import '../../src/text-field/text-field.ts';
import {
  centreOf,
  clickCentre,
  nextFrame,
  nextPaint,
  settleAnimations,
} from '../browser.ts';
import { enlargeText, restoreText } from '../enlarged-text.fixtures.ts';
import { TAB } from '../focus-indicator.ts';

type Tag = 'mx-text-field' | 'mx-multiline-text-field';
type Field = HTMLElementTagNameMap[Tag];
type Point = readonly [x: number, y: number];
type Caret = 'start' | 'end';

const VALUE = '12345';
/** `VALUE` after the key 9 with the caret at its start or at its end. */
const TYPED: Readonly<Record<Caret, string>> = {
  start: '912345',
  end: '123459',
};

/** How far from the container's edge a press is, in px. */
const EDGE = 3;

const FIELDS = (['mx-text-field', 'mx-multiline-text-field'] as const).flatMap(
  (tag) =>
    [false, true].map((outlined) => ({
      tag,
      outlined,
      variant: outlined ? 'outlined' : 'filled',
    })),
);

type FieldInit = Readonly<{
  tag?: Tag;
  outlined?: boolean;
  value?: string;
  type?: 'text' | 'email' | 'number';
  content?: string;
  dir?: 'ltr' | 'rtl';
  style?: string;
  parent?: Node;
  /** The text of a sheet that the shadow root gets before the document has it. */
  sheet?: string;
}>;

const PARTS = `
  <mx-icon slot="lead">search</mx-icon>
  <span slot="prefix">$</span>
  <span slot="suffix">kg</span>
  <mx-icon slot="trail">close</mx-icon>
  <span slot="support">Support</span>
  <span slot="counter">5/10</span>`;

async function renderField({
  tag = 'mx-text-field',
  outlined = false,
  value = VALUE,
  type,
  content = '',
  dir = 'ltr',
  style = '',
  parent = document.body,
  sheet = '',
}: FieldInit = {}): Promise<Field> {
  const field = document.createElement(tag);
  field.toggleAttribute('outlined', outlined);
  field.dir = dir;
  field.style.cssText = `inline-size: 300px; margin: 40px; ${style}`;
  field.innerHTML = `<span slot="label">Name</span>${content}`;

  if (type) {
    field.setAttribute('type', type);
  }

  const added = new CSSStyleSheet();
  added.replaceSync(sheet);
  field.shadowRoot!.adoptedStyleSheets.push(added);
  parent.appendChild(field);
  field.value = value;
  await nextPaint();
  await settleAnimations(field);

  return field;
}

function partOf(field: Field, selector: string): HTMLElement {
  return field.shadowRoot!.querySelector<HTMLElement>(selector)!;
}

function controlOf(field: Field): HTMLInputElement | HTMLTextAreaElement {
  return field.shadowRoot!.querySelector<
    HTMLInputElement | HTMLTextAreaElement
  >('.input')!;
}

const boxOf = (field: Field) =>
  partOf(field, '.notched-outline').getBoundingClientRect();

const slotted = (field: Field, slot: string) =>
  field.querySelector(`[slot=${slot}]`)!;

/** The middle of the first line of the value, from the window's top. */
const firstLineOf = (field: Field) =>
  controlOf(field).getBoundingClientRect().top + 12;

/** A point near the left or the right edge of the container, at a height. */
const besideAt = (field: Field, side: 'left' | 'right', y: number): Point => [
  boxOf(field)[side] + (side === 'left' ? EDGE : -EDGE),
  y,
];

/** Presses a place and releases it there. */
async function press([x, y]: Point): Promise<void> {
  await commands.pointerPress(x, y);
  await commands.pointerRelease();
  await nextFrame();
}

/** Gives the field the focus, with the caret after the second character. */
function putCaretInMiddle(field: Field): void {
  controlOf(field).focus();
  controlOf(field).setSelectionRange(2, 2);
}

/** What the field holds after the key 9. */
async function typeIn(field: Field): Promise<string | null> {
  await userEvent.keyboard('9');

  return field.value;
}

/** Each place beside the value, and where a press on it puts the caret. */
const PLACES: ReadonlyArray<
  readonly [place: string, caret: Caret, point: (field: Field) => Point]
> = [
  [
    'above the value',
    'start',
    (field) => [centreOf(controlOf(field))[0], boxOf(field).top + EDGE],
  ],
  ['on the label', 'start', (field) => centreOf(slotted(field, 'label'))],
  [
    'below the value',
    'end',
    (field) => [centreOf(controlOf(field))[0], boxOf(field).bottom - EDGE],
  ],
  [
    'before the value',
    'start',
    (field) => [boxOf(field).left + EDGE, firstLineOf(field)],
  ],
  [
    'after the value',
    'end',
    (field) => [boxOf(field).right - EDGE, firstLineOf(field)],
  ],
  ['on the leading icon', 'start', (field) => centreOf(slotted(field, 'lead'))],
  ['on the prefix', 'start', (field) => centreOf(slotted(field, 'prefix'))],
  ['on the suffix', 'end', (field) => centreOf(slotted(field, 'suffix'))],
  ['on the trailing icon', 'end', (field) => centreOf(slotted(field, 'trail'))],
  [
    "on the trailing icon's top",
    'end',
    (field) => [
      centreOf(slotted(field, 'trail'))[0],
      slotted(field, 'trail').getBoundingClientRect().top + 2,
    ],
  ],
  [
    'on the supporting text',
    'end',
    (field) => centreOf(slotted(field, 'support')),
  ],
  ['on the counter', 'end', (field) => centreOf(slotted(field, 'counter'))],
];

afterEach(async () => {
  // A row that fails mid-press leaves the button down.
  await commands.pointerRelease().catch(() => {});
});

describe.each(FIELDS)(
  '$variant $tag pressed beside its value (#1370)',
  (init) => {
    it.each(PLACES)(
      'should put the caret of a field without the focus by a press %s at the %s',
      async (_, caret, point) => {
        const field = await renderField({ ...init, content: PARTS });
        await press(point(field));

        expect(await typeIn(field)).toBe(TYPED[caret]);
      },
    );

    it.each(PLACES)(
      'should move the caret of a focused field by a press %s to the %s',
      async (_, caret, point) => {
        const field = await renderField({ ...init, content: PARTS });
        putCaretInMiddle(field);
        await press(point(field));

        expect(await typeIn(field)).toBe(TYPED[caret]);
      },
    );

    it.each([
      ['before', 'start', 'right'],
      ['after', 'end', 'left'],
    ] as const)(
      'should put the caret by a press %s a right-to-left value at its %s',
      async (_, caret, side) => {
        const value = 'אבגדה';
        const field = await renderField({ ...init, value, dir: 'rtl' });
        const edge = boxOf(field)[side] + (side === 'left' ? EDGE : -EDGE);
        await press([edge, firstLineOf(field)]);

        expect(await typeIn(field)).toBe(
          caret === 'start' ? `9${value}` : `${value}9`,
        );
      },
    );

    // The one engine whose touch a command dispatches.
    it
      .runIf(server.browser === 'chromium')
      .each(PLACES.filter(([place]) => place.endsWith(' the value')))(
      'should put the caret by a tap %s at the %s',
      async (_, caret, point) => {
        const field = await renderField(init);
        const tapped = new Promise((resolve) => {
          field.addEventListener('click', resolve, { once: true });
        });
        await commands.touch('touchStart', point(field));
        await commands.touch('touchEnd');
        await tapped;

        expect(await typeIn(field)).toBe(TYPED[caret]);
      },
    );

    describe.each([30, 40])('with a line of %ipx', (lineHeight) => {
      const style = `--md-text-field-input-line-height: ${lineHeight}px`;

      it("should put the caret at the start by a press on the leading icon's top", async () => {
        const field = await renderField({ ...init, style, content: PARTS });
        const icon = slotted(field, 'lead');
        await press([centreOf(icon)[0], icon.getBoundingClientRect().top + 1]);

        expect(await typeIn(field)).toBe(TYPED.start);
      });

      it("should put the caret at the start by a press before the line's top", async () => {
        const field = await renderField({ ...init, style });
        const { top } = controlOf(field).getBoundingClientRect();
        await press(besideAt(field, 'left', top + 1));

        expect(await typeIn(field)).toBe(TYPED.start);
      });
    });

    // Chromium alone enlarges the text here.
    describe.runIf(server.browser === 'chromium').each([150, 200])(
      'with the text at %i%',
      (percent) => {
        afterEach(restoreText);

        it("should put the caret at the start by a press on the leading icon's top", async () => {
          await enlargeText(percent);
          const field = await renderField({ ...init, content: PARTS });
          const icon = slotted(field, 'lead');
          await press([
            centreOf(icon)[0],
            icon.getBoundingClientRect().top + 1,
          ]);

          expect(await typeIn(field)).toBe(TYPED.start);
        });
      },
    );

    it('should put the caret at the start by a press on the leading icon where an element of the page covers the middle of the line', async () => {
      const field = await renderField({ ...init, content: PARTS });
      const icon = slotted(field, 'lead');
      const { top, height } = controlOf(field).getBoundingClientRect();
      const bar = document.createElement('div');
      bar.style.cssText = `position: fixed; inset: 0 0 auto; block-size: ${top + height / 2 + 1}px;`;
      document.body.append(bar);
      await press([centreOf(icon)[0], top + height / 2 + 3]);

      expect(await typeIn(field)).toBe(TYPED.start);
    });

    it('should put the caret at the end by a press on the free space of a field 100px high (#1357)', async () => {
      const field = await renderField({ ...init, style: 'block-size: 100px' });
      await press([centreOf(field)[0], boxOf(field).bottom - EDGE]);

      expect(await typeIn(field)).toBe(TYPED.end);
    });

    it("should give an mx-icon-button in trail its press's focus and click", async () => {
      const field = await renderField({
        ...init,
        content:
          '<mx-icon-button slot="trail" aria-label="Clear"><mx-icon>close</mx-icon></mx-icon-button>',
      });
      const button = slotted(field, 'trail');
      const clicks: Array<EventTarget | null> = [];
      field.addEventListener('click', ({ target }) => {
        clicks.push(target);
      });
      await press(centreOf(button.shadowRoot!.querySelector('.host')!));

      expect([clicks, controlOf(field).matches(':focus')]).toEqual([
        [button],
        false,
      ]);
    });

    it("should give a link in support its press's focus and click", async () => {
      const field = await renderField({
        ...init,
        content:
          '<span slot="support">See the <a href="#rules">rules</a></span>',
      });
      const link = field.querySelector('a')!;
      // A press focuses a link in Safari only with a tabindex.
      link.tabIndex = 0;
      const clicks: Array<EventTarget | null> = [];
      field.addEventListener('click', ({ target }) => {
        clicks.push(target);
      });
      await clickCentre(link);

      expect([clicks, document.activeElement]).toEqual([[link], link]);
    });
  },
);

describe('mx-multiline-text-field pressed beside its second line (#1370)', () => {
  it.each([
    ['before', 'start', 'left', 'aaaa\n9bbbb\ncccc'],
    ['after', 'end', 'right', 'aaaa\nbbbb9\ncccc'],
  ] as const)(
    'should put the caret by a press %s it at its %s',
    async (_, __, side, typed) => {
      const field = await renderField({
        tag: 'mx-multiline-text-field',
        value: 'aaaa\nbbbb\ncccc',
      });
      const edge = boxOf(field)[side] + (side === 'left' ? EDGE : -EDGE);
      await press([edge, centreOf(controlOf(field))[1]]);

      expect(await typeIn(field)).toBe(typed);
    },
  );
});

describe('mx-multiline-text-field pressed beside an empty, free or scrolled line (#1370)', () => {
  const MULTILINE = { tag: 'mx-multiline-text-field' } as const;

  describe.each(['left', 'right'] as const)('at its %s edge', (side) => {
    it.each([
      ['the empty last line', 'aaaa\nbbbb\n', 2, 'aaaa\nbbbb\n9'],
      ['the empty second line, which is the last', 'aaaa\n', 1, 'aaaa\n9'],
      ['the last of empty lines', '\n\n', 2, '\n\n9'],
      ['the empty line between two', 'aaaa\n\ncccc', 1, 'aaaa\n9\ncccc'],
      ['the second of empty lines', '\n\nbbbb', 1, '\n9\nbbbb'],
      ['the empty first line', '\nbbbb', 0, '9\nbbbb'],
    ])('should put the caret on %s', async (_, value, line, typed) => {
      const field = await renderField({ ...MULTILINE, value });
      await press(besideAt(field, side, firstLineOf(field) + line * 24));

      expect(await typeIn(field)).toBe(typed);
    });

    it('should put the caret on the empty last line by a press on its first pixel, with a line of 16px', async () => {
      const field = await renderField({
        ...MULTILINE,
        value: 'aaaa\nbbbb\n',
        style: '--md-text-field-input-line-height: 16px',
      });
      const { top } = controlOf(field).getBoundingClientRect();
      await press(besideAt(field, side, top + 2 * 16 + 0.5));

      expect(await typeIn(field)).toBe('aaaa\nbbbb\n9');
    });

    describe.each([
      ['a text', 'hello world'],
      ['a text of two lines', 'a\nbb'],
      ['a text with an empty last line', 'a\nbb\n'],
      ['a right-to-left text', 'אבג\nדהו'],
    ])('below %s', (_, value) => {
      it.each([
        ['just below it', 24 * value.split('\n').length + 1],
        ["at the control's foot", 166],
      ])('should put the caret at the end by a press %s', async (__, y) => {
        const field = await renderField({
          ...MULTILINE,
          value,
          dir: value.startsWith('א') ? 'rtl' : 'ltr',
          style: 'block-size: 200px',
        });
        putCaretInMiddle(field);
        const { top } = controlOf(field).getBoundingClientRect();
        await press(besideAt(field, side, top + y));

        expect(await typeIn(field)).toBe(`${value}9`);
      });
    });
  });

  it('should put the caret at the end by a press below the text where an element of the page covers the left half of the field', async () => {
    const field = await renderField({
      ...MULTILINE,
      value: 'a\nbb',
      style: 'block-size: 200px',
    });
    const [middle] = centreOf(controlOf(field));
    const bar = document.createElement('div');
    bar.style.cssText = `position: fixed; inset: 0 auto 0 0; inline-size: ${middle}px;`;
    document.body.append(bar);
    const { bottom } = controlOf(field).getBoundingClientRect();
    await press(besideAt(field, 'right', bottom - EDGE));

    expect(await typeIn(field)).toBe('a\nbb9');
  });

  it('should put the caret at the end by a press in the column of the leading icon, below it', async () => {
    const field = await renderField({
      ...MULTILINE,
      content: PARTS,
      style: 'block-size: 200px',
    });
    await press([
      centreOf(slotted(field, 'lead'))[0],
      controlOf(field).getBoundingClientRect().bottom - EDGE,
    ]);

    expect(await typeIn(field)).toBe(TYPED.end);
  });

  it('should put the caret at the start of the second line by a press before it, below a line of one character', async () => {
    const word = 'x'.repeat(60);
    const field = await renderField({ ...MULTILINE, value: `-${word}` });
    await press(besideAt(field, 'left', firstLineOf(field) + 24));

    expect(await typeIn(field)).toBe(`-9${word}`);
  });

  // The one engine here whose scrollbar can take up width: Playwright hides
  // Chromium's, and Firefox's lies over the text.
  describe.runIf(server.browser === 'webkit').each([
    ['left-to-right', 'ltr', 'line', 'left', 'right'],
    ['right-to-left', 'rtl', 'אבגד', 'right', 'left'],
  ] as const)(
    'scrolled, with a scrollbar of 15px and a %s text',
    (_, dir, text, before, after) => {
      it.each([
        ['before', 'start', before, `9${text}`],
        ['after', 'end', after, `${text}9`],
      ] as const)(
        'should put the caret by a press %s a line at its %s',
        async (__, ___, side, typed) => {
          const lines = new Array<string>(12).fill(text);
          const field = await renderField({
            ...MULTILINE,
            content: PARTS,
            value: lines.join('\n'),
            dir,
            style: 'block-size: 130px',
            sheet: '.input::-webkit-scrollbar { inline-size: 15px; }',
          });
          const control = controlOf(field);

          expect(control.offsetWidth - control.clientWidth).toBe(15);

          control.scrollTop = 4 * 24;
          await press(besideAt(field, side, firstLineOf(field) + 24));

          expect(await typeIn(field)).toBe(lines.with(5, typed).join('\n'));
        },
      );
    },
  );

  it("should put the caret at a line's end by a press after the line's last pixels", async () => {
    const field = await renderField({ ...MULTILINE, value: 'aaaa\n' });
    await press(besideAt(field, 'right', firstLineOf(field) + 10.5));

    expect(await typeIn(field)).toBe('aaaa9\n');
  });

  it('should put the caret on an empty line below a short one by a press beside it, with a zoom of 2', async () => {
    const field = await renderField({
      ...MULTILINE,
      value: 'a\n\nc',
      style: 'zoom: 2',
    });
    await press(besideAt(field, 'left', centreOf(controlOf(field))[1]));

    expect(await typeIn(field)).toBe('a\n9\nc');
  });

  describe.each([1, 2])('scrolled, with a zoom of %i', (zoom) => {
    const LINES = Array.from({ length: 12 }, (_, i) => `line ${i}`);

    // The control shows a little more than three lines, and its top cuts the
    // line 4, of which it shows the last 6px.
    async function renderScrolled(): Promise<Field> {
      const field = await renderField({
        ...MULTILINE,
        content: PARTS,
        value: LINES.join('\n'),
        style: `block-size: 130px; zoom: ${zoom}`,
      });
      controlOf(field).scrollTop = 4 * 24 + 18;

      return field;
    }

    it('should put the caret at the start of a line by a press before it', async () => {
      const field = await renderScrolled();
      const { top } = controlOf(field).getBoundingClientRect();
      await press(besideAt(field, 'left', top + 18 * zoom));

      expect(await typeIn(field)).toBe(
        LINES.join('\n').replace('line 5', '9line 5'),
      );
    });

    it("should put the caret at the start of a line that the control's top cuts by a press on the leading icon's top", async () => {
      const field = await renderScrolled();
      const icon = slotted(field, 'lead');
      await press([centreOf(icon)[0], icon.getBoundingClientRect().top + zoom]);

      expect(await typeIn(field)).toBe(
        LINES.join('\n').replace('line 4', '9line 4'),
      );
    });
  });
});

describe('mx-text-field pressed beside its value (#1370)', () => {
  it('should put the caret where the field cuts a longer value by a press after it', async () => {
    const value = 'a'.repeat(200);
    const field = await renderField({ value });
    await press([boxOf(field).right - EDGE, firstLineOf(field)]);
    const at = (await typeIn(field))!.indexOf('9');

    expect([at > 0, at < value.length]).toEqual([true, true]);
  });

  it('should put the caret at the start by a press before it, in a shadow tree of the page', async () => {
    const box = document.createElement('div');
    document.body.append(box);
    const field = await renderField({
      parent: box.attachShadow({ mode: 'open' }),
    });
    await press([boxOf(field).left + EDGE, firstLineOf(field)]);

    expect(await typeIn(field)).toBe(TYPED.start);
  });

  it.each(['email', 'number'] as const)(
    'should put the caret at the end of a field of the type %s',
    async (type) => {
      const field = await renderField({ type });
      await press([boxOf(field).left + EDGE, firstLineOf(field)]);

      expect(await typeIn(field)).toBe(TYPED.end);
    },
  );

  it.each(['text', 'email', 'number'] as const)(
    'should select nothing in a field of the type %s whose value Tab selected',
    async (type) => {
      const field = await renderField({ type });
      await userEvent.keyboard(TAB);
      await press([boxOf(field).right - EDGE, firstLineOf(field)]);

      expect(await typeIn(field)).toBe(TYPED.end);
    },
  );

  // Firefox leaves such a caret where it is, because nothing there moves it
  // without a risk to the typed text.
  it.skipIf(server.browser === 'firefox').each(['email', 'number'] as const)(
    'should move the caret from the middle of a field of the type %s to the end',
    async (type) => {
      const field = await renderField({ type });
      controlOf(field).focus();
      await userEvent.keyboard('{End}{ArrowLeft}{ArrowLeft}{ArrowLeft}');
      await press([boxOf(field).left + EDGE, firstLineOf(field)]);

      expect(await typeIn(field)).toBe(TYPED.end);
    },
  );

  it.each([
    ['1e', '1e5'],
    ['-', '-5'],
  ])(
    'should keep the text "%s", which a number shows and which is no value',
    async (text, typed) => {
      const field = await renderField({ type: 'number', value: '' });
      controlOf(field).focus();
      await userEvent.keyboard(text);
      await press([boxOf(field).right - EDGE, firstLineOf(field)]);
      await userEvent.keyboard('5');

      expect(field.value).toBe(typed);
    },
  );

  it('should fire no input and no change by a press beside a text that is no value', async () => {
    const field = await renderField({ type: 'number', value: '' });
    controlOf(field).focus();
    await userEvent.keyboard('1e');
    const fired: string[] = [];

    for (const name of ['input', 'change']) {
      controlOf(field).addEventListener(name, ({ type }) => {
        fired.push(type);
      });
    }

    await press([boxOf(field).right - EDGE, firstLineOf(field)]);

    expect(fired).toEqual([]);
  });

  it('should have its whole value selected by Tab', async () => {
    const field = await renderField();
    await userEvent.keyboard(TAB);

    expect(await typeIn(field)).toBe('9');
  });
});
