export type FrameCase = Readonly<{
  /** The elements to slot, in their order. */
  content: readonly HTMLElement[];
  /** The one that an opening focuses. */
  target: HTMLElement;
  /** The others that have had a `focus` event. */
  others: readonly HTMLElement[];
  /** Resolves once the frame has loaded, which starts at its connection. */
  loaded: Promise<unknown>;
}>;

type FrameOptions = Readonly<{
  /** The attributes of the frame. */
  attributes?: readonly string[];
  /** Puts the frame before the button, and not after it. */
  isFirst?: boolean;
  /** Whether an opening focuses the frame, and not the button. */
  takesFocus?: boolean;
}>;

/** A button and a frame to slot, and what an opening does with them. */
export function createFrameCase({
  attributes = [],
  isFirst = false,
  takesFocus = true,
}: FrameOptions): FrameCase {
  const button = document.createElement('button');
  button.textContent = 'Button';
  const frame = document.createElement('iframe');
  frame.srcdoc = '<!doctype html><input>';

  for (const attribute of attributes) {
    frame.toggleAttribute(attribute, true);
  }

  const content = isFirst ? [frame, button] : [button, frame];
  const target = takesFocus ? frame : button;
  const others: HTMLElement[] = [];

  for (const element of content) {
    if (element !== target) {
      element.addEventListener('focus', () => {
        others.push(element);
      });
    }
  }

  return {
    content,
    target,
    others,
    loaded: new Promise((resolve) => {
      frame.addEventListener('load', resolve, { once: true });
    }),
  };
}

/** What a dialog or a sheet focuses at its opening with a slotted frame (#1198). */
export const FRAME_CASES: ReadonlyArray<
  readonly [name: string, create: () => FrameCase]
> = [
  [
    'a frame with autofocus, after a button',
    () => createFrameCase({ attributes: ['autofocus'] }),
  ],
  ['a frame before a button', () => createFrameCase({ isFirst: true })],
  [
    // `sandbox` gives the frame an origin of its own.
    'a frame of another origin with autofocus, after a button',
    () => createFrameCase({ attributes: ['autofocus', 'sandbox'] }),
  ],
  [
    // Chromium's native opening focuses the button in `mx-dialog` and
    // `mx-side-sheet`, so there only `mx-bottom-sheet`, whose handle comes
    // first, shows a frame that is wrongly taken for focused.
    'the button before a hidden frame with autofocus',
    () =>
      createFrameCase({
        attributes: ['autofocus', 'hidden'],
        takesFocus: false,
      }),
  ],
];
