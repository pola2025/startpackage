(() => {
  'use strict';

  if (window.HTMLDialogElement?.prototype.showModal) {
    document.querySelectorAll('footer [data-open]').forEach(button => {
      const dialog = document.getElementById(button.dataset.open);
      dialog.removeAttribute('open');
      dialog.querySelector('form').hidden = false;
      button.addEventListener('click', () => dialog.showModal());
    });
    document.querySelector('footer').classList.add('ready');
  }

  const form = document.getElementById('application');
  const fields = [...form.querySelectorAll('.field input, .field select')];
  const agree = document.getElementById('agree');
  const controls = [...fields, agree];
  const progress = document.getElementById('progress');
  const countText = progress.querySelector('b');
  const marks = [...progress.querySelectorAll('i')];
  const received = document.getElementById('received');
  const words = ['0칸', '한 칸', '두 칸', '세 칸', '네 칸', '다섯 칸'];
  let attempted = false;

  function valid(control) {
    if (control === agree) return agree.checked;
    const value = control.value.trim();
    if (control.type === 'tel') {
      return /^\+?[\d ().-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ''));
    }
    return value !== '';
  }

  function validate(control) {
    const error = document.getElementById(control.id + '-error');
    const ok = valid(control);
    if (control.type === 'tel' && !ok) {
      error.textContent = control.value.trim()
        ? '전화번호를 다시 확인해 주세요.'
        : '연락받을 전화번호를 적어 주세요.';
    }
    error.hidden = ok;
    if (ok) control.removeAttribute('aria-invalid');
    else control.setAttribute('aria-invalid', 'true');
    return ok;
  }

  function update() {
    let count = 0;
    fields.forEach((field, index) => {
      const done = valid(field);
      field.closest('.field').classList.toggle('written', field.value.trim() !== '');
      marks[index].classList.toggle('filled', done);
      if (done) count++;
    });
    if (countText.textContent !== words[count]) countText.textContent = words[count];
    form.classList.toggle('complete', count === fields.length);
  }

  function edit(event) {
    if (!controls.includes(event.target)) return;
    if (attempted) validate(event.target);
    update();
  }

  form.addEventListener('input', edit);
  form.addEventListener('change', edit);
  form.addEventListener('submit', event => {
    event.preventDefault();
    attempted = true;
    update();
    const invalid = controls.filter(control => !validate(control));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    form.hidden = true;
    form.reset();
    received.hidden = false;
    received.focus();
  });

  window.addEventListener('pageshow', () => {
    if (!form.hidden) update();
  });
  update();
  progress.hidden = false;
  form.querySelector('.submit').disabled = false;
})();