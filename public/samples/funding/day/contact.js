(() => {
  'use strict';

  const form = document.getElementById('request');
  const fields = [...form.querySelectorAll('.entry input, .entry select')];
  const agree = document.getElementById('agree');
  const controls = [...fields, agree];
  const room = document.querySelector('.room');
  const progress = document.getElementById('progress');
  const receipt = document.querySelector('.receipt');
  const hours = [510, 600, 690, 780, 930, 1080];
  let last = -1;
  let attempted = false;

  function valid(control) {
    if (control === agree) return agree.checked;
    const value = control.value;
    if (control.id === 'phone') {
      return /^[+\d\s()-]+$/.test(value) && /^\d{8,15}$/.test(value.replace(/\D/g, ''));
    }
    return value.trim() !== '';
  }

  function check(control) {
    const error = document.getElementById(control.id + '-error');
    if (valid(control)) {
      control.removeAttribute('aria-invalid');
      control.removeAttribute('aria-describedby');
      return;
    }
    if (control.id === 'phone') {
      error.textContent = control.value.trim()
        ? '전화번호를 다시 확인해 주세요.'
        : '연락받을 전화번호를 입력해 주세요.';
    }
    control.setAttribute('aria-invalid', 'true');
    control.setAttribute('aria-describedby', error.id);
  }

  function update() {
    if (form.hidden) return;
    let count = 0;
    fields.forEach(control => {
      const filled = valid(control);
      control.closest('.entry').classList.toggle('filled', filled);
      if (filled) count++;
    });
    form.classList.toggle('ready', count === fields.length && agree.checked);
    if (count === last) return;
    last = count;

    progress.textContent = count === fields.length
      ? '5개 항목 작성 완료'
      : '5개 중 ' + count + '개 작성';

    const minutes = hours[count];
    room.style.setProperty('--hour', minutes / 2 + 'deg');
    room.style.setProperty('--minute', (180 + count * 180) + 'deg');
    room.style.setProperty('--daylight', count >= 2 ? '1' : '0');
    room.style.setProperty('--sunset', count === 5 ? '1' : '0');
    room.classList.toggle('on', count === 5);
    room.querySelectorAll('.marks i').forEach((mark, i) => {
      mark.classList.toggle('filled', i < count);
    });
  }

  function edit(event) {
    if (!controls.includes(event.target)) return;
    if (attempted) check(event.target);
    update();
  }

  form.addEventListener('input', edit);
  form.addEventListener('change', edit);
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (form.hidden) return;
    attempted = true;
    controls.forEach(check);
    update();

    const first = controls.find(control => !valid(control));
    if (first) {
      first.focus({preventScroll:true});
      first.closest('.entry, .finish').scrollIntoView({block:'nearest'});
      return;
    }

    form.hidden = true;
    form.reset();
    progress.hidden = true;
    receipt.hidden = false;
    receipt.focus({preventScroll:true});
    receipt.scrollIntoView({block:'nearest'});
  });

  form.noValidate = true;
  progress.hidden = false;
  window.addEventListener('pageshow', update);
  update();

  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    document.querySelectorAll('button[commandfor]').forEach(button => {
      button.addEventListener('click', () => {
        const dialog = document.getElementById(button.getAttribute('commandfor'));
        if (dialog && !dialog.open) dialog.showModal();
      });
    });
  }
})();
