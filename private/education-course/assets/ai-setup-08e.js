// 08E: Naver blog default settings the student does by hand. Registered as a part builder for ai-setup-course.js.
// Screens follow 2024–2026 screenshots of the real Naver blog UI (blog ID flow, admin, layout·widget, remote panel).
(() => {
  window.AI_SETUP_PARTS = window.AI_SETUP_PARTS || {};
  window.AI_SETUP_PARTS.E = (h) => {
    const { tg, chrome, termBase, head, inputLine, footerTyping, tline } = h;

    /* ---------- sample brand used in every screen ---------- */
    const B = {
      id: "bomnalflower",
      name: "봄날플라워 꽃 이야기",
      nick: "봄날플라워",
      intro: "매일 들어오는 제철 꽃과\n꽃다발 만드는 과정을 기록합니다.",
    };
    const BFAV = '<span class="e-bfav">b</span>';
    const NFAV = '<span class="e-bfav">N</span>';
    const br = (s) => s.replace("\n", "<br>");

    /* ---------- sample images drawn with CSS ---------- */
    const topArt = () =>
      `<div class="e-topart"><div class="e-topart-safe"><small>FLOWER STUDIO</small><b>${B.nick}</b><span>제철 꽃으로 전하는 오늘의 마음</span></div></div>`;
    const profArt = (cls = "") => `<span class="e-profart ${cls}">봄</span>`;

    /* ---------- naver.com main (blog ID entry) ---------- */
    const naverMain = (panelBtn, extra = "") =>
      chrome(
        "NAVER",
        NFAV,
        "www.naver.com",
        `<div class="e-nmain"><div class="e-nsearch"><b>N</b><span></span></div><div class="e-nsvc">${["메일", "카페", "블로그", "쇼핑", "뉴스", "증권", "부동산", "지도", "웹툰"].map((s) => `<span><i></i>${s}</span>`).join("")}</div><div class="e-nbody"><div class="e-nnews"><span class="ph"></span><span class="ph"></span><span class="ph short"></span><span class="ph"></span><span class="ph short"></span></div><aside class="e-nme"><div class="e-nme-top"><span class="e-avatar sm"></span><div><b>내 계정</b><small>네이버 아이디로 로그인됨</small></div></div><div class="e-nme-tabs"><span>메일</span><span>카페</span><span class="on">블로그</span><span>페이</span></div><div class="e-nme-blog"><b>블로그 아이디가 필요해요</b><p>다양한 이웃과 소식을 만나보세요.<br>지금 시작해 볼까요?</p>${panelBtn}</div></aside></div></div>`,
        extra,
      );
    const layer = (inner, cls = "") =>
      `<div class="e-dim"></div><div class="e-layer ${cls}">${inner}</div>`;
    const people = '<div class="e-illus"><i></i><i></i><span></span></div>';

    /* ---------- naver blog page ---------- */
    const gnb = () =>
      `<div class="e-gnb"><b class="e-blogo"><i>N</i>blog</b><span class="sp"></span><span>이웃블로그</span><span>블로그 홈</span><span>내 메뉴 ▾</span></div>`;
    // A new blog uses the 1-column basic skin: posts first, profile·category·activity at the bottom.
    // After the settings: 2-column layout, top background, title text off.
    const styledBlog = (headTarget) =>
      chrome(
        `${B.name} : 네이버 블로그`,
        BFAV,
        `blog.naver.com/${B.id}`,
        `<div class="e-blog styled">${gnb()}<div class="e-head">${headTarget ? headTarget(topArt()) : topArt()}</div><div class="e-bmenu"><span>프롤로그</span><span class="on">블로그</span></div><div class="e-cols"><aside><div class="e-prof">${profArt("lg")}<b>${B.nick}</b><small>(${B.id})</small><p>${br(B.intro)}</p><div class="e-prof-links"><span>✎ 글쓰기</span><span>⚙ 관리</span><span>통계</span></div></div><div class="e-side-box"><b>카테고리</b><span>전체보기 (1)</span></div></aside><div class="e-posts"><div class="e-post-h">전체글 보기 <em>1개의 글</em></div><div class="e-post"><b>블로그를 시작합니다</b><span>2026. 10. 16.</span></div><div class="e-post-ph"></div><div class="e-post-ph short"></div></div></div></div>`,
      );

    /* ---------- admin.blog.naver.com ---------- */
    const TABS = [
      "기본 설정",
      "꾸미기 설정",
      "메뉴·글·동영상 관리",
      "내 블로그 통계",
    ];
    const NAV = {
      "기본 설정": [
        ["기본 정보 관리", ["블로그 정보", "기본 서체 설정"]],
        [
          "사생활 보호",
          ["블로그 초기화", "방문집계 보호 설정", "콘텐츠 공유 설정"],
        ],
        ["스팸 차단 관리", ["차단 설정", "차단된 글목록", "댓글·안부글 권한"]],
        [
          "이웃 관리",
          ["내가 추가한 이웃", "나를 추가한 이웃", "서로이웃 신청"],
        ],
      ],
      "꾸미기 설정": [
        ["스킨", ["스킨 선택", "내 스킨 관리"]],
        [
          "디자인 설정",
          [
            "레이아웃·위젯 설정",
            "세부 디자인 설정",
            "타이틀 꾸미기",
            "글·댓글 스타일",
          ],
        ],
        ["아이템 설정", ["퍼스나콘", "뮤직"]],
        ["네이버 페이·선물 내역", []],
      ],
      "메뉴·글·동영상 관리": [
        ["메뉴 관리", ["상단메뉴 설정", "블로그", "메모게시판", "프롤로그"]],
        ["글배달", ["블로그씨 질문"]],
        ["글 관리", ["댓글", "태그", "글 저장"]],
        ["동영상 관리", ["내 동영상"]],
      ],
    };
    const navHtml = (tab, active, n, label) =>
      (NAV[tab] || [])
        .map(
          ([group, items]) =>
            `<div class="e-nav-g"><b>${group}</b>${items
              .map((it) =>
                label && it === label
                  ? tg(it, n, label, `e-nav-it ${it === active ? "on" : ""}`)
                  : `<span class="e-nav-it ${it === active ? "on" : ""}">${it}</span>`,
              )
              .join("")}</div>`,
        )
        .join("");
    const admin = (o) =>
      chrome(
        "블로그 관리 : 네이버 블로그",
        BFAV,
        `admin.blog.naver.com/${B.id}`,
        `<div class="e-adm"><div class="e-adm-head"><b class="e-blogo light"><i>N</i>blog</b><span>관리</span><em><i>내 블로그</i><i>이웃블로그</i><i>블로그 홈</i><i>내 메뉴 ▾</i></em></div><div class="e-adm-tabs">${TABS.map((t) => `<span class="${t === o.tab ? "on" : ""}">${t}</span>`).join("")}<span class="all">전체보기 ⌄</span><span class="sp"></span><span class="tbtn">블로그 쉽게 꾸미기</span><span class="tbtn">블로그 글쓰기</span></div>${
          o.full
            ? `<div class="e-adm-full"><div style="transform:translateY(-${o.scroll || 0}cqw)">${o.body}</div></div>`
            : `<div class="e-adm-main"><nav class="e-adm-nav">${navHtml(o.tab, o.nav, o.n, o.navTarget)}</nav><div class="e-adm-body"><div class="e-scroll" style="transform:translateY(-${o.scroll || 0}cqw)">${o.body}</div></div></div>`
        }</div>`,
        o.extra || "",
      );

    /* blog info page (기본 설정 › 블로그 정보) */
    const row = (label, value, hint = "") =>
      `<div class="e-row"><b>${label}</b><div class="v">${value}</div><p class="hint">${hint}</p></div>`;
    /* layout · widget settings (full width, no left nav) */
    /* remote control panel, docked right inside the admin page (세부 디자인 설정) */
    /* ---------- concept slides ---------- */
    const TOPICS = [
      "일상·생각",
      "비즈니스·경제",
      "맛집",
      "건강·의학",
      "패션·미용",
      "상품리뷰",
      "교육·학문",
      "문학·책",
      "육아·결혼",
      "인테리어·DIY",
      "국내여행",
      "취미",
      "스타·연예인",
      "자동차",
      "IT·컴퓨터",
      "반려동물",
      "드라마",
      "세계여행",
      "원예·재배",
      "스포츠",
      "공연·전시",
      "만화·애니",
      "사회·정치",
      "방송",
      "좋은글·이미지",
      "게임",
      "미술·디자인",
      "음악",
      "사진",
      "어학·외국어",
      "요리·레시피",
      "영화",
    ];
    const idInput = (typed) =>
      `<h6 class="big">사용하실 블로그 아이디를 입력해주세요.</h6><small class="e-idlbl">blog.naver.com/블로그아이디</small><div class="e-idinput ${typed ? "ok" : ""}"><span>${typed || '<i class="ph-txt">블로그아이디</i>'}</span>${typed ? "<i>ⓧ</i>" : ""}</div>${typed ? '<p class="ok">멋져요! 이 아이디를 사용할 수 있어요.</p>' : ""}<ul class="e-idnote"><li>설정한 아이디는 나중에 변경할 수 없으니 신중하게 입력해주세요.</li><li class="red">네이버 아이디 또는 개인정보가 포함된 문자 사용은 피해주세요.</li></ul>`;

    return [
      {
        cover: 1,
        ey: "CHAPTER 14 · BLOG SETUP",
        title: "블로그 꾸미기도<br><em>말 한마디</em>",
        desc: "블로그 아이디만 직접 만듭니다. 레이아웃, 상단 배경, 프로필, 메뉴 정리는 Codex가 화면 뒤에서 합니다.",
        route: ["아이디 만들기", "꾸며 줘", "확인"],
      },
      {
        ey: "STEP 01",
        title: "네이버 첫 화면<br><em>블로그 탭</em>",
        desc: "네이버 첫 화면 오른쪽의 블로그 탭을 열고 블로그 아이디 만들기를 누릅니다.",
        mode: "블로그 탭 → 블로그 아이디 만들기",
        tone: "set",
        note: "<b>이미 블로그가 있으면</b> STEP 08로 바로 갑니다.",
        screen: (n) =>
          naverMain(
            tg(
              '<span class="e-obtn">블로그 아이디 만들기</span>',
              n,
              "블로그 아이디 만들기",
            ),
          ),
      },
      {
        ey: "STEP 02",
        title: "안내 창에서<br><em>아이디 만들기</em>",
        desc: "“블로그 아이디가 필요해요!” 창이 열립니다. 초록색 블로그 아이디 만들기를 누릅니다.",
        mode: "블로그 아이디 만들기",
        tone: "set",
        screen: (n) =>
          naverMain(
            '<span class="e-obtn">블로그 아이디 만들기</span>',
            layer(
              `<span class="e-x">✕</span>${people}<h6 class="center">블로그 아이디가 필요해요!</h6><p class="center">블로그에서 진짜 나를 기록하고<br>다양한 이웃과 소식을 만나보세요. 지금 시작해볼까요?</p>${tg('<span class="e-gbtn wide">블로그 아이디 만들기</span>', n, "블로그 아이디 만들기", "e-block-tg")}`,
              "sm",
            ),
          ),
      },
      {
        ey: "STEP 03",
        title: "아이디가<br><em>블로그 주소</em>",
        desc: "사용할 블로그 아이디를 입력합니다. “멋져요! 이 아이디를 사용할 수 있어요.”가 보이면 확인을 누릅니다.",
        mode: "아이디 입력 → 확인",
        tone: "set",
        note: "이 아이디가 blog.naver.com/아이디 주소가 되고 나중에 바꿀 수 없습니다. 상호나 브랜드를 짧은 영문으로 정하고 네이버 로그인 아이디나 전화번호는 넣지 않습니다.",
        screen: (n) =>
          naverMain(
            '<span class="e-obtn">블로그 아이디 만들기</span>',
            layer(
              `${idInput(B.id)}<div class="e-lbtns"><span class="e-gray">나중에 할게요</span>${tg('<span class="e-gbtn">확인</span>', n, "확인", "e-block-tg")}</div>`,
              "md",
            ),
          ),
      },
      {
        ey: "STEP 04",
        title: "이 아이디로<br><em>블로그 만들기</em>",
        desc: "“이 아이디로 블로그를 만들까요?” 창이 한 번 더 뜹니다. 아이디를 다시 확인하고 확인을 누릅니다.",
        mode: "아이디 다시 확인 → 확인",
        tone: "keep",
        screen: (n) =>
          naverMain(
            '<span class="e-obtn">블로그 아이디 만들기</span>',
            layer(
              `<div class="e-rocket">🚀</div><b class="e-idbig">${B.id}</b><span class="e-idurl">blog.naver.com/${B.id}</span><p class="red center">블로그 아이디는 한번 정하면<br>다시 변경이 불가능합니다.</p><p class="center"><b>이 아이디로 블로그를 만들까요?</b></p><div class="e-lbtns"><span class="e-gray">취소</span>${tg('<span class="e-gbtn">확인</span>', n, "확인", "e-block-tg")}</div>`,
              "sm",
            ),
          ),
      },
      {
        ey: "STEP 05",
        title: "환영 화면에서<br><em>추가정보 입력하기</em>",
        desc: "“환영합니다! 블로그 아이디가 만들어졌어요.” 화면이 나옵니다. 오른쪽 초록색 추가정보 입력하기를 누릅니다.",
        mode: "추가정보 입력하기",
        tone: "set",
        note: "왼쪽 바로 시작하기는 누르지 않습니다. 추가정보 입력하기로 별명과 블로그명을 먼저 정합니다.",
        screen: (n) =>
          naverMain(
            '<span class="e-obtn">블로그 아이디 만들기</span>',
            layer(
              `<h6 class="center big">환영합니다!<br>블로그 아이디가 만들어졌어요.</h6>${people}<b class="e-idbig">${B.id}</b><span class="e-idurl">blog.naver.com/${B.id}</span><div class="e-lbtns"><span class="e-bbtn">바로 시작하기</span>${tg('<span class="e-gbtn">추가정보 입력하기</span>', n, "추가정보 입력하기", "e-block-tg")}</div>`,
              "sm",
            ),
          ),
      },
      {
        ey: "STEP 06",
        title: "기본정보<br><em>입력하기</em>",
        desc: "별명과 블로그명을 입력하고 블로그 주제를 하나 고른 뒤 다음을 누릅니다.",
        mode: "별명 · 블로그명 · 주제 → 다음",
        tone: "set",
        note: "블로그명은 한글 25자, 별명은 한글 10자까지 쓸 수 있습니다. 나중에 블로그 정보에서 바꿀 수 있습니다.",
        screen: (n) =>
          naverMain(
            '<span class="e-obtn">블로그 아이디 만들기</span>',
            layer(
              `<div class="e-step-top"><span>‹</span><i class="dots"><b></b><em></em><em></em></i></div><h6>기본정보를 입력해주세요.</h6><small class="e-muted">나중에 언제든지 변경할 수 있어요.</small><div class="e-avatar-in"><span>봄</span><i>+</i></div><label>별명</label><span class="e-inp">${B.nick}</span><label>블로그명</label><span class="e-inp">${B.name}</span><label>블로그 주제</label><span class="e-inp sel">비즈니스·경제 ⌄</span><div class="e-lbtns"><span class="e-gray">나중에 할게요</span>${tg('<span class="e-gbtn">다음</span>', n, "다음", "e-block-tg")}</div>`,
              "md",
            ),
          ),
      },
      {
        ey: "STEP 07",
        title: "관심 주제<br><em>고르고 다음</em>",
        desc: "추천받고 싶은 주제를 고르고 다음을 누릅니다. 마지막 화면에서 블로그 시작하기를 누르면 내 블로그가 열립니다.",
        mode: "주제 선택 → 다음 → 블로그 시작하기",
        tone: "set",
        screen: (n) =>
          naverMain(
            '<span class="e-obtn">블로그 아이디 만들기</span>',
            layer(
              `<div class="e-step-top"><span>‹</span><i class="dots"><em></em><b></b><em></em></i></div><h6>주제를 선택해 주세요.</h6><small class="e-muted">선택한 주제의 글과 이웃을 추천받을 수 있어요.</small><div class="e-topics">${TOPICS.map((t) => `<span class="${["비즈니스·경제", "인테리어·DIY", "사진"].includes(t) ? "on" : ""}">${t}</span>`).join("")}</div><div class="e-lbtns">${tg('<span class="e-gbtn">다음</span>', n, "다음", "e-block-tg")}</div>`,
              "lg",
            ),
          ),
      },
      {
        ey: "STEP 08",
        title: "블로그<br><em>꾸며 달라고 하기</em>",
        desc: "아래 문장을 붙여 넣고 Enter를 누릅니다. 이미지 만들기부터 레이아웃 설정까지 Codex가 합니다. 창은 뜨지 않습니다.",
        mode: "복사 → 붙여넣기 → Enter",
        tone: "set",
        copy: [
          { label: "기본 모양 · 왼쪽 메뉴 2단", code: "내 네이버 블로그를 꾸며 줘.", prompt: true },
          { label: "홈페이지처럼 크게", code: "내 네이버 블로그를 홈페이지형으로 꾸며 줘.", prompt: true },
        ],
        note: "멈췄다고 나오면 화면을 캡처해 폴라애드에 보냅니다.",
        screen: (n) =>
          termBase([
            ...head(),
            "[[b|›]] 내 네이버 블로그를 꾸며 줘.",
            "",
            "[[dim|•]] 상단 배경, 프로필, 모바일 배경을 만들었습니다.",
            "[[dim|•]] 블로그 화면을 점검했습니다. 바꿀 곳을 모두 찾았습니다.",
            "[[dim|•]] 소개글 · 프로필 · 왼쪽 2단 · 메뉴 정리 · 상단 배경을 적용했습니다.",
            "",
            tline("  [[g|[블로그 꾸미기 완료]]] https://blog.naver.com/내아이디", n, "블로그 주소"),
            "  모양을 확인해 주세요.",
            "",
            inputLine(),
            ...footerTyping().slice(0, 2),
          ]),
      },
      {
        ey: "STEP 09",
        title: "완성된 블로그<br><em>확인</em>",
        desc: "내 블로그를 새로 고칩니다. 블로그 이름이 가운데에서 잘리지 않는지, 창 너비를 줄여도 핵심 글자가 남는지 확인합니다.",
        mode: "가운데 블로그 이름 확인",
        tone: "keep",
        note: "휴대폰 블로그 앱에서도 모바일 배경의 글자가 블로그명·프로필과 겹치지 않는지 확인합니다.",
        screen: (n) =>
          styledBlog((art) =>
            tg(art, n, "가운데 안전 영역 · 블로그 이름", "e-head-tg"),
          ),
      },
      {
        final: 1,
        ey: "CHAPTER 14 COMPLETE",
        title: "블로그 기본 설정<br><em>완료</em>",
        desc: "블로그 모양이 갖춰졌습니다. 15장에서는 정책자금 공고로 첫 글을 만들어 올립니다.",
        route: ["아이디 만들기", "꾸며 줘", "확인", "15장 이어서"],
      },
    ];
  };
})();
