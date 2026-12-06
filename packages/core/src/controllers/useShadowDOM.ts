import type { ControlledElement } from '../element.ts';

/**
 * Attaches an open shadow root, adopts stylesheets, and clones template
 * content into the host.
 *
 * @remarks This helper is intended for constructor-time, single use on a host.
 * It accepts only `CSSStyleSheet` instances; packages that import styles in a
 * different shape should normalize them outside `@ydinjs/core`.
 *
 * @param host - Host element that should receive a shadow root.
 * @param templates - Templates whose contents should be cloned into the root.
 * @param styles - Stylesheets to adopt into the shadow root.
 * @param init - Additional shadow root init options.
 */
export function useShadowDOM(
  host: ControlledElement,
  templates: readonly HTMLTemplateElement[],
  styles: readonly CSSStyleSheet[],
  init?: Partial<ShadowRootInit>,
): ShadowRoot {
  // PROTOTYPE P1 of `repo:RD-143`: a declarative root's children go when the
  // root is attached again, and the focus with them. The focused element's
  // place in the tree, without the root's own style elements, is focused
  // again in the template's tree.
  const focused = host.shadowRoot && placeOf(host.shadowRoot);
  const root = host.attachShadow({ mode: 'open', ...init });
  root.adoptedStyleSheets = styles as CSSStyleSheet[];

  for (const template of templates) {
    root.append(template.content.cloneNode(true));
  }

  if (focused) {
    let target: Element | ShadowRoot | undefined = root;

    for (const index of focused) {
      target = target ? elementsOf(target)[index] : undefined;
    }

    // After the constructor, whose hooks make the element focusable: an
    // anchor takes the focus only once it has its `href`.
    queueMicrotask(() =>
      (target as HTMLElement | undefined)?.focus({ preventScroll: true }),
    );
  }

  return root;
}

function elementsOf(parent: Element | ShadowRoot): Element[] {
  return [...parent.children].filter(
    (child) => child.localName !== 'style' && child.localName !== 'link',
  );
}

/** The focused element's indices, from the root down, or `undefined`. */
function placeOf(root: ShadowRoot): number[] | undefined {
  const place: number[] = [];

  // A child of the root has no parent element.
  for (
    let element = root.activeElement;
    element;
    element = element.parentElement
  ) {
    place.unshift(elementsOf(element.parentElement ?? root).indexOf(element));
  }

  return place.length > 0 ? place : undefined;
}
