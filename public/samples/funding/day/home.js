'use strict';

const root = document.documentElement;
const track = document.querySelector('.dayline');
const stage = track.querySelector('.stage');
const room = track.querySelector('.room');
const dial = track.querySelector('.dial');
const times = [...dial.querySelectorAll('button')];
const pages = track.querySelectorAll('article');
const seasons = [...document.querySelectorAll('.season')];
const windowView = document.querySelector('.window');
const night = document.querySelector('.night');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const short = matchMedia('(max-height: 570px)');
const minutes = times.map(button => {
  const [hour, minute] = button.textContent.split(':').map(Number);
  return 60 * hour + minute;
});
const limit = n => Math.min(1, Math.max(0, n));
const blend = n => limit(n) ** 2 * (3 - 2 * limit(n));
let active = -1;
let scheduled = false;

// 시각 사이에는 바늘과 빛만 움직이고 상담 문장은 해당 시간대 내내 유지한다.
function paintDay(progress) {
  const point = Math.min(4, progress * 4.4);
  const index = Math.round(point);
  const start = Math.min(3, Math.floor(point));
  const part = point - start;
  const minute = Math.round(minutes[start] + (minutes[start+1] - minutes[start]) * blend((part - .23) / .54));
  const clock = pages[index].querySelector('time');
  const label = String(Math.floor(minute / 60)).padStart(2,'0') + ':' + String(minute % 60).padStart(2,'0');
  if (clock.textContent !== label) clock.textContent = label;
  if (active !== index) {
    active = index;
    room.dataset.meeting = index;
    pages.forEach((page, i) => {
      page.classList.toggle('current', i === index);
      times[i].setAttribute('aria-pressed', String(i === index));
    });
  }
  const style = room.style;
  style.setProperty('--hour', minute * .5 + 'deg');
  style.setProperty('--minute', minute * 6 + 'deg');
  style.setProperty('--scale', 1 + .088 * Math.sin(point * Math.PI / 4));
  style.setProperty('--sweep', (point * 30 - 16) + '%');
  style.setProperty('--shine', .88 * Math.sin(Math.PI * point / 4));
  style.setProperty('--daylight', Number(point >= 1.5));
  style.setProperty('--sunset', Number(point >= 3.5));
  room.classList.toggle('on', point >= 3.5);
  dial.style.setProperty('--remaining', (90 - point * 20) + '%');
}

function render() {
  scheduled = false;
  if (!root.classList.contains('running')) return;
  const header = document.querySelector('header').offsetHeight;
  const rect = track.getBoundingClientRect();
  const progress = limit((header - rect.top) / (rect.height - stage.offsetHeight));
  const view = windowView.getBoundingClientRect();
  const middle = innerWidth <= 850 ? (innerHeight + header + view.height) / 2 : (innerHeight + header) / 2;
  const positions = seasons.map(section => section.getBoundingClientRect().top);
  const current = positions.filter(top => top <= middle).length - 1;
  const lastTop = night.getBoundingClientRect().top;

  if (rect.bottom > 0 || active !== 4) paintDay(progress);
  document.body.classList.toggle('lit', (progress * 4.4 >= 3.5 && rect.bottom > header) || lastTop <= header);
  const season = String(Math.max(0, current));
  if (windowView.dataset.season !== season) windowView.dataset.season = season;
  windowView.style.setProperty('--fall', 15 * limit((middle - positions[3]) / innerHeight) + '%');
  night.style.setProperty('--last', 1 + .08 * limit(lastTop / innerHeight));
}

function requestRender() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(render);
  }
}

times.forEach((button, i) => button.addEventListener('click', () => {
  const distance = track.offsetHeight - stage.offsetHeight;
  const start = track.getBoundingClientRect().top + scrollY - document.querySelector('header').offsetHeight;
  scrollTo({top:start + distance * i / 4.4, behavior:'instant'});
  requestRender();
}));

const folders = [...document.querySelectorAll('.switch')].map(group => {
  const buttons = [...group.querySelectorAll('button')];
  function show(index) {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(index === i));
      document.getElementById(button.getAttribute('aria-controls')).hidden = index !== i && !reduce.matches;
    });
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
  return show;
});

function setup() {
  const running = !reduce.matches && !short.matches;
  root.classList.toggle('running', running);
  root.classList.toggle('enhanced', !reduce.matches);
  folders.forEach(show => show(0));
  if (!running) {
    document.body.classList.remove('lit');
    pages.forEach((page, i) => page.querySelector("time").textContent = times[i].textContent);
    active = -1;
    room.removeAttribute('data-meeting');
    room.removeAttribute('style');
    room.classList.remove('on');
    night.removeAttribute('style');
    windowView.removeAttribute('data-season');
  }
  render();
}

if (!('commandForElement' in HTMLButtonElement.prototype)) {
  document.querySelectorAll('[commandfor]').forEach(button => {
    button.addEventListener('click', () => document.getElementById(button.getAttribute('commandfor')).showModal());
  });
}
reduce.addEventListener('change', setup);
short.addEventListener('change', setup);
addEventListener('scroll', requestRender, {passive:true});
addEventListener('resize', requestRender);
addEventListener('pageshow', requestRender);
setup();
