/**
 * Accessible UI patterns: accordion, modal dialog and validated form.
 * Each pattern is a small, self-contained function. Nothing leaks to the global scope.
 */
(() => {
  'use strict';

  /* ---------- Accordion ---------- */

  const setExpanded = (trigger, expanded) => {
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    trigger.setAttribute('aria-expanded', String(expanded));
    panel.hidden = !expanded;
  };

  const toggle = (trigger) => {
    setExpanded(trigger, trigger.getAttribute('aria-expanded') !== 'true');
  };

  const nextIndex = (key, current, total) => {
    const moves = {
      ArrowDown: (current + 1) % total,
      ArrowUp: (current - 1 + total) % total,
      Home: 0,
      End: total - 1,
    };
    return moves[key];
  };

  const initAccordion = (accordion) => {
    const triggers = [...accordion.querySelectorAll('.accordion__trigger')];

    triggers.forEach((trigger, index) => {
      // Buttons already toggle on Enter and Space, so only click is needed.
      trigger.addEventListener('click', () => toggle(trigger));

      trigger.addEventListener('keydown', (event) => {
        const target = nextIndex(event.key, index, triggers.length);
        if (target === undefined) return;
        event.preventDefault();
        triggers[target].focus();
      });
    });
  };

  /* ---------- Dialog ---------- */

  const initDialog = (opener) => {
    const dialog = document.getElementById(opener.dataset.dialogOpen);
    const closer = dialog.querySelector('[data-dialog-close]');

    // showModal() traps focus, closes on Esc and restores focus automatically.
    opener.addEventListener('click', () => dialog.showModal());
    closer.addEventListener('click', () => dialog.close());
  };

  /* ---------- Form validation ---------- */

  const validators = {
    name: (value) => (value.trim() ? '' : 'Enter your full name.'),
    email: (value) => {
      if (!value.trim()) return 'Enter your email address.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? '' : 'Enter an email address like name@example.com.';
    },
  };

  const showFieldError = (input, message) => {
    const errorEl = document.getElementById(`${input.id}-error`);
    errorEl.textContent = message;
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  };

  const validateForm = (form) =>
    Object.keys(validators)
      .map((id) => {
        const input = form.elements[id];
        const message = validators[id](input.value);
        showFieldError(input, message);
        return message ? { id, message } : null;
      })
      .filter(Boolean);

  const renderErrorSummary = (errors) => {
    const summary = document.getElementById('error-summary');
    const list = document.getElementById('error-list');
    list.replaceChildren(
      ...errors.map(({ id, message }) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = `#${id}`;
        link.textContent = message;
        link.addEventListener('click', (event) => {
          event.preventDefault();
          document.getElementById(id).focus();
        });
        item.append(link);
        return item;
      })
    );
    summary.hidden = errors.length === 0;
    return summary;
  };

  const initForm = (form) => {
    const status = document.getElementById('form-status');

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      status.textContent = '';

      const errors = validateForm(form);
      const summary = renderErrorSummary(errors);

      if (errors.length) {
        summary.focus(); // Screen readers announce the summary heading and list.
        return;
      }

      form.reset();
      status.textContent = 'Thanks! Your message has been sent (demo only, nothing was submitted).';
    });
  };

  /* ---------- Start up ---------- */

  document.querySelectorAll('[data-accordion]').forEach(initAccordion);
  document.querySelectorAll('[data-dialog-open]').forEach(initDialog);
  const form = document.getElementById('contact-form');
  if (form) initForm(form);
})();
