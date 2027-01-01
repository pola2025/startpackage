document.documentElement.classList.add('enhanced');
document.querySelectorAll('[data-open]').forEach(button => {
  button.addEventListener('click', () => document.getElementById(button.dataset.open).showModal());
});

const inquiry = document.querySelector('#inquiry');
if (inquiry) {
  const fields = [...inquiry.querySelectorAll('[required]')];
  const cover = document.querySelector('.portrait .cover');
  const received = document.querySelector('.received');
  const isComplete = field => {
    if (field.type === 'checkbox') return field.checked;
    if (field.type === 'tel') return /^[+\d][\d\s()-]*$/.test(field.value.trim()) &&
      /^\d{8,15}$/.test(field.value.replace(/\D/g, ''));
    return !!field.value.trim();
  };
  function validate(field) {
    const error = document.getElementById(field.id + '-error');
    if (field.type === 'tel') error.textContent = field.value.trim()
      ? '전화번호를 다시 확인해 주세요.' : '전화받을 번호를 적어 주세요.';
    error.hidden = isComplete(field);
    field.setAttribute('aria-invalid', String(!error.hidden));
    return error.hidden;
  }
  function updateCover() {
    const count = fields.filter(field => field.type !== 'checkbox' && isComplete(field)).length;
    cover.style.setProperty('--level', .7 + count * .06);
    cover.style.transform = 'translateY(' + -count * 3 + 'px)';
  }
  inquiry.addEventListener('input', event => {
    if (event.target.hasAttribute('aria-invalid')) validate(event.target);
    updateCover();
  });
  inquiry.addEventListener('submit', event => {
    event.preventDefault();
    const invalid = fields.filter(field => !validate(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    updateCover();
    inquiry.reset();
    inquiry.hidden = true;
    received.hidden = false;
    received.focus({preventScroll:true});
    received.scrollIntoView({block:'nearest'});
  });
  inquiry.querySelector('button').disabled = false;
  updateCover();
}

const subjects = document.querySelector('.subjects');
if (subjects) {
  const tabs = [...subjects.querySelectorAll('a')];
  const chapters = tabs.map(tab => document.querySelector(tab.hash));
  subjects.setAttribute('role','tablist');
  function selectChapter(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(index === i));
      tab.tabIndex = index === i ? 0 : -1;
      chapters[i].hidden = i !== index;
    });
  }
  tabs.forEach((tab, index) => {
    tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls', chapters[index].id);
    chapters[index].setAttribute('role','tabpanel');
    chapters[index].setAttribute('aria-labelledby',tab.id);
    chapters[index].tabIndex = 0;
    tab.addEventListener('click', event => {
      event.preventDefault();
      selectChapter(index);
    });
    tab.addEventListener('keydown', event => {
      const next = {ArrowRight:(index+1)%tabs.length,ArrowLeft:(index+tabs.length-1)%tabs.length,
        Home:0,End:tabs.length-1,' ':index}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      selectChapter(next);
      tabs[next].focus();
    });
  });
  const compare = document.querySelector('.compare');
  const table = document.querySelector('#comparison');
  function showComparison(open) {
    table.hidden = !open;
    compare.setAttribute('aria-expanded', String(open));
    compare.firstChild.textContent = open ? '비교 닫기 ' : '준비 자료 비교 ';
    compare.lastElementChild.textContent = open ? '−' : '＋';
  }
  compare.hidden = false;
  showComparison(false);
  compare.addEventListener('click', () => showComparison(table.hidden));
  table.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const index = tabs.findIndex(tab => tab.hash === link.hash);
      showComparison(false);
      selectChapter(index);
      tabs[index].focus({preventScroll:true});
      document.querySelector('.binder').scrollIntoView({block:'start'});
    });
  });
  selectChapter(Math.max(0,tabs.findIndex(tab => tab.hash === location.hash)));
}

const stages = [...document.querySelectorAll('.stage')];
if (stages.length) {
  const links = document.querySelectorAll('.milestones a');
  let active = -1;
  let pending = false;
  function followReading() {
    pending = false;
    const marker = Math.max(innerHeight * .47, document.querySelector('header').offsetHeight + 100);
    const bounds = stages.map(stage => stage.getBoundingClientRect());
    const next = Math.max(0,bounds.findLastIndex(rect => rect.top <= marker));
    const progress = next === stages.length - 1 && bounds[next].bottom <= innerHeight
      ? 1 : (marker - bounds[next].top) / bounds[next].height;
    links[next].style.setProperty('--read', Math.min(1, Math.max(.25,progress)));
    if (active === next) return;
    active = next;
    stages.forEach((stage, index) => {
      stage.classList.toggle('current', index === active);
      if (index === active) links[index].setAttribute('aria-current','step');
      else links[index].removeAttribute('aria-current');
    });
  }
  function requestReading() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(followReading);
  }
  addEventListener('scroll',requestReading,{passive:true});
  addEventListener('resize',requestReading);
  document.fonts.ready.then(requestReading);
  followReading();
}
