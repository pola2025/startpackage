(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const bind = document.querySelector('.bind');
  const desk = bind.querySelector('.desk');
  const dock = desk.querySelector('.dock');
  const plan = dock.querySelector('.plan');
  const head = plan.querySelector('.plan-head');
  const jump = desk.querySelector('.jump');
  const label = jump.querySelector('span');
  const reader = document.querySelector('.reader');
  const group = reader.querySelector('.tabs');
  const tabs = [...group.querySelectorAll('a')];
  const topics = [...reader.querySelectorAll('.topic')];
  const tiles = [...plan.querySelectorAll('.tile')];
  const draws = [...document.querySelectorAll('.draw')];

  // 두 사진이 모두 준비된 뒤 완성 사진을 한 번만 드러낸다.
  function loaded(img) {
    if (img.complete) return Promise.resolve(img.naturalWidth > 0);
    return new Promise(resolve => {
      img.addEventListener('load', () => resolve(true), {once:true});
      img.addEventListener('error', () => resolve(false), {once:true});
    });
  }

  let observer;
  async function draw(scene) {
    const ok = await Promise.all([...scene.querySelectorAll('img')].map(loaded));
    if (!scene.classList.contains('wait')) return;
    scene.classList.remove('wait');
    if (ok.every(Boolean) && !reduce.matches) scene.classList.add('play');
  }

  // 사진 속 모니터와 태블릿을 세 겹으로 나눠 차례로 그리고, 점검 항목을 누르면 그 화면만 다시 그린다.
  function inspect(scene,list) {
    const size = [3344,1882];
    const parts = [
      {key:'a',box:[43.4,45,54.7,60.7],rise:true},   // 허용된 항목: 계획과 집행 막대
      {key:'c',box:[62.5,62.4,67.5,74.5]},           // 계약 내용: 태블릿의 월별 집행
      {key:'b',box:[55.4,45.9,60.3,57.9]}            // 증빙 방법: 증빙 확인 막대
    ];
    const order = [parts[0],parts[2],parts[1]];
    const ref = scene.querySelector('.base img');
    parts.forEach(part => {
      const img = part.img = new Image();
      img.alt = '';
      img.className = 'part';
      img.srcset = `photos/spend-${part.key}-1200.webp 1200w, photos/spend-${part.key}-2560.webp 2560w`;
      img.sizes = '100vw';
      img.src = `photos/spend-${part.key}-1200.webp`;
      scene.append(img);
    });
    scene.classList.add('layers');
    // 사진이 잘려 놓인 자리에서 그래프의 위치를 백분율로 구한다.
    function place([x1,y1,x2,y2]) {
      const w = ref.clientWidth, h = ref.clientHeight, k = Math.max(w/size[0],h/size[1]);
      const [px,py] = getComputedStyle(ref).objectPosition.split(' ').map(parseFloat);
      const x = v => ((w-size[0]*k)*px/100 + v/100*size[0]*k)/w*100;
      const y = v => ((h-size[1]*k)*py/100 + v/100*size[1]*k)/h*100;
      return [x(x1),y(y1),x(x2),y(y2)];
    }
    function grow(part,delay = 0) {
      const [l,t,r,b] = place(part.box);
      const from = part.rise ? `inset(${b}% 0 0 0)` : `inset(0 ${100-l}% 0 0)`;
      const to = part.rise ? `inset(${t}% 0 0 0)` : `inset(0 ${100-r}% 0 0)`;
      part.img.getAnimations().forEach(run => run.cancel());
      part.img.animate({clipPath:[from,to]},{duration:1100,delay,easing:'cubic-bezier(.22,.7,.2,1)',fill:'backwards'});
    }
    const legend = list.querySelector('legend'), boxes = [...list.querySelectorAll('input')];
    let timer;
    boxes.forEach((box,i) => box.addEventListener('change',() => {
      legend.textContent = boxes.every(item => item.checked) ? '점검을 마쳤습니다' : '지출 전 점검';
      if (!box.checked) return;
      clearTimeout(timer);
      parts.forEach(part => part.img.classList.toggle('dim',part !== parts[i]));
      grow(parts[i]);
      timer = setTimeout(() => parts.forEach(part => part.img.classList.remove('dim')),1900);
    }));
    const watch = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      watch.disconnect();
      Promise.all([...scene.querySelectorAll('img')].map(loaded)).then(() => {
        scene.classList.add('shown');
        order.forEach((part,i) => grow(part,i*750));
      });
    },{threshold:.55});
    watch.observe(scene);
    return watch;
  }

  if (!reduce.matches) {
    const hero = desk.querySelector('.hero');
    hero.classList.add('wait');
    draw(hero);
    if ('IntersectionObserver' in window) {
      observer = inspect(document.querySelector('.spend'),document.querySelector('.checklist'));
    }
  }

  // 움직임 줄이기에서는 모든 상담 내용을 순서대로 유지한다.
  let active = 0;
  function show(index) {
    active = index;
    const all = reduce.matches;
    if (all) group.removeAttribute('role');
    else group.setAttribute('role','tablist');
    tabs.forEach((tab,i) => {
      const topic = topics[i];
      const selected = index === i;
      topic.hidden = !all && !selected;
      topic.classList.toggle('selected',!all && selected);
      tab.tabIndex = all || selected ? 0 : -1;
      if (all) {
        tab.removeAttribute('role');
        tab.removeAttribute('aria-selected');
        tab.removeAttribute('aria-controls');
        topic.removeAttribute('role');
        topic.removeAttribute('aria-labelledby');
        topic.removeAttribute('tabindex');
      } else {
        tab.setAttribute('role','tab');
        tab.setAttribute('aria-selected',String(selected));
        tab.setAttribute('aria-controls',topic.id);
        topic.setAttribute('role','tabpanel');
        topic.setAttribute('aria-labelledby',tab.id);
        topic.tabIndex = 0;
      }
    });
  }

  function go(index) {
    show(index);
    tabs[index].focus({preventScroll:true});
    reader.scrollIntoView({block:'start'});
  }

  tabs.forEach((tab,index) => {
    tab.addEventListener('click',event => {
      if (reduce.matches) return;
      event.preventDefault();
      show(index);
    });
    tab.addEventListener('keydown',event => {
      if (reduce.matches) return;
      const n = tabs.length;
      const dest = {ArrowLeft:(index+n-1)%n,ArrowRight:(index+1)%n,Home:0,End:n-1,' ':index}[event.key];
      if (!Number.isInteger(dest)) return;
      event.preventDefault();
      show(dest);
      tabs[dest].focus({preventScroll:true});
    });
    tiles[index].addEventListener('click',event => {
      if (reduce.matches || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      go(index);
    });
  });

  function followHash() {
    const index = topics.findIndex(topic => '#' + topic.id === location.hash);
    if (index >= 0 && !reduce.matches) go(index);
  }
  addEventListener('hashchange',followHash);

  if (typeof document.querySelector('dialog').showModal === 'function') {
    document.querySelectorAll('[data-open]').forEach(button => {
      button.addEventListener('click',() => document.getElementById(button.dataset.open).showModal());
    });
    root.classList.add('enhanced');
  }

  const clamp = x => Math.min(1,Math.max(0,x));
  function ease(x) {
    const t = clamp(x);
    return t*t*(3-2*t);
  }

  let start, distance, frame, last;
  function paint() {
    frame = 0;
    if (!distance) return;
    const t = clamp((scrollY-start)/distance);
    if (t === last) return;
    last = t;
    const text = t < .9 ? '계획 모아 보기' : '제도별로 보기';
    if (label.textContent !== text) label.textContent = text;
    desk.style.setProperty('--fade',ease(t/.2));
    desk.style.setProperty('--move',ease((t-.2)/.46));
    desk.style.setProperty('--join',ease((t-.66)/.24));
  }

  // 처음과 가장 넓게 벌어진 상태를 측정해 카드와 안내 링크의 영역을 분리한다.
  function layout() {
    const moving = !reduce.matches && innerHeight >= 580;
    root.classList.toggle('motion',moving);
    desk.removeAttribute('style');
    distance = 0;
    last = -1;
    label.textContent = '제도별로 보기';
    if (!moving) return;

    const box = desk.getBoundingClientRect();
    const from = dock.getBoundingClientRect();
    const link = jump.getBoundingClientRect();
    const height = parseFloat(getComputedStyle(desk).minHeight);
    const extra = Math.max(0,box.height-height);
    const pin = document.querySelector('header').offsetHeight-extra;
    const width = Math.min(box.width*.9,1020);
    const px = (key,value) => desk.style.setProperty(key,value+'px');
    px('--rest',from.height);
    px('--pin',pin);
    px('--grow',width-from.width);
    px('--dx',box.left+(box.width-width)/2-from.left);
    px('--jx',box.left+(box.width-link.width)/2-link.left);

    desk.style.setProperty('--move',1);
    const tall = plan.getBoundingClientRect().height;
    const title = head.getBoundingClientRect().height;
    const room = link.top-box.top-extra;
    if (tall+title+24 > room) {
      root.classList.remove('motion');
      desk.removeAttribute('style');
      return;
    }
    px('--dy',box.top+extra+(room-tall+title)/2-from.top);
    start = bind.getBoundingClientRect().top+scrollY-pin;
    distance = bind.getBoundingClientRect().height-box.height;
    paint();
  }

  jump.addEventListener('click',event => {
    if (!distance || last >= .9) return;
    event.preventDefault();
    scrollTo({top:start+distance,behavior:'smooth'});
  });

  function configure() {
    if (reduce.matches) {
      observer?.disconnect();
      draws.forEach(scene => scene.classList.remove('wait','play','layers','shown'));
    }
    show(active);
    layout();
  }

  configure();
  followHash();
  reduce.addEventListener('change',configure);
  addEventListener('resize',layout);
  addEventListener('pageshow',layout);
  addEventListener('scroll',() => {
    if (distance && !frame) frame = requestAnimationFrame(paint);
  },{passive:true});
})();