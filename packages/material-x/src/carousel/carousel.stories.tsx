import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  type CSSProperties,
  type JSX,
  type ReactNode,
  useEffect,
  useId,
  useState,
} from 'react';
import '../button/button.ts';
import '../button/icon-button.ts';
import '../icon/icon.ts';
import './carousel-button-item.ts';
import './carousel-item.ts';
import './carousel-link-item.ts';
import type { CarouselLayout } from './carousel.ts';
import './carousel.ts';

const meta: Meta = {
  title: 'Carousel (prototype P3)',
  decorators: [
    (Component: () => JSX.Element): JSX.Element => (
      <div
        style={{ inlineSize: '100%', padding: '24px', boxSizing: 'border-box' }}
      >
        <Component />
      </div>
    ),
  ],
};

export default meta;

const LAYOUTS: readonly CarouselLayout[] = [
  'multi-browse',
  'uncontained',
  'hero',
  'center-aligned-hero',
  'full-screen',
];

/** A landscape whose sun and peaks make the parallax and the crop visible. */
function picture(index: number): string {
  const hue = (index * 47) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="hsl(${hue} 70% 78%)"/><circle cx="200" cy="105" r="42" fill="hsl(${hue + 40} 90% 92%)"/><path d="M0 230 90 130l70 70 70-90 80 80 40-40 50 60v120H0Z" fill="hsl(${hue} 45% 45%)"/><path d="M0 260 120 200l90 50 80-40 110 50v50H0Z" fill="hsl(${hue} 50% 25%)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const LABEL_STYLES: CSSProperties = {
  color: '#fff',
  font: '500 16px/24px Roboto, sans-serif',
  whiteSpace: 'nowrap',
};

const Picture = ({ index }: Readonly<{ index: number }>): JSX.Element => (
  <img src={picture(index)} alt="" draggable={false} />
);

const Label = ({ index }: Readonly<{ index: number }>): JSX.Element => (
  <span slot="label" style={LABEL_STYLES}>
    Place {index + 1}
  </span>
);

type ItemsProps = Readonly<{ count: number }>;

const Items = ({ count }: ItemsProps): JSX.Element => (
  <>
    {Array.from({ length: count }, (_, index) => (
      <mx-carousel-button-item key={index}>
        <Picture index={index} />
        <Label index={index} />
      </mx-carousel-button-item>
    ))}
  </>
);

const HEIGHT_STYLES: CSSProperties = { blockSize: '221px' };
const FULL_SCREEN_STYLES: CSSProperties = { blockSize: '520px' };

function sizeOf(layout: CarouselLayout): CSSProperties {
  return layout === 'full-screen' ? FULL_SCREEN_STYLES : HEIGHT_STYLES;
}

const TEXT_STYLES: CSSProperties = {
  font: '14px/20px Roboto, sans-serif',
  margin: '0 0 8px',
};

type FrameProps = Readonly<{
  title?: string;
  width?: number;
  dir?: 'ltr' | 'rtl';
  children: ReactNode;
}>;

/** A container that the reader resizes by its corner. */
const Frame = ({
  title,
  width = 412,
  dir = 'ltr',
  children,
}: FrameProps): JSX.Element => (
  <section style={{ marginBlockEnd: '24px' }}>
    {title && <p style={TEXT_STYLES}>{title}</p>}
    <div
      dir={dir}
      style={{
        inlineSize: `${width}px`,
        minInlineSize: '200px',
        maxInlineSize: '100%',
        paddingBlockEnd: '16px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        resize: 'horizontal',
        outline: '1px dashed #8888',
      }}
    >
      {children}
    </div>
  </section>
);

/** Blocks the main thread for 200ms at a time while it is on. */
const BusySwitch = (): JSX.Element => {
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!busy) {
      return undefined;
    }

    const timer = setInterval(() => {
      const end = performance.now() + 200;

      while (performance.now() < end) {
        // The main thread is held on purpose.
      }
    }, 250);

    return () => {
      clearInterval(timer);
    };
  }, [busy]);

  return (
    <label style={{ ...TEXT_STYLES, display: 'block' }}>
      <input
        type="checkbox"
        checked={busy}
        onChange={({ currentTarget }) => {
          setBusy(currentTarget.checked);
        }}
      />{' '}
      Keep the main thread busy, 200ms at a time
    </label>
  );
};

type PlaygroundArgs = Readonly<{
  layout: CarouselLayout;
  count: number;
  largeMaxWidth: number;
  dir: 'ltr' | 'rtl';
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    layout: 'multi-browse',
    count: 10,
    largeMaxWidth: 0,
    dir: 'ltr',
  },
  argTypes: {
    layout: { control: 'select', options: LAYOUTS },
    count: { control: { type: 'range', min: 1, max: 100 } },
    largeMaxWidth: {
      control: { type: 'range', min: 0, max: 800, step: 10 },
      description: '`largemaxwidth`. 0 leaves the attribute out.',
    },
    dir: { control: 'inline-radio', options: ['ltr', 'rtl'] },
  },
  render: ({ layout, count, largeMaxWidth, dir }) => (
    <>
      <BusySwitch />
      <Frame dir={dir}>
        <mx-carousel
          key={dir}
          aria-label="Places"
          layout={layout}
          largemaxwidth={largeMaxWidth || null}
          style={sizeOf(layout)}
        >
          <Items count={count} />
        </mx-carousel>
      </Frame>
    </>
  ),
};

/** Each layout with ten items. Drag a frame's corner to resize it. */
export const Layouts = (): JSX.Element => (
  <>
    <BusySwitch />
    {LAYOUTS.map((layout) => (
      <Frame key={layout} title={layout}>
        <mx-carousel aria-label={layout} layout={layout} style={sizeOf(layout)}>
          <Items count={10} />
        </mx-carousel>
      </Frame>
    ))}
  </>
);

/** The three arranged layouts in a wide container, with the default widths. */
export const WideLayouts = (): JSX.Element => (
  <>
    {(['multi-browse', 'hero', 'center-aligned-hero'] as const).map(
      (layout) => (
        <Frame key={layout} title={layout} width={1000}>
          <mx-carousel
            aria-label={layout}
            layout={layout}
            style={{ blockSize: '300px' }}
          >
            <Items count={10} />
          </mx-carousel>
        </Frame>
      ),
    )}
  </>
);

export const RightToLeft = (): JSX.Element => (
  <>
    {LAYOUTS.map((layout) => (
      <Frame key={layout} title={layout} dir="rtl">
        <mx-carousel aria-label={layout} layout={layout} style={sizeOf(layout)}>
          <Items count={10} />
        </mx-carousel>
      </Frame>
    ))}
  </>
);

/** The page gives each item its width with `aspect-ratio`. */
export const UncontainedAspectRatios = (): JSX.Element => (
  <Frame width={700}>
    <mx-carousel aria-label="Places" layout="uncontained" style={HEIGHT_STYLES}>
      {['16 / 9', '9 / 16', '1', '3 / 4', '16 / 9', '3 / 4', '1'].map(
        (aspectRatio, index) => (
          // oxlint-disable-next-line react/no-array-index-key
          <mx-carousel-button-item key={index} style={{ aspectRatio }}>
            <Picture index={index} />
          </mx-carousel-button-item>
        ),
      )}
    </mx-carousel>
  </Frame>
);

export const ItemCounts = (): JSX.Element => (
  <>
    {[2, 3, 100].map((count) => (
      <Frame key={count} title={`${count} items`}>
        <mx-carousel aria-label={`${count} places`} style={HEIGHT_STYLES}>
          <Items count={count} />
        </mx-carousel>
      </Frame>
    ))}
  </>
);

const ADAPTIVE_STYLES = `
  .place { color: #fff; font: 500 16px/24px Roboto, sans-serif; }
  .place-more { display: none; font: 14px/20px Roboto, sans-serif; }
  @container (inline-size > 150px) { .place-more { display: block; } }
`;

/** The page's `@container` rule shows a second line on a wide item. */
export const AdaptiveLabel = (): JSX.Element => (
  <Frame>
    <style>{ADAPTIVE_STYLES}</style>
    <mx-carousel aria-label="Places" style={HEIGHT_STYLES}>
      {Array.from({ length: 10 }, (_, index) => (
        <mx-carousel-link-item key={index} href={`#place-${index + 1}`}>
          <Picture index={index} />
          <div slot="label" className="place">
            Place {index + 1}
            <div className="place-more">Two hours away</div>
          </div>
        </mx-carousel-link-item>
      ))}
    </mx-carousel>
  </Frame>
);

/** With plain items alone, the carousel itself is the tab stop. */
export const ItemKinds = (): JSX.Element => (
  <>
    <Frame title="Links, buttons (the fourth is disabled) and plain items">
      <mx-carousel aria-label="Mixed places" style={HEIGHT_STYLES}>
        {Array.from({ length: 9 }, (_, index) => {
          const content = (
            <>
              <Picture index={index} />
              <Label index={index} />
            </>
          );

          return index < 3 ? (
            <mx-carousel-link-item key={index} href={`#place-${index + 1}`}>
              {content}
            </mx-carousel-link-item>
          ) : index < 6 ? (
            <mx-carousel-button-item key={index} disabled={index === 3}>
              {content}
            </mx-carousel-button-item>
          ) : (
            <mx-carousel-item key={index}>{content}</mx-carousel-item>
          );
        })}
      </mx-carousel>
    </Frame>
    <Frame title="Plain items">
      <mx-carousel aria-label="Plain places" style={HEIGHT_STYLES}>
        {Array.from({ length: 9 }, (_, index) => (
          <mx-carousel-item key={index}>
            <Picture index={index} />
            <Label index={index} />
          </mx-carousel-item>
        ))}
      </mx-carousel>
    </Frame>
  </>
);

/** The page's own step to the next stop, with the platform's API. */
function step(id: string, by: -1 | 1): void {
  const carousel = document.getElementById(id)!;
  const items = [...carousel.children] as HTMLElement[];
  const pitch = Math.abs(items[1]!.offsetLeft - items[0]!.offsetLeft);
  const index = Math.round(Math.abs(carousel.scrollLeft) / pitch) + by;
  items[Math.max(0, Math.min(index, items.length - 1))]!.scrollIntoView({
    behavior: 'smooth',
    block: 'nearest',
    inline: 'start',
  });
}

// The buttons are in elements of their own, because an `mx-icon-button` has no
// box to position. `:focus-within` also shows them after a press: the page
// can't match the visible focus of an element in the carousel's shadow trees.
const HOVER_STYLES = `
  .over { position: relative; }
  .over > span {
    position: absolute;
    inset-block-start: calc(50% - 20px);
    opacity: 0;
    transition: opacity 150ms;
  }
  .over:is(:hover, :focus-within) > span { opacity: 1; }
  .over > .previous { inset-inline-start: 24px; }
  .over > .next { inset-inline-end: 24px; }
`;

/**
 * RD-222-Q1. Both are drawn by the story: (a) is what a page writes, and (b)
 * stands in for buttons that the carousel would draw itself.
 */
export const PreviousAndNextButtons = (): JSX.Element => {
  const below = useId();
  const over = useId();

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '32px' }}>
      <style>{HOVER_STYLES}</style>
      <Frame title="(a) The page's buttons, below the carousel" width={480}>
        <mx-carousel
          id={below}
          aria-label="Places, buttons below"
          layout="hero"
          style={HEIGHT_STYLES}
        >
          <Items count={10} />
        </mx-carousel>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
          <mx-icon-button
            color="tonal"
            aria-label="Previous place"
            onClick={() => {
              step(below, -1);
            }}
          >
            <mx-icon>chevron_left</mx-icon>
          </mx-icon-button>
          <mx-icon-button
            color="tonal"
            aria-label="Next place"
            onClick={() => {
              step(below, 1);
            }}
          >
            <mx-icon>chevron_right</mx-icon>
          </mx-icon-button>
        </div>
      </Frame>
      <Frame
        title="(b) Buttons over the carousel, on hover or focus"
        width={480}
      >
        <div className="over">
          <mx-carousel
            id={over}
            aria-label="Places, buttons over"
            layout="hero"
            style={HEIGHT_STYLES}
          >
            <Items count={10} />
          </mx-carousel>
          <span className="previous">
            <mx-icon-button
              color="tonal"
              aria-label="Previous place"
              onClick={() => {
                step(over, -1);
              }}
            >
              <mx-icon>chevron_left</mx-icon>
            </mx-icon-button>
          </span>
          <span className="next">
            <mx-icon-button
              color="tonal"
              aria-label="Next place"
              onClick={() => {
                step(over, 1);
              }}
            >
              <mx-icon>chevron_right</mx-icon>
            </mx-icon-button>
          </span>
        </div>
      </Frame>
    </div>
  );
};

/** Press and hold an item: it gets 8px wider, and its neighbours give way. */
export const PressedItem = (): JSX.Element => (
  <>
    {[10, 3, 2].map((count) => (
      <Frame key={count} title={`${count} items`}>
        <mx-carousel aria-label={`${count} places`} style={HEIGHT_STYLES}>
          <Items count={count} />
        </mx-carousel>
      </Frame>
    ))}
  </>
);

type ActionsProps = Readonly<{
  actions: Readonly<Record<string, () => void>>;
}>;

const Actions = ({ actions }: ActionsProps): JSX.Element => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
    {Object.entries(actions).map(([name, run]) => (
      <mx-button key={name} onClick={run}>
        {name}
      </mx-button>
    ))}
  </div>
);

/**
 * Items added, removed and hidden before, in and after the shown ones. An item
 * added before the first shown one is out of view: the browser keeps the
 * position of the item that it snapped to.
 */
export const ChangingItems = (): JSX.Element => {
  const [items, setItems] = useState(() =>
    Array.from({ length: 10 }, (_, index) => index),
  );
  const [next, setNext] = useState(10);
  const [isHidden, setHidden] = useState(false);
  const id = useId();

  // The first large item's place in the list, from the scroll position.
  const getFirst = (): number => {
    const carousel = document.getElementById(id)!;
    const shown = [...carousel.children].filter(
      (item) => !(item as HTMLElement).hidden,
    ) as HTMLElement[];
    const start = carousel.getBoundingClientRect().left + 16;
    const first = shown.find(
      (item) => item.getBoundingClientRect().left > start - 2,
    );

    return first ? [...carousel.children].indexOf(first) : 0;
  };

  const add = (index: number) => {
    setItems(items.toSpliced(index, 0, next));
    setNext(next + 1);
  };

  const remove = (index: number) => {
    setItems(items.toSpliced(index, 1));
  };

  return (
    <>
      <BusySwitch />
      <Frame>
        <mx-carousel id={id} aria-label="Places" style={HEIGHT_STYLES}>
          {items.map((index) => (
            <mx-carousel-button-item
              key={index}
              hidden={index === 1 && isHidden}
            >
              <Picture index={index} />
              <Label index={index} />
            </mx-carousel-button-item>
          ))}
        </mx-carousel>
      </Frame>
      <Actions
        actions={{
          'Add after the first shown': () => add(getFirst() + 1),
          'Remove the first shown': () => remove(getFirst()),
          'Remove the second shown': () => remove(getFirst() + 1),
          [isHidden ? 'Show Place 2' : 'Hide Place 2']: () =>
            setHidden(!isHidden),
          'Add at the start': () => add(0),
          'Add at the end': () => add(items.length),
          'Remove the first': () => remove(0),
          'Remove the last': () => remove(items.length - 1),
        }}
      />
    </>
  );
};

/** From two items, the carousel starts to scroll, and stops again. */
export const FewChangingItems = (): JSX.Element => {
  const [count, setCount] = useState(2);

  return (
    <>
      <Frame title={`${count} items`}>
        <mx-carousel aria-label="Places" style={HEIGHT_STYLES}>
          <Items count={count} />
        </mx-carousel>
      </Frame>
      <Actions
        actions={{
          'Add one': () => setCount(count + 1),
          'Remove one': () => setCount(Math.max(1, count - 1)),
        }}
      />
    </>
  );
};

/**
 * Drag the frame's corner, or change the width at once. The items move when
 * another number of them fits, and otherwise follow the edge.
 */
export const ChangingWidth = (): JSX.Element => {
  const [width, setWidth] = useState(412);

  return (
    <>
      <BusySwitch />
      {(['multi-browse', 'hero', 'center-aligned-hero'] as const).map(
        (layout) => (
          <Frame key={layout} title={layout} width={width}>
            <mx-carousel
              aria-label={layout}
              layout={layout}
              largemaxwidth={layout === 'multi-browse' ? null : 320}
              style={HEIGHT_STYLES}
            >
              <Items count={10} />
            </mx-carousel>
          </Frame>
        ),
      )}
      <Actions
        actions={{
          [width === 412 ? 'Make them 600px wide' : 'Make them 412px wide']:
            () => setWidth(width === 412 ? 600 : 412),
        }}
      />
    </>
  );
};

/** The items move when `layout` or `largemaxwidth` changes their numbers. */
export const ChangingLayout = (): JSX.Element => {
  const [layout, setLayout] = useState<CarouselLayout>('multi-browse');
  const [largeMaxWidth, setLargeMaxWidth] = useState<number | null>(null);

  return (
    <>
      <Frame
        width={600}
        title={`${layout}, largemaxwidth ${largeMaxWidth ?? 'not set'}`}
      >
        <mx-carousel
          aria-label="Places"
          layout={layout}
          largemaxwidth={largeMaxWidth}
          style={HEIGHT_STYLES}
        >
          <Items count={10} />
        </mx-carousel>
      </Frame>
      <Actions
        actions={Object.fromEntries([
          ...LAYOUTS.map((value) => [value, () => setLayout(value)] as const),
          ...[null, 120, 300].map(
            (value) =>
              [
                `largemaxwidth ${value ?? 'not set'}`,
                () => setLargeMaxWidth(value),
              ] as const,
          ),
        ])}
      />
    </>
  );
};
