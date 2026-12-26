import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  type CSSProperties,
  type JSX,
  type ReactNode,
  useId,
  useRef,
  useState,
} from 'react';
import '../button/button.ts';
import '../button/icon-button.ts';
import '../button/link-button.ts';
import '../icon/icon.ts';
import type { CarouselLayout } from './carousel-like.ts';
import './carousel-button-item.ts';
import './carousel-item.ts';
import './carousel-link-item.ts';
import './carousel.ts';

const meta: Meta = {
  title: 'Containment/Carousel',
};

export default meta;

const LAYOUTS: readonly CarouselLayout[] = [
  'multi-browse',
  'uncontained',
  'hero',
  'center-aligned-hero',
  'full-screen',
];

/** A landscape, whose sun and peaks make the parallax and the crop visible. */
function createPicture(index: number): string {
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
  <img src={createPicture(index)} alt="" draggable={false} />
);

const Label = ({ index }: Readonly<{ index: number }>): JSX.Element => (
  <span slot="label" style={LABEL_STYLES}>
    Place {index + 1}
  </span>
);

type ItemsProps = Readonly<{ count?: number }>;

const Items = ({ count = 10 }: ItemsProps): JSX.Element => (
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

function getHeightStyles(layout: CarouselLayout): CSSProperties {
  return layout === 'full-screen' ? { blockSize: '520px' } : HEIGHT_STYLES;
}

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
  dir,
  children,
}: FrameProps): JSX.Element => (
  <section style={{ font: '14px/20px Roboto, sans-serif' }}>
    {title && <p style={{ marginBlock: '16px 8px' }}>{title}</p>}
    <div
      dir={dir}
      style={{
        inlineSize: `${width}px`,
        maxInlineSize: '100%',
        overflow: 'hidden',
        resize: 'horizontal',
      }}
    >
      {children}
    </div>
  </section>
);

type ActionsProps = Readonly<{
  actions: Readonly<Record<string, () => void>>;
}>;

const Actions = ({ actions }: ActionsProps): JSX.Element => (
  <div
    style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: '8px',
      marginBlockStart: '16px',
    }}
  >
    {Object.entries(actions).map(([name, run]) => (
      <mx-button key={name} color="tonal" onClick={run}>
        {name}
      </mx-button>
    ))}
  </div>
);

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
    <Frame dir={dir}>
      <mx-carousel
        key={dir}
        aria-label="Places"
        layout={layout}
        largemaxwidth={largeMaxWidth || null}
        style={getHeightStyles(layout)}
      >
        <Items count={count} />
      </mx-carousel>
    </Frame>
  ),
};

/** Each layout with ten items. Drag a frame's corner to resize it. */
export const Layouts = (): JSX.Element => (
  <>
    {LAYOUTS.map((layout) => (
      <Frame key={layout} title={layout}>
        <mx-carousel
          aria-label={layout}
          layout={layout}
          style={getHeightStyles(layout)}
        >
          <Items />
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
            <Items />
          </mx-carousel>
        </Frame>
      ),
    )}
  </>
);

/** The page gives each item its width with `aspect-ratio`, and snaps to them. */
export const Uncontained = (): JSX.Element => (
  <Frame width={700}>
    <mx-carousel
      aria-label="Places"
      layout="uncontained"
      style={{ ...HEIGHT_STYLES, scrollSnapType: 'inline mandatory' }}
    >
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

/** A page's heading and its link to a page with every item. */
export const ShowAll = (): JSX.Element => {
  const id = useId();

  return (
    <Frame>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingInline: '16px',
        }}
      >
        <h2 id={id} style={{ font: '22px/28px Roboto, sans-serif' }}>
          Places
        </h2>
        <mx-link-button color="text" href="#places">
          Show all
        </mx-link-button>
      </div>
      <mx-carousel aria-labelledby={id} style={HEIGHT_STYLES}>
        <Items />
      </mx-carousel>
    </Frame>
  );
};

/** Buttons of the page's own, which scroll to the item before or after. */
export const PreviousAndNextButtons = (): JSX.Element => {
  const ref = useRef<HTMLElementTagNameMap['mx-carousel']>(null);

  const step = (by: -1 | 1) => {
    const carousel = ref.current!;
    const items = [...carousel.children] as HTMLElement[];
    const pitch = Math.abs(items[1]!.offsetLeft - items[0]!.offsetLeft);
    const index = Math.round(Math.abs(carousel.scrollLeft) / pitch) + by;
    items[Math.max(0, Math.min(index, items.length - 1))]!.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'start',
    });
  };

  return (
    <Frame width={480}>
      <mx-carousel
        ref={ref}
        aria-label="Places"
        layout="hero"
        style={HEIGHT_STYLES}
      >
        <Items />
      </mx-carousel>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
        <mx-icon-button
          color="tonal"
          aria-label="Previous place"
          onClick={() => step(-1)}
        >
          <mx-icon>chevron_left</mx-icon>
        </mx-icon-button>
        <mx-icon-button
          color="tonal"
          aria-label="Next place"
          onClick={() => step(1)}
        >
          <mx-icon>chevron_right</mx-icon>
        </mx-icon-button>
      </div>
    </Frame>
  );
};

/** Press and hold an item: it gets 8px wider, and its neighbors give way. */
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

/** Items are added, removed and hidden, and the others move. */
export const ChangingItems = (): JSX.Element => {
  const [items, setItems] = useState(() =>
    Array.from({ length: 5 }, (_, index) => index),
  );
  const [next, setNext] = useState(items.length);
  const [isHidden, setHidden] = useState(false);

  const add = (index: number) => {
    setItems(items.toSpliced(index, 0, next));
    setNext(next + 1);
  };

  return (
    <>
      <Frame>
        <mx-carousel aria-label="Places" style={HEIGHT_STYLES}>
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
          'Add after the first': () => add(1),
          'Add at the end': () => add(items.length),
          'Remove the first': () => setItems(items.slice(1)),
          'Remove the last': () => setItems(items.slice(0, -1)),
          [isHidden ? 'Show Place 2' : 'Hide Place 2']: () =>
            setHidden(!isHidden),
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
          <Items />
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
