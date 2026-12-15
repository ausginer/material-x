/**
 * The probe of the Safari triage of #210. Each row logs what the engine does,
 * as a line that starts with PROBE, and asserts nothing. It runs from
 * packages/material-x/tests, as any browser row does: see the record's
 * "To run the probe again".
 */
import { afterEach, it } from 'vitest';
import { commands, page, server, userEvent } from 'vitest/browser';
import '../src/button/button.ts';
import '../src/dialog/dialog.ts';
import '../src/list/list-item.ts';
import '../src/list/list.ts';
import '../src/menu/menu-item.ts';
import '../src/menu/menu.ts';
import '../src/select/option.ts';
import '../src/select/select.ts';
import '../src/slider/slider.ts';
import '../src/switch/switch.ts';

const log = (name: string, value: unknown): void => {
  console.warn(`PROBE ${name}: ${JSON.stringify(value)}`);
};
const frame = async () =>
  await new Promise<void>((r) => {
    requestAnimationFrame(() => r());
  });
const wait = async (ms: number) =>
  await new Promise<void>((r) => {
    setTimeout(r, ms);
  });
const nameOf = (e: Element | null | undefined) =>
  e ? `${e.localName}${e.id ? `#${e.id}` : ''}` : null;
const deep = () => {
  let a = document.activeElement;
  const path = [nameOf(a)];
  while (a?.shadowRoot?.activeElement) {
    a = a.shadowRoot.activeElement;
    path.push(nameOf(a));
  }
  return path.join(' > ');
};
const center = (e: Element): readonly [number, number] => {
  const r = e.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
};
const press = async (e: Element) => {
  await commands.pointerPress(...center(e));
  await commands.pointerRelease();
  await frame();
};
const html = (text: string): HTMLElement => {
  const box = document.createElement('div');
  box.innerHTML = text;
  document.body.append(box);
  return box;
};
const attempt = async (run: () => unknown) => {
  const start = performance.now();
  try {
    const value = await run();
    return ['ok', value, Math.round(performance.now() - start)];
  } catch (error) {
    return [
      'threw',
      String(error).replaceAll(/\s+/gu, ' ').slice(0, 140),
      Math.round(performance.now() - start),
    ];
  }
};

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  for (const d of document.querySelectorAll('dialog')) {
    d.close();
  }
});

it('canvas', async () => {
  const read = (
    doc: Document,
    size: number,
    options?: CanvasRenderingContext2DSettings,
  ) => {
    const canvas = doc.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d', options)!;
    context.fillStyle = 'rgb(10, 200, 30)';
    context.fillRect(0, 0, size, size);
    return [...context.getImageData(0, 0, 1, 1).data];
  };
  for (const [name, doc] of [
    ['frame', document],
    ['top', window.top!.document],
  ] as const) {
    for (const size of [1, 300]) {
      log(
        `canvas ${name} ${size} default`,
        await attempt(() => read(doc, size)),
      );
      log(
        `canvas ${name} ${size} willReadFrequently`,
        await attempt(() => read(doc, size, { willReadFrequently: true })),
      );
    }
  }
  log(
    'canvas toDataURL',
    await attempt(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 10;
      canvas.height = 10;
      const context = canvas.getContext('2d')!;
      context.fillStyle = 'red';
      context.fillRect(0, 0, 10, 10);
      return canvas.toDataURL().length;
    }),
  );
  log(
    'canvas offscreen',
    await attempt(() => {
      const context = new OffscreenCanvas(2, 2).getContext('2d')!;
      context.fillStyle = 'rgb(10, 200, 30)';
      context.fillRect(0, 0, 2, 2);
      return [...context.getImageData(0, 0, 1, 1).data];
    }),
  );
  const box = html('<div style="width: 20px; height: 20px; background: rgb(10, 200, 30)"></div>');
  const shot = new Image();
  shot.src = `data:image/png;base64,${await page.screenshot({ element: box.firstElementChild!, save: false })}`;
  await shot.decode();
  for (const willReadFrequently of [false, true]) {
    log(
      `canvas of a screenshot, willReadFrequently ${willReadFrequently}`,
      await attempt(() => {
        const canvas = document.createElement('canvas');
        canvas.width = shot.width;
        canvas.height = shot.height;
        const context = canvas.getContext('2d', { willReadFrequently })!;
        context.drawImage(shot, 0, 0);
        return [shot.width, ...context.getImageData(5, 5, 1, 1).data];
      }),
    );
  }
  log(
    'webgl',
    await attempt(() => {
      const gl = document.createElement('canvas').getContext('webgl');
      return gl ? gl.getParameter(gl.RENDERER) : null;
    }),
  );
});

it('environment', async () => {
  const box = html(
    '<div id="s" style="overflow: scroll; width: 100px; height: 100px"></div><div id="h" popover="hint"></div>',
  );
  const s = box.querySelector<HTMLElement>('#s')!;
  log('environment', {
    agent: navigator.userAgent,
    scrollbar: s.offsetWidth - s.clientWidth,
    hint: box.querySelector<HTMLElement>('#h')!.popover,
    closedBy: 'closedBy' in HTMLDialogElement.prototype,
    CloseWatcher: 'CloseWatcher' in window,
    inner: [innerWidth, innerHeight],
    top: [window.top!.innerWidth, window.top!.innerHeight],
    page: [
      document.documentElement.scrollHeight,
      document.documentElement.clientHeight,
    ],
  });
});

it('focus of a press', async () => {
  const box = html(
    '<button id="button">Button</button> <a id="link" href="#x">Link</a> <input id="checkbox" type="checkbox"> <input id="stop" type="checkbox" tabindex="0"> <input id="range" type="range"> <label id="label">Label <input id="labelled" type="range"></label> <mx-switch id="switch" aria-label="S"></mx-switch> <mx-button id="mx-button">Button</mx-button> <mx-slider id="slider" style="inline-size: 200px"><span slot="label" id="slider-label">Label</span></mx-slider>',
  );
  await frame();
  const field = document.createElement('input');
  box.prepend(field);
  for (const selector of [
    '#button',
    '#link',
    '#checkbox',
    '#stop',
    '#range',
    '#label',
    '#switch',
    '#slider-label',
    '#slider',
  ]) {
    field.focus();
    const target = box.querySelector(selector)!;
    if (selector === '#label') {
      const r = target.getBoundingClientRect();
      await commands.pointerPress(r.left + 5, r.top + r.height / 2);
      await commands.pointerRelease();
    } else {
      await press(target);
    }
    log(`focus after a press on ${selector}`, deep());
  }
  field.focus();
  await press(
    box.querySelector('#mx-button')!.shadowRoot!.querySelector('button')!,
  );
  log('focus after a press on mx-button', deep());
});

it('driver click', async () => {
  const box = html(
    '<mx-button>A</mx-button> <div id="contents" style="display: contents"><button>B</button></div> <div style="position: relative; display: inline-block"><button id="under">C</button><span style="position: absolute; inset: 0"></span></div> <div id="two"><button>1</button><button id="second">2</button></div> <div id="host"></div>',
  );
  await frame();
  const root = box
    .querySelector('#host')!
    .attachShadow({ mode: 'open' });
  root.innerHTML = '<button>one</button><button>two</button>';
  for (const [name, element] of [
    ['mx-button host', box.querySelector('mx-button')!],
    ['a light display: contents', box.querySelector('#contents')!],
    ['a covered button', box.querySelector('#under')!],
    ['the second of two light buttons', box.querySelector('#second')!],
    ['the second of two shadow buttons', root.lastElementChild!],
  ] as const) {
    log(
      `driver click ${name}`,
      await attempt(async () => {
        await userEvent.click(element, { timeout: 3000 } as any);
      }),
    );
  }
  log('display of mx-button', getComputedStyle(box.querySelector('mx-button')!).display);
});

it('native drag', async () => {
  const box = html(
    '<a id="link" href="#x" style="display: inline-block; padding: 8px">Link text</a><br><div id="draggable" draggable="true" style="width: 80px; height: 30px; background: silver">drag</div>',
  );
  for (const selector of ['#link', '#draggable']) {
    const events: string[] = [];
    const controller = new AbortController();
    for (const type of [
      'pointerdown',
      'mousedown',
      'dragstart',
      'pointercancel',
      'pointerup',
      'dragend',
      'click',
    ]) {
      document.addEventListener(type, () => events.push(type), {
        capture: true,
        signal: controller.signal,
      });
    }
    let moves = 0;
    document.addEventListener('pointermove', () => (moves += 1), {
      capture: true,
      signal: controller.signal,
    });
    const [x, y] = center(box.querySelector(selector)!);
    await commands.pointerPress(x, y);
    for (const dy of [3, 8, 20, 60, 120]) {
      await commands.pointerMove(x, y + dy, 5);
      await wait(50);
    }
    const before = [...events];
    await commands.pointerRelease();
    await wait(50);
    controller.abort();
    log(`native drag of ${selector}`, { before, events, moves });
  }
});

it('text selection', async () => {
  const box = html(
    '<p id="p" style="font-size: 16px"><span>Some plain text of a paragraph</span></p><mx-list><mx-list-item id="item"><span>Some text of an item</span></mx-list-item></mx-list>',
  );
  await frame();
  for (const selector of ['#p', '#item']) {
    const rect = box
      .querySelector(`${selector} span`)!
      .getBoundingClientRect();
    const y = rect.top + rect.height / 2;
    for (const [distance, steps] of [
      [6, 3],
      [12, 3],
      [60, 10],
    ] as const) {
      getSelection()!.removeAllRanges();
      await commands.pointerPress(rect.left + 1, y);
      await commands.pointerMove(rect.left + 1 + distance, y, steps);
      await commands.pointerRelease();
      log(
        `selection in ${selector} over ${distance}px`,
        getSelection()!.toString(),
      );
    }
  }
});

it('keys', async () => {
  const box = html('<div tabindex="0" id="keys">keys</div>');
  const target = box.querySelector<HTMLElement>('#keys')!;
  const events: unknown[] = [];
  const controller = new AbortController();
  for (const type of ['keydown', 'keyup'] as const) {
    document.addEventListener(
      type,
      (e) => events.push([type, e.key, e.code, e.altKey]),
      { signal: controller.signal, capture: true },
    );
  }
  for (const keys of [
    '{Alt>}{ArrowDown}{/Alt}',
    '{Alt>}{ArrowUp}{/Alt}',
    '{Shift>}{ArrowDown}{/Shift}',
    '{ArrowDown}',
    '{Escape}',
    '{Alt>}{Tab}{/Alt}',
  ]) {
    target.focus();
    events.length = 0;
    await userEvent.keyboard(keys);
    await wait(50);
    log(`keys ${keys}`, [...events]);
  }
  controller.abort();
});

it('select keys', async () => {
  const box = html(
    '<mx-select value="b"><mx-option value="a">A</mx-option><mx-option value="b">B</mx-option></mx-select>',
  );
  await frame();
  const select = box.querySelector('mx-select')!;
  const menu = select.shadowRoot!.querySelector('[part=menu]')!;
  const isOpen = () => menu.matches(':popover-open');
  select.focus();
  await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
  log('select after Alt+ArrowDown', isOpen());
  select.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      altKey: true,
      bubbles: true,
      composed: true,
    }),
  );
  log('select after a synthetic Alt+ArrowDown', isOpen());
});

it('escape', async () => {
  const states: Record<string, unknown> = {};
  const native = html(
    '<dialog id="d1"><button id="b1" popovertarget="p1">Open</button><div id="p1" popover="auto"><button id="in">In</button></div></dialog>',
  );
  const d1 = native.querySelector<HTMLDialogElement>('#d1')!;
  const p1 = native.querySelector<HTMLElement>('#p1')!;
  const read = async (
    popover: HTMLElement,
    dialog: { open: boolean },
  ) => {
    await wait(100);
    return [popover.matches(':popover-open'), dialog.open];
  };
  d1.showModal();
  p1.showPopover();
  await userEvent.keyboard('{Escape}');
  states['native popover in a dialog, focus outside it'] = await read(p1, d1);
  d1.close();
  d1.showModal();
  p1.showPopover();
  native.querySelector<HTMLElement>('#in')!.focus();
  await userEvent.keyboard('{Escape}');
  states['native popover in a dialog, focus in it'] = await read(p1, d1);
  d1.close();

  const mx = html(
    '<mx-dialog><h2 slot="headline">H</h2><input id="typed"><mx-select id="sel"><mx-option value="a">A</mx-option><mx-option value="b">B</mx-option></mx-select><button id="b2" popovertarget="m2">Menu</button><mx-menu id="m2"><mx-menu-item>One</mx-menu-item></mx-menu></mx-dialog>',
  );
  await frame();
  const dialog = mx.querySelector('mx-dialog')!;
  const select = mx.querySelector('mx-select')!;
  const list = select.shadowRoot!.querySelector<HTMLElement>('[part=menu]')!;
  const events: string[] = [];
  dialog.addEventListener('cancel', () => events.push('cancel'));
  dialog.addEventListener('close', () => events.push('close'));
  dialog.showModal();
  select.focus();
  await userEvent.keyboard('{ArrowDown}');
  const opened = list.matches(':popover-open');
  await userEvent.keyboard('{Escape}');
  states['mx-select in mx-dialog'] = [
    opened,
    ...(await read(list, dialog)),
    [...events],
  ];
  dialog.close();
  events.length = 0;
  dialog.showModal();
  const menu = mx.querySelector<HTMLElement>('#m2')!;
  await press(mx.querySelector('#b2')!);
  const menuOpened = menu.matches(':popover-open');
  await wait(400);
  await userEvent.keyboard('{Escape}');
  states['mx-menu in mx-dialog'] = [
    menuOpened,
    ...(await read(menu, dialog)),
    [...events],
  ];
  dialog.close();
  log('escape', states);
});

it('focus after a menu closes', async () => {
  const box = html(
    '<button id="b" popovertarget="m">Edit</button><mx-menu id="m"><mx-menu-item>Cut</mx-menu-item></mx-menu><button id="nb" popovertarget="np">Native</button><div id="np" popover="auto"><button id="inner">Inner</button></div>',
  );
  await frame();
  const menu = box.querySelector<HTMLElement>('#m')!;
  const item = box.querySelector<HTMLElement>('mx-menu-item')!;
  const opener = box.querySelector<HTMLElement>('#b')!;
  const native = box.querySelector<HTMLElement>('#np')!;
  const blur = () => (document.activeElement as HTMLElement | null)?.blur();

  for (const how of ['press', 'keyboard'] as const) {
    for (const key of ['{Enter}', '{Escape}']) {
      blur();
      if (how === 'press') {
        await press(opener);
      } else {
        opener.focus();
        await userEvent.keyboard('{Enter}');
      }
      await wait(500);
      const inside = deep();
      await userEvent.keyboard(key);
      await wait(0);
      const at0 = deep();
      await frame();
      await frame();
      const later = deep();
      await wait(500);
      log(`menu opened by ${how}, closed by ${key}`, {
        open: menu.matches(':popover-open'),
        inside,
        at0,
        later,
        end: deep(),
      });
      menu.hidePopover();
    }
  }
  blur();
  await press(box.querySelector('#nb')!);
  box.querySelector<HTMLElement>('#inner')!.focus();
  const inside = deep();
  await userEvent.keyboard('{Escape}');
  await frame();
  log('native popover opened by press, closed by Escape', {
    open: native.matches(':popover-open'),
    inside,
    after: deep(),
  });
  item.remove();
});

it('vibrant', async () => {
  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<mx-menu popover="manual"><slot></slot></mx-menu>';
  const content = document.createElement('div');
  content.textContent = 'Foreign';
  host.append(content);
  document.body.append(host);
  await frame();
  const menu = root.querySelector('mx-menu')!;
  for (const open of [false, true]) {
    menu.removeAttribute('color');
    if (open) {
      menu.showPopover();
    }
    await wait(600);
    const color = () => getComputedStyle(content).color;
    const before = color();
    menu.setAttribute('color', 'vibrant');
    const at0 = color();
    const own = getComputedStyle(menu).color;
    const state = menu.matches(':state(vibrant)');
    await frame();
    const at1 = color();
    await wait(600);
    log(`vibrant, menu open ${open}`, {
      before,
      at0,
      own,
      state,
      at1,
      end: color(),
    });
  }
});

it('scroll container of a slider', async () => {
  for (const dir of ['ltr', 'rtl']) {
    for (const inner of ['slider', 'plain']) {
      const container = document.createElement('div');
      container.dir = dir;
      container.style.cssText =
        'overflow: auto; inline-size: 204px; padding-block-start: 120px; white-space: nowrap';
      document.body.append(container);
      if (inner === 'slider') {
        const slider = document.createElement('mx-slider');
        slider.style.inlineSize = '204px';
        container.append(slider);
      } else {
        container.innerHTML =
          '<div style="position: relative; inline-size: 204px; block-size: 44px"><div style="position: absolute; inset: -2px 0"></div></div>';
      }
      const reads: unknown[] = [];
      const read = () =>
        reads.push([
          container.scrollWidth - container.clientWidth,
          container.scrollHeight,
          container.clientHeight,
          container.offsetHeight,
          container.offsetWidth - container.clientWidth,
        ]);
      read();
      container.style.paddingBlockEnd = '2px';
      read();
      read();
      await frame();
      read();
      log(`scroll container ${dir} ${inner}`, reads);
      container.remove();
    }
  }
});

it('page overflow of an open dialog', async () => {
  const box = html('<mx-dialog><h2 slot="headline">H</h2>Text</mx-dialog>');
  await frame();
  const read = () => {
    const r = document.documentElement;
    return [r.scrollWidth, r.clientWidth, r.scrollHeight, r.clientHeight, innerWidth, innerHeight];
  };
  const dialog = box.querySelector('mx-dialog')!;
  const before = read();
  dialog.showModal();
  await wait(600);
  const open = read();
  dialog.setAttribute('layout', 'full-screen');
  await frame();
  const full = read();
  await wait(600);
  const rect = dialog.shadowRoot!.querySelector('.host')!.getBoundingClientRect();
  log('page overflow', { before, open, full, later: read(), width: rect.width, engine: server.browser });
});
