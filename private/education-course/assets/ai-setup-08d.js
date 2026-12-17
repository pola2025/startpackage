/* 08D 에이전트 키트 연결: 사람이 직접 해야 하는 일만 보여 주는 목업 튜토리얼 */
window.AI_SETUP_PARTS = window.AI_SETUP_PARTS || {};
window.AI_SETUP_PARTS.D = (h) => {
  const {
    tg,
    I,
    chrome,
    termBase,
    tline,
    head,
    inputLine,
    footerTyping,
    desk,
  } = h;

  /* ---------- 아이콘 ---------- */
  const gptMark = (c = "#fff") =>
    `<svg viewBox="0 0 48 48"><g fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round">${[
      0, 60, 120,
    ]
      .map(
        (r) =>
          `<ellipse cx="24" cy="24" rx="7.2" ry="14.4" transform="rotate(${r} 24 24)"/>`,
      )
      .join("")}</g></svg>`;
  const gptApp = `<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="11" fill="#0d0d0d"/><g transform="translate(8 8) scale(.667)">${gptMark().replace(/<\/?svg[^>]*>/g, "")}</g></svg>`;
  const ico = (p, c = "#555") =>
    `<svg viewBox="0 0 24 24"><path d="${p}" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const IC = {
    home: "M4 11 12 4l8 7v9h-5v-6H9v6H4z",
    box: "M12 3 4 7v10l8 4 8-4V7zM4 7l8 4 8-4M12 11v10",
    clock: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM12 7v5l3 2",
    at: "M12 3a9 9 0 1 0 5 16.5M16 8v5a2.2 2.2 0 0 0 4.4 0V12M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
    dots: "M5 12h.1M12 12h.1M19 12h.1",
    grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 17h6M17 14v6",
    dl: "M12 4v11M7 11l5 5 5-5M5 20h14",
    gear: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8",
    gauge: "M4 17a8 8 0 1 1 16 0M12 17l4-5",
    pet: "M12 4c4 0 7 3 7 7.5S16 20 12 20s-7-4-7-8.5S8 4 12 4ZM9.5 11h.1M14.5 11h.1M10 15c1 1 3 1 4 0",
    send: "M20 4 4 11l6 2 2 6zM10 13l10-9",
    help: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4M12 16.5h.1",
    out: "M14 4h5v16h-5M10 8l-4 4 4 4M6 12h11",
    cu: "M7 4l12 7-5 1.6L12 18z",
    web: "M4 5h16v14H4zM4 9h16M8 13l3 3 3-5",
  };

  /* ---------- 앱 창 공통 ---------- */
  const RAIL = ["home", "box", "clock", "at", "dots", "grid"];
  const rail = (menuOpen) =>
    `<nav class="d-rail">${RAIL.map((k, i) => `<i${i === 0 ? ' class="dotted"' : ""}>${ico(IC[k])}</i>`).join("")}<span class="grow"></span><i class="dlb">${ico(IC.dl, "#fff")}</i><i class="av${menuOpen ? " open" : ""}">내</i></nav>`;
  /* ---------- 설정 화면 ---------- */
  const tog = (on, n, label) =>
    n === undefined
      ? `<span class="d-tog${on ? " on" : ""}"><i></i></span>`
      : tg("<i></i>", n, label, `d-tog${on ? " on" : ""}`, "span");
  const btn = (text, n, label) =>
    n === undefined
      ? `<span class="d-btn">${text}</span>`
      : tg(text, n, label, "d-btn", "span");
  const row = (icon, title, sub, right) =>
    `<div class="d-row"><span class="d-ic">${icon}</span><div class="d-rt"><b>${title}</b><span>${sub}</span></div><div class="d-ra">${right}</div></div>`;
  /* ---------- 앱 홈 + 프로필 메뉴 ---------- */
  const avatarMenu = (n) =>
    `<div class="d-avmenu"><div class="hd"><i>내</i><b>내 계정</b></div><div class="mi">${ico(IC.gauge)}<span>사용량</span><em>90% 남음</em></div><div class="mi">${ico(IC.pet)}<span>Show Pet</span><em>Alt+Win+P</em></div><div class="mi">${ico(IC.send)}<span>친구 초대</span></div>${tg(`${ico(IC.gear)}<span>설정</span><em>Ctrl+,</em>`, n, "설정", "mi", "div")}<hr><div class="mi">${ico(IC.help)}<span>도움말</span><em>›</em></div><div class="mi">${ico(IC.out)}<span>로그아웃</span></div></div>`;

  /* ---------- 네이버 ---------- */
  const nvLogo = `<img class="d-nvlogo" src="./assets/naver-wordmark.svg" alt="NAVER">`;
  const nvFav = `<span class="d-nvfav">N</span>`;
  const nvHost = (path) => `nid.naver.com<span class="path">${path}</span>`;
  const nvLogin = (n) =>
    chrome(
      "NAVER : 로그인",
      nvFav,
      nvHost("/nidlogin.login"),
      `<div class="d-nv"><div class="d-nvbox">${nvLogo}<div class="d-nvtabs"><span class="on">ID/전화번호</span><span>일회용 번호</span><span>QR코드</span></div><div class="d-nvin"><i class="u"></i><span>myblog</span></div><div class="d-nvin pw"><i class="k"></i><span>••••••••••</span></div><div class="d-nvopt"><span class="keep"><i class="ck">✓</i>로그인 상태 유지</span><span class="ip">IP보안<i class="d-nvtog"><b></b></i></span></div>${tg("로그인", n, "로그인 버튼", "d-nvbtn", "div")}<div class="d-nvlinks">비밀번호 찾기 <i></i> 아이디 찾기 <i></i> 회원가입</div></div></div>`,
    );
  const nvDevice = (n) =>
    chrome(
      "NAVER : 로그인",
      nvFav,
      nvHost("/nidlogin.login"),
      `<div class="d-nv"><div class="d-nvbox dev">${nvLogo}<h2>새로운 기기(브라우저)에서<br>로그인되었습니다.</h2><p>자주 사용하는 기기라면 등록해 주세요.</p><div class="d-nvbtns"><span class="reg">등록</span>${tg("등록안함", n, "등록안함", "off", "span")}</div></div></div>`,
    );

  /* ---------- 크롬 웹 스토어 ---------- */
  const cwsBody = (btnHtml) =>
    `<div class="d-cws"><div class="d-cws-top"><b><i></i>Chrome 웹 스토어</b><span class="s">⌕ 확장 프로그램 및 테마 검색</span></div><div class="d-cws-main"><div class="d-cws-ico">${gptApp}</div><div class="d-cws-info"><h2>ChatGPT</h2><p class="by">제공: <u>openai.com</u></p><p class="kind">확장 프로그램</p></div><div class="d-cws-act">${btnHtml}</div></div><div class="d-cws-tabs"><span class="on">개요</span><span>개인정보 보호</span><span>관련</span></div><div class="d-cws-desc"><h4>개요</h4><p>Control your browser with ChatGPT.</p></div></div>`;
  const cwsFav = `<span class="d-cwsfav"></span>`;
  const cwsHost = `chromewebstore.google.com<span class="path">/detail/chatgpt</span>`;

  /* ---------- 장면 ---------- */
  const KIT_PROMPT =
    "네이버 블로그 준비를 시작해 줘.";

  return [
    {
      cover: 1,
      ey: "CHAPTER 13 · NAVER READY",
      title: "네이버<br><em>로그인 한 번</em>",
      desc: "네이버는 처음 한 번만 직접 로그인합니다. 그다음부터는 창이 뜨지 않고 화면 뒤에서 일합니다.",
      route: ["문장 보내기", "네이버 로그인", "완료"],
    },
    {
      ey: "STEP 01",
      title: "Codex에게<br><em>준비 요청</em>",
      desc: "아래 문장을 붙여 넣고 Enter를 누릅니다. 조금 기다리면 네이버 로그인 창이 저절로 열립니다.",
      mode: "복사 → 붙여넣기 → Enter",
      tone: "set",
      copy: [{ label: "Codex에게 보낼 문장", code: KIT_PROMPT, prompt: true }],
      note: "설치 중에 ‘사용자 계정 컨트롤’ 창이 뜨면 게시자를 확인하고 예를 누릅니다.",
      screen: (n) =>
        termBase([
          ...head(),
          "",
          "",
          tline(inputLine(KIT_PROMPT), n, "네이버 준비 요청"),
          ...footerTyping(),
        ]),
    },
    {
      ey: "STEP 02",
      title: "네이버<br><em>첫 로그인</em>",
      desc: "Codex가 연 Chrome 창에 네이버 로그인 화면이 나타납니다. 아이디와 비밀번호를 입력하고 로그인을 누릅니다.",
      mode: "아이디 · 비밀번호 입력 → 로그인",
      tone: "set",
      note: "아이디와 비밀번호는 Codex 채팅에 적지 않고 이 창에 직접 입력합니다. 로그인 상태 유지는 켜진 그대로 둡니다.",
      screen: (n) => nvLogin(n),
    },
    {
      ey: "STEP 03",
      title: "새 기기<br><em>등록 화면</em>",
      desc: "‘새로운 기기(브라우저)에서 로그인되었습니다’ 화면이 나오면 등록안함을 누릅니다. 이 창은 Codex가 쓰는 창이므로 기기로 등록하지 않습니다.",
      mode: "등록안함 클릭",
      tone: "set",
      screen: (n) => nvDevice(n),
    },
    {
      ey: "STEP 04",
      title: "Codex 결과<br><em>확인하기</em>",
      desc: "로그인이 끝나면 Codex가 네이버 세션을 확인하고 결과를 터미널에 알려 줍니다. ‘성공’이 보이면 첫 로그인이 끝난 것입니다.",
      mode: "성공",
      tone: "keep",
      note: "매일 세션 연장은 첫 로그인 24시간 뒤, Codex에게 다음 작업을 맡길 때 Codex가 등록합니다. 사람이 따로 할 일은 없습니다.",
      screen: (n) =>
        termBase([
          ...head(),
          "[[b|›]] 네이버 로그인을 마쳤어. 세션 상태를 확인해 줘.",
          "",
          "[[dim|•]] 네이버 로그인 세션을 확인했습니다.",
          "",
          tline(
            "  [[g|[myblog] 성공]] · NID_AUT 영속 · 만료 2026. 11. 15. 오후 6:10:00. 세션 연장(touch.mjs)은 24시간 뒤부터 가능합니다.",
            n,
            "Codex 결과 · 성공",
          ),
          "",
          inputLine(),
          ...footerTyping().slice(0, 2),
        ]),
    },
    {
      final: 1,
      ey: "CHAPTER 13 COMPLETE",
      title: "네이버<br><em>준비 완료</em>",
      desc: "로그인이 저장됐습니다. 다시 로그인하지 않아도 됩니다. 14장에서는 네이버 블로그 모양을 정합니다.",
      route: ["문장 보내기", "네이버 로그인", "14장 이어서"],
    },
  ];
};
