// What the platform does for a control that is out of the document, when a
// popover that is removed fires its events, and what a listener for one
// submission does on an invalid form. Run from the repository's root:
// node .plan/drop-use-slot-1/probes/disconnected.mjs
import { chromium, firefox, webkit } from 'playwright';

const results = {};

for (const [name, type] of Object.entries({ chromium, firefox, webkit })) {
  const browser = await type.launch();
  const page = await browser.newPage();
  await page.setContent('<!doctype html><body></body>');
  results[`${name} ${browser.version()}`] = await page.evaluate(async () => {
    const out = {};
    const task = () => new Promise((resolve) => setTimeout(resolve, 50));
    const record = (target, types) => {
      const log = [];
      for (const type of types) {
        target.addEventListener(type, () => log.push(type));
      }
      return log;
    };

    // 1. A native checkbox that is out: click() changes checkedness and fires
    //    only click.
    {
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      const log = record(checkbox, ['click', 'input', 'change']);
      checkbox.click();
      out.checkboxOut = { checked: checkbox.checked, events: log.join(',') };
    }

    // 2. A button with a command on itself, in a shadow tree whose host is out,
    //    then in.
    {
      const host = document.createElement('div');
      const button = document.createElement('button');
      host.attachShadow({ mode: 'open' }).append(button);
      button.commandForElement = button;
      button.command = '--activate';
      const log = record(button, ['command']);
      button.click();
      out.commandOut = log.join(',') || 'none';
      document.body.append(host);
      log.length = 0;
      button.click();
      out.commandIn = log.join(',') || 'none';
      host.remove();
    }

    // 3. A submit- and a reset-type button with no form owner, in a shadow tree,
    //    with a command on itself.
    for (const type of ['submit', 'reset']) {
      const host = document.createElement('div');
      const button = document.createElement('button');
      button.type = type;
      host.attachShadow({ mode: 'open' }).append(button);
      document.body.append(host);
      button.commandForElement = button;
      button.command = '--activate';
      const log = record(button, ['command']);
      button.click();
      out[`command_${type}`] = log.join(',') || 'none';
      host.remove();
    }

    // 4. A popover in a shadow tree, shown in the task of its host's removal,
    //    and shown in an earlier task.
    for (const shownEarlier of [false, true]) {
      const host = document.createElement('div');
      const popover = document.createElement('div');
      popover.popover = 'manual';
      host.attachShadow({ mode: 'open' }).append(popover);
      document.body.append(host);
      popover.showPopover();
      if (shownEarlier) {
        await task();
      }
      const log = [];
      for (const type of ['beforetoggle', 'toggle']) {
        popover.addEventListener(type, (event) => {
          log.push(`${type}:${event.newState}:connected=${host.isConnected}`);
        });
      }
      host.remove();
      await task();
      out[
        shownEarlier
          ? 'popoverRemovedShownEarlier'
          : 'popoverRemovedShownSameTask'
      ] = log.join(',') || 'none';
    }

    // 5. showPopover() and hidePopover() on a hidden popover that is out.
    {
      const popover = document.createElement('div');
      popover.popover = 'manual';
      for (const method of ['showPopover', 'hidePopover']) {
        try {
          popover[method]();
          out[method + 'Out'] = 'no exception';
        } catch (error) {
          out[method + 'Out'] = error.name;
        }
      }
    }

    // 6. A submit button and a reset button in a form that is out, and
    //    requestSubmit() on it.
    {
      const form = document.createElement('form');
      const input = document.createElement('input');
      input.defaultValue = 'default';
      input.value = 'changed';
      const submit = document.createElement('button');
      const reset = document.createElement('button');
      reset.type = 'reset';
      form.append(input, submit, reset);
      const log = [];
      form.addEventListener('submit', (event) => {
        log.push('submit');
        event.preventDefault();
      });
      form.addEventListener('reset', () => log.push('reset'));
      submit.click();
      out.submitButtonOut = log.join(',') || 'none';
      log.length = 0;
      form.requestSubmit();
      out.requestSubmitOut = log.join(',') || 'none';
      log.length = 0;
      reset.click();
      out.resetButtonOut = {
        events: log.join(',') || 'none',
        value: input.value,
      };
    }

    // 7. A dialog that is out, open, closed by close().
    {
      const dialog = document.createElement('dialog');
      dialog.open = true;
      const log = record(dialog, ['close']);
      dialog.close();
      await task();
      out.dialogCloseOut = log.join(',') || 'none';
    }

    // 8. At its target, a capture listener added after a bubbling one runs
    //    first.
    {
      const element = document.createElement('div');
      document.body.append(element);
      const log = [];
      element.addEventListener('click', () => log.push('bubble'));
      element.addEventListener('click', () => log.push('capture'), {
        capture: true,
      });
      element.click();
      out.atTarget = log.join(',');
      element.remove();
    }

    // 9. useFormActivation's way of naming the submitter: a capture listener
    //    for one submit, then requestSubmit(). On an invalid form no submit
    //    comes, and the listener names the host at the form's next submission.
    {
      const form = document.createElement('form');
      const input = document.createElement('input');
      input.required = true;
      const host = document.createElement('div');
      const submit = document.createElement('button');
      form.append(input, host, submit);
      document.body.append(form);
      const submitters = [];
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        submitters.push(
          event.submitter === host
            ? 'host'
            : (event.submitter?.localName ?? null),
        );
      });
      input.addEventListener('invalid', (event) => event.preventDefault());
      form.addEventListener(
        'submit',
        (event) => {
          Object.defineProperty(event, 'submitter', {
            configurable: true,
            value: host,
          });
        },
        { once: true, capture: true },
      );
      form.requestSubmit();
      input.value = 'filled';
      submit.click();
      out.submitterAfterInvalid = submitters.join(',') || 'none';
      form.remove();
    }

    return out;
  });
  await browser.close();
}

console.log(JSON.stringify(results, null, 2));
