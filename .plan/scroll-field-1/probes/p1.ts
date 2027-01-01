// Probe of prototype P1 (#956): real input on the stories of mx-scroll-field, in Playwright's engines, one at a time.
// A Storybook has to run first (prototype-p1.md says how).
//
// node .plan/scroll-field-1/probes/p1.ts <chromium|firefox|webkit> [port] [section]
//
// Each line is a reading. A field is read as its value, the text that it draws in its middle and the distance of that
// text from the middle, "72 [72.0]" when it is centred.
import { chromium, firefox, webkit, type Page } from 'playwright';

const name = process.argv[2] as 'chromium' | 'firefox' | 'webkit';
const port = process.argv[3] ?? '6010';
const only = process.argv[4];
const browser = await { chromium, firefox, webkit }[name].launch();
const line = (key: string, value: unknown) =>
  console.log(
    `${name} ${key}: ${typeof value === 'string' ? value : JSON.stringify(value)}`,
  );
line('version', browser.version());

async function open(story: string, width = 800, height = 700): Promise<Page> {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (error) => line(`${story}, PAGE ERROR`, error.message));
  await page.goto(
    `http://localhost:${port}/iframe.html?viewMode=story&id=scroll-field-prototype-p1--${story}`,
  );
  await page.waitForSelector('mx-scroll-field, time-stand-in', {
    state: 'attached',
    timeout: 60_000,
  });
  await page.evaluate(() => {
    const w = window as any;
    w.log = [];
    for (const type of ['input', 'change', 'cancel', 'close', 'submit']) {
      document.addEventListener(
        type,
        (event) => {
          const target = event.composedPath()[0] as any;
          if (/scroll-field|dialog|form/u.test(target.localName)) {
            w.log.push(
              target.localName === 'mx-scroll-field'
                ? `${type} ${target.value}`
                : type,
            );
          }
        },
        true,
      );
    }
    w.fields = () => {
      const outer = document.querySelector('time-stand-in');
      return [
        ...(outer?.shadowRoot ?? document).querySelectorAll('mx-scroll-field'),
      ];
    };
    w.part = (index: number, selector: string) =>
      w.fields()[index].shadowRoot.querySelector(selector);
    w.read = (index: number) => {
      const field = w.fields()[index];
      const text = w.part(index, '.text');
      const scroller = w.part(index, '.scroller');
      const active = field.shadowRoot.activeElement;
      const focus = active ? `, focus ${active.className}` : '';
      if (!text.hidden) {
        return `${field.value} [typed "${text.value}"]${focus}`;
      }
      const box = scroller.getBoundingClientRect();
      const middle = box.y + box.height / 2;
      const row = [...scroller.children].find((element: any) => {
        const { top, bottom } = element.getBoundingClientRect();
        return top <= middle && bottom > middle;
      }) as any;
      const rowBox = row?.getBoundingClientRect();
      const off = row
        ? Math.round((rowBox.y + rowBox.height / 2 - middle) * 10) / 10
        : 0;
      return `${field.value} [${row?.dataset.text}${off ? ` OFF BY ${off}` : ''}]${focus}`;
    };
    // The rows that are in the container, from the top.
    w.drawn = (index: number) => {
      const scroller = w.part(index, '.scroller');
      const box = scroller.getBoundingClientRect();
      return (
        [...scroller.children]
          .filter((element: any) => {
            const { top, bottom, height } = element.getBoundingClientRect();
            return height && bottom > box.top + 1 && top < box.bottom - 1;
          })
          // An element draws whichever row needs it, so their order says nothing.
          .sort(
            (a: any, b: any) =>
              a.getBoundingClientRect().top - b.getBoundingClientRect().top,
          )
          .map((element: any) => element.dataset.text)
          .join(' ')
      );
    };
    w.take = () => {
      const all = w.log.splice(0);
      return all.length > 8
        ? `${all.filter((entry: string) => entry.startsWith('input')).length} input, ${all.filter((entry: string) => entry.startsWith('change')).length} change, last ${all.at(-1)}`
        : all.join(', ') || 'none';
    };
    w.set = (index: number, props: object) => {
      Object.assign(w.fields()[index], props);
    };
  });
  await page.waitForTimeout(600);
  return page;
}
const read = (page: Page, index = 0): Promise<string> =>
  page.evaluate(
    (at) => `${(window as any).read(at)}, events [${(window as any).take()}]`,
    index,
  );
const drawn = (page: Page, index = 0): Promise<string> =>
  page.evaluate((at) => `draws "${(window as any).drawn(at)}"`, index);
const set = (page: Page, props: object, index = 0) =>
  page.evaluate(([at, values]) => (window as any).set(at, values), [
    index,
    props,
  ] as const);
async function middle(
  page: Page,
  index = 0,
  dy = 0,
): Promise<[number, number]> {
  const [x, y] = await page.evaluate((at) => {
    const box = (window as any).fields()[at].getBoundingClientRect();
    return [box.x + box.width / 2, box.y + box.height / 2];
  }, index);
  return [x!, y! + dy];
}
const wheel = async (page: Page, notches: number, dy: number, gap = 16) => {
  for (let i = 0; i < notches; i += 1) {
    await page.mouse.wheel(0, dy);
    await page.waitForTimeout(gap);
  }
};
const keys = async (page: Page, ...all: string[]) => {
  for (const key of all) {
    await page.keyboard.press(key);
  }
};
const rest = (page: Page) => page.waitForTimeout(1100);
const section = async (key: string, run: () => Promise<void>) => {
  if (!only || only === key) {
    try {
      await run();
    } catch (error) {
      line(`${key}, PROBE FAILED`, (error as Error).message.split('\n')[0]);
    }
  }
};

await section('ends', async () => {
  for (const story of ['in-long-page', 'in-scrolling-container']) {
    const page = await open(story);
    const scrolled = () =>
      page.evaluate(
        () =>
          `page at ${Math.round(scrollY)}, container at ${Math.round(document.querySelector('#container')?.scrollTop ?? 0)}`,
      );
    await page.evaluate(() =>
      (window as any).fields()[0].scrollIntoView({ block: 'center' }),
    );
    await page.waitForTimeout(300);
    line(`ends, ${story}, before`, `${await read(page)}, ${await scrolled()}`);
    await page.mouse.move(...(await middle(page)));
    await wheel(page, 6, -100);
    await rest(page);
    line(
      'ends, a wheel up to the first and past it',
      `${await read(page)}, ${await drawn(page)}, ${await scrolled()}`,
    );
    await wheel(page, 4, -100, 60);
    await rest(page);
    line(
      'ends, a wheel up that starts from the first',
      `${await read(page)}, ${await scrolled()}`,
    );
    await page.mouse.click(...(await middle(page, 0, -45)));
    await rest(page);
    line('ends, a press above the first', await read(page));
    await keys(page, 'ArrowUp', 'ArrowLeft', 'PageUp', 'Home');
    await rest(page);
    line('ends, four keys towards the start at the first', await read(page));
    await page.mouse.click(...(await middle(page, 0, 45)));
    await rest(page);
    line('ends, a press below the first', await read(page));
    await keys(page, 'End');
    await rest(page);
    line('ends, End', `${await read(page)}, ${await drawn(page)}`);
    await keys(page, 'ArrowDown', 'PageDown');
    await rest(page);
    line('ends, ArrowDown and PageDown at the last', await read(page));
    await page.mouse.move(...(await middle(page)));
    await wheel(page, 6, 100);
    await rest(page);
    line(
      'ends, a wheel down that starts from the last',
      `${await read(page)}, ${await scrolled()}`,
    );
    await wheel(page, 1, -100);
    await rest(page);
    line('ends, a wheel of 100px up from the last', await read(page));
    await set(page, { value: 999 });
    line(
      'ends, a write of 999, at once',
      `${await read(page)}, ${await drawn(page)}`,
    );
    await set(page, { value: 30 });
    await rest(page);
    line(
      'ends, a write of the first',
      `${await read(page)}, ${await drawn(page)}`,
    );
    await keys(page, 'PageDown');
    await rest(page);
    line('ends, PageDown from the first', await read(page));
    await keys(page, 'Tab');
    await page.close();
  }
  const page = await open('end-and-loop');
  await page.mouse.move(...(await middle(page, 1)));
  await wheel(page, 3, -60);
  await rest(page);
  line('loop, a wheel up past the first of 1 to 12', await read(page, 1));
  await page.mouse.move(...(await middle(page, 2)));
  await wheel(page, 1, 60);
  await rest(page);
  line(
    'loop, a wheel of 60px in a list of two',
    `${await read(page, 2)}, ${await drawn(page, 2)}`,
  );
  await page.mouse.click(...(await middle(page, 2)));
  await keys(page, 'ArrowDown', 'ArrowDown', 'ArrowDown');
  await rest(page);
  line('loop, three ArrowDown in a list of two', await read(page, 2));
  // The press in the 48px that reach outside the container.
  await page.mouse.click(...(await middle(page, 1, 66)));
  await rest(page);
  line('target, a press 6px below the container', await read(page, 1));
  await page.mouse.click(...(await middle(page, 1, 80)));
  await rest(page);
  line('target, a press 20px below it', await read(page, 1));
  await page.close();
});

await section('long', async () => {
  const page = await open('long-list', 800, 700);
  line('long, first', await read(page));
  await page.mouse.click(...(await middle(page)));
  const timed = async (key: string, run: () => Promise<void>) => {
    await run();
    await rest(page);
    line(`long, ${key}`, `${await read(page)}, ${await drawn(page)}`);
  };
  await timed('Home', () => keys(page, 'Home'));
  await timed('End', () => keys(page, 'End'));
  await set(page, { value: 0 });
  await timed('five PageDown to the middle', () =>
    keys(page, ...Array.from({ length: 5 }, () => 'PageDown')),
  );
  await timed('five PageUp back', () =>
    keys(page, ...Array.from({ length: 5 }, () => 'PageUp')),
  );
  await page.mouse.move(...(await middle(page)));
  await timed('100 wheels of 120px from the first', () =>
    wheel(page, 100, 120),
  );
  await timed('100 wheels of 120px back', () => wheel(page, 100, -120));
  await timed('typed 9999 after Enter', async () => {
    await keys(page, 'Enter');
    await page.keyboard.type('9999');
    await keys(page, 'Enter');
  });
  line(
    'long, median of 20 first drawings in ms, 0 to 9999 | 0 to 10',
    await page.evaluate(async () => {
      const out: number[] = [];
      for (const max of ['9999', '10']) {
        const times: number[] = [];
        for (let i = 0; i < 20; i += 1) {
          const start = performance.now();
          const field = document.createElement('mx-scroll-field');
          field.setAttribute('max', max);
          field.setAttribute('value', '5');
          document.body.append(field);
          field.getBoundingClientRect();
          const built = performance.now() - start;
          await new Promise((resolve) => requestAnimationFrame(resolve));
          times.push(built);
          field.remove();
        }
        out.push(times.sort((a, b) => a - b)[10]!);
      }
      return out.map((time) => time.toFixed(2)).join(' | ');
    }),
  );
  await page.close();
});

await section('exact', async () => {
  const page = await open('weight');
  await set(page, { min: 0, max: 10, step: 0.1, value: 0 });
  await page.waitForTimeout(200);
  const check = () =>
    page.evaluate(() => {
      const w = window as any;
      const values = w.log
        .splice(0)
        .filter((entry: string) => entry.startsWith('input'))
        .map((entry: string) => entry.slice(6));
      const wrong = values.filter(
        (value: string) => value !== String(Number(Number(value).toFixed(1))),
      );
      return `${values.length} inputs, ${new Set(values).size} different, ${wrong.length} inexact, at ${w.read(0)}`;
    });
  await page.mouse.click(...(await middle(page)));
  await keys(page, ...Array.from({ length: 100 }, () => 'ArrowDown'));
  await rest(page);
  line('exact, 100 ArrowDown from 0 to 10 by 0.1', await check());
  await page.mouse.move(...(await middle(page)));
  for (let i = 0; i < 100; i += 1) {
    await page.mouse.wheel(0, -52);
    await page.waitForTimeout(name === 'chromium' ? 200 : 60);
  }
  await rest(page);
  line('exact, 100 wheels of 52px back', await check());
  line(
    'exact, every value of the list as a number and as its text',
    await page.evaluate(() => {
      const [field] = (window as any).fields();
      let wrong = 0;
      for (let i = 0; i <= 100; i += 1) {
        field.value = i * 0.1;
        const text = (window as any).part(0, '.scroller .chosen').dataset.text;
        if (field.value !== Number(text) || text !== (i / 10).toFixed(1)) {
          wrong += 1;
        }
      }
      return `${wrong} wrong of 101`;
    }),
  );
  await page.close();
});

await section('typing', async () => {
  const page = await open('weight');
  const type = async (key: string, props: object, texts: readonly string[]) => {
    const out: string[] = [];
    for (const text of texts) {
      await set(page, { ...props, mode: 'scroll' });
      await set(page, { mode: 'input' });
      await page.evaluate(() => {
        (window as any).fields()[0].focus();
        (window as any).take();
      });
      await page.keyboard.type(text);
      const during = await read(page);
      await page.evaluate(() => (document.activeElement as HTMLElement).blur());
      out.push(`"${text}" ${during} left ${await read(page)}`);
    }
    line(`typing, ${key}`, out.join(' | ').replaceAll(', focus text', ''));
  };
  await type('1 to 12', { min: 1, max: 12, step: 1, value: 5 }, [
    '19',
    '00',
    '012',
    'x7',
    '1.5',
  ]);
  await type('50 to 250', { min: 50, max: 250, value: 100 }, [
    '3',
    '7',
    '249',
    '251',
    '0999',
    '-5',
  ]);
  await type('50 to 250 by 10', { min: 50, max: 250, step: 10, value: 100 }, [
    '5',
    '55',
    '120',
    '125',
    '25',
  ]);
  await type('30 to 200 by 0.5', { min: 30, max: 200, step: 0.5, value: 72 }, [
    '72.5',
    '72,5',
    '72.3',
    '200.5',
    '99.',
    '.5',
  ]);
  await page.evaluate(() => {
    (window as any).fields()[0].lang = 'de';
  });
  await type('the same in German', { value: 72 }, ['72.5', '72,5']);
  await type('-30 to 50', { min: -30, max: 50, step: 1, value: 4 }, [
    '-',
    '-5',
    '-31',
    '-0',
    '51',
  ]);
  line(
    'typing, inputmode of whole | decimal | negative',
    await page.evaluate(() => {
      const w = window as any;
      return [
        { min: 0, step: 1 },
        { min: 0, step: 0.5 },
        { min: -3, step: 1 },
      ]
        .map((props) => {
          w.set(0, props);
          return w.part(0, '.text').inputMode;
        })
        .join(' | ');
    }),
  );
  await set(page, { min: 0, max: 100, step: 1, value: 50, mode: 'scroll' });
  await set(page, { mode: 'input' });
  await page.evaluate(() => (window as any).fields()[0].focus());
  await keys(page, 'End', 'ArrowLeft');
  await page.keyboard.type('9');
  line(
    'typing, 9 refused in the middle of 50, then Backspace',
    await read(page),
  );
  await keys(page, 'Backspace');
  line('typing, and after it', await read(page));
  await page.close();
});

await section('open', async () => {
  const page = await open('in-form');
  await page.click('#data');
  await page.evaluate(() => (window as any).fields()[0].focus());
  const cdp =
    name === 'chromium' ? await page.context().newCDPSession(page) : null;
  const tree = async () => {
    if (!cdp) {
      const snapshot = await page
        .locator('mx-scroll-field')
        .first()
        .ariaSnapshot();
      return `Playwright's snapshot ${JSON.stringify(snapshot)}`;
    }
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    return nodes
      .filter(
        ({ role, name: label }) =>
          /slider|textbox/u.test(String(role?.value)) &&
          label?.value === 'Minutes',
      )
      .map(
        ({ role, value, properties }) =>
          `${role!.value} "${value?.value}" ${(properties ?? [])
            .filter(({ name: key }) => /value|focused|invalid/u.test(key))
            .map(({ name: key, value: of }) => `${key}=${of.value}`)
            .join(' ')}`,
      )
      .join('; ');
  };
  line('open, before', `${await read(page)}, ${await tree()}`);
  for (const key of ['Enter', 'Space']) {
    await keys(page, key);
    line(`open, ${key}`, `${await read(page)}, ${await tree()}`);
    await page.keyboard.type('12');
    line(
      'open, 12 typed',
      `${await read(page)}, mode attribute ${await page.evaluate(() => (window as any).fields()[0].getAttribute('mode'))}`,
    );
    await keys(page, 'Enter');
    line(
      'open, Enter',
      `${await read(page)}, ${await tree()}, form ${await page.textContent('#data')}`,
    );
    await keys(page, 'ArrowDown');
    await rest(page);
    line('open, ArrowDown then', await read(page));
  }
  await keys(page, 'Enter');
  await page.keyboard.type('5');
  await keys(page, 'Tab');
  line(
    'open, 5 typed and Tab',
    `${await read(page)}, the next ${await read(page, 1)}`,
  );
  await page.evaluate(() => (window as any).fields()[2].focus());
  await page.keyboard.type('33');
  await keys(page, 'Enter');
  line(
    'open, Enter in mode="input"',
    `${await read(page, 2)}, form ${await page.textContent('#data')}`,
  );
  await page.click('button[type=submit]');
  line('form, submitted', (await page.textContent('#data'))!);
  await page.click('button[type=reset]');
  line('form, reset', await read(page));
  await page.close();
});

await section('escape', async () => {
  const page = await open('in-dialog');
  const state = (index = 0) =>
    page.evaluate((at) => {
      const dialog = document.querySelectorAll('dialog')[at]!;
      return `dialog ${dialog.open ? 'open' : 'closed'}`;
    }, index);
  await page.locator('button', { hasText: 'Scrolled' }).click();
  await rest(page);
  await page.evaluate(() => (window as any).fields()[0].focus());
  line('escape, opened', `${await read(page)}, ${await state()}`);
  for (const text of ['120', '9', '1', '200']) {
    await keys(page, 'Enter');
    await page.keyboard.type(text);
    const typed = await read(page);
    await keys(page, 'Escape');
    await page.waitForTimeout(300);
    line(
      `escape, ${text} typed`,
      `${typed}; Escape: ${await read(page)}, ${await state()}`,
    );
  }
  await keys(page, 'Enter');
  await page.keyboard.type('130');
  await set(page, { value: 88 });
  await page.keyboard.type('1');
  await keys(page, 'Escape');
  line(
    'escape, 130 typed, 88 written by the page, 1 typed, Escape',
    `${await read(page)}, ${await state()}`,
  );
  await keys(page, 'Escape');
  await page.waitForTimeout(300);
  line('escape, the next Escape', `${await read(page)}, ${await state()}`);
  await page.locator('button', { hasText: 'Typed' }).click();
  await rest(page);
  await page.evaluate(() => (window as any).fields()[1].focus());
  await page.keyboard.type('130');
  const typed = await read(page, 1);
  await keys(page, 'Escape');
  await page.waitForTimeout(300);
  line(
    'escape, mode="input", 130 typed',
    `${typed}; Escape: ${await read(page, 1)}, ${await state(1)}`,
  );
  await page.close();
});

await section('change', async () => {
  const page = await open('long-list');
  await page.evaluate(() => {
    const w = window as any;
    w.marks = [];
    const scroller = w.part(0, '.scroller');
    for (const type of ['scroll', 'scrollend']) {
      scroller.addEventListener(type, () =>
        w.marks.push([type, performance.now()]),
      );
    }
  });
  await page.mouse.move(...(await middle(page)));
  for (const gap of [16, 50, 100, 150, 200, 300]) {
    await set(page, { value: 5000 });
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      const w = window as any;
      w.take();
      w.marks = [];
    });
    const start = Date.now();
    await wheel(page, 40, 120, gap);
    const took = Date.now() - start;
    await rest(page);
    line(
      `change, 40 notches of 120px, ${Math.round(took / 40)}ms apart`,
      await page.evaluate(() => {
        const w = window as any;
        const { marks } = w;
        let ends = 0;
        const still: number[] = [];
        for (const [i, [type, time]] of marks.entries()) {
          if (type === 'scrollend') {
            const next = marks
              .slice(i + 1)
              .find(([kind]: [string]) => kind === 'scroll');
            ends += 1;
            // The last ones are the field's own placing.
            if (
              next &&
              marks
                .slice(i + 1)
                .some(([kind]: [string]) => kind === 'scrollend') &&
              i < marks.length - 4
            ) {
              still.push(next[1] - time);
            }
          }
        }
        const changes = w.log.filter((entry: string) =>
          entry.startsWith('change'),
        ).length;
        w.take();
        return `${changes} change, ${ends} scrollend, standing still between two scrolls median ${Math.round(still.sort((a, b) => a - b)[still.length >> 1] ?? 0)}ms, longest ${Math.round(still.at(-1) ?? 0)}ms, at ${w.read(0)}`;
      }),
    );
  }
  await page.close();
});

await section('inside', async () => {
  const page = await open('in-another-element');
  const inner = () =>
    page.evaluate(() => {
      const active = (document.querySelector('time-stand-in') as any).shadowRoot
        .activeElement;
      return active ? active.id || active.localName : 'none';
    });
  await page.evaluate(() =>
    (document.querySelector('time-stand-in') as any).focus(),
  );
  line(
    'inside, focus() on the outer element',
    `${await inner()}, ${await read(page)}`,
  );
  await keys(page, 'Tab');
  const second = await inner();
  await keys(page, 'Tab');
  line('inside, Tab and Tab', `${second}, ${await inner()}`);
  line(
    'inside, sizes, names and descriptions',
    await page.evaluate(() =>
      (window as any)
        .fields()
        .map((field: any, index: number) => {
          const { width, height } = field.getBoundingClientRect();
          const range = (window as any).part(index, '.range');
          return `${width}×${height}, rows ${(window as any).part(index, '.chosen').offsetHeight}px apart, "${range.ariaLabel}", described by "${range.ariaDescribedByElements?.map((element: any) => element.textContent)}"`;
        })
        .join(' | '),
    ),
  );
  if (name === 'chromium') {
    const cdp = await page.context().newCDPSession(page);
    await page.evaluate(() => {
      (document.querySelector('time-stand-in') as any).error = true;
    });
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    line(
      'inside, the tree with the error',
      nodes
        .filter(({ role }) => role?.value === 'slider')
        .map(
          ({ name: label, description, value, properties }) =>
            `slider "${label?.value}" ${value?.value}, "${description?.value}", invalid=${properties?.find(({ name: key }) => key === 'invalid')?.value.value}`,
        )
        .join(' | '),
    );
  }
  await page.mouse.move(...(await middle(page, 0)));
  await wheel(page, 1, 60);
  await rest(page);
  line(
    'inside, a wheel of 60px on the hour',
    `${await read(page)}, prints ${await page.textContent('#time')}`,
  );
  await page.evaluate(() =>
    (document.querySelector('time-stand-in') as any).shadowRoot
      .querySelector('button')
      .click(),
  );
  line('inside, the button', `${await inner()}, ${await read(page)}`);
  await page.keyboard.type('1145');
  line(
    'inside, 1145 typed',
    `${await inner()}, ${await read(page)} ${await read(page, 1)}, prints ${await page.textContent('#time')}`,
  );
  await page.click('button[type=submit]');
  line('inside, the outer form', (await page.textContent('#data'))!);
  await page.close();
});

await section('react', async () => {
  const page = await open('in-react');
  await page.mouse.click(...(await middle(page, 0, 45)));
  await rest(page);
  const chosen = await read(page);
  await page.locator('button', { hasText: 'Render' }).click();
  await page.locator('button', { hasText: 'Render' }).click();
  await page.waitForTimeout(300);
  line(
    'react, the next number chosen, then two more renders',
    `${chosen}; ${await read(page)}, ${await page.locator('button', { hasText: 'Render' }).textContent()}`,
  );
  await page.close();
});

await section('state', async () => {
  const page = await open('modes');
  // A page's button, the focus in the same task, and hiding.
  line(
    'mode, written and focus() in one task',
    await page.evaluate(() => {
      const w = window as any;
      const [field] = w.fields();
      field.mode = 'input';
      field.focus();
      const first = w.read(0);
      field.mode = 'scroll';
      field.focus();
      return `${first}; back: ${w.read(0)}, events [${w.take()}]`;
    }),
  );
  line(
    'hidden, created and changed under hidden, moved in the document, a write in reverse order',
    await page.evaluate(async () => {
      const w = window as any;
      const frame = () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => setTimeout(resolve)),
        );
      const field = document.createElement('mx-scroll-field') as any;
      field.hidden = true;
      field.setAttribute('value', '33');
      document.body.prepend(field);
      await frame();
      field.value = 44;
      field.hidden = false;
      await frame();
      const shown = w.read(0);
      document.body.append(document.createElement('hr'), field);
      await frame();
      const moved = w.read(w.fields().length - 1);
      field.value = 150;
      field.max = 200;
      field.step = 7;
      field.min = 100;
      await frame();
      return `${shown}; ${moved}; ${w.read(w.fields().length - 1)}, events [${w.take()}]`;
    }),
  );
  await page.close();
});

// A finger, in Chromium: the travel alone, because headless Chromium gives it no inertia.
if (name === 'chromium') {
  await section('finger', async () => {
    const context = await browser.newContext({
      viewport: { width: 412, height: 800 },
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.goto(
      `http://localhost:${port}/iframe.html?viewMode=story&id=scroll-field-prototype-p1--in-long-page`,
    );
    await page.waitForSelector('mx-scroll-field');
    await page.evaluate(() => {
      const w = window as any;
      w.log = [];
      for (const type of ['input', 'change']) {
        document.addEventListener(type, () => w.log.push(type), true);
      }
      document
        .querySelector('mx-scroll-field')!
        .scrollIntoView({ block: 'center' });
    });
    await page.waitForTimeout(700);
    const cdp = await context.newCDPSession(page);
    const swipe = async (distance: number, hold = 0) => {
      const box = (await page.locator('mx-scroll-field').boundingBox())!;
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      const touch = (
        type: 'touchStart' | 'touchMove' | 'touchEnd',
        dy: number,
      ) =>
        cdp.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: type === 'touchEnd' ? [] : [{ x, y: y - dy }],
        });
      await touch('touchStart', 0);
      for (let i = 1; i <= 10; i += 1) {
        await touch('touchMove', (distance / 10) * i);
        await page.waitForTimeout(i === 5 ? 16 + hold : 16);
      }
      await touch('touchEnd', distance);
      await page.waitForTimeout(1000);
      return page.evaluate(() => {
        const all = (window as any).log.splice(0);
        return `${document.querySelector('mx-scroll-field')!.value}, ${all.filter((type: string) => type === 'input').length} input, ${all.filter((type: string) => type === 'change').length} change, page at ${Math.round(scrollY)}`;
      });
    };
    line('finger, a swipe of 250px up', await swipe(250));
    line('finger, the same with a pause of 600ms in it', await swipe(250, 600));
    await page.evaluate(() => {
      document.querySelector('mx-scroll-field')!.value = 33;
    });
    line('finger, 400px down from 33, past the first, 30', await swipe(-400));
    line('finger, 200px down at the first', await swipe(-200));
  });
}
await browser.close();
