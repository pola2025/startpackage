// 08H: Meta lead ads automation (instant form + standard lead ad). Part builder for ai-setup-course.js.
// The student pastes the tokens once, drops an image or video, checks the result and says "게재 시작"; the kit (AGENTS.md 8.1, tools/meta/ads.mjs) does the rest.
// Polarad accepts the lead ads terms and the non-discrimination policy in advance, so there is no consent step here.
// Reuses the 08G phone/roles styles (ai-setup-08g.css); the ad image comes from ./assets/ads-sample/ (cards.mjs --ad on the 08F sample post).
(() => {
  window.AI_SETUP_PARTS = window.AI_SETUP_PARTS || {};
  window.AI_SETUP_PARTS.H = (h) => {
    const { tg, chrome, desk, termBase, head, inputLine, footerTyping, tline } = h;

    /* ---------- sample data ---------- */
    const COMPANY = "OO경영컨설팅";
    const HANDLE = "oo.consulting";
    const NAME = "261017_정책자금광고";
    const AD_DIR = "C:\\bas_mkt\\ads\\20261017-policy-fund";
    const AD_IMG = '<img src="./assets/ads-sample/ad.jpg" alt="">';
    const MESSAGE = [
      "📌 정책자금 신청,",
      "어디서부터 시작할지",
      "막막하신가요?",
      "",
      "✅ 우리 회사가 받을 수 있는",
      "자금부터 확인해 드립니다.",
      "",
      "👇 아래 신청하기를 눌러",
      "상담을 신청하세요.",
    ];

    const PROMPT_AD = "이걸로 광고 설정해 줘";

    /* ---------- shared bits ---------- */
    const FILE_FAV = '<span class="g-filefav">▤</span>';
    const stage = (inner) =>
      `<div class="screen light"><div class="g-stage">${inner}</div></div>`;
    const phone = (inner, cls = "") =>
      `<div class="g-phone ${cls}"><div class="g-notch"></div>${inner}</div>`;
    const formHead = `<div class="h-fhead"><i>OO</i><b>${COMPANY}</b><span>✕</span></div>`;

    /* ---------- customer view of the instant form ---------- */
    const formQuestions = (n, target) => {
      const q = `<div class="h-fbody"><h5>질문</h5>
        <div class="h-fq"><b>사업자 종류</b><div class="h-fopt"><i></i>개인사업자</div><div class="h-fopt"><i></i>법인사업자</div></div>
        <div class="h-fq"><b>지역 (예: 서울 강남구)</b><div class="h-fin">답변 입력</div></div>
        <div class="h-fq"><b>업종 / 회사명</b><div class="h-fin">답변 입력</div></div>
        <div class="h-fq"><b>직전년도 매출</b><div class="h-fin">답변 입력</div></div>
        <h6>연락처 정보</h6>
        <div class="h-fq"><b>이름</b><div class="h-fin auto">자동 입력</div></div>
        <div class="h-fq"><b>전화번호</b><div class="h-fin auto">자동 입력</div></div>
        <span class="h-fbtn">다음</span></div>`;
      return phone(formHead + (target ? tg(q, n, target, "h-ft", "div") : q));
    };
    const formDone = () =>
      phone(
        `${formHead}<div class="h-fbody done"><div class="h-fcheck">✓</div><h4>상담접수 완료</h4><p>담당자 확인후 1일 이내 연락드릴 예정입니다.</p><span class="h-fbtn">웹사이트 보기</span></div>`,
      );

    /* ---------- review.html (settings table) ---------- */
    const ROWS = [
      ["이름 통일", NAME],
      ["목표 · 하루 예산", "잠재 고객 · 28,000원"],
      ["전환 위치", "인스턴트 양식"],
      ["위치", "대한민국 (제주 제외)"],
      ["언어 · 연령", "한국어 · 25세 이상"],
      ["타겟 자동 확장", "끔"],
      ["노출 위치", "인스타그램만 (피드·탐색·릴스·프로필 피드)"],
      ["노출 위치가 아닌 곳에도 노출", "끔"],
      ["다른 광고와 함께 게시", "끔"],
      ["행동 유도 버튼", "신청하기"],
      ["연결 양식", NAME],
      ["상태", "일시 중지 / 일시 중지 / 일시 중지"],
    ];
    const adPhone = (cls = "") =>
      `<div class="h-adphone ${cls}"><div class="h-adhead"><i>OO</i><b>${HANDLE}</b><span>광고</span></div><div class="h-adimg">${AD_IMG}</div><div class="h-adcta"><span>신청하기</span><span>›</span></div><div class="h-adcap">${MESSAGE.map((l) => l || "&nbsp;").join("<br>")}</div></div>`;
    const adReview = (n, target) => {
      const table = `<div class="g-rbox h-table"><h6>설정 확인표 <small>Meta에서 다시 읽은 값</small></h6><table>${ROWS.map(([k, v]) => `<tr><td>✅</td><td>${k}</td><td>${v}</td></tr>`).join("")}</table></div>`;
      const box = `<div class="g-rbox"><h6>광고 관리자에서 확인</h6><p class="h-link">https://adsmanager.facebook.com/adsmanager/manage/campaigns?act=…</p><p>이대로 광고를 시작하려면 Codex에게 <b>게재 시작</b>이라고 답합니다. 시작하기 전에는 광고비가 나가지 않습니다.</p></div>`;
      return chrome(
        "광고 설정 확인",
        FILE_FAV,
        `<span class="path">파일 |</span> C:/bas_mkt/ads/20261017-policy-fund/review.html`,
        `<div class="h-review ad">${adPhone()}<div class="g-rside">${target === "table" ? tg(table, n, "설정 확인표", "h-rt", "div") : table}${box}</div></div>`,
      );
    };

    /* ---------- leads: homepage admin (상담신청) + Telegram, same layout idea as chapter 11 ---------- */
    const LEADS = [
      [
        "방금",
        "김**",
        "법인 · 경남 창원시",
        "제조업 / OO산업",
        "Meta 광고",
        "상담 대기",
      ],
      [
        "10:14",
        "이**",
        "개인 · 서울 강남구",
        "음식점 / OO식당",
        "Meta 광고",
        "상담 대기",
      ],
      [
        "어제",
        "박**",
        "법인 · 부산 해운대구",
        "도소매 / OO상사",
        "홈페이지",
        "상담 완료",
      ],
    ];
    const leadRow = (r) =>
      `<div class="h-adm-row">${r.map((c, j) => `<span class="${j === 5 ? (c === "상담 대기" ? "wait" : "done") : ""}">${c}</span>`).join("")}</div>`;
    const leadsScreen = (n) =>
      stage(`<div class="h-adm"><div class="h-adm-bar"><i></i><i></i><i></i><span>admin.oo-consulting.co.kr/inquiries</span></div>
        <div class="h-adm-body"><aside><b>${COMPANY}</b><span>대시보드</span><span class="on">상담신청</span><span>통계</span></aside>
        <main><h5>상담신청 <small>오늘 2건</small></h5><div class="h-adm-row h"><span>접수</span><span>고객</span><span>사업자 · 지역</span><span>업종 / 회사명</span><span>경로</span><span>상태</span></div>
        ${tg(leadRow(LEADS[0]), n, "새 상담신청", "h-adm-t", "div")}${LEADS.slice(1).map(leadRow).join("")}</main></div></div>
        ${phone(`<div class="h-tg-top"><i>T</i><div><b>${COMPANY} 접수 알림</b><small>텔레그램 채널</small></div></div><div class="h-tg-chat"><span class="h-tg-date">오늘</span><div class="h-tg-bubble"><b>신규 고객 접수</b><p>고객명: 김**<br>연락처: 010-****-1234<br>사업자 종류: 법인사업자<br>지역: 경남 창원시<br>업종 / 회사명: 제조업 / OO산업<br>직전년도 매출: 12억<br>접수경로: Meta 광고 · ${NAME}</p><small>방금</small></div></div>`)}`);

    /* ---------- concept slides ---------- */
    return [
      {
        cover: 1,
        ey: "CHAPTER 11 · META ADS",
        title: "파일만 넣으면<br><em>광고 완성</em>",
        desc: "토큰은 처음 한 번만 붙여 넣습니다. 그다음부터는 만든 이미지나 영상을 넣고 “광고 설정해 줘”라고 하면 됩니다.",
        route: ["토큰 한 번", "파일 넣기", "확인", "게재 시작"],
      },
      {
        concept: 1,
        ey: "ONLY THREE",
        title: "내가 할 일은<br><em>세 번뿐</em>",
        desc: "입력폼, 예산, 지역, 광고 문구는 미리 정해 두었습니다. Codex가 알아서 채웁니다.",
        note: "“게재 시작”이라고 말하기 전에는 광고비가 나가지 않습니다.",
        html: `<div class="cards"><div class="card on"><small>1 · 처음 한 번만</small><strong>토큰 붙여넣기</strong><p>메일로 받은 값을 넣고 설정 파일을 읽으라고 합니다.</p></div><div class="card on"><small>2 · 광고할 때마다</small><strong>이미지나 영상 넣기</strong><p>파일을 창에 끌어다 놓고 “이걸로 광고 설정해 줘”라고 합니다.</p></div><div class="card on"><small>3 · 확인한 뒤</small><strong>“게재 시작” 답하기</strong><p>만들어진 광고를 보고 괜찮으면 답합니다.</p></div></div>`,
      },
      ...window.AI_SETUP_PARTS.MetaSafety(h),
      ...window.AI_SETUP_PARTS.G(h, true),
      {
        ey: "STEP 04",
        title: "이미지나 영상을<br><em>창에 끌어다 놓기</em>",
        desc: "광고에 쓸 파일을 마우스로 끌어 터미널 창에 놓습니다. 이어서 아래 문장을 붙여 넣고 Enter를 누릅니다.",
        mode: "파일 끌어다 놓기 → 문장 → Enter",
        tone: "set",
        copy: [{ label: "Codex에게 보낼 문장", code: PROMPT_AD, prompt: true }],
        note: "사진과 영상 모두 됩니다. 하루 예산이나 지역을 바꾸고 싶으면 “하루 3만 원으로”처럼 덧붙입니다.",
        screen: (n) =>
          desk(
            `<div class="h-drop"><div class="h-file">${AD_IMG}<span>광고.jpg</span></div><div class="h-term"><div class="h-bar">bas_mkt · 터미널</div><p>›_ OpenAI Codex</p>${tg(`<span>›</span><b class="h-chip">광고.jpg</b><span class="h-type">이걸로 광고 설정해 줘</span>`, n, "파일을 놓고 문장 보내기", "h-ask", "div")}</div><div class="h-ghost" aria-hidden="true">${AD_IMG}</div><svg class="h-cursor" viewBox="0 0 32 32" aria-hidden="true"><path d="M6 3v22l6-5 4 9 4-2-4-9h8Z" fill="#fff" stroke="#111" stroke-width="2" stroke-linejoin="round"/></svg></div>`,
          ),
      },
      {
        ey: "STEP 05",
        title: "만들어진 광고<br><em>확인하기</em>",
        desc: "Codex가 문구까지 써서 광고를 꺼진 상태로 만들고 확인 화면을 보여 줍니다. 왼쪽 광고 모습과 하루 예산만 보면 됩니다.",
        mode: "설정 확인표",
        tone: "keep",
        note: "바꾸고 싶은 곳은 “첫 줄을 더 짧게 해 줘”처럼 말로 합니다.",
        screen: (n) => adReview(n, "table"),
      },
      {
        concept: 1,
        ey: "FORM",
        title: "입력폼은<br><em>미리 준비됨</em>",
        desc: "광고에서 신청하기를 누른 고객이 채우는 칸입니다. 그대로 써도 되고, 바꾸고 싶으면 나중에 채팅으로 말하면 됩니다.",
        note: "예: “입력폼에 희망 자금 질문을 추가해 줘” · 다음 광고부터 바뀝니다.",
        html: `<div class="h-forms">${formQuestions()}${formDone()}</div>`,
      },
      {
        ey: "STEP 06",
        title: "게재 시작<br><em>답하기</em>",
        desc: "확인이 끝나면 Codex에게 게재 시작이라고 답합니다. Codex가 한 번 더 대조한 뒤 광고, 광고 세트, 캠페인을 켭니다.",
        mode: "게재 시작 → Enter",
        tone: "set",
        note: "Meta 광고 검토가 끝나면 노출이 시작됩니다. 보통 몇 분에서 24시간 걸립니다.",
        screen: (n) =>
          termBase([
            ...head(),
            "[[b|›]] 게재 시작",
            "",
            `[[dim|•]] node ads.mjs launch ${AD_DIR}`,
            "[[dim|•]] 다시 대조한 값이 모두 표준과 같음 → 광고 · 광고 세트 · 캠페인 켜기",
            tline(
              `  [[g|[게재 시작]]] '${NAME}' · 캠페인 게재 중 · 광고 세트 게재 중 · 광고 검토 중`,
              n,
              "게재 시작 결과",
            ),
            "",
            "  광고를 켰습니다. Meta 검토가 끝나면 노출이 시작됩니다(보통 몇 분에서 24시간).",
            "  상담 신청은 홈페이지 관리자 대시보드의 상담신청과 텔레그램으로 받습니다.",
            "  끄고 싶으면 '광고 꺼 줘'라고 말씀해 주세요.",
            "",
            inputLine("게재 시작"),
            ...footerTyping().slice(0, 2),
          ]),
      },
      {
        ey: "STEP 07",
        title: "상태 확인과<br><em>광고 끄기</em>",
        desc: "검토 결과가 궁금하면 광고 상태를 묻고, 멈추고 싶으면 광고를 꺼 달라고 말합니다. 광고 성과는 STEP 09에서 봅니다.",
        mode: "말로 요청",
        tone: "set",
        note: "게재 중인 광고는 고치지 않습니다. 문구나 이미지를 바꾸려면 끄고, 새 이름으로 새 광고를 요청합니다.",
        copy: [
          { label: "상태 확인", code: "광고 상태 알려 줘", prompt: true },
          { label: "광고 끄기", code: "광고 꺼 줘", prompt: true },
        ],
        screen: (n) =>
          termBase([
            ...head(),
            "[[b|›]] 광고 상태 알려 줘",
            "",
            `[[dim|•]] node ads.mjs status ${AD_DIR}`,
            tline(
              `  [[g|[광고 상태]]] '${NAME}' · 캠페인 게재 중 · 광고 세트 게재 중 · 광고 게재 중`,
              n,
              "광고 상태",
            ),
            "",
            "[[b|›]] 광고 꺼 줘",
            "",
            `[[dim|•]] node ads.mjs pause ${AD_DIR}`,
            `  [[y|[광고 끔]]] '${NAME}' · 캠페인 꺼짐`,
            "",
            inputLine(),
            ...footerTyping().slice(0, 2),
          ]),
      },
      {
        ey: "STEP 08",
        title: "접수 확인<br><em>상담신청 · 텔레그램</em>",
        desc: "고객이 신청하면 내 홈페이지 관리자의 상담신청과 텔레그램으로 저절로 들어옵니다. 최대 20분쯤 걸립니다.",
        mode: "상담신청 + 텔레그램",
        tone: "keep",
        note: "접수 자동 전달은 10주 지원 기간에 작동합니다(18장). Meta에서 직접 보려면 잠재 고객 센터를 엽니다.",
        links: [
          { label: "잠재 고객 센터 열기", href: "https://business.facebook.com/latest/leads_center" },
          { label: "18장 접수 알림 보기", href: "chapter-10-marketing-support.html#/6" },
        ],
        screen: (n) => leadsScreen(n),
      },
      {
        ey: "STEP 09",
        title: "성과가 궁금하면<br><em>“광고 분석해 줘”</em>",
        desc: "한마디면 보고서가 브라우저에 열립니다. 어제 광고비와 접수, 최근 7일 흐름, 오늘 점검할 일을 보여 줍니다.",
        mode: "한마디 → 보고서",
        tone: "set",
        note: "광고가 나간 다음 날부터 보는 것이 좋습니다. 분석은 읽기만 하므로 광고가 꺼지거나 바뀌지 않습니다.",
        copy: [{ label: "Codex에게 보낼 문장", code: "광고 분석해 줘", prompt: true }],
        screen: () =>
          chrome(
            "광고 분석 2026-10-27",
            FILE_FAV,
            '<span class="path">파일 |</span> C:/bas_mkt/reports/ad-report-20261027.html',
            '<img class="h-report" src="./assets/ads-sample/report.jpg" alt="광고 분석 보고서 예시. 한 줄 결론, 광고비와 접수, 최근 7일 접수 그래프, 광고별 변화, 오늘 점검할 일이 차례로 나온다.">',
          ),
      },
      {
        final: 1,
        ey: "CHAPTER 11 COMPLETE",
        title: "Meta 광고<br><em>완료</em>",
        desc: "다음 광고부터는 파일을 넣고 “광고 설정해 줘”라고만 하면 됩니다. 12장에서는 같은 이미지로 게시글을 올립니다.",
        route: ["토큰 한 번", "파일 넣기", "확인", "게재 시작", "12장 이어서"],
      },
    ];
  };
})();
