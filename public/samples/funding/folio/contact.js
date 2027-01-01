(() => {
  'use strict';

  if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
    document.querySelectorAll('[data-open]').forEach(button => {
      button.addEventListener('click', () => document.getElementById(button.dataset.open).showModal());
    });
    document.documentElement.classList.add('enhanced');
  }

  const form = document.getElementById('inquiry');
  const fields = [...form.querySelectorAll('.field [required]')];
  const agree = document.getElementById('agree');
  const controls = [...fields, agree];
  const status = document.getElementById('progress');
  const received = document.getElementById('received');
  let attempted = false;

  function valid(control) {
    if (control === agree) return control.checked;
    const value = control.value.trim();
    if (control.type === 'tel') {
      return /^[+\d][\d\s()-]*$/.test(value) && /^\d{8,15}$/.test(value.replace(/\D/g, ''));
    }
    return value !== '';
  }

  function showError(control, invalid) {
    const error = document.getElementById(control.id + '-error');
    if (invalid) {
      if (control.type === 'tel') {
        error.textContent = control.value.trim() ? '전화번호를 다시 확인해 주세요.' : '전화받을 번호를 적어 주세요.';
      }
      error.hidden = false;
      control.setAttribute('aria-invalid', 'true');
      control.setAttribute('aria-describedby', error.id);
    } else {
      error.hidden = true;
      control.removeAttribute('aria-invalid');
      control.removeAttribute('aria-describedby');
    }
  }

  function refresh() {
    let count = 0;
    let first = null;
    for (const control of controls) {
      const filled = valid(control);
      if (control !== agree) {
        control.closest('.field').classList.toggle('filled', filled);
        if (filled) count++;
      }
      if (attempted) showError(control, !filled);
      if (!filled && !first) first = control;
    }
    const message = count === fields.length ? '입력 완료' : count + ' / ' + fields.length;
    if (status.textContent !== message) status.textContent = message;
    return first;
  }

  function onEdit(event) {
    if (!event.isComposing) refresh();
  }

  form.addEventListener('input', onEdit);
  form.addEventListener('change', onEdit);
  form.addEventListener('compositionend', refresh);
  window.addEventListener('pageshow', () => {
    if (!form.hidden) refresh();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (form.hidden) return;
    attempted = true;
    const first = refresh();
    if (first) {
      first.focus({preventScroll:true});
      first.scrollIntoView({block:'nearest'});
      return;
    }
    form.hidden = true;
    form.reset();
    status.hidden = true;
    received.hidden = false;
    received.focus({preventScroll:true});
    received.scrollIntoView({block:'nearest'});
  });

  refresh();
  form.querySelector('[type=submit]').disabled = false;
})();