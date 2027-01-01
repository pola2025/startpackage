(() => {
  const sequence = document.querySelector('.sequence');
  const stage = sequence.querySelector('.stage');
  const pile = stage.querySelector('.pile');
  const sheets = [...pile.querySelectorAll('.sheet')];
  const links = [...stage.querySelectorAll('.contents a')];
  const rows = sheets.map(sheet => [...sheet.querySelectorAll('.entry')]);
  const turn = stage.querySelector('.turn');
  let finishPage;
  function printRow(row) {
    row.classList.add('written');
  }
  const root = document.documentElement;
  const funds = document.querySelector('.spread');
  const route = document.querySelector('.strip ol');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width:820px)');
  const clamp = x => Math.min(1, Math.max(0, x));
  let bound = false, index = -1, unit, start, frame, motion, outgoing;
  let routeTop, routeHeight, fundsTop, fundsHeight;

  function select(next) {
    if (next === index) return;
    clearTimeout(finishPage);
    const prev = sheets[index];
    if (motion) motion.cancel();
    if (outgoing) outgoing.cancel();
    sheets.forEach(item => item.classList.remove('receding'));
    if (prev) {
      prev.classList.remove('active');
      prev.setAttribute('aria-hidden','true');
      links[index].removeAttribute('aria-current');
    }
    const sheet = sheets[next];
    sheet.removeAttribute('aria-hidden');
    sheet.classList.add('active');
    links[next].setAttribute('aria-current','step');
    const forward = next > index;
    if (prev && sheet.animate) {
      // 글이 남은 채 겹치지 않도록 윗장을 먼저 걷고, 다음 장을 올린다.
      prev.classList.add('receding');
      outgoing = prev.animate([
        {translate:'0 -2%', transform:'scale(.965)'},
        {translate:'0 -6%', transform:'scale(.86)'}
      ],{duration:420,easing:'cubic-bezier(.2,.72,.16,1)'});
      outgoing.onfinish = () => prev.classList.remove('receding');
      motion = sheet.animate([
        {translate:forward ? '0 4%' : '0 -3%',scale:.94},
        {translate:'0 0',scale:1}
      ],{duration:360,easing:'cubic-bezier(.2,.72,.16,1)'});

    }
    index = next;
    // 쪽을 넘기다 멈춰도 표가 빈 채로 남지 않게 한다.
    if (rows[next].length > 1) {
      let n = 1;
      function complete() {
        if (next !== index || !bound) return;
        printRow(rows[next][n++]);
        if (n < rows[next].length) finishPage = setTimeout(complete, 155);
      }
      finishPage = setTimeout(complete, 380);
    }
    turn.firstChild.textContent = next === sheets.length-1 ? '회사 진단 보기 ' : '다음 쪽 보기 ';
    turn.href = next === sheets.length-1 ? '#notes' : '#plan-' + (next+1);
  }

  function update() {
    frame = 0;
    if (reduced.matches) return;
    const y = scrollY;
    if (bound) {
      const pos = Math.max(0, (y - start) / unit);
      const next = Math.min(sheets.length-1, Math.floor(pos));
      const phase = clamp(pos - next);
      select(next);
      const z = 1 - Math.pow(1 - clamp(phase / .62), 2);
      const lift = next < sheets.length - 1 ? clamp((phase - .84) / .16) : 0;
      stage.style.setProperty('--zoom', (.917 + .083*z - .036*lift).toFixed(4));
      stage.style.setProperty('--light', z.toFixed(3));
      stage.style.setProperty('--lift', (next * .85 + lift * 2) + 'px');
      const sheet = sheets[next];
      sheet.style.translate = '0 ' + (-lift * 2) + '%';
      sheet.style.setProperty('--underline',clamp(.22 + phase*3.4));
      // 한 번 읽은 답은 같은 쪽에서 되감지 않는다.
      rows[next].forEach((row,i) => {
        if (phase >= i * .12 && !row.classList.contains('written')) printRow(row);
      });
    }
    if (bound) funds.style.setProperty('--paid',clamp((y + innerHeight * .8 - fundsTop) / fundsHeight));
    route.style.setProperty('--route',clamp((y + innerHeight * .85 - routeTop) / routeHeight));
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function layout() {
    clearTimeout(finishPage);
    if (motion) motion.cancel();
    if (outgoing) outgoing.cancel();
    sheets.forEach(item => item.classList.remove('receding'));
    bound = !reduced.matches && innerHeight >= (compact.matches ? 650 : 590) && innerWidth >= 360;
    index = -1;
    root.classList.toggle('bound',bound);
    if (bound) {
      const available = pile.clientHeight;
      const fits = sheets.every(sheet => {
        const body = sheet.querySelector('.body');
        if (!body) return sheet.scrollHeight <= available + 1;
        const needed = [...body.children].map(child => child.offsetHeight);
        const height = compact.matches ? needed[0] + needed[1] + 10 : Math.max(...needed);
        return height + parseFloat(getComputedStyle(body).paddingBottom) <= body.clientHeight + 1 &&
          body.scrollWidth <= body.clientWidth + 1;
      });
      if (!fits) root.classList.remove('bound');
      bound = fits;
    }
    start = sequence.getBoundingClientRect().top + scrollY - document.querySelector('header').offsetHeight;
    unit = Math.round(stage.clientHeight * 1.22);
    sequence.style.setProperty('--travel',(unit*(sheets.length-.16))+'px');
    sheets.forEach((sheet,i) => {
      sheet.classList.remove('active');
      sheet.style.removeProperty('--underline');
      sheet.style.removeProperty('translate');
      if (bound) sheet.setAttribute('aria-hidden','true');
      else sheet.removeAttribute('aria-hidden');
      links[i].removeAttribute('aria-current');
    });
    if (!bound) stage.style.removeProperty('--light');
    route.style.removeProperty('--route');
    fundsTop = funds.querySelector('.ledger').getBoundingClientRect().top + scrollY;
    fundsHeight = funds.querySelector('.ledger').offsetHeight;
    routeTop = route.getBoundingClientRect().top + scrollY;
    routeHeight = compact.matches ? route.offsetHeight : innerHeight * .42;
    update();
  }
  function go(i) {
    if (!bound) return;
    window.scrollTo({top:start + (i === 0 ? 0 : i + .58) * unit,behavior:'instant'});
    update();
  }
  links.forEach((link,i) => link.addEventListener('click',event => {
    if (!bound || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    go(i);
  }));
  turn.addEventListener('click',event => {
    if (bound && index < sheets.length - 1) {
      event.preventDefault();
      go(index + 1);
    }
  });
  if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
    document.querySelectorAll('[data-open]').forEach(button => {
      const dialog = document.getElementById(button.dataset.open);
      dialog.removeAttribute('open');
      dialog.querySelector('form').hidden = false;
      button.addEventListener('click',() => dialog.showModal());
    });
    document.querySelector('footer').classList.add('ready');
  }
  addEventListener('scroll',queue,{passive:true});
  let width = innerWidth, height = innerHeight;
  addEventListener('resize',() => {
    if (width === innerWidth && (height === innerHeight || (matchMedia('(pointer:coarse)').matches && Math.abs(height-innerHeight)<135))) return;
    width = innerWidth;
    height = innerHeight;
    layout();
  });
  reduced.addEventListener('change',layout);
  layout();
  document.fonts.ready.then(layout);
  // 회사 진단의 답이 여러 줄로 바뀌면 그 아래 일정 시작점도 함께 옮긴다.
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(() => {
      routeTop = route.getBoundingClientRect().top + scrollY;
      fundsTop = funds.querySelector('.ledger').getBoundingClientRect().top + scrollY;
      queue();
    });
    observer.observe(document.querySelector('.book'));
  }
})();