// PROTOTYPE, not for production. The indicators are a few elements and the
// stylesheet that `progress-indicator.css.ts` generates at build time. The
// story's controls for rate, time and the progress loop are for looking only.
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type JSX,
} from 'react';
import styles from './progress-indicator.css.ts' with { type: 'css' };
import { linearWavePath } from './geometry.ts';

// The plugin turns the `.css.ts` string into a sheet, as `useShadowDOM` reads it.
const sheet = styles as unknown as CSSStyleSheet;

if (!document.adoptedStyleSheets.includes(sheet)) {
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
}

const WAVE_40 = linearWavePath(40, 3);
const WAVE_20 = linearWavePath(20, 3);

type Motion = 'mdc' | 'compose';

type IndicatorProps = Readonly<{
  progress: number;
  indeterminate: boolean;
  wavy: boolean;
  width?: number;
  motion?: Motion;
}>;

/** Compose's determinate amplitude: no wave at progress <= 0.1 or >= 0.95. */
const flat = ({ wavy, indeterminate, progress }: IndicatorProps): boolean =>
  wavy && !indeterminate && (progress <= 0.1 || progress >= 0.95);

const aria = ({ indeterminate, progress }: IndicatorProps) => ({
  role: 'progressbar',
  'aria-label': 'Loading',
  'aria-valuemin': indeterminate ? undefined : 0,
  'aria-valuemax': indeterminate ? undefined : 100,
  'aria-valuenow': indeterminate ? undefined : Math.round(progress * 100),
});

function LinearProgress(props: IndicatorProps): JSX.Element {
  const { progress, indeterminate, wavy, width } = props;
  const d = wavy && indeterminate ? WAVE_20 : WAVE_40;
  const line = (which: string): JSX.Element => (
    <div className={`line ${which}`}>
      <div className="wave">
        <svg aria-hidden="true">
          <path d={d} />
        </svg>
      </div>
      <i className="cap tail" />
      <i className="cap head" />
    </div>
  );
  return (
    <div
      className="linear-progress"
      {...aria(props)}
      data-wavy={wavy || undefined}
      data-indeterminate={indeterminate || undefined}
      data-flat={flat(props) || undefined}
      style={
        {
          '--progress-indicator-progress': progress,
          '--progress-indicator-width':
            width == null ? undefined : `${width}px`,
        } as CSSProperties
      }
    >
      <i className="track before" />
      <i className="track between" />
      <i className="track after" />
      <i className="stop" />
      <div className="lines">
        {line('first')}
        {line('second')}
      </div>
    </div>
  );
}

function CircularProgress(props: IndicatorProps): JSX.Element {
  const { progress, indeterminate, wavy, motion } = props;
  const size = wavy ? 48 : 40;
  return (
    <div
      className="circular-progress"
      {...aria(props)}
      data-wavy={wavy || undefined}
      data-indeterminate={indeterminate || undefined}
      data-flat={flat(props) || undefined}
      data-motion={motion === 'compose' ? motion : undefined}
      style={{ '--progress-indicator-progress': progress } as CSSProperties}
    >
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <g className="spin">
          <path className="track" pathLength={100} />
          <g className="phase">
            <path className="active" pathLength={100} />
          </g>
        </g>
      </svg>
    </div>
  );
}

const meta: Meta = {
  title: 'Prototypes/Progress indicators',
  parameters: { layout: 'padded' },
};

export default meta;

const GRID: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'max-content max-content max-content',
  gap: '32px 48px',
  alignItems: 'center',
  justifyItems: 'start',
  font: '12px/1.4 system-ui, sans-serif',
  color: 'var(--md-sys-color-on-surface)',
};

type OverviewArgs = Readonly<{
  progress: number;
  loopProgress: boolean;
  width: number;
  scale: number;
  motion: Motion;
  rate: number;
  paused: boolean;
  timeMs: number;
}>;

function Overview(args: OverviewArgs): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const [looped, setLooped] = useState(0);

  // An optional progress loop, 0 to 1 over 6 s, to watch the ramp, the gap and the stop.
  useEffect(() => {
    if (!args.loopProgress) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number): void => {
      setLooped(((now - start) / 6000) % 1);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [args.loopProgress]);

  useEffect(() => {
    for (const animation of ref.current?.getAnimations({ subtree: true }) ??
      []) {
      if (args.paused) {
        animation.pause();
        animation.currentTime = args.timeMs;
      } else {
        animation.playbackRate = args.rate;
        animation.play();
      }
    }
  });

  const progress = args.loopProgress ? looped : args.progress;
  const common = { progress, motion: args.motion };
  return (
    <div ref={ref} key={args.motion} style={{ zoom: args.scale }}>
      <div style={GRID}>
        <b />
        <b>Determinate</b>
        <b>Indeterminate</b>
        <span>Linear</span>
        <LinearProgress
          {...common}
          width={args.width}
          wavy={false}
          indeterminate={false}
        />
        <LinearProgress
          {...common}
          width={args.width}
          wavy={false}
          indeterminate
        />
        <span>Linear, wavy</span>
        <LinearProgress
          {...common}
          width={args.width}
          wavy
          indeterminate={false}
        />
        <LinearProgress {...common} width={args.width} wavy indeterminate />
        <span>Circular</span>
        <CircularProgress {...common} wavy={false} indeterminate={false} />
        <CircularProgress {...common} wavy={false} indeterminate />
        <span>Circular, wavy</span>
        <CircularProgress {...common} wavy indeterminate={false} />
        <CircularProgress {...common} wavy indeterminate />
      </div>
      <p
        style={{
          font: '12px system-ui',
          color: 'var(--md-sys-color-on-surface-variant)',
        }}
      >
        progress {progress.toFixed(2)}
      </p>
    </div>
  );
}

export const Overview_: StoryObj<OverviewArgs> = {
  name: 'Overview',
  args: {
    progress: 0.4,
    loopProgress: false,
    width: 240,
    scale: 2,
    motion: 'mdc',
    rate: 1,
    paused: false,
    timeMs: 0,
  },
  argTypes: {
    progress: { control: { type: 'range', min: 0, max: 1, step: 0.005 } },
    loopProgress: {
      control: 'boolean',
      description: 'Runs the progress from 0 to 1 every 6 s',
    },
    width: { control: { type: 'range', min: 40, max: 600, step: 8 } },
    scale: {
      control: { type: 'range', min: 1, max: 6, step: 0.5 },
      description: 'Zoom, to look closely',
    },
    motion: {
      control: 'inline-radio',
      options: ['mdc', 'compose'],
      description:
        "Circular indeterminate. mdc: MDC-Android's retreat, spins of 500 ms on standard. compose: what Compose's keyframes do, spins of 300 ms linear",
    },
    rate: { control: { type: 'range', min: 0.05, max: 1, step: 0.05 } },
    paused: { control: 'boolean' },
    timeMs: { control: { type: 'range', min: 0, max: 6000, step: 10 } },
  },
  render: (args) => <Overview {...args} />,
};
