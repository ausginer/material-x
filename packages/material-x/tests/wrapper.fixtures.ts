/**
 * A page's own element around a component: the page gives it content, and its
 * shadow tree has the component, whose slots it forwards.
 */
import { nextFrame } from './browser.ts';

/** Where a component's content is. A row expects the same of the two. */
export const CONTENT = [
  ['content of its own', false],
  ['content that a wrapper passes on', true],
] as const;

export type Mounted = Readonly<{
  /** The page's element, whose light tree the page changes. */
  wrapper: HTMLElement;
  /** The wrapper's shadow root, which can be closed. */
  root: ShadowRoot;
  /** The first element that matches, in the wrapper's light or shadow tree. */
  find: (<K extends keyof HTMLElementTagNameMap>(
    tag: K,
  ) => HTMLElementTagNameMap[K]) &
    ((selector: string) => HTMLElement);
  /** All of them, those of the light tree first. */
  findAll: (selector: string) => HTMLElement[];
}>;

/** A wrapper with `shadow` in its shadow tree and `light` as its content. */
export function createWrapper(
  shadow: string,
  light = '',
  mode: ShadowRootMode = 'open',
): Mounted {
  const wrapper = document.createElement('div');
  const root = wrapper.attachShadow({ mode });
  wrapper.innerHTML = light;
  document.body.append(wrapper);
  root.innerHTML = shadow;

  const findAll = (selector: string) => [
    ...wrapper.querySelectorAll<HTMLElement>(selector),
    ...root.querySelectorAll<HTMLElement>(selector),
  ];

  return {
    wrapper,
    root,
    findAll,
    find: (selector: string) => findAll(selector)[0] as any,
  };
}

/**
 * The component that `render` writes around its content, in a wrapper. Its
 * content is `content`, or with `forwarded` the `slots` through which the
 * wrapper passes `content` on.
 */
export async function mount(
  render: (content: string) => string,
  content: string,
  forwarded: boolean,
  slots = '<slot></slot>',
): Promise<Mounted> {
  const mounted = forwarded
    ? createWrapper(render(slots), content)
    : createWrapper(render(content));
  await nextFrame();

  return mounted;
}

/**
 * The component that `render` writes around `slots`, built in one task and
 * inserted in a later one into the shadow tree of a wrapper with `content`.
 */
export async function mountBuiltBefore(
  render: (content: string) => string,
  content: string,
  slots = '<slot></slot>',
): Promise<Mounted> {
  const place = document.createElement('div');
  place.innerHTML = render(slots);
  document.body.append(place);
  await nextFrame();

  const mounted = createWrapper('', content);
  mounted.wrapper.shadowRoot!.append(...place.childNodes);
  place.remove();
  await nextFrame();

  return mounted;
}
