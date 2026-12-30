(() => {
  const part = document.body.dataset.part || "A";
  const esc = (s) =>
    String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  const tg = (html, n, label, cls = "", tag = "span") =>
    `<${tag} class="target ring ${cls}" data-go="${n}" data-detail-label="${esc(label)}">${html}</${tag}>`;

  /* ---------- icons ---------- */
  const I = {
    app: '<svg viewBox="0 0 256 256"><rect x="8" y="8" width="240" height="240" rx="56" fill="#2563eb"/><rect x="40" y="56" width="102" height="144" rx="18" fill="#fff"/><rect x="154" y="56" width="62" height="144" rx="18" fill="#fff" opacity=".42"/><path d="m66 98 30 30-30 30" fill="none" stroke="#1d4ed8" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/><path d="M185 101c3 17 9 23 25 27-16 4-22 10-25 27-3-17-9-23-25-27 16-4 22-10 25-27Z" fill="#fff"/></svg>',
    muse: '<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#1c2b4a"/><text x="24" y="32" text-anchor="middle" font-size="22" font-weight="700" fill="#fff" font-family="Segoe UI,sans-serif">M</text></svg>',
    folder:
      '<svg viewBox="0 0 48 48"><path fill="#e8a33d" d="M4 10a3 3 0 0 1 3-3h11l4 4h19a3 3 0 0 1 3 3v24a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z"/><path fill="#f8c95c" d="M4 16h40v20a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z"/></svg>',
    drive:
      '<svg viewBox="0 0 48 48"><rect x="5" y="14" width="38" height="22" rx="3" fill="#cfd6df"/><rect x="5" y="28" width="38" height="8" rx="2" fill="#9aa6b5"/><circle cx="37" cy="32" r="1.6" fill="#3cd070"/><path fill="#0078d4" d="M12 17h7v7h-7zM20 17h7v7h-7zM12 25h7v2h-7zM20 25h7v2h-7z" opacity=".9"/></svg>',
    pc: '<svg viewBox="0 0 48 48"><rect x="6" y="8" width="36" height="24" rx="2" fill="#3b8fe0"/><rect x="9" y="11" width="30" height="18" fill="#9fd0ff"/><rect x="18" y="34" width="12" height="3" fill="#7b8794"/><rect x="13" y="37" width="22" height="3" rx="1" fill="#9aa6b5"/></svg>',
    bin: '<svg viewBox="0 0 48 48"><path fill="#cfd8e3" d="M12 12h24l-2.5 30h-19Z"/><path fill="#9aa6b5" d="M10 9h28v4H10z"/><path d="M18 17v20M24 17v20M30 17v20" stroke="#9aa6b5" stroke-width="2"/></svg>',
    g: '<svg viewBox="0 0 48 48"><path fill="#fbbc05" d="M10.5 28.6A13.9 13.9 0 0 1 10.1 24c0-1.6.3-3.1.8-4.6L4 14.1A23.8 23.8 0 0 0 0 24c0 3.9.9 7.5 2.6 10.7Z"/><path fill="#ea4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.5l6.8-6.8A23.6 23.6 0 0 0 24 0 24 24 0 0 0 2.6 13.3l7.9 6.1A14.3 14.3 0 0 1 24 9.5Z"/><path fill="#34a853" d="M24 38.5c-6.3 0-11.6-4-13.5-9.9l-7.9 6.1A24 24 0 0 0 24 48c6.2 0 11.9-2.2 16.1-6.1l-7.5-5.8a14.6 14.6 0 0 1-8.6 2.4Z"/><path fill="#4285f4" d="M47.5 24.5c0-1.6-.2-3.3-.5-4.9H24v9.3h13.2a11.3 11.3 0 0 1-4.6 7.2l7.5 5.8c4.4-4 7.4-10 7.4-17.4Z"/></svg>',
    apple:
      '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8a4.6 4.6 0 0 0-3.6-2c-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9a4.9 4.9 0 0 0-4.1 2.5c-1.8 3.1-.5 7.6 1.3 10.1.8 1.2 1.8 2.6 3.1 2.5 1.3-.1 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4a10.7 10.7 0 0 0 1.4-2.8 4.3 4.3 0 0 1-2.5-4.1ZM14 5.2A4.3 4.3 0 0 0 15 2a4.4 4.4 0 0 0-2.9 1.5 4.1 4.1 0 0 0-1 3.1A3.7 3.7 0 0 0 14 5.2Z"/></svg>',
    win: '<svg viewBox="0 0 24 24"><path fill="#0078d4" d="M2 2h9.5v9.5H2zM12.5 2H22v9.5h-9.5zM2 12.5h9.5V22H2zM12.5 12.5H22V22h-9.5z"/></svg>',
    chrome:
      '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#db4437"/><path fill="#0f9d58" d="M24 46a22 22 0 0 1-19-33l11 19a9 9 0 0 0 15.6 0l-6.5 14Z"/><path fill="#ffcd40" d="M43 13a22 22 0 0 1-18.9 33l11-19a9 9 0 0 0 0-9Z"/><circle cx="24" cy="24" r="9.5" fill="#fff"/><circle cx="24" cy="24" r="7.5" fill="#4285f4"/></svg>',
    codex:
      '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14.2" fill="none" stroke="#000" stroke-width="2.4"/><path d="m10.2 12.3 3.4 3.7-3.4 3.7" fill="none" stroke="#000" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.4 20h5.6" stroke="#000" stroke-width="2.3" stroke-linecap="round"/></svg>',
  };
  /* ---------- terminal ---------- */
  const LOGO = [
    "          ⣀⣤⣤⣤⣀⣀",
    "       ⣠⣶⣿⣿⣿⣿⣿⣿⣿⣿⣦⣤⣤⣤⣤⣤⣤⡀",
    "     ⢀⣾⣿⣿⠿⠋⠉⠉⢉⣭⣿⣿⣿⣿⣿⠿⣿⣿⣿⣿⣷⣄",
    "    ⣀⣾⣿⣿⠃ ⣀⣴⣾⣿⣿⡿⠟⠋ ⣀⡀ ⠈⠙⢿⣿⣿⣧",
    " ⣀⣶⣿⣿⣿⣿⡇ ⢸⣿⣿⡿⠛⠉⢀⣠⣴⣿⣿⣿⣷⣦⣀⠈⢻⣿⣿⡇",
    "⣰⣿⣿⡿⢿⣿⣿⡇ ⢸⣿⣿⢀⣤⣶⣿⣿⣿⠟⠛⠻⣿⣿⣿⣿⣮⣿⣿⡷",
    "⢰⣿⣿⡟⠁⢸⣿⣿⡇ ⢸⣿⣿⣿⣿⠿⠿⣿⣿⣿⣦⣄⡀⠈⠛⠿⣿⣿⣿⣧⡀",
    "⣾⣿⣿⠃ ⢸⣿⣿⡇ ⢸⣿⣿⠋⠁  ⠈⠙⢻⣿⣿⣿⣶⣤⡀ ⠹⢿⣿⣷⡄",
    "⢸⣿⣿⣇ ⠸⣿⣿⣷⣦⣼⣿⣿      ⢸⣿⣿⠻⢿⣿⣿⡇ ⠘⣿⣿⣿",
    "⠈⢿⣿⣿⣦⡀⠈⠛⠿⣿⣿⣿⣿⣄⡀  ⢀⣠⣼⣿⣿  ⣿⣿⡇  ⣿⣿⣿⠇",
    "  ⢻⣿⣿⣿⣷⣦⣀⠈⠙⠻⣿⣿⣿⣶⣶⣿⣿⣿⣿⣿  ⣿⣿⡇ ⣠⣿⣿⣿",
    "  ⢸⣿⣿⡿⢿⣿⣿⣿⣦⣠⣴⣿⣿⣿⡿⠟⠋⢸⣿⣿  ⣿⣿⣷⣴⣿⣿⣿⠃",
    "  ⠘⣿⣿⣷ ⠈⠛⢿⣿⣿⣿⠿⠋⠉ ⣠⣴⣿⣿⣿  ⣿⣿⣿⣿⣿⠟⠁",
    "   ⠻⣿⣿⣿⣤⣀ ⠈⠉ ⢀⣤⣶⣿⣿⣿⠿⠟⠁ ⣰⣿⣿⡟⠋⠁",
    "    ⠈⠿⣿⣿⣿⣿⣶⣾⣿⣿⣿⣿⠟⠋⠁  ⣠⣼⣿⣿⡟",
    "       ⠙⠛⠛⠛⠻⠛⢿⣿⣿⣿⣿⣷⣾⣿⣿⣿⡿⠏",
    "              ⠈⠙⠛⠿⠿⠿⠿⠛⠉",
  ];
  function fmt(line) {
    let out = "",
      re = /\[\[([a-z ]+)\|(.*?)\]\]/g,
      last = 0,
      m;
    while ((m = re.exec(line))) {
      out +=
        esc(line.slice(last, m.index)) +
        `<span class="${m[1]}">${esc(m[2])}</span>`;
      last = re.lastIndex;
    }
    out += esc(line.slice(last));
    return out.replace(/\{CUR\}/g, '<span class="cur"></span>');
  }
  const T = (lines) =>
    lines
      .map((l) =>
        typeof l === "object" ? l.html : `<div class="ln">${fmt(l)}</div>`,
      )
      .join("");
  const tline = (text, n, label, cls = "", rest = "") => {
    const [, lead, body] = text.match(/^( *)(.*)$/);
    const tail = rest ? `<span class="${cls}">${fmt(rest)}</span>` : "";
    return {
      html: `<div class="ln">${lead}${tg(fmt(body), n, label, "tl " + cls, "span")}${tail}</div>`,
    };
  };
  const footerTyping = (model) => [
    "",
    `  [[dim|${model || "GPT-6.2-Sol xhigh"} · 100% context left]]`,
    "  [[dim|tab to queue message]]",
  ];
  const DIR = "C:\\bas_mkt";
  const head = () => [
    "",
    `  [[bl|>_ ]][[b|OpenAI Codex]][[dim| (v0.174.0)]]`,
    `     [[dim|${DIR}]]`,
    "",
  ];
  const logo = () =>
    LOGO.map((l) => ({
      html: `<div class="ln logo">${" ".repeat(26)}${esc(l)}</div>`,
    }));
  const footer = (model) => [
    "",
    `  [[dim|${model || "GPT-6.2-Sol xhigh"} · 100% context left]]`,
    "  [[dim|? for shortcuts]]",
  ];
  const inputLine = (text) =>
    text
      ? `[[b|›]] [[typed|${text}]]{CUR}`
      : `[[b|›]] [[dim|Ask Codex to do anything]]`;

  /* ---------- Windows bits ---------- */
  const wTitle = (ico, title) =>
    `<div class="w11-title">${ico ? `<span class="ico">${ico}</span>` : ""}<span>${title}</span><div class="wctl"><i>—</i><i>▢</i><i class="x">✕</i></div></div>`;
  const desk = (inside, opt = {}) =>
    `<div class="screen light"><div class="desk">${inside}${opt.taskbar === false ? "" : `<div class="taskbar"><i class="win">${I.win}</i><i>🔍</i><i style="width:2.6cqw">${I.folder}</i><i style="width:2.6cqw">${I.chrome}</i></div>`}</div></div>`;
  const deskIcon = (ico, name, style) =>
    `<div class="dicon" style="${style}"><span>${ico}</span><b>${name}</b></div>`;

  /* ---------- AI 작업실 ---------- */
  const SETUP = "AI-Workroom-Setup.exe";
  const MANAGER_URL = "https://www.facebook.com/bluesaiko";
  const SETUP_URL = "/education/downloads/" + SETUP;
  const termWin = (body, cls = "") =>
    `<div class="tw ${cls}"><div class="tw-bar"><i>›_</i><span>bas_mkt · 터미널</span><div class="wctl"><i>—</i><i>▢</i><i class="x">✕</i></div></div><div class="term">${body}</div></div>`;
  const DBL =
    '<svg class="dbl-cur" viewBox="0 0 32 32" aria-hidden="true"><path d="M6 3v22l6-5 4 9 4-2-4-9h8Z" fill="#fff" stroke="#111" stroke-width="2" stroke-linejoin="round"/></svg>';
  const museChat = (body) =>
    `<div class="w11 muse-chat">${wTitle(I.muse, "Muse")}<div class="muse-msgs">${body}</div><div class="muse-input">메시지 입력</div></div>`;
  const room = (o = {}) => {
    const row = `<b>bas_mkt</b><span>${DIR}</span>`;
    return `<div class="w11 room ${o.side ? "side" : ""}">${wTitle(I.app, "AI 작업실")}<div class="room-body"><h6>작업 폴더</h6><p>폴더를 더블클릭하면 터미널이 열립니다.</p><div class="room-list">${o.folder ? tg(row + DBL, o.folder, "bas_mkt 더블클릭", "room-row", "div") : `<div class="room-row">${row}</div>`}</div><div class="room-btns">${o.add ? tg("폴더 추가", o.add, "폴더 추가") : "<span>폴더 추가</span>"}<span>목록에서 빼기</span><span>좌우 정렬</span><span class="pri">터미널 열기</span></div></div></div>`;
  };

  /* ---------- Chrome ---------- */
  const chrome = (tabTitle, fav, url, body, extra = "") =>
    `<div class="screen light"><div class="chr"><div class="chr-tabs"><div class="chr-tab"><span class="fav">${fav}</span>${tabTitle}</div><span class="plus">＋</span><div class="wctl"><i>—</i><i>▢</i><i class="x">✕</i></div></div><div class="chr-bar"><span class="nav">←&nbsp;→&nbsp;⟳</span><div class="chr-url"><span class="lock">⊜</span><span class="host">${url}</span></div><span class="icons">☆ ⤓ ⋮</span></div><div class="chr-body">${body}</div>${extra}</div></div>`;


  /* ---------- links: buttons that open the real page in a new tab ---------- */
  const linkBlock = (items) =>
    items && items.length
      ? `<div class="scene-links">${items.map((l) => `<a class="scene-link" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${l.label}</a>`).join("")}</div>`
      : "";

  /* ---------- copy ---------- */
  const copyBlock = (items) =>
    items && items.length
      ? `<div class="copy-list">${items.map((c) => `<div class="copy-item">${c.label ? `<small>${c.label}</small>` : ""}<div class="copy-row"><code class="${c.prompt ? "prompt" : ""}">${esc(c.code)}</code><button type="button" class="copy-btn" data-copy="${esc(c.code)}">복사</button></div></div>`).join("")}</div>`
      : "";

  /* ---------- AI 용어 그림 ---------- */
  const TERMS = [
    ["터미널", "AI와 대화하는 창입니다.", "카카오톡 대화창처럼 여기에 글을 쓰면 AI가 답합니다."],
    ["에이전트", "일을 대신 해 주는 AI입니다.", "대답만 하지 않고 파일까지 직접 만듭니다. 우리는 Codex를 씁니다."],
    ["프롬프트", "내가 AI에게 시키는 말입니다.", "어렵게 쓰지 않아도 됩니다. 교육 화면의 문장을 복사해 붙여 넣으면 됩니다."],
    ["모델", "AI의 두뇌입니다.", "똑똑한 정도와 빠르기가 다릅니다. 미리 맞춰 두어서 고르지 않아도 됩니다."],
    ["결과", "AI가 완성한 파일입니다.", "이미지와 글이 내 노트북의 bas_mkt 폴더에 저장됩니다."],
  ];
  const pin = (n) =>
    `<button type="button" class="pin" data-term="${n}" aria-label="${TERMS[n - 1][0]} 설명 보기">${n}</button>`;
  const TERMS_SCREEN = `<div class="terms" data-on="1"><div class="live"><div class="live-win" data-part="1"><div class="live-bar"><em>›_</em>bas_mkt · 터미널 ${pin(1)}<span>—&emsp;▢&emsp;✕</span></div><div class="live-body"><p data-part="2"><b>&gt;_ OpenAI Codex</b> ${pin(2)}</p><p class="ask" data-part="3">› 정책자금 광고 이미지 하나 만들어 줘. ${pin(3)}</p><p>• 공고 내용을 읽었습니다.</p><p>• 광고 문구를 정했습니다.</p><p>• 이미지를 만들어 폴더에 저장했습니다.</p><p class="ok">✓ 완료했습니다. ad.jpg</p><p class="st" data-part="4">GPT-6.2-Sol xhigh ${pin(4)}</p></div></div><figure data-part="5"><img src="./assets/ads-sample/ad.jpg" alt="Codex가 만든 정책자금 광고 이미지 예시">${pin(5)}</figure></div><div class="live-key">${TERMS.map(([name], i) => `<button type="button" data-term="${i + 1}"><i>${i + 1}</i>${name}</button>`).join("")}</div><div class="live-say" aria-live="polite"></div></div>`;
  function showTerm(box, n) {
    const [name, main, more] = TERMS[n - 1];
    box.dataset.on = n;
    box.querySelectorAll("[data-part]").forEach((el) => el.classList.toggle("lit", el.dataset.part === String(n)));
    box.querySelectorAll("[data-term]").forEach((el) => el.setAttribute("aria-pressed", el.dataset.term === String(n)));
    box.querySelector(".live-say").innerHTML = `<b>${name}</b><strong>${main}</strong><span>${more}</span>`;
  }
  /* ---------- 수업 전에 미리 할 것 ---------- */
  const PRE = [
    ["plus", "ChatGPT Plus 구독", "권장 사항이며 각자 판단해 결정합니다.", 3],
    ["muse", "Muse 설치와 로그인", "휴대폰과 노트북에 같은 Facebook 계정으로 로그인합니다.", 7],
    ["page", "Facebook 페이지 만들기", "문장을 복사해 Muse에게 보냅니다.", 10],
    ["friend", "담당자 이재호 친구 추가", "이름과 주소를 확인한 뒤 추가합니다.", 12],
    ["admin", "페이지 관리자 초대", "친구 추가를 하고 1시간쯤 뒤에 보냅니다.", 14],
    ["file", "설치 파일 받아 두기", "노트북의 다운로드 폴더에 받아 둡니다.", 15],
  ];
  const PRE_LIST = `<div class="pre-list">${PRE.map(([key, name, text, page]) => `<div><label><input type="checkbox" data-pre="${key}"><span><b>${name}</b><small>${text}</small></span></label><button type="button" data-go="${page - 1}">화면 보기</button></div>`).join("")}<p class="pre-count" aria-live="polite"></p></div>`;
  const preTag = (s) => (s.pre ? '<em class="pre-tag">수업 전 미리</em>' : "");
  function setupPreList(box) {
    const KEY = "polarad-course-preclass";
    const inputs = [...box.querySelectorAll("[data-pre]")];
    const count = () => {
      const n = inputs.filter((i) => i.checked).length;
      box.querySelector(".pre-count").textContent = n === inputs.length ? "수업 준비가 모두 끝났습니다." : `${inputs.length}개 중 ${n}개 완료`;
    };
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
    inputs.forEach((i) => { i.checked = saved.includes(i.dataset.pre); });
    box.addEventListener("change", () => {
      try { localStorage.setItem(KEY, JSON.stringify(inputs.filter((i) => i.checked).map((i) => i.dataset.pre))); } catch {}
      count();
    });
    count();
  }
  const TERMS_USAGE = [
    [
      "<rect x=\"30\" y=\"20\" width=\"140\" height=\"70\" rx=\"10\" fill=\"#f59e0b\"/><path d=\"M128 20v70\" stroke=\"#fff\" stroke-width=\"4\" stroke-dasharray=\"7 6\"/><text x=\"78\" y=\"64\" text-anchor=\"middle\" font-size=\"24\" font-weight=\"800\" fill=\"#fff\">한 달</text>",
      "구독",
      "한 달 이용권",
      "매달 요금을 내고 씁니다."
    ],
    [
      "<g font-size=\"24\" font-weight=\"800\" text-anchor=\"middle\" fill=\"#fff\"><rect x=\"14\" y=\"34\" width=\"52\" height=\"44\" rx=\"8\" fill=\"#2563eb\"/><text x=\"40\" y=\"64\">광고</text><rect x=\"74\" y=\"34\" width=\"52\" height=\"44\" rx=\"8\" fill=\"#7c3aed\"/><text x=\"100\" y=\"64\">만들</text><rect x=\"134\" y=\"34\" width=\"52\" height=\"44\" rx=\"8\" fill=\"#0d9488\"/><text x=\"160\" y=\"64\">어줘</text></g>",
      "토큰",
      "글자 조각",
      "AI는 글을 조각내어 읽고 씁니다."
    ],
    [
      "<rect x=\"56\" y=\"10\" width=\"88\" height=\"90\" rx=\"8\" fill=\"#2563eb\"/><rect x=\"72\" y=\"10\" width=\"8\" height=\"90\" fill=\"#1e40af\"/><rect x=\"90\" y=\"32\" width=\"42\" height=\"24\" rx=\"4\" fill=\"#fff\"/>",
      "세션",
      "노트 한 권",
      "한 권에는 한 가지 일만 적습니다."
    ],
    [
      "<rect x=\"62\" y=\"8\" width=\"76\" height=\"94\" rx=\"6\" fill=\"#fff\" stroke=\"#94a3b8\" stroke-width=\"3\"/><path d=\"M74 22h52\" stroke=\"#2563eb\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M74 33h52\" stroke=\"#2563eb\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M74 44h52\" stroke=\"#2563eb\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M74 55h52\" stroke=\"#2563eb\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M74 66h52\" stroke=\"#2563eb\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M74 77h52\" stroke=\"#dbe3ef\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M74 88h52\" stroke=\"#dbe3ef\" stroke-width=\"5\" stroke-linecap=\"round\"/>",
      "컨텍스트",
      "노트 한 바닥",
      "꽉 차면 정리하고 새로 폅니다."
    ],
    [
      "<rect x=\"38\" y=\"28\" width=\"116\" height=\"54\" rx=\"10\" fill=\"#fff\" stroke=\"#475569\" stroke-width=\"5\"/><rect x=\"156\" y=\"44\" width=\"10\" height=\"22\" rx=\"3\" fill=\"#475569\"/><rect x=\"46\" y=\"36\" width=\"30\" height=\"38\" rx=\"4\" fill=\"#22c55e\"/><rect x=\"80\" y=\"36\" width=\"30\" height=\"38\" rx=\"4\" fill=\"#22c55e\"/>",
      "사용 한도",
      "배터리",
      "다 쓰면 다시 찰 때까지 쉽니다."
    ]
  ];

  /* ================= SCENES ================= */
  const SC = {};
  const explorerTop = (title, crumb, searchLabel) =>
    `${wTitle(title === "내 PC" ? I.pc : I.drive, title)}<div class="exp-bar"><span class="nav">←&nbsp;→&nbsp;↑&nbsp;⟳</span><div class="exp-addr"><span style="width:1.2cqw">${I.pc}</span>${crumb}</div><div class="exp-search">${searchLabel} 검색</div></div>`;
  const cmdBar = (newOn) =>
    `<div class="exp-cmd"><span class="new" ${newOn ? 'style="background:#e5e5e5"' : ""}><b>⊕</b>새로 만들기 ⌄</span><span>✂</span><span>⧉</span><span>📋</span><span>⇅ 정렬 ⌄</span><span>☰ 보기 ⌄</span><span>⋯</span></div>`;

/* ---------- ChatGPT web (chatgpt.com, Korean UI as of 2026-12) ---------- */
const gptFav =
  '<span style="display:block;width:100%;height:100%;border-radius:50%;background:#0d0d0d"></span>';
const gptProfInner =
  '<span class="av">홍</span><span><b>홍길동</b><small>무료</small></span>';
const gptHome = (prof, extra = "") =>
  chrome(
    "ChatGPT",
    gptFav,
    "chatgpt.com",
    `<div class="gpt"><aside class="gpt-side"><span class="logo" style="border-radius:50%;background:#0d0d0d"></span><div class="it"><i>✎</i>새 채팅</div><div class="it"><i>⌕</i>채팅 검색</div><div class="it"><i>▣</i>라이브러리</div><div class="it"><i>›_</i>Codex</div><div class="it"><i>▤</i>프로젝트</div><h6>채팅</h6><div class="hist">블로그 글 주제 정리</div><div class="hist">정책자금 공고 요약</div><div class="hist">인스타그램 캡션 다듬기</div>${prof || `<div class="gpt-prof">${gptProfInner}</div>`}</aside><main class="gpt-main"><div class="gpt-top"><b>ChatGPT</b> ⌄<span class="ghost">업그레이드</span></div><h2>오늘은 어떤 생각이 드나요?</h2><div class="gpt-ask">＋ 무엇이든 물어보세요<span class="send">↑</span></div></main>${extra}</div>`,
  );

  /* ----- 08A: 설치 ----- */
  SC.A = [
    {
      cover: 1,
      ey: "CHAPTER 08 · AI AUTOMATION",
      title: "AI 자동화<br><em>설치하기</em>",
      desc: "앞부분은 수업 전에 집에서 미리 할 일이고, 뒷부분은 수업에서 함께 할 일입니다. 설치 파일을 더블클릭하면 필요한 것이 한 번에 준비됩니다.",
      route: [
        "수업 전 미리 할 것",
        "AI 기본 용어",
        "설치 파일 더블클릭",
        "bas_mkt 더블클릭",
        "Codex 자동 설치",
      ],
    },
    {
      pre: 1,
      concept: 1,
      ey: "BEFORE CLASS",
      title: "수업 전날까지<br><em>미리 해 둘 것</em>",
      desc: "아래 여섯 가지는 집에서 미리 해 둡니다. 화면 보기를 누르면 따라 할 화면이 나오고, 끝낸 일은 네모를 눌러 체크합니다.",
      note: "Windows 노트북이 필요합니다. 체크한 내용은 이 브라우저에 저장됩니다.",
      html: PRE_LIST,
    },
    {
      pre: 1,
      concept: 1,
      ey: "BEFORE CLASS",
      title: "ChatGPT Plus<br><em>구독 권장</em>",
      desc: "이 교육은 Codex(ChatGPT) 기준으로 최적화되어 있습니다. 수업에서 AI 자동화를 같이 실습하려면 ChatGPT Plus 구독을 권장합니다.",
      note: "구독은 의무가 아닙니다. 각자 상황에 맞게 판단해 결정합니다.",
      html: `<div class="cards two"><div class="card on"><small>RECOMMENDED</small><strong>ChatGPT Plus</strong><p>수업 시간에 강사와 같은 화면으로 자동화를 따라 하려면 Plus 구독이 필요합니다.</p></div><div class="card"><small>YOUR CHOICE</small><strong>구독은 자율 결정</strong><p>다른 AI 에이전트를 이미 쓰고 있거나 구독을 원하지 않으면 각자 판단해 결정합니다.</p></div><div class="card warn"><small>OTHER AGENTS</small><strong>Claude Code · Gemini 등</strong><p>Codex(ChatGPT)가 아닌 다른 구독은 교육 내용을 그대로 적용하기 어려울 수 있습니다.</p></div><div class="card"><small>TIP</small><strong>교육 화면 캡처로 요청</strong><p>교육 화면을 캡처해 쓰고 있는 에이전트에게 주면 같은 작업을 요청해 볼 수는 있습니다. 다만 교육은 Codex 기준으로 만들었습니다.</p></div></div>`,
    },
    {
      pre: 1,
      ey: "PLUS 01",
      title: "ChatGPT에<br><em>로그인</em>",
      desc: "Chrome에서 chatgpt.com에 접속해 로그인합니다. 로그인되면 왼쪽 아래 프로필 이름을 누릅니다.",
      mode: "왼쪽 아래 프로필 이름 클릭",
      tone: "set",
      note: "<b>Codex에 로그인할 계정과 같은 계정으로 구독합니다.</b> 화면 위쪽의 업그레이드 버튼을 눌러도 같은 요금제 창이 열립니다.",
      copy: [{ label: "접속 주소", code: "https://chatgpt.com" }],
      links: [{ label: "ChatGPT 열기", href: "https://chatgpt.com" }],
      screen: (n) =>
        gptHome(tg(gptProfInner, n, "프로필 이름 클릭", "gpt-prof", "div")),
    },
    {
      pre: 1,
      ey: "PLUS 02",
      title: "프로필 메뉴에서<br><em>플랜 업그레이드</em>",
      desc: "프로필 메뉴가 열리면 플랜 업그레이드를 누릅니다. 플랜 업그레이드 창이 열립니다.",
      mode: "플랜 업그레이드 클릭",
      tone: "set",
      note: "계정에 따라 이 자리에 Plus 무료 체험하기나 혜택 받기가 보일 수 있습니다. 그때는 그 항목을 누릅니다.",
      copy: [
        {
          label: "요금제 창 바로 열기 · 로그인한 상태에서",
          code: "https://chatgpt.com/#pricing",
        },
      ],
      screen: (n) =>
        gptHome(
          "",
          `<div class="gpt-pop"><div class="row"><span class="gpt-prof" style="padding:0;margin:0">${gptProfInner}</span></div><hr>${tg('<i>✦</i>플랜 업그레이드', n, "플랜 업그레이드", "row", "div")}<div class="row"><i>◐</i>개인 설정</div><div class="row"><i>☺</i>프로필</div><div class="row"><i>⚙</i>설정</div><hr><div class="row"><i>?</i>도움말<em>›</em></div><div class="row"><i>↪</i>로그아웃</div></div>`,
        ),
    },
    {
      pre: 1,
      ey: "PLUS 03",
      title: "요금제 창에서<br><em>Plus 선택</em>",
      desc: "플랜 업그레이드 창의 개인용 탭에서 ChatGPT Plus 카드의 Plus로 업그레이드 버튼을 누릅니다.",
      mode: "Plus로 업그레이드 클릭 · 결제는 본인 판단",
      tone: "warn",
      note: "<b>교육에서 안내하는 범위는 여기까지입니다.</b> 버튼을 누르면 결제 화면으로 넘어가고, 결제는 각자 판단해 진행합니다. 버튼 이름은 Plus 사용하기로 보일 수 있고, 금액은 2026년 12월 기준입니다.",
      screen: (n) =>
        gptHome(
          "",
          `<div class="gpt-dim"></div><div class="gpt-modal"><span class="x">✕</span><h3>플랜 업그레이드</h3><div class="gpt-seg"><span class="on">개인용</span><span>비즈니스</span></div><div class="gpt-plans" style="grid-template-columns:repeat(2,minmax(0,31cqw));justify-content:center"><div class="gpt-plan"><h4>무료</h4><div class="price"><small>₩</small><b>0</b><small>/ 월</small></div><p>ChatGPT를 사용해 보세요</p><div class="btn cur">현재 플랜</div><ul><li>일상적인 텍스트 채팅 무제한 이용</li><li>이미지 생성 기능 제한적 이용</li><li>제한된 메모리 및 저장 공간</li><li>광고 포함</li></ul></div><div class="gpt-plan pop"><h4>ChatGPT Plus<em>추천</em></h4><div class="price"><small>₩</small><b>29,000</b><small>/ 월<br>(VAT 포함)</small></div><p>고급 기능</p>${tg("Plus로 업그레이드", n, "Plus로 업그레이드", "btn pl", "div")}<ul><li>복잡한 작업을 위한 고급 모델</li><li>코딩 자동화를 위한 Codex</li><li>앱과 파일을 넘나드는 에이전트 작업</li><li>확장된 메모리와 20GB의 저장 공간</li><li>광고 없음</li></ul></div></div><div class="gpt-foot">모든 플랜 보기</div></div>`,
        ),
    },
    {
      pre: 1,
      ey: "MUSE 01",
      title: "휴대폰에<br><em>Muse 설치</em>",
      desc: "휴대폰의 App Store 또는 Play 스토어에서 Muse를 검색해 설치합니다. 만든 회사가 Meta인지 확인합니다.",
      mode: "Muse 검색 → 설치",
      tone: "set",
      note: "Muse는 Facebook과 Instagram을 만든 Meta의 AI 앱입니다. 이름이 비슷한 다른 앱을 받지 않도록 만든 회사를 꼭 확인합니다.",
      screen: (n) =>
        desk(
          `<div class="muse-ph"><div class="ph-top">앱 스토어</div><div class="ph-search">⌕ Muse</div><div class="ph-app">${I.muse}<div><b>Muse</b><span>Meta</span></div>${tg("설치", n, "Muse 설치", "ph-btn")}</div><p>Facebook 계정으로 로그인해 사용합니다.</p></div>`,
          { taskbar: false },
        ),
    },
    {
      pre: 1,
      ey: "MUSE 02",
      title: "노트북에도<br><em>Muse 설치</em>",
      desc: "노트북 키보드의 Windows 키를 누르고 store를 입력해 Microsoft Store를 엽니다. Muse를 검색해 받기를 누릅니다.",
      mode: "Microsoft Store → Muse → 받기",
      tone: "set",
      note: "받은 뒤 설치 창이 하나 더 나오면 그대로 진행합니다. 오래된 Windows에서 Store에 Muse가 보이지 않으면 Chrome에서 <b>muse.ai</b>에 접속해 사용합니다.",
      links: [{ label: "Muse 웹으로 열기", href: "https://muse.ai" }],
      screen: (n) =>
        desk(
          `<div class="w11 store">${wTitle(I.win, "Microsoft Store")}<div class="store-search">⌕ Muse</div><div class="store-app">${I.muse}<div><b>Muse</b><span>Meta Platforms, Inc.</span><p>개인 AI 에이전트</p>${tg("받기", n, "Muse 받기", "store-btn")}</div></div></div>`,
        ),
    },
    {
      pre: 1,
      ey: "MUSE 03",
      title: "Facebook 계정으로<br><em>로그인</em>",
      desc: "휴대폰과 노트북의 Muse를 열고 둘 다 같은 Facebook 계정으로 로그인합니다. 광고에 쓸 Facebook 계정이어야 합니다.",
      mode: "Facebook으로 계속하기",
      tone: "set",
      note: "화면의 버튼 이름은 조금 다를 수 있습니다. 여러 로그인 방법이 나오면 Facebook을 고릅니다.",
      screen: (n) =>
        desk(
          `<div class="w11 muse-login">${wTitle(I.muse, "Muse")}<div class="muse-body">${I.muse}<h6>Muse 시작하기</h6><p>사용할 계정을 고르세요.</p>${tg("Facebook으로 계속하기", n, "Facebook으로 계속하기", "muse-btn")}<span class="muse-btn alt">Instagram으로 계속하기</span></div></div>`,
        ),
    },
    {
      pre: 1,
      ey: "MUSE 04",
      title: "Muse에게<br><em>페이지 만들기 요청</em>",
      desc: "아래 문장을 복사해 Muse 채팅에 붙여 넣습니다. [회사 이름]만 내 회사 이름으로 바꾸고 보냅니다.",
      mode: "복사 → 회사 이름 바꾸기 → 보내기",
      tone: "set",
      copy: [
        {
          label: "Muse에게 보낼 문장",
          code: "내 Facebook 계정으로 페이지를 새로 만들어 줘. 페이지 이름은 [회사 이름], 카테고리는 경영 컨설턴트로 해 줘. 같은 이름의 페이지가 이미 있으면 새로 만들지 말고 알려 줘. 만들기 전에 내용을 먼저 보여 줘.",
          prompt: true,
        },
      ],
      note: "페이지가 이미 있으면 이 단계는 건너뛰고 MUSE 06으로 갑니다.",
      screen: (n) =>
        desk(
          museChat(
            `${tg("내 Facebook 계정으로 페이지를 새로 만들어 줘. 페이지 이름은 폴라애드 앱개발, 카테고리는 경영 컨설턴트로 해 줘.", n, "페이지 만들기 요청", "me", "div")}<div class="ai">요청을 확인했습니다. 페이지를 만들 내용을 정리하고 있습니다.</div>`,
          ),
        ),
    },
    {
      pre: 1,
      ey: "MUSE 05",
      title: "내용 확인하고<br><em>허용</em>",
      desc: "Muse가 만들 내용을 보여 주고 허락을 구합니다. 페이지 이름과 카테고리가 맞으면 허용을 누릅니다.",
      mode: "이름 확인 → 허용",
      tone: "set",
      note: "Muse가 만들지 못한다고 답하면 02장을 보고 직접 만듭니다. 5분이면 끝납니다.",
      links: [
        { label: "02장 직접 만들기", href: "chapter-02-facebook-page.html#/1" },
      ],
      screen: (n) =>
        desk(
          museChat(
            `<div class="me">페이지를 새로 만들어 줘.</div><div class="ai">아래 내용으로 Facebook 페이지를 만들까요?<b>페이지 이름 · 폴라애드 앱개발</b><b>카테고리 · 경영 컨설턴트</b><div class="ask">${tg("이번만 허용", n, "허용")}<span>거부</span></div></div>`,
          ),
        ),
    },
    {
      pre: 1,
      ey: "MUSE 06",
      title: "담당자를<br><em>친구로 추가</em>",
      desc: "아래 문장을 복사해 Muse에게 그대로 보냅니다. Muse가 담당자 이재호의 프로필을 찾아 맞는지 먼저 확인합니다.",
      mode: "복사 → 붙여넣기 → 보내기",
      tone: "set",
      copy: [
        {
          label: "Muse에게 보낼 문장",
          code: `${MANAGER_URL} 프로필을 열어 줘. 이름이 이재호이고 주소가 똑같은지 확인한 다음 나에게 보여 줘. 내가 맞다고 하면 친구 요청을 보내 줘. 이름이 같은 다른 사람은 절대 추가하지 마. 주소가 다르거나 확실하지 않으면 멈추고 알려 줘.`,
          prompt: true,
        },
      ],
      screen: (n) =>
        desk(
          museChat(
            `${tg("이 프로필이 이재호가 맞는지 확인하고, 내가 맞다고 하면 친구 요청을 보내 줘. 다른 사람은 절대 추가하지 마.", n, "친구 추가 요청", "me", "div")}<div class="ai">프로필을 열어 이름과 주소를 확인하고 있습니다.</div>`,
          ),
        ),
    },
    {
      pre: 1,
      ey: "MUSE 07",
      title: "이름과 주소<br><em>두 가지 확인</em>",
      desc: "Muse가 보여 주는 이름이 이재호, 주소 끝이 bluesaiko인지 봅니다. 둘 다 맞으면 허용을 누릅니다.",
      mode: "이재호 · bluesaiko → 허용",
      tone: "warn",
      note: "<b>하나라도 다르면 거부를 누릅니다.</b> Muse가 하지 못하면 아래 버튼으로 프로필을 열어 친구 추가를 직접 누릅니다.",
      links: [{ label: "이재호 프로필 열기", href: MANAGER_URL }],
      screen: (n) =>
        desk(
          museChat(
            `<div class="ai">이 사람에게 친구 요청을 보낼까요?<b>이름 · 이재호</b><b>주소 · facebook.com/bluesaiko</b><div class="ask">${tg("이번만 허용", n, "이름과 주소 확인 후 허용")}<span>거부</span></div></div>`,
          ),
        ),
    },
    {
      pre: 1,
      ey: "MUSE 08",
      title: "1시간 뒤<br><em>페이지 관리자 초대</em>",
      desc: "친구 요청을 보내고 30분~1시간 기다립니다. 그다음 아래 문장을 보내고, 이메일이 맞으면 허용을 누릅니다.",
      mode: "30분~1시간 뒤 → 복사 → 허용",
      tone: "set",
      copy: [
        {
          label: "30분~1시간 뒤 Muse에게 보낼 문장",
          code: "내가 만든 Facebook 페이지에 framei@naver.com(이재호)을 관리자로 초대해 줘. 전체 관리 권한으로 해 줘. 이메일이 다르면 초대하지 마. 초대하기 전에 페이지 이름과 이메일을 먼저 보여 줘.",
          prompt: true,
        },
      ],
      note: "Muse가 하지 못하면 화면을 캡처해 카카오톡으로 문의합니다.",
      screen: (n) =>
        desk(
          museChat(
            `<div class="me">framei@naver.com을 페이지 관리자로 초대해 줘.</div><div class="ai">아래 내용으로 초대할까요?<b>페이지 · 폴라애드 앱개발</b><b>이메일 · framei@naver.com</b><b>권한 · 전체 관리</b><div class="ask">${tg("이번만 허용", n, "이메일 확인 후 허용")}<span>거부</span></div></div>`,
          ),
        ),
    },
    {
      pre: 1,
      ey: "DOWNLOAD",
      title: "설치 파일<br><em>내려받기</em>",
      desc: "아래 AI 작업실 내려받기 버튼을 누르면 설치 파일이 다운로드 폴더에 저장됩니다. 받아 두기만 하고, 설치는 수업에서 함께 합니다.",
      mode: "버튼 클릭 → 다운로드",
      tone: "set",
      note: "Chrome이 확인되지 않은 파일이라고 알리면 다운로드 목록에서 <b>유지</b>를 고릅니다.",
      links: [{ label: "AI 작업실 내려받기", href: SETUP_URL }],
      screen: (n) =>
        chrome(
          "AI 작업실 · 비즈액터스쿨",
          I.app,
          "mkt.polaai.co.kr",
          `<div class="room-dl">${I.app}<h2>AI 작업실</h2><p>Windows 10 · 11</p><span>내려받기</span></div>`,
          `<div class="dl-bubble"><h6>최근 다운로드 기록</h6>${tg(`<span>${I.app}</span><span><b>${SETUP}</b><span>6.4MB · 완료</span></span><span style="color:#5f6368">📁</span>`, n, "내려받은 설치 파일", "dl-item", "div")}<div class="all">전체 다운로드 기록</div></div>`,
        ),
    },
    {
      concept: 1,
      ey: "수업 시작 · AI TERMS 1",
      title: "말로 시키면<br><em>AI가 만듭니다</em>",
      desc: "Codex에게 광고 이미지를 시킨 화면입니다. 궁금한 번호를 누르면 설명이 나옵니다.",
      note: "외우지 않아도 됩니다. 모르는 말이 나오면 이 화면으로 돌아옵니다.",
      html: TERMS_SCREEN,
    },
    {
      ey: "SHOW ME",
      title: "완성한 파일은<br><em>브라우저로 보기</em>",
      desc: "에이전트가 완성한 파일은 항상 브라우저로 보여 달라고 합니다. 폴더를 찾지 않아도 화면으로 손쉽게 확인할 수 있습니다.",
      mode: "완성되면 → 브라우저로 보여 줘",
      tone: "keep",
      note: "이미지, 영상, 글, 보고서 모두 같은 문장으로 봅니다. 고칠 곳이 보이면 바로 말로 시킵니다.",
      copy: [{ label: "항상 쓰는 문장", code: "완성한 파일을 브라우저로 보여 줘", prompt: true }],
      screen: (n) =>
        `<div class="screen">${termWin(
          T([
            ...head(),
            "[[g|✓ 완료했습니다.]] ad.jpg",
            "",
            tline("[[b|›]] 완성한 파일을 브라우저로 보여 줘", n, "브라우저로 보여 줘"),
            "",
            "[[dim|•]] 브라우저로 열었습니다.",
          ]),
        )}<div class="show-web tw-right"><div class="chr"><div class="chr-tabs"><div class="chr-tab"><span class="fav">${I.chrome}</span>ad.jpg</div><div class="wctl"><i>—</i><i>▢</i><i class="x">✕</i></div></div><div class="chr-bar"><div class="chr-url"><span class="host">C:/bas_mkt/ads/ad.jpg</span></div></div><div class="chr-body"><img src="./assets/ads-sample/ad.jpg" alt="브라우저에 열린 광고 이미지"></div></div></div></div>`,
    },
    {
      concept: 1,
      ey: "AI TERMS 2",
      title: "얼마나 쓰나<br><em>노트와 배터리</em>",
      desc: "AI는 무한정 쓸 수 없습니다. 노트는 한 바닥이 차면 새로 펴고, 배터리는 다 쓰면 충전될 때까지 기다립니다.",
      note: "일을 많이 시킬수록 토큰을 많이 쓰고, 배터리도 빨리 줄어듭니다.",
      html: `<div class="pics">${TERMS_USAGE.map(([pic, name, like, text]) => `<div><svg viewBox="0 0 200 110" aria-hidden="true">${pic}</svg><b>${name}<small>${like}</small></b><span>${text}</span></div>`).join("")}</div>`,
    },
    {
      ey: "STEP 01",
      title: "설치 파일<br><em>더블클릭</em>",
      desc: "다운로드 폴더를 열고 파란색 AI-Workroom-Setup 파일을 더블클릭합니다.",
      mode: "파일 더블클릭",
      tone: "set",
      note: "다운로드 폴더는 키보드의 Windows 키와 E를 함께 누르면 나오는 창의 왼쪽 목록에 있습니다.",
      screen: (n) =>
        desk(
          `<div class="w11 exp">${explorerTop("다운로드", "›&nbsp;다운로드&nbsp;›", "다운로드")}${cmdBar()}<div class="exp-body"><nav class="exp-nav"><div>🏠 홈</div><div>🖼 갤러리</div><hr><div>🖥 바탕 화면</div><div class="on">⤓ 다운로드</div><div>📄 문서</div><hr><div>💻 내 PC</div></nav><div class="exp-main"><div class="files">${tg(`${I.app}<span>AI-Workroom-Setup</span>${DBL}`, n, "AI-Workroom-Setup 더블클릭", "fi on", "div")}</div></div></div></div>`,
        ),
    },
    {
      ey: "STEP 02",
      title: "파란 창이 나오면<br><em>추가 정보</em>",
      desc: "“Windows의 PC 보호” 창이 나올 수 있습니다. 새로 만든 프로그램이라 나오는 안내입니다. 글 아래의 추가 정보를 누릅니다.",
      mode: "추가 정보 클릭",
      tone: "set",
      note: "이 창이 나오지 않으면 STEP 04로 넘어갑니다. 앞 단계에서 이 교육 화면의 버튼으로 받은 파일일 때만 진행합니다.",
      screen: (n) =>
        desk(
          `<div class="ss"><span class="x">✕</span><h6>Windows의 PC 보호</h6><p>Microsoft Defender SmartScreen에서 인식할 수 없는 앱의 시작을 차단했습니다. 이 앱을 실행하면 PC가 위험에 노출될 수 있습니다.</p>${tg("추가 정보", n, "추가 정보", "ss-more")}<div class="ss-btn"><span>실행 안 함</span></div></div>`,
        ),
    },
    {
      ey: "STEP 03",
      title: "아래쪽의<br><em>실행 누르기</em>",
      desc: "앱 이름이 AI-Workroom-Setup.exe인지 확인하고 실행을 누릅니다. 설치가 바로 시작됩니다.",
      mode: "앱 이름 확인 → 실행",
      tone: "set",
      note: "실행 버튼이 없고 “스마트 앱 컨트롤”이 막았다고 나오면 그 화면을 캡처해 강사에게 보여 줍니다.",
      screen: (n) =>
        desk(
          `<div class="ss"><span class="x">✕</span><h6>Windows의 PC 보호</h6><p>Microsoft Defender SmartScreen에서 인식할 수 없는 앱의 시작을 차단했습니다. 이 앱을 실행하면 PC가 위험에 노출될 수 있습니다.</p><p>앱:&emsp;&emsp;${SETUP}<br>게시자:&ensp;알 수 없는 게시자</p><div class="ss-btn">${tg("실행", n, "실행")}<span>실행 안 함</span></div></div>`,
        ),
    },
    {
      ey: "STEP 04",
      title: "설치가 끝나면<br><em>마침</em>",
      desc: "설치는 1분 안에 끝납니다. “설치가 끝났습니다”가 보이면 마침을 누릅니다. AI 작업실이 저절로 열립니다.",
      mode: "마침 클릭",
      tone: "set",
      note: "업무 폴더 bas_mkt와 에이전트 키트도 이때 함께 준비됩니다. 폴더를 직접 만들 필요가 없습니다.",
      screen: (n) =>
        desk(
          `<div class="w11 setup">${wTitle(I.app, "AI 작업실 설치")}<div class="setup-body"><div class="setup-art">${I.app}</div><div><h6>설치가 끝났습니다</h6><p>마침을 누르면 AI 작업실이 열립니다. 목록에 있는 bas_mkt 폴더를 더블클릭하세요.</p><label><i></i>AI 작업실 열기</label></div></div><div class="setup-foot"><span>&lt; 뒤로</span>${tg("마침", n, "마침")}<span>취소</span></div></div>`,
        ),
    },
    {
      ey: "STEP 05",
      title: "bas_mkt<br><em>더블클릭</em>",
      desc: "AI 작업실에 bas_mkt 폴더가 이미 들어 있습니다. bas_mkt를 더블클릭합니다.",
      mode: "폴더 더블클릭",
      tone: "set",
      note: "다음부터는 바탕 화면의 파란색 AI 작업실 아이콘을 더블클릭하면 이 창이 열립니다.",
      screen: (n) => desk(room({ folder: n })),
    },
    {
      ey: "STEP 06",
      title: "왼쪽에<br><em>터미널이 열림</em>",
      desc: "화면 왼쪽 절반에 터미널이 열리고 Codex를 알아서 준비합니다. 몇 분 동안 아무것도 누르지 않고 기다립니다.",
      mode: "기다리기",
      tone: "keep",
      note: "전에 Codex를 쓰던 노트북도 똑같이 합니다. 예전 버전은 저절로 바뀌고, 최신이면 바로 열립니다. 노란 글씨가 나오면 인터넷을 확인하고 bas_mkt를 다시 더블클릭합니다.",
      screen: (n) =>
        desk(
          termWin(
            T([
              "",
              tline("  [[c|Codex를 최신 버전으로 준비하고 있습니다.]]", n, "Codex 자동 준비 중"),
              "  [[c|이 창을 닫지 마세요.]]",
              "",
              "==> Installing Codex CLI",
              "==> Detected platform: Windows (x64)",
              "==> Downloading Codex CLI",
            ]),
            "left",
          ) + room({ side: true }),
        ),
    },
    {
      final: 1,
      ey: "CHAPTER 08 COMPLETE",
      title: "설치<br><em>완료</em>",
      desc: "설치 파일 하나로 AI 작업실, 업무 폴더, 에이전트 키트, Codex까지 준비했습니다. 09장에서는 ChatGPT로 로그인하고 첫 작업을 지켜봅니다.",
      route: [
        "Muse · 페이지",
        "설치 파일 더블클릭",
        "bas_mkt 더블클릭",
        "Codex 자동 설치",
        "09장 이어서",
      ],
    },
  ];

  /* ----- 08B: Codex ----- */
  const termBase = (lines) => `<div class="screen">${termWin(T(lines))}</div>`;
  SC.B = [
    {
      cover: 1,
      ey: "CHAPTER 09 · FIRST RUN",
      title: "ChatGPT 로그인과<br><em>첫 작업</em>",
      desc: "브라우저에서 로그인만 하면 Codex가 나머지 준비를 알아서 합니다. 모델과 권한은 미리 맞춰 두었으므로 따로 고르지 않습니다.",
      route: ["로그인", "자동 준비", "관리자 승인", "일 시키기", "두 번째 창"],
    },
    {
      ey: "STEP 01",
      title: "로그인 창이<br><em>저절로 열림</em>",
      desc: "Codex 설치가 끝나면 브라우저에 로그인 화면이 저절로 열립니다. 터미널은 그대로 두고 브라우저로 넘어갑니다.",
      mode: "브라우저로 이동",
      tone: "keep",
      note: "브라우저가 열리지 않으면 터미널에 나온 https 주소를 Ctrl 키를 누른 채 클릭합니다.",
      screen: (n) =>
        termBase([
          "",
          tline(
            "  [[c|브라우저가 열리면 ChatGPT 계정으로 로그인하세요. 로그인이 끝나면 이 창에서 계속 진행합니다.]]",
            n,
            "로그인 안내",
          ),
          "",
          "Starting local login server on http://localhost:1455.",
          "If your browser did not open, navigate to this URL to authenticate:",
          "",
          "[[c|https://auth.openai.com/oauth/authorize?response_type=code&client_id=app_…]]",
        ]),
    },
    {
      ey: "STEP 02",
      title: "브라우저에서<br><em>ChatGPT 로그인</em>",
      desc: "평소 ChatGPT에 로그인하는 방법을 그대로 고릅니다. 구글로 가입했다면 Google로 계속하기를 누릅니다.",
      mode: "평소 ChatGPT 로그인 방법",
      tone: "set",
      note: "이미 ChatGPT에 로그인되어 있으면 이 화면 없이 바로 다음 화면으로 넘어갈 수 있습니다. 계속 버튼이 보이면 계속을 누릅니다.",
      screen: (n) =>
        chrome(
          "로그인 - OpenAI",
          '<span style="display:block;width:100%;height:100%;border-radius:50%;background:#0d0d0d"></span>',
          "auth.openai.com/log-in",
          `<div class="oapage"><h6>로그인 또는 회원 가입</h6><p>ChatGPT 계정으로 Codex에 로그인합니다.</p>${tg(`<span style="width:1.4cqw">${I.g}</span>Google로 계속하기`, n, "Google로 계속하기", "oabtn")}<div class="oabtn"><span style="width:1.4cqw">${I.apple}</span>Apple로 계속하기</div><div class="oabtn">⊞ Microsoft로 계속하기</div><div class="or">또는</div><div class="oainp">이메일 주소</div><div class="oabtn black">계속</div></div>`,
        ),
    },
    {
      ey: "STEP 03",
      title: "Signed in이<br><em>보이면 끝</em>",
      desc: "브라우저에 Signed in to Codex가 보이면 로그인이 끝난 것입니다. 브라우저 탭을 닫고 왼쪽 터미널로 돌아갑니다.",
      mode: "탭 닫기 → 터미널",
      tone: "keep",
      screen: (n) =>
        chrome(
          "Sign into Codex",
          '<span style="display:block;width:100%;height:100%">' +
            I.codex +
            "</span>",
          "localhost:1455/success",
          `<div class="oapage" style="padding-top:7cqw"><div style="width:4.6cqw;height:4.6cqw;border-radius:1cqw;box-shadow:0 .1cqw .8cqw rgba(0,0,0,.15);display:grid;place-items:center"><span style="width:2.8cqw">${I.codex}</span></div>${tg('<h6 style="font-weight:400;font-size:2.6cqw;margin:1.6cqw 0 .8cqw">Signed in to Codex</h6>', n, "Signed in to Codex", "", "div")}<p>You may now close this page</p></div>`,
        ),
    },
    {
      ey: "STEP 04",
      title: "첫 요청은<br><em>자동으로 전달</em>",
      desc: "로그인이 끝나면 첫 요청이 저절로 들어가고 Codex가 준비를 시작합니다. 입력하거나 복사할 것이 없습니다.",
      mode: "지켜보기",
      tone: "keep",
      note: "진행 중에는 터미널 창을 닫거나 노트북 덮개를 덮지 않습니다.",
      screen: (n) =>
        termBase([
          "",
          "  [[bl|>_ ]][[b|OpenAI Codex]]",
          `     [[dim|${DIR}]]`,
          "",
          tline(
            "[[b|›]] AGENTS.md를 읽고 0번 항목부터 진행해 줘.",
            n,
            "자동으로 들어간 첫 요청",
          ),
          "",
          "[[dim|•]] 안내 문서를 읽었습니다. 이 노트북에 필요한 프로그램이 있는지 확인하겠습니다.",
          "",
          "[[dim|•]] Google Chrome은 있고 Node.js가 없습니다. Node.js를 설치하겠습니다.",
          "  곧 관리자 승인 창이 뜹니다. 창이 뜨면 [[b|예]]를 눌러 주세요.",
          ...footer("GPT-6.2-Sol xhigh"),
        ]),
    },
    {
      ey: "STEP 05",
      title: "승인 창에서<br><em>예 누르기</em>",
      desc: "프로그램을 설치하는 도중 ‘사용자 계정 컨트롤’ 창이 뜨면 게시자를 확인하고 예를 누릅니다.",
      mode: "게시자 확인 → 예",
      tone: "set",
      note: "게시자가 낯선 이름이면 아니요를 누르고 강사에게 알려 줍니다.",
      screen: (n) =>
        desk(
          `<div class="uac-dim"></div><div class="uac"><div class="uac-h">사용자 계정 컨트롤</div><h6>이 앱이 디바이스를 변경할 수 있도록 허용하시겠어요?</h6><b>Node.js</b><p>확인된 게시자: OpenJS Foundation<br>파일 원본: 이 컴퓨터의 하드 드라이브</p><div class="uac-btn">${tg("예", n, "예")}<span>아니요</span></div></div>`,
        ),
    },
    {
      ey: "STEP 06",
      title: "준비 완료<br><em>확인</em>",
      desc: "“준비가 끝났습니다”가 보이면 Codex를 쓸 준비가 된 것입니다.",
      mode: "준비가 끝났습니다",
      tone: "keep",
      note: "중간에 멈춘 것처럼 보이면 5분 정도 기다립니다. 그래도 그대로면 터미널에 <b>이어서 진행해 줘</b>라고 입력합니다.",
      screen: (n) =>
        termBase([
          ...head(),
          "[[dim|•]] 점검 결과입니다.",
          "",
          "    Google Chrome    [[g|준비됨]]",
          "    Node.js          [[g|준비됨]]",
          "    에이전트 키트    [[g|준비됨]]",
          "",
          tline(
            "  준비가 끝났습니다. 이제 Meta 광고부터 시작할 수 있습니다.",
            n,
            "준비 완료",
          ),
          "",
          "",
          inputLine(),
          ...footer("GPT-6.2-Sol xhigh"),
        ]),
    },
    {
      ey: "STEP 07",
      title: "일은<br><em>맨 아래 칸에 쓰기</em>",
      desc: "터미널 맨 아래의 › 옆이 Codex에게 말하는 칸입니다. 교육 화면의 문장을 복사해 Ctrl + V로 붙여 넣고 Enter를 누릅니다. 아래 문장으로 한 번 연습합니다.",
      mode: "복사 → Ctrl + V → Enter",
      tone: "set",
      copy: [
        {
          label: "연습 문장",
          code: "지금 무엇을 할 수 있는지 쉽게 세 줄로 알려 줘.",
          prompt: true,
        },
      ],
      screen: (n) =>
        termBase([
          ...head(),
          "[[dim|•]] 준비가 끝났습니다. 이제 Meta 광고부터 시작할 수 있습니다.",
          "",
          "",
          tline(
            inputLine("지금 무엇을 할 수 있는지 쉽게 세 줄로 알려 줘."),
            n,
            "Codex에게 말하는 칸",
          ),
          ...footerTyping("GPT-6.2-Sol xhigh"),
        ]),
    },
    {
      ey: "STEP 08",
      title: "한 번 더 열면<br><em>오른쪽에 열림</em>",
      desc: "다른 일을 동시에 시키고 싶으면 AI 작업실에서 폴더를 한 번 더 더블클릭합니다. 첫 창은 왼쪽, 두 번째 창은 오른쪽에 열립니다.",
      mode: "폴더 한 번 더 더블클릭",
      tone: "set",
      note: "창이 흐트러지면 AI 작업실의 <b>좌우 정렬</b>을 누릅니다. 같은 일을 두 창에서 동시에 시키지 않습니다.",
      screen: (n) =>
        desk(
          termWin(
            T([
              ...head(),
              "[[dim|•]] 광고 이미지를 만들고 있습니다.",
              "",
              inputLine(),
            ]),
            "left",
          ) +
            tg(
              termWin(T([...head(), inputLine()]), "fill"),
              n,
              "두 번째 터미널 · 오른쪽",
              "tw-right",
              "div",
            ),
        ),
    },
    {
      ey: "STEP 09",
      title: "다른 폴더는<br><em>폴더 추가</em>",
      desc: "다른 업무 폴더에서 일을 시키려면 폴더 추가를 누르고 폴더를 고릅니다. 고른 폴더가 목록에 들어가고 터미널이 바로 열립니다.",
      mode: "폴더 추가 → 폴더 선택",
      tone: "set",
      note: "교육은 모두 bas_mkt에서 진행합니다. 다른 폴더에서는 Codex가 중요한 작업을 하기 전에 먼저 물어봅니다.",
      screen: (n) => desk(room({ add: n })),
    },
    {
      ey: "STEP 10",
      title: "다음에 쓸 때는<br><em>아이콘 더블클릭</em>",
      desc: "노트북을 껐다 켠 뒤에는 바탕 화면의 AI 작업실을 더블클릭하고, 이어서 bas_mkt를 더블클릭합니다. 로그인은 다시 하지 않습니다.",
      mode: "AI 작업실 → bas_mkt",
      tone: "set",
      note: "Update available 안내가 나오면 1번 Update now에서 Enter를 누릅니다. 업데이트가 끝나면 터미널을 닫고 bas_mkt를 다시 더블클릭합니다.",
      screen: (n) =>
        desk(
          `<div class="dicons">${deskIcon(I.bin, "휴지통", "")}${deskIcon(I.chrome, "Google Chrome", "")}${tg(`<span>${I.app}</span><b>AI 작업실</b>${DBL}`, n, "AI 작업실 아이콘", "dicon", "div")}</div>`,
        ),
    },
    {
      final: 1,
      ey: "CHAPTER 09 COMPLETE",
      title: "Codex<br><em>사용 준비 완료</em>",
      desc: "로그인과 자동 준비가 끝났습니다. 10장에서는 세션과 사용 한도를 설명합니다.",
      route: [
        "ChatGPT 로그인",
        "자동 준비",
        "문장 보내기",
        "왼쪽 · 오른쪽 창",
        "10장 이어서",
      ],
    },
  ];

  /* ----- 08C: session · limits ----- */
  SC.C = [
    {
      cover: 1,
      ey: "CHAPTER 10 · SESSION & LIMITS",
      title: "오래 쓰는<br><em>방법 세 가지</em>",
      desc: "대화가 길어졌을 때, 사용량을 다 썼을 때, 다음 날 다시 쓸 때만 알면 됩니다.",
      route: ["길어지면 정리해 줘", "새 창에서 이어서 해 줘", "다 쓰면 기다리기"],
    },
    {
      ey: "STEP 01",
      title: "답이 이상해지면<br><em>정리해 달라고 하기</em>",
      desc: "대화가 너무 길어지면 AI가 앞의 내용을 잊습니다. 그럴 때 아래 문장을 보내면 지금까지 한 일을 파일로 남깁니다.",
      mode: "복사 → 붙여넣기 → Enter",
      tone: "set",
      copy: [
        {
          label: "Codex에게 보낼 문장",
          code: "지금까지 한 일 정리해 줘.",
          prompt: true,
        },
      ],
      screen: (n) =>
        termBase([
          ...head(),
          "",
          "",
          tline(
            "[[b|›]] [[typed|지금까지 한 일 정리해 줘.]]{CUR}",
            n,
            "정리 요청 입력",
          ),
          "",
          "  [[dim|GPT-6.2-Sol xhigh · ]][[y|15% context left]]",
          "  [[dim|? for shortcuts]]",
        ]),
    },
    {
      ey: "STEP 02",
      title: "새 창에서도 다음 날도<br><em>이어서 하기</em>",
      desc: "AI 작업실에서 bas_mkt를 다시 더블클릭하고 아래 문장을 보냅니다. 노트북을 껐다 켠 다음 날에도 똑같이 합니다.",
      mode: "더블클릭 → 이어서 해 줘",
      tone: "set",
      copy: [
        {
          label: "Codex에게 보낼 문장",
          code: "이어서 해 줘.",
          prompt: true,
        },
      ],
      note: "새로운 일을 시킬 때는 이 문장 없이 바로 시키면 됩니다.",
      screen: (n) =>
        termBase([
          ...head(),
          "",
          "",
          tline(
            "[[b|›]] [[typed|이어서 해 줘.]]{CUR}",
            n,
            "이어서 진행 요청",
          ),
          "",
          "  [[dim|GPT-6.2-Sol xhigh · 100% context left]]",
          "  [[dim|? for shortcuts]]",
        ]),
    },
    {
      concept: 1,
      ey: "USAGE LIMITS",
      title: "다 쓰면<br><em>기다리면 됩니다</em>",
      desc: "쓸 수 있는 양이 정해져 있습니다. 다 쓰면 잠시 멈췄다가 시간이 지나면 다시 됩니다.",
      html: `<div class="cards"><div class="card on"><small>5시간 한도</small><strong>몇 시간 뒤 다시</strong><p>짧은 시간에 많이 쓰면 걸립니다. 5시간 안에 다시 쓸 수 있습니다.</p></div><div class="card"><small>주간 한도</small><strong>며칠 뒤 다시</strong><p>일주일 양을 다 쓰면 걸립니다. 다시 쓸 수 있는 날짜가 화면에 나옵니다.</p></div><div class="card"><small>남은 양이 궁금하면</small><strong>/status 입력</strong><p>입력칸에 /status를 쓰고 Enter를 누르면 남은 양이 보입니다.</p></div></div>`,
    },
    {
      final: 1,
      ey: "CHAPTER 10 COMPLETE",
      title: "세션 관리<br><em>준비 완료</em>",
      desc: "AI 작업실 설치, Codex 로그인, 세션과 한도 관리까지 마쳤습니다. 11장에서는 Meta 토큰을 연결하고 광고를 만듭니다.",
      route: ["정리", "기다리기", "더블클릭", "11장 이어서"],
    },
  ];

  /* ================= RENDER ================= */
  // Parts D to H live in their own files and register a builder before this script runs.
  const extraPart = (window.AI_SETUP_PARTS || {})[part];
  if (!SC[part] && extraPart)
    SC[part] = extraPart({
      esc,
      tg,
      I,
      chrome,
      termBase,
      tline,
      head,
      inputLine,
      footerTyping,
      desk,
      wTitle,
      DIR,
    });
  const scenes = SC[part];
  const lessonSlide = (s, i) =>
    `<section class="slide${s.safety ? ` safety ${s.safety === true ? "" : s.safety}` : ""}" data-title="${esc(s.ey)}"><div class="lesson"><div class="lesson-copy"><span class="step-no">${preTag(s)}${s.ey}</span><h1>${s.title}</h1><p>${s.desc}</p>${s.mode ? `<span class="mode ${s.tone || "set"}">${s.mode}</span>` : ""}${s.note ? `<div class="note">${s.note}</div>` : ""}${copyBlock(s.copy)}${linkBlock(s.links)}</div><div class="screen-stage">${s.screen(Math.min(i + 1, scenes.length - 1))}</div></div></section>`;
  const stage = document.getElementById("stage");
  stage.innerHTML = scenes
    .map((s, i) => {
      if (s.cover)
        return `<section class="slide${i === 0 ? " active" : ""}"><div class="hero"><p class="eyebrow">${s.ey}</p><h1>${s.title}</h1><p>${s.desc}</p><div class="hero-route">${s.route.map((x) => `<span>${x}</span>`).join("<i></i>")}</div></div></section>`;
      if (s.final)
        return `<section class="slide"><div class="final-stage"><p class="eyebrow">${s.ey}</p><h1>${s.title}</h1><p>${s.desc}</p><div class="final-route">${s.route.map((x) => `<span>${x}</span>`).join("")}</div></div></section>`;
      if (s.concept)
        return `<section class="slide"><div class="concept"><div class="concept-copy"><span class="step-no">${preTag(s)}${s.ey}</span><h1>${s.title}</h1><p>${s.desc}</p>${s.note ? `<div class="note">${s.note}</div>` : ""}</div><div>${s.html}</div></div></section>`;
      return lessonSlide(s, i);
    })
    .join("");

  function fallback(text) {
    const t = document.createElement("textarea");
    t.value = text;
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.append(t);
    t.select();
    try {
      document.execCommand("copy");
    } catch {}
    t.remove();
  }
  document.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest(".copy-btn");
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      const text = b.dataset.copy;
      const done = () => {
        b.textContent = "복사됨";
        b.classList.add("done");
        setTimeout(() => {
          b.textContent = "복사";
          b.classList.remove("done");
        }, 1600);
      };
      if (navigator.clipboard?.writeText)
        navigator.clipboard.writeText(text).then(done, () => {
          fallback(text);
          done();
        });
      else {
        fallback(text);
        done();
      }
    },
    true,
  );

  const slides = [...document.querySelectorAll(".slide")];
  let index = 0;
  const current = document.getElementById("current"),
    total = document.getElementById("total"),
    progress = document.getElementById("progress"),
    prevButton = document.getElementById("prev"),
    nextButton = document.getElementById("next");
  const NAV = {
    A: {
      prev: "chapter-07b-ad-form.html#/999",
      next: "chapter-08b-ai-codex.html#/1",
      nextLabel: "09장 이어서",
    },
    B: {
      prev: "chapter-08-ai-vscode.html#/999",
      next: "chapter-08c-ai-session.html#/1",
      nextLabel: "10장 이어서",
    },
    C: {
      prev: "chapter-08b-ai-codex.html#/999",
      next: "chapter-08h-ads.html#/1",
      nextLabel: "11장 이어서",
    },
    H: {
      prev: "chapter-08c-ai-session.html#/999",
      next: "chapter-08g-sns.html#/1",
      nextLabel: "12장 이어서",
    },
    G: {
      prev: "chapter-08h-ads.html#/999",
      next: "chapter-08d-ai-kit.html#/1",
      nextLabel: "13장 이어서",
    },
    D: {
      prev: "chapter-08g-sns.html#/999",
      next: "chapter-08e-blog-setup.html#/1",
      nextLabel: "14장 이어서",
    },
    E: {
      prev: "chapter-08d-ai-kit.html#/999",
      next: "chapter-08f-blog-write.html#/1",
      nextLabel: "15장 이어서",
    },
    F: {
      prev: "chapter-08e-blog-setup.html#/999",
      next: "social-content-training.html",
      nextLabel: "다음 챕터",
    },
  }[part];
  const firstPage = Number(document.body.dataset.firstPage || 1);
  const pageNumber = (i) => firstPage + i;
  total.textContent = String(document.body.dataset.chapterTotal || slides.length).padStart(2, "0");
  function show(n) {
    index = Math.max(0, Math.min(slides.length - 1, n));
    slides.forEach((s, i) => s.classList.toggle("active", i === index));
    current.textContent = String(pageNumber(index)).padStart(2, "0");
    progress.style.width = `${((index + 1) / slides.length) * 100}%`;
    prevButton.textContent = index === 0 && NAV ? "이전 챕터" : "이전";
    nextButton.textContent = index === slides.length - 1 && NAV ? NAV.nextLabel : "다음";
    prevButton.disabled = !NAV && index === 0;
    nextButton.disabled = !NAV && index === slides.length - 1;
    history.replaceState(null, "", `#/${pageNumber(index)}`);
    if (slides[index].classList.contains("safety")) window.scrollTo(0, 0);
    // 둘째 쪽은 메일이 위에서부터 내려가는 모습으로 앞 쪽과 이어진다.
    const shown = slides[index];
    setTimeout(() => shown.querySelectorAll("[data-scroll]").forEach((el) => (el.scrollTop = el.dataset.scroll)), 500);
  }
  function move(d) {
    if (NAV && d < 0 && index === 0) {
      location.href = NAV.prev;
      return;
    }
    if (NAV && d > 0 && index === slides.length - 1) {
      location.href = NAV.next;
      return;
    }
    show(index + d);
  }
  document.querySelectorAll(".pre-list").forEach(setupPreList);
  document.querySelectorAll(".terms").forEach((box) => {
    showTerm(box, 1);
    box.addEventListener("click", (e) => {
      const n = e.target.closest("[data-term]")?.dataset.term;
      if (n) showTerm(box, Number(n));
    });
  });
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-go]");
    if (t) {
      e.stopPropagation();
      show(Number(t.dataset.go));
    }
  });
  prevButton.onclick = () => move(-1);
  nextButton.onclick = () => move(1);
  document.getElementById("replay").onclick = () => show(0);
  document.getElementById("full").onclick = () =>
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.();
  const nextKeys = new Set([
      "ArrowRight",
      "ArrowDown",
      "PageDown",
      " ",
      "Enter",
      "MediaTrackNext",
    ]),
    previousKeys = new Set([
      "ArrowLeft",
      "ArrowUp",
      "PageUp",
      "Backspace",
      "MediaTrackPrevious",
    ]);
  addEventListener("keydown", (e) => {
    if (e.repeat) return;
    if (e.target.closest?.(".copy-btn, .scene-link")) return;
    if ((e.key === "Enter" || e.key === " ") && e.target.closest?.("[data-term], .pre-list")) return;
    if (nextKeys.has(e.key)) {
      e.preventDefault();
      move(1);
      return;
    }
    if (previousKeys.has(e.key)) {
      e.preventDefault();
      move(-1);
      return;
    }
    if (e.key === "Home") show(0);
    if (e.key === "End") show(slides.length - 1);
    if (e.key.toLowerCase() === "r") show(index);
    if (e.key.toLowerCase() === "f") document.getElementById("full").click();
  });
  const want = parseInt(location.hash.split("/")[1], 10) || firstPage;
  show(want >= 999 ? slides.length - 1 : want - firstPage);
})();
