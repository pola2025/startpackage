// 휴대폰에서 고르는 칸(select)을 누르면 아래에서 시트가 올라온다.
// select 는 그대로 두고 값만 넣으므로 빈칸 확인과 접수 동작은 바뀌지 않는다. 넓은 화면과 스크립트가 꺼진 때에는 원래 목록을 쓴다.
// 스타트패키지 미리보기 창은 폼 보내기를 막아 두어 신청 단추를 눌러도 완료 모습이 나오지 않는다.
// 이 예시는 어디에도 보내지 않으므로 그 창 안에서만 단추를 누르면 확인 차례를 바로 부른다.
if (self !== top) document.querySelector('main form')?.addEventListener('click',event => {
  const button = event.target.closest('button[type=submit]');
  if (!button) return;
  event.preventDefault();
  button.form.dispatchEvent(new SubmitEvent('submit',{bubbles:true,cancelable:true,submitter:button}));
});

(() => {
  const {accent = '#164de5', on = '#fff', paper = '#fff', ink = '#16213a'} = document.currentScript.dataset;
  const selects = [...document.querySelectorAll('main form select')];
  const sheet = document.createElement('dialog');
  if (!selects.length || !sheet.showModal) return;
  const narrow = matchMedia('(max-width:760px)');

  const style = document.createElement('style');
  style.textContent = `
button.sheet-open.sheet-open{display:none;position:absolute;z-index:2;margin:0;padding:0;border:0;border-radius:6px;background:none;box-shadow:none;min-height:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
button.sheet-open.sheet-open:focus-visible{outline:3px solid ${accent};outline-offset:2px}
@media(max-width:760px){button.sheet-open.sheet-open{display:block}}
html:has(dialog.sheet[open]){overflow:hidden}
dialog.sheet.sheet{position:fixed;inset:auto 0 0;box-sizing:border-box;width:100%;max-width:none;max-height:82dvh;margin:0;padding:8px 20px calc(20px + env(safe-area-inset-bottom));border:0;border-radius:20px 20px 0 0;background:${paper};color:${ink};box-shadow:0 -12px 40px #0003;overflow:auto;overscroll-behavior:contain;transform:none;transition:transform .28s cubic-bezier(.2,.8,.2,1)}
dialog.sheet.sheet::backdrop{background:#0b16288c;transition:opacity .28s}
@starting-style{dialog.sheet.sheet[open]{transform:translateY(100%)}dialog.sheet.sheet[open]::backdrop{opacity:0}}
@media(prefers-reduced-motion:reduce){dialog.sheet.sheet,dialog.sheet.sheet::backdrop{transition:none}}
.sheet .sheet-head{position:sticky;top:-8px;z-index:1;display:flex;align-items:center;justify-content:space-between;background:${paper};padding:8px 0}
.sheet .sheet-head strong{font-size:20px;font-weight:750;letter-spacing:-.03em}
.sheet .sheet-list{display:grid;gap:8px}
.sheet .sheet-list.wide{grid-template-columns:1fr 1fr}
.sheet.sheet button{min-height:50px;margin:0;padding:0 14px;border:1px solid color-mix(in srgb,${ink} 18%,transparent);border-radius:10px;background:none;color:${ink};font:600 16px/1.2 inherit;font-family:inherit;text-align:left;letter-spacing:-.02em;cursor:pointer}
.sheet.sheet button[aria-pressed=true]{background:${accent};border-color:${accent};color:${on};font-weight:750}
.sheet.sheet button:focus-visible{outline:3px solid ${accent};outline-offset:2px}
.sheet.sheet .sheet-close{border:0;padding:0 4px;min-width:50px;text-align:right}`;
  document.head.append(style);

  sheet.className = 'sheet';
  sheet.setAttribute('aria-labelledby','sheet-title');
  const head = document.createElement('div'), title = document.createElement('strong'), close = document.createElement('button'), list = document.createElement('div');
  head.className = 'sheet-head'; title.id = 'sheet-title'; close.type = 'button'; close.className = 'sheet-close'; close.textContent = '닫기';
  head.append(title,close); sheet.append(head,list); document.body.append(sheet);
  close.addEventListener('click',() => sheet.close());
  sheet.addEventListener('click',event => { if (event.target === sheet) sheet.close(); });

  selects.forEach(select => {
    const name = select.id === 'region' || select.id === 'area' ? '지역' : '업종';
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'sheet-open';
    open.setAttribute('aria-haspopup','dialog');
    if (getComputedStyle(select.parentElement).position === 'static') select.parentElement.style.position = 'relative';
    select.after(open);

    const fit = () => {
      Object.assign(open.style,{left:select.offsetLeft+'px',top:select.offsetTop+'px',width:select.offsetWidth+'px',height:select.offsetHeight+'px'});
      select.tabIndex = narrow.matches ? -1 : 0;
      if (narrow.matches) select.setAttribute('aria-hidden','true'); else select.removeAttribute('aria-hidden');
    };
    const say = () => open.setAttribute('aria-label',`${name} ${select.value ? select.selectedOptions[0].text : '고르기'}`);
    new ResizeObserver(fit).observe(select);
    addEventListener('resize',fit);
    fit(); say();
    select.addEventListener('change',say);
    // 빈칸 안내가 이 칸으로 초점을 보낼 때 시트를 여는 단추가 받는다.
    select.addEventListener('focus',() => {
      if (!narrow.matches) return;
      const note = select.getAttribute('aria-describedby');
      if (note) open.setAttribute('aria-describedby',note);
      open.focus({preventScroll:true});
    });

    open.addEventListener('click',() => {
      title.textContent = `${name} 선택`;
      const options = [...select.options].filter(option => option.value);
      list.className = options.length > 10 ? 'sheet-list wide' : 'sheet-list';
      list.replaceChildren(...options.map(option => {
        const item = document.createElement('button');
        item.type = 'button';
        item.textContent = option.text;
        item.setAttribute('aria-pressed',String(option.selected));
        item.addEventListener('click',() => {
          select.value = option.value;
          for (const type of ['input','change']) select.dispatchEvent(new Event(type,{bubbles:true}));
          sheet.close();
        });
        return item;
      }));
      sheet.showModal();
      sheet.scrollTop = 0;
      (list.querySelector('[aria-pressed=true]') || close).focus({preventScroll:true});
    });
  });
  narrow.addEventListener('change',() => { if (sheet.open) sheet.close(); dispatchEvent(new Event('resize')); });
})();
