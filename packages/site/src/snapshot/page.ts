/*
 * PROTOTYPE P2 of `repo:RD-143` (#570): the functions that the snapshot runs
 * in each built page, in Chromium. Playwright sends each function's source to
 * the page, so each one is self-contained: it reads nothing of this module but
 * its parameters, and declares its helpers inside.
 */

/** What `record` keeps while a page loads, on `window`. */
export type Recording = Readonly<{
  /** The text that each sheet was given, by `replaceSync` or `replace`. */
  texts: WeakMap<CSSStyleSheet, string>;
  /** The sheets whose rules a script changed after their text was given. */
  changed: WeakSet<CSSStyleSheet>;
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
  /** Open popovers, which `repo:RD-143` property 2 allows, for the report. */
  openPopovers: readonly string[];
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
  /** The sheets that can't be serialized, and why. */
  failures: readonly string[];
  /** Each root's sheets' text: host, given text and the CSSOM's text. */
  sheets: ReadonlyArray<
    Readonly<{ host: string; index: number; given: string; cssom: string }>
  >;
}>;

/**
 * Wraps the calls whose results a declarative root can't read back: a sheet's
 * given text, a change of its rules, `attachInternals` and
 * `CSS.registerProperty`. It runs before the page's scripts.
 */
export function record(name: string): void {
  const texts = new WeakMap<CSSStyleSheet, string>();
  const changed = new WeakSet<CSSStyleSheet>();
  const internals = new WeakMap<Element, ElementInternals>();
  const registered: PropertyDefinition[] = [];
  const sheet = CSSStyleSheet.prototype;
  // The engine's own methods, which each recording one calls.
  const native = {
    replaceSync: sheet.replaceSync,
    replace: sheet.replace,
    insertRule: sheet.insertRule,
    deleteRule: sheet.deleteRule,
    attachInternals: HTMLElement.prototype.attachInternals,
  };

  sheet.replaceSync = function replaceSync(this: CSSStyleSheet, text: string) {
    texts.set(this, text);
    changed.delete(this);
    native.replaceSync.call(this, text);
  };
  sheet.replace = function replace(this: CSSStyleSheet, text: string) {
    texts.set(this, text);
    changed.delete(this);
    return native.replace.call(this, text);
  };
  sheet.insertRule = function insertRule(this: CSSStyleSheet, rule, index) {
    changed.add(this);
    return native.insertRule.call(this, rule, index);
  };
  sheet.deleteRule = function deleteRule(this: CSSStyleSheet, index) {
    changed.add(this);
    native.deleteRule.call(this, index);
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
    value: { texts, changed, internals, registered },
  });
}

/**
 * Waits, at most `bound` ms, for every element to be defined, the fonts to
 * load and the animations to end, and reports what is still not at rest. It
 * presses, focuses, scrolls and opens nothing.
 */
export async function checkRest(bound: number): Promise<Unrest> {
  const describe = (element: Element): string => {
    const id = element.id ? `#${element.id}` : '';
    const classes = [...element.classList].map((name) => `.${name}`).join('');
    return `${element.localName}${id}${classes}`;
  };
  const all = (): Element[] => {
    const found: Element[] = [];
    const walk = (root: Document | ShadowRoot) => {
      for (const element of root.querySelectorAll('*')) {
        found.push(element);
        if (element.shadowRoot) {
          walk(element.shadowRoot);
        }
      }
    };
    walk(document);
    return found;
  };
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

  const isRunning = (animation: Animation) =>
    animation.playState === 'running' || animation.pending;

  while (
    document.getAnimations().some(isRunning) &&
    performance.now() < deadline
  ) {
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
    runningAnimations: document
      .getAnimations()
      .filter(isRunning)
      .map((animation) => {
        const target = (animation.effect as KeyframeEffect | null)?.target;
        return `${target ? describe(target) : '?'}: ${animation.constructor.name}`;
      }),
    scrolled: scrollX !== 0 || scrollY !== 0,
    openPopovers: all()
      .filter((element) => element.matches(':popover-open'))
      .map((element) => {
        const root = element.getRootNode();
        return root instanceof ShadowRoot
          ? `${describe(root.host)} > ${describe(element)}`
          : describe(element);
      }),
  };
}

/**
 * Compares the page's light DOM with `html` parsed, and returns each attribute
 * and node that a script added, removed or changed.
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

  const compare = (live: Element, written: Element, path: string) => {
    for (const { name, value } of live.attributes) {
      const before = written.getAttribute(name);
      if (before === null) {
        changes.push({ path, change: `added ${name}="${value}"` });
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
 * Each root's sheets are `<style>`s at its start, with `:state(x)` read as
 * `[marker~="x"]`, and each element's states are its marker. It changes the
 * running page, which the snapshot then closes.
 */
export function serialize([name, marker]: readonly [
  name: string,
  marker: string,
]): Serialization {
  const { texts, changed, internals, registered } = (
    window as unknown as Record<string, Recording>
  )[name]!;
  const failures: string[] = [];
  const sheets: Array<{
    host: string;
    index: number;
    given: string;
    cssom: string;
  }> = [];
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

  for (const root of roots) {
    const styles = root.adoptedStyleSheets.flatMap((sheet, index) => {
      const given = texts.get(sheet);
      const cssom = [...sheet.cssRules].map((rule) => rule.cssText).join('\n');

      // A constructed sheet that was never given a text is empty, and adds
      // nothing to the root.
      if (given === undefined && sheet.cssRules.length === 0) {
        return [];
      }

      if (given === undefined) {
        failures.push(
          `${describe(root.host)}: sheet ${index} has no given text; its CSSOM has ${sheet.cssRules.length} rules: ${cssom.slice(0, 120)}`,
        );
      } else if (changed.has(sheet)) {
        failures.push(
          `${describe(root.host)}: sheet ${index} was changed after its text`,
        );
      } else {
        sheets.push({ host: describe(root.host), index, given, cssom });
      }

      const style = document.createElement('style');
      style.textContent = readMarker(given ?? cssom);
      return [style];
    });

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

  return { elements: serialized, properties, failures, sheets };
}
