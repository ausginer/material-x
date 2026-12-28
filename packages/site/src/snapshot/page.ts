/*
 * The functions that the snapshot runs in each built page, in Chromium
 * (`repo:RD-143` property 2). Playwright sends each function's source to
 * the page, so each one is self-contained: it reads nothing of this module but
 * its parameters, and declares its helpers inside.
 */

/** What `record` keeps while a page loads, on `window`. */
export type Recording = Readonly<{
  /** The text that each sheet was given, by `replaceSync` or `replace`. */
  texts: WeakMap<CSSStyleSheet, string>;
  /** Each element's `ElementInternals`, for its custom states. */
  internals: WeakMap<Element, ElementInternals>;
  /** Each `CSS.registerProperty` call's definition, in order. */
  registered: PropertyDefinition[];
}>;

export const RECORDING = '__mxSnapshot';

/** The marker attribute that carries an element's custom states. */
export const MARKER = 'data-snapshot-state';

/** A difference between the running page and the page that the build wrote. */
export type Change = Readonly<{ path: string; change: string }>;

/** What `checkRest` finds that keeps the page from its rest state. */
export type Unrest = Readonly<{
  undefinedElements: readonly string[];
  focused: string | null;
  runningAnimations: readonly string[];
  scrolled: boolean;
}>;

/** One element of the page's light DOM that the snapshot writes on. */
export type Serialized = Readonly<{
  /** The element's index in the document's elements, in tree order. */
  index: number;
  localName: string;
  /** The declarative root, a `<template shadowrootmode="open">`. */
  template: string | null;
  /** The marker's value: the element's custom states. */
  states: string | null;
}>;

export type Serialization = Readonly<{
  elements: readonly Serialized[];
  /** The `@property` rules, for the document's head. */
  properties: string;
  /** The text that each sheet of the document was given, in their order. */
  sheets: readonly string[];
  /** The sheets that can't be serialized, and why. */
  failures: readonly string[];
}>;

/**
 * Wraps the calls whose results a declarative root can't read back: a sheet's
 * given text, `attachInternals` and `CSS.registerProperty`. It runs before the
 * page's scripts.
 */
export function record(name: string): void {
  const texts = new WeakMap<CSSStyleSheet, string>();
  const internals = new WeakMap<Element, ElementInternals>();
  const registered: PropertyDefinition[] = [];
  const sheet = CSSStyleSheet.prototype;
  // The engine's own methods, which each recording one calls with the
  // receiver that the page called it on.
  const native = {
    // oxlint-disable-next-line typescript/unbound-method -- called with `.call(this, …)`
    replaceSync: sheet.replaceSync,
    // oxlint-disable-next-line typescript/unbound-method -- called with `.call(this, …)`
    replace: sheet.replace,
    // oxlint-disable-next-line typescript/unbound-method -- called with `.call(this)`
    attachInternals: HTMLElement.prototype.attachInternals,
  };

  sheet.replaceSync = function replaceSync(this: CSSStyleSheet, text: string) {
    texts.set(this, text);
    native.replaceSync.call(this, text);
  };
  sheet.replace = function replace(this: CSSStyleSheet, text: string) {
    texts.set(this, text);
    return native.replace.call(this, text);
  };

  HTMLElement.prototype.attachInternals = function attachInternals(
    this: HTMLElement,
  ) {
    const value = native.attachInternals.call(this);
    internals.set(this, value);
    return value;
  };

  const { registerProperty } = CSS;
  CSS.registerProperty = (definition) => {
    registered.push({ ...definition });
    registerProperty.call(CSS, definition);
  };

  Object.defineProperty(window, name, {
    value: { texts, internals, registered },
  });
}

/**
 * Waits, at most `bound` ms, for every element to be defined, the fonts to
 * load and the animations of the document and of every shadow root to end,
 * but a sheet's infinite ones and those on a scroll timeline, and reports what is still not at rest. It
 * presses, focuses, scrolls and opens nothing.
 */
export async function checkRest(bound: number): Promise<Unrest> {
  const describe = (element: Element): string => {
    const id = element.id ? `#${element.id}` : '';
    const classes = [...element.classList].map((name) => `.${name}`).join('');
    return `${element.localName}${id}${classes}`;
  };
  const roots = (): Array<Document | ShadowRoot> => {
    const found: Array<Document | ShadowRoot> = [document];

    for (const root of found) {
      for (const element of root.querySelectorAll('*')) {
        if (element.shadowRoot) {
          found.push(element.shadowRoot);
        }
      }
    }

    return found;
  };
  const all = (): Element[] =>
    roots().flatMap((root) => [...root.querySelectorAll('*')]);
  // `document.getAnimations()` lists none of a shadow root's nodes.
  const animations = (): Animation[] =>
    roots().flatMap((root) => root.getAnimations());
  const isUndefined = (element: Element) =>
    element.localName.includes('-') && !element.matches(':defined');
  const frame = () =>
    new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });
  const deadline = performance.now() + bound;

  while (all().some(isUndefined) && performance.now() < deadline) {
    // oxlint-disable-next-line no-await-in-loop -- each frame reads again
    await frame();
  }

  await Promise.race([
    document.fonts.ready,
    new Promise((resolve) => {
      setTimeout(resolve, Math.max(deadline - performance.now(), 0));
    }),
  ]);

  // A CSS animation that a sheet declares and that never ends, such as a
  // loading indicator's, is the page's steady state (`repo:RD-175` property
  // 1). A script's animation, an infinite one included, holds off rest. One on
  // a scroll timeline never ends, and its progress is the scroll position,
  // which rest fixes (`repo:RD-256`). A `ViewTimeline` is a `ScrollTimeline`.
  const isRunning = (animation: Animation) =>
    (animation.playState === 'running' || animation.pending) &&
    !(animation.timeline instanceof ScrollTimeline) &&
    !(
      animation instanceof CSSAnimation &&
      animation.effect?.getComputedTiming().iterations === Infinity
    );

  while (animations().some(isRunning) && performance.now() < deadline) {
    // oxlint-disable-next-line no-await-in-loop -- each frame reads again
    await frame();
  }

  await frame();
  await frame();

  let active: Element | null = document.activeElement;

  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }

  return {
    undefinedElements: all().filter(isUndefined).map(describe),
    focused: active && active !== document.body ? describe(active) : null,
    runningAnimations: animations()
      .filter(isRunning)
      .map((animation) => {
        const target = (animation.effect as KeyframeEffect | null)?.target;
        return `${target ? describe(target) : '?'}: ${animation.constructor.name}`;
      }),
    scrolled: scrollX !== 0 || scrollY !== 0,
  };
}

/**
 * Compares the page's light DOM with `html` parsed, and returns each attribute
 * and node that a script added, removed or changed. The empty attribute that
 * the platform writes for an ARIA element reference, such as a tooltip's
 * `ariaDescribedByElements` on its anchor, is no change (`repo:RD-181`), and
 * neither is the `data-mx-described` that the tooltip sets with it
 * (`repo:RD-249`): the element that sets the reference sets both again when it
 * upgrades.
 */
export function findChanges(html: string): Change[] {
  const changes: Change[] = [];
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  const describe = (element: Element): string => {
    const id = element.id ? `#${element.id}` : '';
    const classes = [...element.classList].map((name) => `.${name}`).join('');
    return `${element.localName}${id}${classes}`;
  };
  const nodeName = (node: Node) =>
    node instanceof Element ? describe(node) : node.nodeName;
  const references: Readonly<
    Record<string, (element: Element) => Element | readonly Element[] | null>
  > = {
    'aria-activedescendant': (element) => element.ariaActiveDescendantElement,
    'aria-controls': (element) => element.ariaControlsElements,
    'aria-describedby': (element) => element.ariaDescribedByElements,
    'aria-details': (element) => element.ariaDetailsElements,
    'aria-errormessage': (element) => element.ariaErrorMessageElements,
    'aria-flowto': (element) => element.ariaFlowToElements,
    'aria-labelledby': (element) => element.ariaLabelledByElements,
    'aria-owns': (element) => element.ariaOwnsElements,
    'data-mx-described': (element) => element.ariaDescribedByElements,
  };
  const isReference = (element: Element, name: string) =>
    [references[name]?.(element) ?? []].flat().length > 0;

  const compare = (live: Element, written: Element, path: string) => {
    for (const { name, value } of live.attributes) {
      const before = written.getAttribute(name);
      if (before === null) {
        if (value !== '' || !isReference(live, name)) {
          changes.push({ path, change: `added ${name}="${value}"` });
        }
      } else if (before !== value) {
        changes.push({
          path,
          change: `changed ${name} from "${before}" to "${value}"`,
        });
      }
    }

    for (const { name, value } of written.attributes) {
      if (!live.hasAttribute(name)) {
        changes.push({ path, change: `removed ${name}="${value}"` });
      }
    }

    const liveNodes = [...live.childNodes];
    const writtenNodes = [...written.childNodes];
    const isSame =
      liveNodes.length === writtenNodes.length &&
      liveNodes.every(
        (node, index) =>
          node.nodeType === writtenNodes[index]!.nodeType &&
          node.nodeName === writtenNodes[index]!.nodeName,
      );

    if (!isSame) {
      changes.push({
        path,
        change: `children [${writtenNodes.map(nodeName).join(', ')}] became [${liveNodes.map(nodeName).join(', ')}]`,
      });
      return;
    }

    liveNodes.forEach((node, index) => {
      const before = writtenNodes[index]!;

      if (node instanceof Element) {
        compare(node, before as Element, `${path} > ${describe(node)}`);
      } else if (node.nodeValue !== before.nodeValue) {
        changes.push({
          path,
          change: `text "${before.nodeValue}" became "${node.nodeValue}"`,
        });
      }
    });
  };

  compare(document.documentElement, parsed.documentElement, 'html');

  return changes;
}

/**
 * Serializes every open shadow root of the page: each root of the light DOM
 * as a declarative root for its host's start tag, each nested one inside it.
 * Each root's sheets are `<style>`s before its own nodes, in adoption order,
 * with `:state(x)` read as `[marker~="x"]`, and each element's states are its
 * marker. A link that a container took out of the tab order is a tab stop
 * (`repo:RD-213`). The document's adopted sheets are given texts too, for its
 * head (`repo:RD-185`). It changes the running page, which the snapshot then
 * closes.
 */
export function serialize([name, marker]: readonly [
  name: string,
  marker: string,
]): Serialization {
  const { texts, internals, registered } = (
    window as unknown as Record<string, Recording>
  )[name]!;
  const failures: string[] = [];
  const describe = (element: Element): string => {
    const id = element.id ? `#${element.id}` : '';
    return `${element.localName}${id}`;
  };
  const elements: Element[] = [];
  const roots: ShadowRoot[] = [];
  const walk = (root: Document | ShadowRoot) => {
    for (const element of root.querySelectorAll('*')) {
      elements.push(element);
      if (element.shadowRoot) {
        roots.push(element.shadowRoot);
        walk(element.shadowRoot);
      }
    }
  };

  walk(document);

  for (const element of elements) {
    if (element.hasAttribute(marker)) {
      failures.push(`${describe(element)} already has ${marker}`);
    }
  }

  const readMarker = (text: string) =>
    text.replaceAll(/:state\(([^)]+)\)/gu, `[${marker}~="$1"]`);
  const rulesOf = (sheet: CSSStyleSheet) =>
    [...sheet.cssRules].map((rule) => rule.cssText).join('\n');

  /** The text that each sheet of `owner` was given, in their order. */
  const readGivenTexts = (
    owner: string,
    sheets: readonly CSSStyleSheet[],
  ): string[] =>
    sheets.flatMap((sheet, index) => {
      const given = texts.get(sheet);

      // A constructed sheet that was never given a text is empty, and adds
      // nothing to its owner.
      if (given === undefined && sheet.cssRules.length === 0) {
        return [];
      }

      if (given === undefined) {
        failures.push(
          `${owner}: sheet ${index} has no given text, and ${sheet.cssRules.length} rules`,
        );
        return [];
      }

      // The rules that the given text parses to in this page, against the
      // sheet's rules now: a script that changed the sheet by any path, a
      // rule's declarations included, makes them differ.
      const parsed = new CSSStyleSheet();
      parsed.replaceSync(given);

      if (rulesOf(parsed) !== rulesOf(sheet)) {
        failures.push(`${owner}: sheet ${index} differs from its given text`);
      }

      return [given];
    });

  for (const root of roots) {
    const styles = readGivenTexts(
      describe(root.host),
      root.adoptedStyleSheets,
    ).map((given) => {
      const style = document.createElement('style');
      style.textContent = readMarker(given);
      return style;
    });

    // The container's arrow keys reach its other links, and they need its
    // script. Once upgraded, the container sets its one tab stop again.
    for (const link of root.querySelectorAll('a[href][tabindex="-1"]')) {
      link.removeAttribute('tabindex');
    }

    // First, so that the parser puts each node of the root after every style
    // of the root, and no frame draws a node without them.
    root.prepend(...styles);
  }

  const statesOf = (element: Element): string | null => {
    const states = internals.get(element)?.states;
    return states && states.size > 0 ? [...states].join(' ') : null;
  };

  // A nested element's marker is in its root's serialization.
  for (const element of elements) {
    const states = statesOf(element);
    if (states && element.getRootNode() !== document) {
      element.setAttribute(marker, states);
    }
  }

  const serialized: Serialized[] = [];

  [...document.querySelectorAll('*')].forEach((element, index) => {
    const root = element.shadowRoot;
    const states = statesOf(element);

    if (!root && !states) {
      return;
    }

    let template: string | null = null;

    if (root) {
      const options = [
        root.delegatesFocus ? ' shadowrootdelegatesfocus' : '',
        root.clonable ? ' shadowrootclonable' : '',
      ].join('');
      template = `<template shadowrootmode="open"${options}>${root.getHTML({ shadowRoots: roots })}</template>`;
    }

    serialized.push({
      index,
      localName: element.localName,
      template,
      states,
    });
  });

  const seen = new Set<string>();
  const properties = registered
    .filter(({ name: property }) => !seen.has(property) && seen.add(property))
    .map(
      ({ name: property, syntax = '*', inherits, initialValue }) =>
        `@property ${property}{syntax:${JSON.stringify(syntax)};inherits:${inherits}${initialValue === undefined ? '' : `;initial-value:${initialValue}`}}`,
    )
    .join('');

  const sheets = readGivenTexts('document', document.adoptedStyleSheets);

  return { elements: serialized, properties, sheets, failures };
}
