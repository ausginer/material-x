// PROTOTYPE, not for production, Chrome only: CSS `d` is Chromium's.
//
// Two carriers for one animation, generated from the same data:
// - "Animated SVG": an inline `<svg>` whose `<path>` animates CSS `d`, and whose
//   `<g>` layers animate `rotate`.
// - "clip-path": a `<div>` filled with the color, its `clip-path: polygon()`
//   animated, inside two `<div>` layers that animate `rotate`.
// The page computes the keyframes at load, in place of a build step.
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type JSX,
  type RefObject,
} from 'react';
import {
  SHAPE_NAMES,
  scaleFactor,
  shapePoints,
  toPath,
  toPolygon,
  type ShapeName,
} from './geometry.ts';
import {
  GLOBAL_ROTATION_MS,
  MORPH_INTERVAL_MS,
  SHAPE_COUNT,
  SPRING_END_S,
  SPRING_MODES,
  SPATIAL_DURATION_MS,
  motionEnd,
  tickEasing,
  tickProgress,
  type SpringMode,
} from './motion.ts';

const SEQUENCE = SHAPE_NAMES.slice(0, SHAPE_COUNT) as readonly ShapeName[];
const INDETERMINATE_SCALE = scaleFactor(SEQUENCE);
const DETERMINATE_SCALE = scaleFactor(['Circle', 'SoftBurst']);

function keyframes(mode: SpringMode): string {
  const morph = tickEasing(mode, 'morph');
  const turn = tickEasing(mode, 'turn');
  const shapes = [...SEQUENCE, SEQUENCE[0]!].map((name) =>
    shapePoints(name, INDETERMINATE_SCALE),
  );
  const offsets = shapes.map(
    (_, i) => `${((100 * i) / SHAPE_COUNT).toFixed(4)}%`,
  );
  const morphFrames = (
    format: (p: (typeof shapes)[number]) => string,
    prop: string,
  ) =>
    shapes
      .map(
        (p, i) =>
          `${offsets[i]} { ${prop}: ${format(p)}; animation-timing-function: ${morph}; }`,
      )
      .join('\n');

  return `
@keyframes li-${mode}-d { ${morphFrames(toPath, 'd')} }
@keyframes li-${mode}-clip { ${morphFrames(toPolygon, 'clip-path')} }
@keyframes li-${mode}-turn {
  ${[0, 1, 2, 3, 4]
    .map(
      (i) =>
        `${i * 25}% { rotate: ${i * 90}deg; animation-timing-function: ${turn}; }`,
    )
    .join('\n')}
}`;
}

const STATIC_CSS = `
@keyframes li-global { from { rotate: 90deg; } to { rotate: 450deg; } }
@keyframes li-det-d {
  from { d: ${toPath(shapePoints('Circle', DETERMINATE_SCALE))}; }
  to { d: ${toPath(shapePoints('SoftBurst', DETERMINATE_SCALE))}; }
}
@keyframes li-det-clip {
  from { clip-path: ${toPolygon(shapePoints('Circle', DETERMINATE_SCALE))}; }
  to { clip-path: ${toPolygon(shapePoints('SoftBurst', DETERMINATE_SCALE))}; }
}
@keyframes li-det-turn { from { rotate: 0deg; } to { rotate: -180deg; } }

.li-stage { display: flex; flex-wrap: wrap; gap: 48px; align-items: end; font: 14px/1.4 system-ui, sans-serif; color: var(--md-sys-color-on-surface); }
.li-cell { display: grid; justify-items: center; gap: 12px; }
.li-cell figcaption { font-size: 12px; opacity: 0.75; }
.li { position: relative; inline-size: var(--size); block-size: var(--size); --li-color: var(--md-sys-color-primary); }
.li[data-contained] { border-radius: 50%; background: var(--md-sys-color-primary-container); --li-color: var(--md-sys-color-on-primary-container); }
.li svg, .li .li-layer, .li .li-fill { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; }
.li svg g { transform-origin: 50px 50px; }
.li path { fill: var(--li-color); }
.li .li-fill { background: var(--li-color); }
.li-global { animation: li-global ${GLOBAL_ROTATION_MS}ms linear infinite; }
.li-det .li-morph { animation: var(--det-morph) 1s linear paused; animation-delay: calc(var(--progress) * -1s); }
.li-det .li-turn { animation: li-det-turn 1s linear paused; animation-delay: calc(var(--progress) * -1s); }
.li-controls-note { font-size: 12px; opacity: 0.7; max-inline-size: 60ch; }
`;

const MODE_CSS = SPRING_MODES.map(keyframes).join('\n');

function Styles(): JSX.Element {
  return <style>{STATIC_CSS + MODE_CSS}</style>;
}

type Layers = Readonly<{ morph: boolean; turn: boolean; global: boolean }>;

const staticShape = shapePoints('SoftBurst', INDETERMINATE_SCALE);

function animations(mode: SpringMode, carrier: 'd' | 'clip', layers: Layers) {
  return {
    morph: layers.morph
      ? `li-${mode}-${carrier} ${MORPH_INTERVAL_MS * SHAPE_COUNT}ms infinite`
      : 'none',
    turn: layers.turn
      ? `li-${mode}-turn ${MORPH_INTERVAL_MS * 4}ms infinite`
      : 'none',
    global: layers.global ? undefined : 'none',
  };
}

type IndicatorProps = Readonly<{
  carrier: 'd' | 'clip';
  mode: SpringMode;
  layers: Layers;
  size: number;
  contained: boolean;
}>;

function Indicator({
  carrier,
  mode,
  layers,
  size,
  contained,
}: IndicatorProps): JSX.Element {
  const a = animations(mode, carrier, layers);
  const style = { '--size': `${size}px` } as CSSProperties;
  return carrier === 'd' ? (
    <div className="li" style={style} data-contained={contained || undefined}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <g className="li-global" style={{ animation: a.global }}>
          <g className="li-turn" style={{ animation: a.turn }}>
            <path
              className="li-morph"
              style={
                { animation: a.morph, d: toPath(staticShape) } as CSSProperties
              }
            />
          </g>
        </g>
      </svg>
    </div>
  ) : (
    <div className="li" style={style} data-contained={contained || undefined}>
      <div className="li-layer li-global" style={{ animation: a.global }}>
        <div className="li-layer li-turn" style={{ animation: a.turn }}>
          <div
            className="li-fill li-morph"
            style={{ animation: a.morph, clipPath: toPolygon(staticShape) }}
          />
        </div>
      </div>
    </div>
  );
}

/** Applies the playback rate, or pauses everything at one time. */
function usePlayback(
  ref: RefObject<HTMLElement | null>,
  rate: number,
  paused: boolean,
  timeMs: number,
): void {
  useEffect(() => {
    const all = ref.current?.getAnimations({ subtree: true }) ?? [];
    for (const animation of all) {
      if (paused) {
        animation.pause();
        animation.currentTime = timeMs;
      } else {
        animation.playbackRate = rate;
        animation.play();
      }
    }
  });
}

const meta: Meta = {
  title: 'Prototypes/Loading indicator',
  parameters: { layout: 'padded' },
};

export default meta;

type IndeterminateArgs = Readonly<{
  mode: SpringMode;
  size: number;
  contained: boolean;
  morph: boolean;
  turn: boolean;
  global: boolean;
  rate: number;
  paused: boolean;
  timeMs: number;
}>;

function IndeterminateDemo(args: IndeterminateArgs): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const layers = { morph: args.morph, turn: args.turn, global: args.global };
  // A new key restarts every animation together, so the layers stay in step.
  const key = JSON.stringify([args.mode, layers, args.contained]);
  usePlayback(ref, args.rate, args.paused, args.timeMs);
  const cells = [
    ['d', 'Animated SVG: <path> d'],
    ['clip', 'clip-path: polygon()'],
  ] as const;
  return (
    <div ref={ref} key={key}>
      <Styles />
      <div className="li-stage">
        {cells.map(([carrier, label]) => (
          <figure className="li-cell" key={carrier} style={{ margin: 0 }}>
            <Indicator carrier={carrier} {...args} layers={layers} />
            <figcaption>{label}</figcaption>
          </figure>
        ))}
        {cells.map(([carrier, label]) => (
          <figure
            className="li-cell"
            key={`${carrier}-48`}
            style={{ margin: 0 }}
          >
            <Indicator carrier={carrier} {...args} layers={layers} size={48} />
            <figcaption>{label}, 48 px</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export const Indeterminate: StoryObj<IndeterminateArgs> = {
  args: {
    mode: 'compose',
    size: 192,
    contained: false,
    morph: true,
    turn: true,
    global: true,
    rate: 1,
    paused: false,
    timeMs: 0,
  },
  argTypes: {
    mode: {
      control: 'inline-radio',
      options: SPRING_MODES,
      description:
        "compose: as Compose draws it, with the jump at the spring's estimated end. settled: the spring runs out the tick. clamped: the morph stops at 1, as Compose's comment intends. spatial: the motion scheme's expressive default-spatial (cubic-bezier from tproc, 500 ms) in place of the spring.",
    },
    size: { control: { type: 'range', min: 24, max: 320, step: 8 } },
    contained: { control: 'boolean' },
    morph: {
      control: 'boolean',
      description: 'Shape morph, one shape per 650 ms tick',
    },
    turn: {
      control: 'boolean',
      description: '+90° per tick, on the same spring',
    },
    global: { control: 'boolean', description: '360° per 4666 ms, linear' },
    rate: { control: { type: 'range', min: 0.05, max: 1, step: 0.05 } },
    paused: { control: 'boolean' },
    timeMs: {
      control: {
        type: 'range',
        min: 0,
        max: MORPH_INTERVAL_MS * SHAPE_COUNT,
        step: 10,
      },
      description: 'The time that a paused indicator shows',
    },
  },
  render: (args) => <IndeterminateDemo {...args} />,
};

type DeterminateArgs = Readonly<{
  progress: number;
  size: number;
  contained: boolean;
}>;

export const Determinate: StoryObj<DeterminateArgs> = {
  args: { progress: 0.4, size: 192, contained: false },
  argTypes: {
    progress: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
    size: { control: { type: 'range', min: 24, max: 320, step: 8 } },
    contained: { control: 'boolean' },
  },
  render: ({ progress, size, contained }) => (
    <div>
      <Styles />
      <div className="li-stage">
        {(['d', 'clip'] as const).map((carrier) => {
          const style = {
            '--size': `${size}px`,
            '--progress': progress,
            '--det-morph': `li-det-${carrier}`,
          } as CSSProperties;
          return (
            <figure className="li-cell" key={carrier} style={{ margin: 0 }}>
              {carrier === 'd' ? (
                <div
                  className="li li-det"
                  style={style}
                  data-contained={contained || undefined}
                >
                  <svg viewBox="0 0 100 100" aria-hidden="true">
                    <g className="li-turn">
                      <path className="li-morph" />
                    </g>
                  </svg>
                </div>
              ) : (
                <div
                  className="li li-det"
                  style={style}
                  data-contained={contained || undefined}
                >
                  <div className="li-layer li-turn">
                    <div className="li-fill li-morph" />
                  </div>
                </div>
              )}
              <figcaption>
                {carrier === 'd'
                  ? 'Animated SVG: <path> d'
                  : 'clip-path: polygon()'}
              </figcaption>
            </figure>
          );
        })}
      </div>
      <p className="li-controls-note">
        A paused CSS animation, its delay set from the progress: circle to
        SoftBurst, and 0° to −180°.
      </p>
    </div>
  ),
};

function SpringPlot({ mode }: Readonly<{ mode: SpringMode }>): JSX.Element {
  const points = (layer: 'morph' | 'turn'): string =>
    Array.from({ length: 201 }, (_, i) => {
      const u = i / 200;
      return `${u * 300},${110 - tickProgress(mode, layer, u) * 80}`;
    }).join(' ');
  const end = motionEnd(mode);
  return (
    <svg
      viewBox="-10 0 320 130"
      style={{ inlineSize: 320, maxInlineSize: '100%' }}
    >
      <line
        x1="0"
        x2="300"
        y1="30"
        y2="30"
        stroke="currentColor"
        opacity="0.3"
      />
      <line
        x1="0"
        x2="300"
        y1="110"
        y2="110"
        stroke="currentColor"
        opacity="0.3"
      />
      {mode !== 'settled' && (
        <line
          x1={end * 300}
          x2={end * 300}
          y1="10"
          y2="120"
          stroke="currentColor"
          opacity="0.3"
          strokeDasharray="3 3"
        />
      )}
      <polyline
        points={points('turn')}
        fill="none"
        stroke="var(--md-sys-color-tertiary)"
        strokeWidth="2"
      />
      <polyline
        points={points('morph')}
        fill="none"
        stroke="var(--md-sys-color-primary)"
        strokeWidth="2"
        strokeDasharray={mode === 'clamped' ? '5 3' : undefined}
      />
      <text x="0" y="126" fontSize="9" fill="currentColor">
        0 ms
      </text>
      <text x="270" y="126" fontSize="9" fill="currentColor">
        650 ms
      </text>
      <text x="304" y="33" fontSize="9" fill="currentColor">
        1
      </text>
      <text x="304" y="113" fontSize="9" fill="currentColor">
        0
      </text>
    </svg>
  );
}

export const Anatomy: StoryObj<Readonly<{ mode: SpringMode }>> = {
  args: { mode: 'compose' },
  argTypes: { mode: { control: 'inline-radio', options: SPRING_MODES } },
  render: ({ mode }) => {
    const shapes = useMemo(
      () =>
        SEQUENCE.map(
          (name) =>
            [name, toPath(shapePoints(name, INDETERMINATE_SCALE))] as const,
        ),
      [],
    );
    return (
      <div className="li-stage" style={{ display: 'grid', gap: 32 }}>
        <Styles />
        <div className="li-stage" style={{ gap: 24 }}>
          {shapes.map(([name, d], i) => (
            <figure className="li-cell" key={name} style={{ margin: 0 }}>
              <div className="li" style={{ '--size': '72px' } as CSSProperties}>
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <path style={{ d } as CSSProperties} />
                </svg>
              </div>
              <figcaption>
                {i + 1}. {name}
              </figcaption>
            </figure>
          ))}
        </div>
        <div>
          <SpringPlot mode={mode} />
          <p className="li-controls-note">
            One tick. Solid primary: the morph's progress. Tertiary: the turn's,
            times 90°. The dashed line is where the motion ends:{' '}
            {mode === 'spatial'
              ? `default-spatial's ${SPATIAL_DURATION_MS} ms, then a rest`
              : `Compose's spring, ~${Math.round(SPRING_END_S * 1000)} ms, where both jump to 1`}
            . A linear 360° per {GLOBAL_ROTATION_MS} ms runs under both, which
            is ~50° per tick.
          </p>
        </div>
      </div>
    );
  },
};
