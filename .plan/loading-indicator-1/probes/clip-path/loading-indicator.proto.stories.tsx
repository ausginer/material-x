// PROTOTYPE, not for production. The indicator is three nested elements and
// the stylesheet that `loading-indicator.css.ts` generates at build time. The
// story's controls for layers, rate and time are for looking only.
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type JSX,
} from 'react';
import styles from './loading-indicator.css.ts' with { type: 'css' };
import {
  SHAPE_NAMES,
  scaleFactor,
  shapePoints,
  toPolygon,
} from './geometry.ts';

// The plugin turns the `.css.ts` string into a sheet, as `useShadowDOM` reads it.
const sheet = styles as unknown as CSSStyleSheet;

if (!document.adoptedStyleSheets.includes(sheet)) {
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
}

const CYCLE_MS = 4667;

type Tick = 'slow-spatial' | 'video';
type Curve = 'slow-spatial' | 'fast-spatial';

type IndicatorProps = Readonly<{
  size: number;
  contained: boolean;
  reducedMotion?: boolean;
  progress?: number;
  tick?: Tick;
  curve?: Curve;
  pulse?: number | null;
  color?: string;
  off?: Readonly<{ rotation?: boolean; turn?: boolean; morph?: boolean }>;
}>;

function Indicator({
  size,
  contained,
  reducedMotion,
  progress,
  tick,
  curve,
  pulse,
  color,
  off = {},
}: IndicatorProps): JSX.Element {
  const none = (layer: boolean | undefined): CSSProperties | undefined =>
    layer ? { animation: 'none' } : undefined;
  return (
    <div
      className="loading-indicator"
      role="progressbar"
      aria-label="Loading"
      aria-valuenow={progress == null ? undefined : Math.round(progress * 100)}
      data-contained={contained || undefined}
      data-reduced-motion={reducedMotion || undefined}
      data-determinate={progress == null ? undefined : ''}
      data-tick={tick === 'video' ? 'video' : undefined}
      data-curve={curve === 'fast-spatial' ? curve : undefined}
      data-pulse={pulse == null ? undefined : ''}
      style={
        {
          '--loading-indicator-size': `${size}px`,
          '--loading-indicator-progress': progress,
          '--loading-indicator-pulse': pulse ?? undefined,
          color,
        } as CSSProperties
      }
    >
      <div className="rotation" style={none(off.rotation)}>
        <div className="turn" style={none(off.turn)}>
          <div className="shape" style={none(off.morph)} />
        </div>
      </div>
    </div>
  );
}

const meta: Meta = {
  title: 'Prototypes/Loading indicator',
  parameters: { layout: 'padded' },
};

export default meta;

const STAGE: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 48,
  alignItems: 'center',
  font: '12px/1.4 system-ui, sans-serif',
  color: 'var(--md-sys-color-on-surface)',
};

type IndeterminateArgs = Readonly<{
  size: number;
  contained: boolean;
  reducedMotion: boolean;
  tick: Tick;
  curve: Curve;
  pulse: boolean;
  pulseScale: number;
  morph: boolean;
  turn: boolean;
  rotation: boolean;
  rate: number;
  paused: boolean;
  timeMs: number;
}>;

function IndeterminateDemo(args: IndeterminateArgs): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const off = {
    morph: !args.morph,
    turn: !args.turn,
    rotation: !args.rotation,
  };
  const pulse = args.pulse ? args.pulseScale : null;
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
  // A new key restarts the animations together, so the layers stay in step.
  return (
    <div
      ref={ref}
      key={JSON.stringify([
        off,
        args.reducedMotion,
        args.tick,
        args.curve,
        pulse,
      ])}
      style={STAGE}
    >
      <Indicator {...args} pulse={pulse} off={off} />
      <Indicator {...args} pulse={pulse} off={off} size={48} />
      <Indicator
        {...args}
        pulse={pulse}
        off={off}
        size={48}
        contained={!args.contained}
      />
    </div>
  );
}

export const Indeterminate: StoryObj<IndeterminateArgs> = {
  args: {
    size: 192,
    contained: false,
    reducedMotion: false,
    tick: 'video',
    curve: 'fast-spatial',
    pulse: true,
    pulseScale: 1.04,
    morph: true,
    turn: true,
    rotation: true,
    rate: 1,
    paused: false,
    timeMs: 0,
  },
  argTypes: {
    size: { control: { type: 'range', min: 24, max: 320, step: 8 } },
    contained: { control: 'boolean' },
    reducedMotion: {
      control: 'boolean',
      description: 'The reduced-motion candidate: only the steady rotation',
    },
    tick: {
      control: 'inline-radio',
      options: ['slow-spatial', 'video'],
      description:
        "slow-spatial: the token's 650 ms, as Compose ticks. video: 4666 ms / 7 ≈ 666.7 ms, as the spec video ticks, so seven shapes close one rotation",
    },
    curve: {
      control: 'inline-radio',
      options: ['slow-spatial', 'fast-spatial'],
      description:
        "The curve of each tick's morph and turn, over the tick. fast-spatial's curve has the damping of Compose's spring (0.6): ~9% overshoot against slow-spatial's ~2%",
    },
    pulse: {
      control: 'boolean',
      description: 'The scale pulse measured in the spec video',
    },
    pulseScale: {
      control: { type: 'range', min: 1, max: 1.15, step: 0.005 },
      description: 'The pulse peak, ~27% into the tick; the video reads +2…6%',
    },
    morph: {
      control: 'boolean',
      description: 'Shape morph, one shape per tick. Off also stops the pulse',
    },
    turn: {
      control: 'boolean',
      description: '+90° per tick, on the same curve',
    },
    rotation: { control: 'boolean', description: '360° per 4666 ms, linear' },
    rate: { control: { type: 'range', min: 0.05, max: 1, step: 0.05 } },
    paused: { control: 'boolean' },
    timeMs: {
      control: { type: 'range', min: 0, max: CYCLE_MS, step: 10 },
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
  render: (args) => (
    <div style={STAGE}>
      <Indicator {...args} />
      <Indicator {...args} size={48} />
    </div>
  ),
};

export const Shapes: StoryObj = {
  render: () => {
    const sequence = SHAPE_NAMES.slice(0, 7);
    const scale = scaleFactor(sequence);
    return (
      <div style={STAGE}>
        {sequence.map((name, i) => (
          <figure
            key={name}
            style={{
              margin: 0,
              display: 'grid',
              justifyItems: 'center',
              gap: 8,
            }}
          >
            <div
              style={{
                inlineSize: 72,
                blockSize: 72,
                background: 'var(--md-sys-color-primary)',
                clipPath: toPolygon(shapePoints(name, scale)),
              }}
            />
            <figcaption>
              {i + 1}. {name}
            </figcaption>
          </figure>
        ))}
      </div>
    );
  },
};

/*
 * The overlay: the spec video's uncontained indicator, thresholded into a mask,
 * under the prototype. The video drives the time; the prototype's animations are
 * paused and set to the video's time each frame. The video stays in the browser:
 * it is picked with a file input and never enters the repository.
 *
 * Defaults are fitted on the video's rest frames, late in six ticks, with the
 * tick at 4666 ms / 7 (`probes/checks/fit-overlay.ts`): clockwise, the box 273
 * video pixels, the rotation -81.5° from the prototype's, mean IoU 0.96, with
 * the first tick at 100 ms. A sweep of early-tick frames with fast-spatial's
 * curve (`probes/checks/sweep.mjs`) moved the first tick to 80 ms, and the
 * rotation by 360° × -20 / 4666 to keep the rest frames aligned.
 */
const VIDEO = { cx: 754.5, cy: 239.5, background: [247, 242, 249] } as const;
// 28 video ticks, 4 rotations: every layer's period divides it, so adding it
// keeps the prototype's time positive without changing its frame.
const LOOP_MS = 4 * 4666;

let pickedVideo: string | undefined;

type OverlayArgs = Readonly<{
  size: number;
  mode: 'colors' | 'difference';
  tick: Tick;
  curve: Curve;
  pulse: boolean;
  pulseScale: number;
  videoOpacity: number;
  prototypeOpacity: number;
  offsetMs: number;
  rotationDeg: number;
  boxPx: number;
  dx: number;
  dy: number;
  rate: number;
  paused: boolean;
  timeMs: number;
}>;

function OverlayDemo(args: OverlayArgs): JSX.Element {
  const [url, setUrl] = useState(pickedVideo);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const prototype = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLOutputElement>(null);
  const latest = useRef(args);
  latest.current = args;

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.playbackRate = args.rate;
    if (args.paused) {
      v.pause();
      v.currentTime = args.timeMs / 1000;
    } else {
      void v.play();
    }
  }, [url, args.rate, args.paused, args.timeMs]);

  useEffect(() => {
    let frame = 0;
    const draw = (): void => {
      frame = requestAnimationFrame(draw);
      const v = video.current;
      const c = canvas.current;
      const a = latest.current;
      if (!v || !c || v.readyState < 2) return;
      const n = c.width;
      const g = c.getContext('2d', { willReadFrequently: true })!;
      g.clearRect(0, 0, n, n);
      g.drawImage(
        v,
        VIDEO.cx + a.dx - a.boxPx / 2,
        VIDEO.cy + a.dy - a.boxPx / 2,
        a.boxPx,
        a.boxPx,
        0,
        0,
        n,
        n,
      );
      const image = g.getImageData(0, 0, n, n);
      const d = image.data;
      const [r, gr, b] =
        a.mode === 'difference' ? [255, 255, 255] : [0, 140, 255];
      for (let i = 0; i < d.length; i += 4) {
        const on =
          Math.abs(d[i]! - VIDEO.background[0]) +
            Math.abs(d[i + 1]! - VIDEO.background[1]) +
            Math.abs(d[i + 2]! - VIDEO.background[2]) >
          120;
        d[i] = r;
        d[i + 1] = gr;
        d[i + 2] = b;
        d[i + 3] = on ? 255 : 0;
      }
      g.putImageData(image, 0, 0);

      const t = v.currentTime * 1000 - a.offsetMs;
      for (const animation of prototype.current?.getAnimations({
        subtree: true,
      }) ?? []) {
        animation.pause();
        animation.currentTime = t + LOOP_MS;
      }
      if (readout.current) {
        const tick = a.tick === 'video' ? 4666 / 7 : 650;
        const index = Math.floor(t / tick);
        readout.current.value = `video ${Math.round(v.currentTime * 1000)} ms · tick ${index} (${SHAPE_NAMES[((index % 7) + 7) % 7]} → ${SHAPE_NAMES[(((index + 1) % 7) + 7) % 7]}) · ${Math.round(t - index * tick)} ms into it`;
      }
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, []);

  const difference = args.mode === 'difference';
  const layer: CSSProperties = { position: 'absolute', inset: 0 };
  return (
    <div
      style={{
        ...STAGE,
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 16,
      }}
    >
      <label>
        Spec video (stays in this browser):{' '}
        <input
          type="file"
          accept="video/*"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            if (pickedVideo) URL.revokeObjectURL(pickedVideo);
            pickedVideo = URL.createObjectURL(file);
            setUrl(pickedVideo);
          }}
        />
      </label>
      <video
        ref={video}
        src={url}
        muted
        loop
        playsInline
        style={{
          position: 'absolute',
          inlineSize: 1,
          blockSize: 1,
          opacity: 0,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'relative',
          inlineSize: args.size,
          blockSize: args.size,
          background: difference ? '#000' : '#fff',
          isolation: 'isolate',
          // The rotated layers' boxes reach past the stage's corners.
          overflow: 'clip',
          outline: '1px solid var(--md-sys-color-outline-variant)',
        }}
      >
        <canvas
          ref={canvas}
          width={args.size * 2}
          height={args.size * 2}
          style={{
            ...layer,
            inlineSize: '100%',
            blockSize: '100%',
            opacity: difference ? 1 : args.videoOpacity,
          }}
        />
        <div
          ref={prototype}
          style={{
            ...layer,
            rotate: `${args.rotationDeg}deg`,
            opacity: difference ? 1 : args.prototypeOpacity,
            mixBlendMode: difference ? 'difference' : 'multiply',
          }}
        >
          <Indicator
            size={args.size}
            contained={false}
            tick={args.tick}
            curve={args.curve}
            pulse={args.pulse ? args.pulseScale : null}
            color={difference ? '#fff' : '#ff2d55'}
          />
        </div>
      </div>
      <output ref={readout} style={{ fontVariantNumeric: 'tabular-nums' }} />
      <div>
        {difference
          ? 'White is where only one of them is drawn.'
          : 'Blue: the video. Red: the prototype. Dark: both.'}
      </div>
    </div>
  );
}

export const Overlay: StoryObj<OverlayArgs> = {
  args: {
    size: 400,
    mode: 'colors',
    tick: 'video',
    curve: 'fast-spatial',
    pulse: true,
    pulseScale: 1.04,
    videoOpacity: 0.6,
    prototypeOpacity: 0.6,
    offsetMs: 80,
    rotationDeg: -83,
    boxPx: 273,
    dx: 0,
    dy: 0,
    rate: 0.5,
    paused: false,
    timeMs: 0,
  },
  argTypes: {
    size: { control: { type: 'range', min: 160, max: 640, step: 16 } },
    mode: {
      control: 'inline-radio',
      options: ['colors', 'difference'],
      description:
        'colors: two translucent colours. difference: only the mismatch is white',
    },
    tick: { control: 'inline-radio', options: ['video', 'slow-spatial'] },
    curve: {
      control: 'inline-radio',
      options: ['fast-spatial', 'slow-spatial'],
    },
    pulse: { control: 'boolean' },
    pulseScale: { control: { type: 'range', min: 1, max: 1.15, step: 0.005 } },
    videoOpacity: {
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      description: 'In colors mode only',
    },
    prototypeOpacity: {
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      description: 'In colors mode only',
    },
    offsetMs: {
      control: { type: 'range', min: -200, max: 400, step: 1 },
      description: 'Video time of the prototype’s first tick',
    },
    rotationDeg: { control: { type: 'range', min: -180, max: 180, step: 0.5 } },
    boxPx: {
      control: { type: 'range', min: 240, max: 310, step: 0.5 },
      description: 'Video pixels per 48dp box',
    },
    dx: { control: { type: 'range', min: -10, max: 10, step: 0.5 } },
    dy: { control: { type: 'range', min: -10, max: 10, step: 0.5 } },
    rate: { control: { type: 'range', min: 0.05, max: 1, step: 0.05 } },
    paused: { control: 'boolean' },
    timeMs: {
      control: { type: 'range', min: 0, max: CYCLE_MS, step: 1000 / 60 },
      description: 'Video time while paused, by frame',
    },
  },
  render: (args) => <OverlayDemo {...args} />,
};
