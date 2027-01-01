'use strict';

const room = document.querySelector('.room');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

// 각 장면에서 같은 벽시계와 창가의 빛을 함께 맞춘다.
function daylight(minutes) {
  if (reduce.matches) return;
  const progress = (minutes - 510) / 600;
  room.style.setProperty('--hour', minutes * .5 + 'deg');
  room.style.setProperty('--minute', (minutes % 60) * 6 + 'deg');
  room.style.setProperty('--daylight', Number(progress >= .25));
  room.style.setProperty('--sunset', Number(progress >= .78));
  room.style.setProperty('--shine', .9 * Math.sin(progress * Math.PI));
  room.style.setProperty('--sweep', (120 * progress - 16) + '%');
  room.classList.toggle('on', progress >= .78);
}

const form = document.querySelector('#request');
if (form) {
  const fields = [...form.querySelectorAll('input, select')];
  const phone = document.querySelector('#phone');
  const valid = input => {
    if (input.type === 'checkbox') return input.checked;
    if (input === phone) return /^[+\d\s()-]+$/.test(input.value) && /^\d{8,15}$/.test(input.value.replace(/\D/g,''));
    return Boolean(input.value.trim());
  };
  function check(input) {
    if (input === phone) document.querySelector('#phone-error').textContent = input.value.trim()
      ? '전화번호를 다시 확인해 주세요.' : '연락받을 전화번호를 입력해 주세요.';
    input.setAttribute('aria-invalid',String(!valid(input)));
  }
  function update() {
    const count = fields.filter(input => input.type !== 'checkbox' && valid(input)).length;
    const completed = form.hidden ? 5 : count;
    room.classList.toggle('counting', !reduce.matches && completed >= 2 && completed <= 4);
    room.querySelectorAll('.signals i').forEach((signal, i) => signal.classList.toggle('filled', i < completed));
    if (reduce.matches) {
      room.removeAttribute('style');
      room.classList.remove('on');
    } else daylight([510,615,720,855,960,1110][completed]);
  }
  form.noValidate = true;
  form.addEventListener('input',event => {
    if (event.target.hasAttribute('aria-invalid')) check(event.target);
    update();
  });
  form.addEventListener('submit',event => {
    event.preventDefault();
    fields.forEach(check);
    const first = fields.find(input => !valid(input));
    if (first) {
      first.focus();
      return;
    }
    form.reset();
    form.hidden = true;
    const receipt = document.querySelector('.receipt');
    receipt.hidden = false;
    receipt.focus({preventScroll:true});
    document.querySelector('.application').scrollIntoView({block:'center'});
    update();
  });
  reduce.addEventListener('change', update);
  update();
}

if (!('commandForElement' in HTMLButtonElement.prototype)) {
  document.querySelectorAll('[commandfor]').forEach(button => {
    button.addEventListener('click', () => document.getElementById(button.getAttribute('commandfor')).showModal());
  });
}
const notebook = document.querySelector('.notebook');
if (notebook) {
  const choices = [...notebook.querySelectorAll('button')];
  const clock = document.querySelector('.studio-title time');
  function select(button) {
    const time = button.dataset.time;
    const [hour, minute] = time.split(':').map(Number);
    clock.textContent = time;
    room.dataset.meeting = {'11:00':'2','14:30':'3'}[time] || '';
    daylight(hour * 60 + minute);
    choices.forEach(choice => {
      choice.setAttribute('aria-pressed', String(choice === button));
      document.getElementById(choice.getAttribute('aria-controls')).hidden = choice !== button;
    });
  }
  function setupBook() {
    document.documentElement.classList.toggle('enhanced', !reduce.matches);
    if (reduce.matches) {
      notebook.querySelectorAll('article').forEach(article => article.hidden = false);
      clock.textContent = '08:30';
      room.removeAttribute('style');
      room.removeAttribute('data-meeting');
      room.classList.remove('on');
    } else select(choices[0]);
  }
  choices.forEach(button => button.addEventListener('click', () => select(button)));
  reduce.addEventListener('change', setupBook);
  setupBook();
}
const processView = document.querySelector('.process');
if (processView) {
  const sections = [...document.querySelectorAll('.steps section')];
  const stops = [...document.querySelectorAll('.stops a')];
  const strip = document.querySelector('.stops');
  const photo = document.querySelector('.office');
  const route = document.querySelector('.route');
  const narrow = matchMedia('(max-width:850px)');
  let pending = false;
  let current = -1;
  function render() {
    pending = false;
    if (reduce.matches) return;
    const top = getComputedStyle(route).position === 'sticky'
      ? route.getBoundingClientRect().bottom + (narrow.matches ? photo.offsetHeight : 0)
      : document.querySelector('header').offsetHeight;
    const center = (innerHeight + top) / 2;
    const rects = sections.map(section => section.getBoundingClientRect());
    const index = Math.max(0,rects.filter(rect => rect.top <= center).length - 1);
    if (current !== index) {
      current = index;
      stops.forEach((link, i) => {
        link.classList.toggle('passed', i < current);
        if (i === current) link.setAttribute('aria-current','step');
        else link.removeAttribute('aria-current');
        sections[i].style.setProperty('--ink', i <= current ? 1 : .16);
      });
      photo.dataset.light = ['morning','morning','noon','noon','dusk'][index];
    }
    const part = Math.max(0,Math.min(1,(center - rects[index].top) / rects[index].height));
    const progress = Math.min(1,Math.max(0,(index + part - .5) / (sections.length - 1)));
    strip.style.setProperty('--elapsed',progress);
    photo.style.setProperty('--sweep', (progress * 135 - 8) + '%');
    photo.style.setProperty('--shine',.85);
    photo.style.setProperty('--zoom',1 + .055 * Math.sin(progress * Math.PI));
  }
  function schedule() {
    if (!pending && !reduce.matches) {
      pending = true;
      requestAnimationFrame(render);
    }
  }
  function setupWalk() {
    if (reduce.matches) {
      current = -1;
      strip.removeAttribute('style');
      photo.removeAttribute('style');
      photo.removeAttribute('data-light');
      sections.forEach(section => section.removeAttribute('style'));
      stops.forEach(link => {
        link.removeAttribute('aria-current');
        link.classList.remove('passed');
      });
    } else schedule();
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  reduce.addEventListener('change', setupWalk);
  setupWalk();
}
