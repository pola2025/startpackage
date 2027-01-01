(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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
  if (form) {
    const fields = [...form.querySelectorAll('.field input, select')];
    const consent = form.querySelector('#agree');
    const progress = document.querySelector('.completion');
    const counter = progress.querySelector('b');
    const marks = [...progress.querySelectorAll('i')];
    const wave = document.querySelector('.jacket .wave');
    const received = document.querySelector('.received');
    function valid(field) {
      if (field === consent) return field.checked;
      if (field.type === 'tel') return /^\+?[\d ().-]+$/.test(field.value.trim()) && /^\d{7,15}$/.test(field.value.replace(/\D/g, ''));
      return Boolean(field.value.trim());
    }
    function validate(field) {
      const error = document.getElementById(field.id + '-error');
      if (field.type === 'tel') error.textContent = field.value.trim() ? '전화번호를 다시 확인해 주세요.' : '연락받을 전화번호를 적어 주세요.';
      error.hidden = valid(field);
      field.setAttribute('aria-invalid', String(!error.hidden));
      return error.hidden;
    }
    function update() {
      const count = fields.filter(valid).length;
      counter.textContent = count + ' / ' + fields.length;
      marks.forEach((mark, i) => mark.classList.toggle('filled', i < count));
      wave.style.setProperty('--size', reduced.matches ? 1 : .87 + count * .035);
    }
    form.addEventListener('input', event => {
      if (event.target.hasAttribute('aria-invalid')) validate(event.target);
      update();
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const invalid = [...fields, consent].filter(field => !validate(field));
      if (invalid.length) return invalid[0].focus();
      form.reset();
      form.hidden = true;
      received.hidden = false;
      received.focus();
    });
    reduced.addEventListener('change', update);
    progress.hidden = false;
    form.querySelector('.submit').disabled = false;
    update();
  }

  const directory = document.querySelector('.directory');
  if (directory) {
    const list = directory.querySelector('.topic-list');
    const tabs = Array.from(list.children);
    const pages = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
    function select(index, focus) {
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        pages[i].hidden = !selected;
      });
      if (focus) {
        tabs[index].focus({preventScroll:true});
        if (list.getBoundingClientRect().top < document.querySelector('header').offsetHeight) {
          list.scrollIntoView({block:'start'});
        }
      }
    }
    list.setAttribute('role', 'tablist');
    tabs.forEach((tab, i) => {
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', pages[i].id);
      pages[i].setAttribute('role', 'tabpanel');
      tab.addEventListener('click', e => {
        e.preventDefault();
        select(i, true);
      });
      pages[i].querySelector('.more').addEventListener('click', e => {
        e.preventDefault();
        select((i+1)%tabs.length, true);
      });
      tab.addEventListener('keydown', e => {
        const keys = { ArrowLeft: i-1, ArrowRight: i+1, Home: 0, End: tabs.length-1, ' ': i };
        if (!Object.hasOwn(keys, e.key)) return;
        e.preventDefault();
        select((keys[e.key] + tabs.length)%tabs.length, true);
      });
    });
    directory.classList.add('interactive');
    select(Math.max(0,tabs.findIndex(tab => tab.hash === location.hash)), false);
  }

  document.querySelectorAll('.samples').forEach(group => {
    const examples = [...group.nextElementSibling.children];
    const buttons = [...group.children];
    function choose(index) {
      examples.forEach((example, i) => {
        example.hidden = index !== i;
        buttons[i].setAttribute('aria-pressed', String(index === i));
      });
    }
    buttons.forEach((button, i) => button.addEventListener('click', () => choose(i)));
    choose(0);
    group.hidden = false;
  });

  const map = document.querySelector('.roadmap');
  if (map) {
    const links = [...map.querySelectorAll('a')];
    const steps = links.map(link => document.getElementById(link.hash.slice(1)));
    let active = -1;
    let frame;
    function trace() {
      frame = null;
      const rects = steps.map(step => step.getBoundingClientRect());
      const center = document.querySelector('header').offsetHeight + innerHeight * .32;
      let index = 0;
      rects.forEach(({top, height}, i) => {
        if (top <= center) index = i;
        const progress = Math.max(0, Math.min(1, (innerHeight - top) / Math.min(height * .86, innerHeight * .78)));
        steps[i].style.setProperty('--trace', reduced.matches ? 1 : progress);
      });
      if (active === index) return;
      active = index;
      links.forEach((link,i) => {
        if (i === index) link.setAttribute('aria-current','step');
        else link.removeAttribute('aria-current');
      });
      map.style.setProperty('--reach', .86 + index * .04);
    }
    function requestTrace() {
      if (!frame) frame = requestAnimationFrame(trace);
    }
    addEventListener('scroll', requestTrace, {passive:true});
    addEventListener('resize', requestTrace);
    reduced.addEventListener('change', requestTrace);
    document.fonts.ready.then(requestTrace);
    trace();
  }
})();
