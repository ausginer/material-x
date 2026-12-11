/**
 * Writes the reduced-motion multiplier into each duration and delay that
 * animates motion (`repo:RD-148` properties 2 to 4).
 *
 * The document sheet sets the multiplier to `0` on the document's root under
 * `prefers-reduced-motion: reduce`, and nothing sets it otherwise, so its
 * fallback, 1, leaves every duration as written:
 *
 * ```css
 * transition: scale var(--d) ease, color var(--d) ease;
 * ```
 *
 * becomes:
 *
 * ```css
 * transition: scale calc(var(--d) * var(--_motion, 1)) ease, color var(--d) ease;
 * ```
 *
 * The animated property decides the class. Colour, opacity and the properties
 * that keep an element present keep their time, and every other property is
 * motion. An animation is motion unless every property that its `@keyframes`
 * set keeps its time, and an `infinite` one is left alone: its reduced motion
 * is its component's.
 *
 * Within a rule, durations meet properties after the rule's own cascade, so a
 * `transition-property` after a shorthand decides. Where one duration covers
 * properties of both classes, it is written once for each property. A shorthand
 * whose durations can't stay inside it, because they are parsed times or cover
 * both classes, is followed by the duration and delay longhands that carry the
 * multiplier.
 *
 * In a `var()`-bearing segment, by the package's convention, the first `var()`,
 * time or `calc()` is the duration and a second time or `calc()` is the delay.
 * What the visitor can't classify fails the build, naming the file and the
 * declaration, and so does a rule that names what it animates and sets no
 * duration, which takes another rule's (#651).
 */

import type {
  AnimationIterationCount,
  AnimationName,
  CustomAtRules,
  Declaration,
  DeclarationBlock,
  PropertyId,
  Rule,
  Time,
  TokenOrValue,
  Visitor,
} from 'lightningcss';
import type { PropList } from '../utils.ts';

/** The multiplier's source name. The document sheet's rule sets it. */
export const MOTION_MULTIPLIER = '--_motion';

/** The properties whose time is kept: colour, opacity and presence. */
const KEEPS_TIME = new Set([
  'opacity',
  'color',
  'fill',
  'stroke',
  'display',
  'overlay',
  'visibility',
  'content-visibility',
]);

const CUSTOM_PROPERTY_REGEXP = /--[\w-]+/gu;

const EASING_KEYWORDS = new Set([
  'linear',
  'ease',
  'ease-in',
  'ease-out',
  'ease-in-out',
  'step-start',
  'step-end',
]);

const EASING_FUNCTIONS = new Set(['linear', 'cubic-bezier', 'steps']);

/** The keywords of an `animation` segment other than its name. */
const ANIMATION_KEYWORDS = new Set([
  ...EASING_KEYWORDS,
  'infinite',
  'normal',
  'reverse',
  'alternate',
  'alternate-reverse',
  'none',
  'forwards',
  'backwards',
  'both',
  'running',
  'paused',
  'auto',
]);

const SPACE: TokenOrValue = {
  type: 'token',
  value: { type: 'white-space', value: ' ' },
};
const COMMA: TokenOrValue = { type: 'token', value: { type: 'comma' } };
const ZERO: TokenOrValue = {
  type: 'time',
  value: { type: 'seconds', value: 0 },
};

type Kind = 'transition' | 'animation';

/** What a declaration gives the rule's lists. */
type Role = 'shorthand' | 'names' | 'durations' | 'delays' | 'iterations';

/** Whether a change of `property` is motion, by `RD-148` property 3. */
export function isMotion(property: string): boolean {
  return (
    property.startsWith('--') ||
    !(KEEPS_TIME.has(property) || property.endsWith('-color'))
  );
}

/**
 * What a list item animates: `true` for motion, `false` for what keeps its
 * time or is left alone, and a string for why it can't be classified.
 */
type Target = boolean | string;

/** A comma segment of a shorthand, as the rule's cascade needs it. */
type Segment = Readonly<{
  /** The property or the animation name, `undefined` when it names none. */
  name?: string;
  infinite: boolean;
  duration: TokenOrValue;
  delay: TokenOrValue;
  /** Where `duration` and `delay` stand in an unparsed segment's tokens. */
  at?: Readonly<{ duration?: number; delay?: number }>;
}>;

/** A declaration that one of the two lists reads, read once. */
type Entry = Readonly<{
  kind: Kind;
  declaration: Declaration;
  /** The shorthand's segments. */
  segments?: readonly Segment[];
  /** `transition-property`'s properties, or `animation-name`'s names. */
  names?: ReadonlyArray<string | undefined>;
  /** `animation-iteration-count`'s, `true` where `infinite`. */
  infinite?: readonly boolean[];
  durations?: readonly TokenOrValue[];
  delays?: readonly TokenOrValue[];
  /** Why the declaration can't be read, if it can't. */
  unreadable?: string;
}>;

const time = (value: Time): TokenOrValue => ({ type: 'time', value });

function isZero(item: TokenOrValue): boolean {
  return item.type === 'time' && item.value.value === 0;
}

function isEasingFunction(item: TokenOrValue): boolean {
  return item.type === 'function' && EASING_FUNCTIONS.has(item.value.name);
}

/** A token that can stand for a time: a time, a `var()` or a `calc()`. */
function isTimeLike(item: TokenOrValue): boolean {
  return (
    item.type === 'time' ||
    item.type === 'var' ||
    (item.type === 'function' && !isEasingFunction(item))
  );
}

function ident(item: TokenOrValue): string | undefined {
  if (item.type === 'dashed-ident') {
    return item.value;
  }

  return item.type === 'token' && item.value.type === 'ident'
    ? item.value.value
    : undefined;
}

function isSpace(item: TokenOrValue): boolean {
  return item.type === 'token' && item.value.type === 'white-space';
}

/** Splits tokens at their top-level commas. */
function split(tokens: readonly TokenOrValue[]): TokenOrValue[][] {
  const segments: TokenOrValue[][] = [[]];

  for (const item of tokens) {
    if (item.type === 'token' && item.value.type === 'comma') {
      segments.push([]);
    } else {
      segments.at(-1)!.push(item);
    }
  }

  return segments;
}

function join(items: readonly TokenOrValue[]): TokenOrValue[] {
  return items.flatMap((item, index) => (index === 0 ? [item] : [COMMA, item]));
}

function propertyName(id: PropertyId): string {
  return id.property;
}

function animationName(name: AnimationName): string | undefined {
  return name.type === 'none' ? 'none' : name.value;
}

function isInfinite(count: AnimationIterationCount): boolean {
  return count.type === 'infinite';
}

/** A short text of one token, for an error. */
function printToken(item: TokenOrValue): string {
  if (item.type === 'var') {
    return `var(${item.value.name.ident})`;
  }

  if (item.type === 'dashed-ident') {
    return item.value;
  }

  if (item.type === 'time') {
    return `${item.value.value}${item.value.type === 'seconds' ? 's' : 'ms'}`;
  }

  if (item.type === 'function') {
    return `${item.value.name}(${print(item.value.arguments)})`;
  }

  if (item.type !== 'token') {
    return item.type;
  }

  if (item.value.type === 'comma') {
    return ',';
  }

  return 'value' in item.value ? String(item.value.value) : '';
}

/** A short text of tokens, for an error. */
function print(tokens: readonly TokenOrValue[]): string {
  return tokens.map(printToken).join('');
}

/** Reads one unparsed shorthand segment. */
function readSegment(kind: Kind, tokens: readonly TokenOrValue[]): Segment {
  let name: string | undefined;
  let duration: number | undefined;
  let delay: number | undefined;
  let infinite = false;

  for (const [index, item] of tokens.entries()) {
    const word = ident(item);

    if (word === 'infinite') {
      infinite = true;
    } else if (
      word !== undefined &&
      name === undefined &&
      !(kind === 'animation' ? ANIMATION_KEYWORDS : EASING_KEYWORDS).has(
        word,
      ) &&
      word !== 'allow-discrete' &&
      word !== 'normal'
    ) {
      name = word;
    } else if (
      kind === 'animation' &&
      name === undefined &&
      item.type === 'token' &&
      item.value.type === 'string'
    ) {
      name = item.value.value;
    } else if (duration === undefined && isTimeLike(item)) {
      duration = index;
    } else if (
      duration !== undefined &&
      delay === undefined &&
      item.type !== 'var' &&
      isTimeLike(item)
    ) {
      delay = index;
    }
  }

  return {
    name,
    infinite,
    duration: duration === undefined ? ZERO : tokens[duration]!,
    delay: delay === undefined ? ZERO : tokens[delay]!,
    at: { duration, delay },
  };
}

/** What each declaration that the two lists depend on gives them. */
const ROLES: ReadonlyMap<string, readonly [Kind, Role]> = new Map([
  ['transition', ['transition', 'shorthand']],
  ['transition-property', ['transition', 'names']],
  ['transition-duration', ['transition', 'durations']],
  ['transition-delay', ['transition', 'delays']],
  ['animation', ['animation', 'shorthand']],
  ['animation-name', ['animation', 'names']],
  ['animation-duration', ['animation', 'durations']],
  ['animation-delay', ['animation', 'delays']],
  ['animation-iteration-count', ['animation', 'iterations']],
]);

/** Reads a declaration that the transition or animation lists depend on. */
function read(declaration: Declaration): Entry | undefined {
  const [kind, role] = ROLES.get(declaredProperty(declaration)) ?? [];

  if (!kind || !role) {
    return undefined;
  }

  return declaration.property === 'unparsed'
    ? readUnparsed(declaration, kind, role)
    : { kind, declaration, ...readParsed(declaration) };
}

/** A parsed declaration's lists. */
function readParsed(declaration: Declaration): Partial<Entry> {
  if (declaration.property === 'transition') {
    return {
      segments: declaration.value.map((item) => ({
        name: propertyName(item.property),
        infinite: false,
        duration: time(item.duration),
        delay: time(item.delay),
      })),
    };
  }

  if (declaration.property === 'animation') {
    return {
      segments: declaration.value.map((item) => ({
        name: animationName(item.name),
        infinite: isInfinite(item.iterationCount),
        duration: time(item.duration),
        delay: time(item.delay),
      })),
    };
  }

  if (declaration.property === 'transition-property') {
    return { names: declaration.value.map(propertyName) };
  }

  if (declaration.property === 'animation-name') {
    return { names: declaration.value.map(animationName) };
  }

  if (
    declaration.property === 'transition-duration' ||
    declaration.property === 'animation-duration'
  ) {
    return { durations: declaration.value.map(time) };
  }

  if (
    declaration.property === 'transition-delay' ||
    declaration.property === 'animation-delay'
  ) {
    return { delays: declaration.value.map(time) };
  }

  return declaration.property === 'animation-iteration-count'
    ? { infinite: declaration.value.map(isInfinite) }
    : {};
}

/** An unparsed declaration's lists, read from its tokens. */
function readUnparsed(
  declaration: Extract<Declaration, { property: 'unparsed' }>,
  kind: Kind,
  role: Role,
): Entry {
  const tokens = declaration.value.value;
  const items = split(tokens).map((segment) =>
    segment.filter((item) => !isSpace(item)),
  );

  if (role === 'shorthand') {
    const isOneVar = items.some(
      (segment) => segment.length === 1 && segment[0]!.type === 'var',
    );

    return {
      kind,
      declaration,
      segments: split(tokens).map((segment) => readSegment(kind, segment)),
      unreadable: isOneVar
        ? "a segment that is one var() can't tell its property from its duration"
        : undefined,
    };
  }

  if (role === 'names') {
    const names = items.map((segment) =>
      segment.length === 1 ? ident(segment[0]!) : undefined,
    );

    return {
      kind,
      declaration,
      names,
      unreadable: names.includes(undefined)
        ? `can't tell the ${kind === 'transition' ? 'properties' : 'animations'} from a var()`
        : undefined,
    };
  }

  if (role === 'iterations') {
    return {
      kind,
      declaration,
      infinite: items.map((segment) => ident(segment[0]!) === 'infinite'),
      unreadable: items.some((segment) => segment[0]!.type === 'var')
        ? "can't tell an iteration count from a var()"
        : undefined,
    };
  }

  const times = items.map((segment) => segment[0] ?? ZERO);

  return role === 'durations'
    ? { kind, declaration, durations: times }
    : { kind, declaration, delays: times };
}

/** The class of every property or animation name of the rule, in order. */
function classify(
  kind: Kind,
  names: ReadonlyArray<string | undefined>,
  infinite: readonly boolean[],
  keyframes: ReadonlyMap<string, boolean>,
): Target[] {
  return names.map((name, index) => {
    if (kind === 'transition') {
      if (name === undefined || name === 'all') {
        return "a transition of all can't be classified";
      }

      return name !== 'none' && isMotion(name);
    }

    if (name === undefined) {
      return "an animation that names no @keyframes can't be classified";
    }

    if (name === 'none' || infinite[index % infinite.length]) {
      return false;
    }

    return keyframes.get(name) ?? `the @keyframes ${name} aren't in the sheet`;
  });
}

/**
 * For each item of a time list of `length` items, the class of the targets
 * that it covers, as CSS repeats the list over the targets. `undefined` where
 * an item covers both classes.
 */
function match(
  length: number,
  targets: readonly Target[],
): Array<Target | undefined> {
  return Array.from({ length }, (_, at) => {
    const covered = targets.filter((_, index) => index % length === at);
    const reason = covered.find((target) => typeof target === 'string');

    if (reason !== undefined) {
      return reason;
    }

    return covered.every((target) => target === covered[0])
      ? (covered[0] ?? false)
      : undefined;
  });
}

function declaredProperty(declaration: Declaration): string {
  if (declaration.property === 'unparsed') {
    return declaration.value.propertyId.property;
  }

  return declaration.property === 'custom'
    ? declaration.value.name
    : declaration.property;
}

/** The rules that `rule` holds, where `@keyframes` can stand. */
function nestedRules(rule: Rule): readonly Rule[] {
  return rule.type === 'media' ||
    rule.type === 'supports' ||
    rule.type === 'container' ||
    rule.type === 'layer-block' ||
    rule.type === 'scope' ||
    rule.type === 'starting-style' ||
    rule.type === 'style'
    ? (rule.value.rules ?? [])
    : [];
}

/**
 * Removes each key whose value is `null` in `value`, such as a `var()`'s
 * `from` and `fallback`. Lightning CSS writes them when it hands a token to a
 * visitor, and fails to read them back.
 */
function dropNulls<T>(value: T): T {
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;

    for (const key of Object.keys(record)) {
      if (record[key] === null) {
        Reflect.deleteProperty(record, key);
      } else {
        dropNulls(record[key]);
      }
    }
  }

  return value;
}

/**
 * Creates the visitor for one sheet. `fileName` names the file in an error,
 * and `multiplier` is the multiplier's name in this build. `renamedProperties`
 * maps each private custom property's source name to the name that a
 * production build gives it, so that an error names the source name.
 */
export function createMotionVisitor(
  fileName: string,
  multiplier: string = MOTION_MULTIPLIER,
  renamedProperties?: PropList,
): Visitor<CustomAtRules> {
  const keyframes = new Map<string, boolean>();

  const multiply = (item: TokenOrValue): TokenOrValue =>
    isZero(item)
      ? item
      : {
          type: 'function',
          value: {
            name: 'calc',
            arguments: [
              item,
              SPACE,
              { type: 'token', value: { type: 'delim', value: '*' } },
              SPACE,
              {
                type: 'var',
                value: {
                  name: { ident: multiplier },
                  fallback: [
                    { type: 'token', value: { type: 'number', value: 1 } },
                  ],
                },
              },
            ],
          },
        };

  const fail = (entry: Entry, reason: string): never => {
    const { declaration } = entry;
    const property = declaredProperty(declaration);
    // A parsed declaration is written back from what was read of it.
    const value =
      declaration.property === 'unparsed'
        ? print(declaration.value.value)
        : (
            entry.segments?.map(
              ({ name, duration }) => `${name ?? ''} ${print([duration])}`,
            ) ??
            entry.names ??
            (entry.durations ?? entry.delays)?.map((item) => print([item])) ??
            (declaration.property === 'animation-iteration-count'
              ? declaration.value.map((count) =>
                  count.type === 'infinite' ? 'infinite' : String(count.value),
                )
              : [])
          ).join(', ');

    let text = `${property}: ${value}`;

    if (renamedProperties) {
      const sourceNames = new Map(
        Object.entries(renamedProperties).map(([name, renamed]) => [
          renamed,
          name,
        ]),
      );
      text = text.replace(
        CUSTOM_PROPERTY_REGEXP,
        (name) => sourceNames.get(name) ?? name,
      );
    }

    throw new Error(`${fileName}: ${reason}, in "${text}"`);
  };

  const longhand = (
    entry: Entry,
    role: 'duration' | 'delay',
    items: readonly TokenOrValue[],
  ): Declaration => ({
    property: 'unparsed',
    value: {
      propertyId: { property: `${entry.kind}-${role}` },
      value: join(items),
    },
  });

  /**
   * Multiplies a time list by its targets, or writes it once for each target
   * where an item covers both classes. `undefined` when nothing changes.
   */
  const scale = (
    entry: Entry,
    times: readonly TokenOrValue[],
    targets: readonly Target[] | string,
  ): TokenOrValue[] | undefined => {
    if (times.every(isZero)) {
      return undefined;
    }

    if (typeof targets === 'string') {
      return fail(entry, targets);
    }

    const items = match(times.length, targets);
    const isMixed = items.includes(undefined);
    const list = isMixed ? targets : items;
    const at = (index: number): TokenOrValue => times[index % times.length]!;

    for (const [index, target] of list.entries()) {
      if (typeof target === 'string' && !isZero(at(index))) {
        fail(entry, target);
      }
    }

    return isMixed || items.includes(true)
      ? list.map((target, index) =>
          target === true ? multiply(at(index)) : at(index),
        )
      : undefined;
  };

  /** Rewrites one shorthand, in place where its tokens allow, or with longhands. */
  const rewriteShorthand = (
    entry: Entry,
    targets: readonly Target[] | string,
  ): Declaration[] => {
    const segments = entry.segments!;
    const durations = scale(
      entry,
      segments.map((segment) => segment.duration),
      targets,
    );
    const delays = scale(
      entry,
      segments.map((segment) => segment.delay),
      targets,
    );

    if (!durations && !delays) {
      return [entry.declaration];
    }

    const { declaration } = entry;
    // A list per target can't stay in the segments, and a parsed time can't
    // hold the multiplier.
    const isInPlace =
      declaration.property === 'unparsed' &&
      (durations ?? segments).length === segments.length &&
      (delays ?? segments).length === segments.length;

    if (isInPlace) {
      const parts = split(declaration.value.value);

      for (const [index, segment] of segments.entries()) {
        if (durations && segment.at!.duration !== undefined) {
          parts[index]![segment.at!.duration] = durations[index]!;
        }

        if (delays && segment.at!.delay !== undefined) {
          parts[index]![segment.at!.delay] = delays[index]!;
        }
      }

      return [
        {
          property: 'unparsed',
          value: {
            ...declaration.value,
            value: parts.flatMap((part, index) =>
              index === 0 ? part : [COMMA, ...part],
            ),
          },
        },
      ];
    }

    return [
      declaration,
      ...(durations ? [longhand(entry, 'duration', durations)] : []),
      ...(delays ? [longhand(entry, 'delay', delays)] : []),
    ];
  };

  /** Rewrites a rule's declarations, and says whether any changed. */
  const rewriteBlock = (block: DeclarationBlock): boolean => {
    const all = [
      ...(block.declarations ?? []),
      ...(block.importantDeclarations ?? []),
    ];
    const entries = new Map<Declaration, Entry>();

    for (const declaration of all) {
      const entry = read(declaration);

      if (entry) {
        entries.set(declaration, entry);
      }
    }

    if (entries.size === 0) {
      return false;
    }

    // The rule's own cascade: the last declaration that sets a list wins, and
    // an important one comes after every other.
    const targets = new Map<Kind, Target[] | string>();

    for (const kind of ['transition', 'animation'] as const) {
      let names: ReadonlyArray<string | undefined> | undefined;
      let infinite: readonly boolean[] = [false];
      let unreadable: string | undefined;
      let hasDuration = false;
      // A declaration that names what the rule animates, with no duration of
      // the rule's own, takes the duration that another rule wins.
      let borrower: Entry | undefined;

      for (const entry of entries.values()) {
        if (entry.kind !== kind) {
          continue;
        }

        if (entry.segments) {
          names = entry.segments.map((segment) => segment.name);
          infinite = entry.segments.map((segment) => segment.infinite);
          ({ unreadable } = entry);
          hasDuration = true;
        } else if (entry.names) {
          ({ names, unreadable } = entry);

          if (entry.names.some((name) => name !== 'none')) {
            borrower ??= entry;
          }
        } else if (entry.infinite) {
          ({ infinite } = entry);
          unreadable = entry.unreadable ?? unreadable;
          borrower ??= entry;
        } else if (entry.durations) {
          hasDuration = true;
        }
      }

      if (borrower && !hasDuration) {
        fail(
          borrower,
          `a rule that names what it animates and sets no ${kind} duration takes another rule's duration`,
        );
      }

      targets.set(
        kind,
        unreadable ??
          (names
            ? classify(kind, names, infinite, keyframes)
            : `a rule that names no ${kind === 'transition' ? 'properties' : 'animations'} can't be classified`),
      );
    }

    const rewrite = (declaration: Declaration): Declaration[] => {
      const entry = entries.get(declaration);

      if (!entry) {
        return [declaration];
      }

      const target = targets.get(entry.kind)!;

      if (entry.segments) {
        return rewriteShorthand(entry, target);
      }

      const times = entry.durations ?? entry.delays;
      const scaled = times && scale(entry, times, target);

      return scaled
        ? [longhand(entry, entry.durations ? 'duration' : 'delay', scaled)]
        : [declaration];
    };

    let isChanged = false;
    const rewriteEach = (
      declarations?: Declaration[],
    ): Declaration[] | undefined =>
      declarations?.flatMap((declaration) => {
        const result = rewrite(declaration);
        isChanged ||= result.length !== 1 || result[0] !== declaration;
        return result;
      });

    block.declarations = rewriteEach(block.declarations);
    block.importantDeclarations = rewriteEach(block.importantDeclarations);
    return isChanged;
  };

  const collect = (rules: readonly Rule[]): void => {
    for (const rule of rules) {
      if (rule.type === 'keyframes') {
        // A keyframe's `animation-*` declarations, such as its easing, set no
        // property that the animation animates.
        const properties = rule.value.keyframes.flatMap(({ declarations }) =>
          [
            ...(declarations.declarations ?? []),
            ...(declarations.importantDeclarations ?? []),
          ]
            .map(declaredProperty)
            .filter((property) => !property.startsWith('animation-')),
        );

        keyframes.set(rule.value.name.value, properties.some(isMotion));
      } else {
        collect(nestedRules(rule));
      }
    }
  };

  return {
    StyleSheet(sheet) {
      collect(sheet.rules);
    },
    Rule: {
      style(rule) {
        // A rule returned unchanged would still go back through Lightning
        // CSS, which can't read the nulls of its own tokens.
        return rewriteBlock(rule.value.declarations)
          ? dropNulls(rule)
          : undefined;
      },
      // The declarations of a conditional rule nested in a style rule, such as
      // `@media` or `@starting-style`, form a rule of their own here, with its
      // own cascade.
      'nested-declarations'(rule) {
        return rewriteBlock(rule.value.declarations)
          ? dropNulls(rule)
          : undefined;
      },
    },
  };
}
