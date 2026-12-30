// 08G: Meta SNS automation (Instagram + Facebook Page together, Threads 4 times a day). Part builder for ai-setup-course.js.
// The student pastes two tokens, confirms the accounts, approves posts and checks them in the apps; the kit does the rest.
// Card images come from ./assets/sns-sample/ (rendered by the kit's cards.mjs from the 08F sample post).
(() => {
  window.AI_SETUP_PARTS = window.AI_SETUP_PARTS || {};
  // token: 11장(토큰 연동과 광고)이 쓰는 토큰 장면만 돌려준다.
  window.AI_SETUP_PARTS.G = (h, token = false) => {
    const { tg, chrome, desk, termBase, head, inputLine, footerTyping, tline } = h;

    /* ---------- sample data ---------- */
    const CARD = (i, cls = "") =>
      `<img class="${cls}" src="./assets/sns-sample/card-${i}.jpg" alt="">`;
    const COMPANY = "OO경영컨설팅";
    const HANDLE = "oo.consulting";
    const SNS_DIR = "C:\\bas_mkt\\sns\\20261017-changwon-sme-fund";
    const CAPTION = [
      "📌 창원시 중소기업 육성자금",
      "이차보전 연 2.5% 지원",
      "",
      "💰 경영안정자금 2,100억 원",
      "이자 일부를 창원시가",
      "대신 부담하는 방식입니다.",
      "",
      "📅 거치기간 2년은 연 2.5%,",
      "상환기간 1년은 연 1.5%를",
      "보전해 줍니다.",
      "",
      "✅ 접수는 자금이 소진될",
      "때까지 받습니다.",
      "",
      "📞 상담 신청은",
      "프로필 링크에서 받습니다.",
      "",
      "#정책자금 #창원시 #중소기업육성자금 #이차보전",
    ];
    const THREAD = [
      "정책자금은 공고가 나오면 바로 신청할 수 있는 것처럼 보이지만, 실제로는 서류 준비에 2~3주가 걸립니다.",
      "특히 부가가치세 과세표준증명원과 납세증명서는 발급 기준일이 공고마다 다릅니다.",
    ];
    const THREAD_ADD =
      "신청 직전에 서류를 떼면 기준일이 맞지 않아 다시 발급받는 경우가 많습니다. 공고문의 ‘제출 서류’ 항목에서 발급 기준일부터 확인하시면 시간을 줄일 수 있습니다.";

    const PROMPT_TOKEN =
      "C:\\bas_mkt\\meta-setup.md 파일을 읽고 그대로 설정해 줘.";
    const PROMPT_POST = "이걸로 게시글 올려 줘";
    const PROMPT_CARDS = [
      "방금 만든 광고와 같은 소재로 인스타그램 카드뉴스를 만들어 줘.",
      "인스타그램과 페이스북 페이지에 함께 올릴 거야.",
    ].join("\n");
    const PROMPT_OWN = [
      "이 파일로 인스타그램과 페이지 게시물을 준비해 줘.",
      "파일: [이미지·영상 파일 또는 폴더 경로]",
      "전할 내용: [게시물에 담을 내용 한두 줄]",
    ].join("\n");
    const PROMPT_THREADS = "오늘 올릴 쓰레드 글 써 줘.";
    const TODAY = "오늘 올릴 쓰레드 글 4편 준비해 줘";

    /* ---------- Gmail ---------- */
    const GFAV = '<span class="g-gfav">M</span>';
    const TOKEN_BOX = (label, value) =>
      `<div class="g-tok"><small>${label}</small><code>${value}</code></div>`;
    const mail = (n) =>
      chrome(
        "받은편지함 - Gmail",
        GFAV,
        'mail.google.com<span class="path">/mail/u/0/#inbox</span>',
        `<div class="g-mail"><div class="g-mside"><div class="g-compose">✎ 편지쓰기</div><span class="on">받은편지함</span><span>별표편지함</span><span>보낸편지함</span></div>
        <div class="g-mbody"><h4>[폴라애드] Meta 자동화 연결 토큰 안내</h4>
        <div class="g-from"><i>폴</i><div><b>폴라애드</b><span>나에게</span></div></div>
        <p>대표님, Meta 자동화 실습에 쓰는 토큰 두 개를 보내 드립니다. 11장 화면 순서대로 Codex에게 그대로 붙여 넣으시면 됩니다.</p>
        <div class="g-toks">${tg(TOKEN_BOX("시스템사용자 토큰", "EAAB••••••••••••••••••••••••••••••••ZD"), n, "시스템사용자 토큰", "", "div")}${TOKEN_BOX("쓰레드 토큰", "THAA••••••••••••••••••••••••••••••••QZ")}</div>
        <p class="g-dim">이 값은 대표님 계정에서만 쓰입니다. 다른 사람에게 전달하지 마세요.</p></div></div>`,
      );

    /* ---------- review.html (SNS 게시 전 검수) ---------- */
    const FILE_FAV = '<span class="g-filefav">▤</span>';
    const review = (n, target) => {
      const cap = `<div class="g-rcap">${CAPTION.map((l) => (l ? l : "&nbsp;")).join("<br>")}</div>`;
      const checks = `<div class="g-rbox"><h6>게시 전 체크리스트</h6>${["이미지 속 글자가 잘리거나 깨지지 않았다", "캡션이 모바일 폭에서 문단으로 읽힌다", "사업명·금액·기간이 원문과 같다", "회사명·전화번호가 맞다"].map((t) => `<label><i></i>${t}</label>`).join("")}<p>인스타그램과 페이스북 페이지에 같은 내용이 함께 올라갑니다. 이대로 올리려면 Codex에게 <b>게시</b>라고 답합니다.</p></div>`;
      return chrome(
        "SNS 게시 전 검수",
        FILE_FAV,
        `<span class="path">파일 |</span> C:/bas_mkt/sns/20261017-changwon-sme-fund/review.html`,
        `<div class="g-review"><div class="g-rphone${target === "caption" ? " scrolled" : ""}"><div class="g-rhead">미리보기 · carousel · 6개</div><div class="g-rscroll"><div class="g-rimg">${CARD(1)}<span>1/6</span></div>${target === "caption" ? tg(cap, n, "모바일 폭 캡션", "g-rcap-t", "div") : cap}</div></div>
        <div class="g-rside"><div class="g-rbox"><h6>자동 검사</h6><p class="ok">✓ 크기 6장 모두 1080×1440</p><p class="ok">✓ 캡션: 한 줄 20자 안쪽 · 문단 5개 · 이모지 5개 · 해시태그 4개</p></div>${target === "checks" ? tg(checks, n, "게시 전 체크리스트", "g-rbox-t", "div") : checks}</div></div>`,
      );
    };

    /* ---------- card set ---------- */
    const cardSet = (n) =>
      `<div class="screen light"><div class="g-cards"><div class="g-cards-h"><b>${SNS_DIR}\\cards</b><span>6장 · 모두 1080×1440 (3:4)</span></div><div class="g-cards-grid">${[
        1, 2, 3, 4, 5, 6,
      ]
        .map((i) =>
          i === 1
            ? tg(
                `<figure>${CARD(1)}<figcaption>01.png · 표지 · 대형 타이포</figcaption></figure>`,
                n,
                "첫 장 · 대형 타이포",
                "g-card-t",
                "div",
              )
            : `<figure>${CARD(i)}<figcaption>${String(i).padStart(2, "0")}.png · ${["", "", "지원 규모", "지원 방식", "이차보전율", "접수 기간"][i] || "회사 카드"}</figcaption></figure>`,
        )
        .join("")}</div></div></div>`;

    /* ---------- phones: Instagram · Facebook Page · Threads ---------- */
    const phone = (inner, cls = "") =>
      `<div class="g-phone ${cls}"><div class="g-notch"></div>${inner}</div>`;
    const igPost = (n) =>
      phone(
        `<div class="g-ig-top"><b>Instagram</b><span>♡ ✈</span></div><div class="g-ig-user"><i>OO</i><b>${HANDLE}</b><span>···</span></div>${tg(`<div class="g-ig-img">${CARD(1)}<span>1/6</span></div>`, n, "올라간 인스타 게시물", "g-ig-t", "div")}<div class="g-ig-act">♡ 💬 ✈<span>🔖</span></div><div class="g-ig-dots"><i class="on"></i><i></i><i></i><i></i><i></i><i></i></div><div class="g-ig-cap"><b>${HANDLE}</b> 📌 창원시 중소기업 육성자금<br>이차보전 연 2.5% 지원 <span>... 더 보기</span></div><div class="g-ig-time">방금 전</div>`,
      );
    const fbPost = () =>
      phone(
        `<div class="g-fb-top"><b>facebook</b></div><div class="g-ig-user"><i class="fb">OO</i><b>${COMPANY}</b><span>방금 전 · 🌐</span></div><div class="g-fb-cap">📌 창원시 중소기업 육성자금<br>이차보전 연 2.5% 지원</div><div class="g-fb-grid">${CARD(1)}${CARD(2)}${CARD(3)}<span class="more">${CARD(4)}<b>+2</b></span></div><div class="g-fb-act"><span>👍 좋아요</span><span>💬 댓글</span><span>↗ 공유</span></div>`,
        "small",
      );
    const thPost = (n, target) =>
      phone(
        `<div class="g-th-top"><b>@</b></div><div class="g-th-post">${target ? tg(`<div class="g-th-first"><div class="g-th-u"><i>OO</i><b>${HANDLE}</b><span class="tag">› 정책자금</span><span class="time">방금</span></div><p>${THREAD.join("<br><br>")}</p><div class="g-th-act">♡ 💬 ↻ ✈</div></div>`, n, target, "g-th-t", "div") : `<div class="g-th-first"><div class="g-th-u"><i>OO</i><b>${HANDLE}</b><span class="tag">› 정책자금</span><span class="time">방금</span></div><p>${THREAD.join("<br><br>")}</p><div class="g-th-act">♡ 💬 ↻ ✈</div></div>`}<div class="g-th-reply"><div class="g-th-u"><i>OO</i><b>${HANDLE}</b><span class="time">방금</span></div><p>${THREAD_ADD}</p></div></div>`,
      );
    const stage = (inner) =>
      `<div class="screen light"><div class="g-stage">${inner}</div></div>`;

    /* ---------- concept slides ---------- */
    const rolesHtml = `<div class="g-roles">
      <div class="g-roles-col"><h5>직접 하는 일 <em>에이전트 요청 내용 확인</em></h5>
        <div class="card on"><small>01 · 요청</small><strong>교육 화면의 문장을 복사해 보내기</strong><p>11장 광고에 쓴 소재로 카드뉴스를 만들어 달라고 합니다.</p><span class="g-say">복사 → Enter</span></div>
        <div class="card on"><small>02 · 인스타그램 + 페이지</small><strong>검수 화면을 보고 게시 답하기</strong><p>카드뉴스와 캡션을 체크리스트로 확인하고, 올라간 뒤 휴대폰 앱에서 직접 확인합니다.</p><span class="g-say">게시</span></div>
        <div class="card on"><small>03 · 쓰레드</small><strong>컨셉 말하고 샘플 확인하기</strong><p>누구에게 어떤 정보를 어떤 말투로 전할지 말하면, 오늘 올릴 4편을 보고 확인합니다.</p><span class="g-say">확인</span></div>
      </div>
      <div class="g-roles-col agent"><h5>Codex가 하는 일 <em>키트 규칙대로</em></h5>
        <div class="card"><small>연결 검증</small><strong>권한 · 페이지 · 인스타 · 쓰레드 계정 조회</strong><p>토큰을 .env에 저장하고 깃 업로드 대상에서 뺍니다.</p></div>
        <div class="card"><small>제작 · 점검</small><strong>카드뉴스 1080×1440 · 모바일 폭 캡션</strong><p>직접 만든 이미지·영상은 크기부터 점검합니다.</p></div>
        <div class="card"><small>게시 · 확인</small><strong>인스타와 페이지에 동시 게시</strong><p>게시 뒤 두 채널을 다시 읽어 주소를 확인합니다.</p></div>
        <div class="card"><small>쓰레드</small><strong>그날 4편 게시 · 토큰 자동 갱신</strong><p>PC가 켜져 있는 동안 3시간 30분 간격으로 한 편씩 올립니다.</p></div>
      </div>
    </div>`;
    const specHtml = `<div class="g-spec">
      <div class="g-spec-item"><div class="g-spec-vis ig34">${CARD(1)}</div><div><b>인스타 카드뉴스 <em>1080×1440</em></b><span>프로필 그리드가 3:4로 바뀌었습니다. 이 크기면 그리드에서 잘리지 않습니다. 첫 장은 대형 타이포로 씁니다.</span></div></div>
      <div class="g-spec-item"><div class="g-spec-vis r916"><i>9:16</i></div><div><b>릴스 영상 <em>1080×1920</em></b><span>세로 영상, 3초 이상 90초 안쪽을 권장합니다. 위아래 버튼 영역에는 글자를 두지 않습니다.</span></div></div>
      <div class="g-spec-item"><div class="g-spec-vis cap">📌 창원시 중소기업<br>육성자금 지원<br><br>💰 경영안정자금<br>2,100억 원</div><div><b>캡션 <em>모바일 가로폭</em></b><span>한 줄 14~20자, 의미 단위 줄바꿈, 문장 덩어리가 아닌 문단, 이모지 적극 활용, 해시태그는 마지막 한 줄</span></div></div>
      <div class="g-spec-item"><div class="g-spec-vis th">08:00<br>11:30<br>15:00<br>18:30</div><div><b>쓰레드 <em>그날 4편</em></b><span>그날 올릴 4편을 그날 설정하면 3시간 30분 간격으로 올라갑니다. 정보 전달형, 첫 글에는 이미지·링크를 넣지 않습니다.</span></div></div>
    </div>`;

    const scenes = [
      {
        cover: 1,
        ey: "CHAPTER 12 · META POST",
        title: "파일만 넣으면<br><em>게시글 완성</em>",
        desc: "11장 광고와 똑같습니다. 파일을 넣고 올려 달라고 한 뒤, 확인하고 “게시”라고 답합니다.",
        route: ["파일 넣기", "확인", "게시", "쓰레드"],
      },
      {
        concept: 1,
        ey: "ONLY TWO",
        title: "올리는 곳은<br><em>두 가지</em>",
        desc: "토큰은 11장에서 연결했습니다. 크기 맞추기, 설명 글, 줄바꿈은 Codex가 합니다.",
        note: "올라가는 동안 노트북을 켜 둡니다.",
        html: `<div class="cards"><div class="card on"><small>1 · 인스타그램 + Facebook 페이지</small><strong>파일 넣고 “게시”</strong><p>사진이나 영상을 넣으면 두 곳에 함께 올라갑니다.</p></div><div class="card on"><small>2 · 쓰레드</small><strong>주제 말하고 “확인”</strong><p>Codex가 오늘 올릴 글 4편을 쓰고 시간에 맞춰 올립니다.</p></div></div>`,
      },
      {
        token: 1,
        safety: "token",
        ey: "STEP 01",
        title: "메일 열고<br><em>토큰 찾아 두기</em>",
        desc: "폴라애드에서 보낸 메일을 열어 둡니다. 위쪽 상자의 시스템사용자 토큰을 다음 화면에서 씁니다. 아직 복사하지 않습니다.",
        mode: "메일 열어 두기",
        tone: "set",
        note: "<b>토큰은 비밀번호와 같습니다. 메신저와 메일로 달라고 하면 주지 않습니다.</b><br>아래쪽의 쓰레드 토큰은 12장에서 씁니다. 지금은 쓰지 않습니다.",
        screen: (n) => mail(n),
      },
      {
        token: 1,
        ey: "STEP 02",
        title: "파일 읽고<br><em>설정하라고 하기</em>",
        desc: "<b>1.</b> 아래 문장을 복사해 터미널에 붙여 넣습니다. 아직 Enter는 누르지 않습니다.<br><b>2.</b> 메일에서 시스템사용자 토큰을 복사해 바로 뒤에 붙여 넣습니다.<br><b>3.</b> Enter를 누릅니다.",
        mode: "문장 → 토큰 → Enter",
        tone: "set",
        note: "처음 한 번만 합니다. 설정 파일은 이미 노트북에 들어 있습니다. Codex가 토큰을 조심하라고 해도 그대로 진행합니다.",
        copy: [
          { label: "Codex에게 보낼 문장", code: PROMPT_TOKEN, prompt: true },
        ],
        screen: (n) =>
          termBase([
            ...head(),
            "",
            tline(
              "[[b|›]] [[seqa|C:\\bas_mkt\\meta-setup.md 파일을 읽고 그대로 설정해 줘.]] [[seqb|EAAB••••••••••••••••ZD]] [[seqc|Enter ↵]]",
              n,
              "토큰 문장 붙여넣기 → Enter",
            ),
            ...footerTyping(),
          ]),
      },
      {
        token: 1,
        ey: "STEP 03",
        title: "연결된 계정<br><em>확인하기</em>",
        desc: "나머지는 Codex가 합니다. 홈페이지 주소를 물으면 알려 주고, 보여 주는 계정이 모두 내 것이면 확인이라고 답합니다.",
        mode: "본인 계정이면 확인",
        tone: "keep",
        note: "다른 회사 계정이 보이거나 권한 오류가 나오면 확인하지 말고 폴라애드에 알립니다.",
        screen: (n) =>
          termBase([
            ...head(),
            "[[b|›]] C:\\bas_mkt\\meta-setup.md 파일을 읽고 그대로 설정해 줘. EAAB••••••••••••••••ZD",
            "",
            "[[dim|•]] 토큰 두 개를 .env에 저장하고 .gitignore 등록을 확인했습니다.",
            "[[dim|•]] node check.mjs",
            tline(
              `  [[g|[연결 정상]]] 페이지 '${COMPANY}' · 인스타 @${HANDLE} · 쓰레드 @${HANDLE} · 광고 권한 있음`,
              n,
              "연결된 계정 확인",
            ),
            "",
            `  연결된 계정입니다: 페이지 '${COMPANY}', 인스타 @${HANDLE}, 쓰레드 @${HANDLE}.`,
            "  본인 계정이 맞으면 '확인'이라고 답해 주세요.",
            "",
            inputLine("확인"),
            ...footerTyping().slice(0, 2),
          ]),
      },
      {
        ey: "STEP 01",
        title: "파일 넣고<br><em>올려 달라고 하기</em>",
        desc: "사진이나 영상을 터미널 창에 끌어다 놓고 아래 문장을 붙여 넣은 뒤 Enter를 누릅니다. 여러 장을 한꺼번에 놓아도 됩니다.",
        mode: "파일 끌어다 놓기 → 문장 → Enter",
        tone: "set",
        copy: [
          { label: "Codex에게 보낼 문장", code: PROMPT_POST, prompt: true },
          { label: "파일이 없을 때", code: PROMPT_CARDS, prompt: true },
        ],
        note: "설명 글과 해시태그는 Codex가 씁니다.",
        screen: (n) =>
          desk(
            `<div class="h-drop"><div class="h-file">${CARD(1)}<span>사진.jpg</span></div><div class="h-term"><div class="h-bar">bas_mkt · 터미널</div><p>›_ OpenAI Codex</p>${tg(`<span>›</span><b class="h-chip">사진.jpg</b><span class="h-type">${PROMPT_POST}</span>`, n, "파일을 놓고 문장 보내기", "h-ask", "div")}</div><div class="h-ghost" aria-hidden="true">${CARD(1)}</div><svg class="h-cursor" viewBox="0 0 32 32" aria-hidden="true"><path d="M6 3v22l6-5 4 9 4-2-4-9h8Z" fill="#fff" stroke="#111" stroke-width="2" stroke-linejoin="round"/></svg></div>`,
          ),
      },
      {
        ey: "STEP 02",
        title: "체크리스트<br><em>확인 후 게시</em>",
        desc: "체크리스트 4개를 확인하고, 고칠 곳이 없으면 Codex에게 게시라고 답합니다. 고칠 곳은 어느 카드나 문단인지 짚어서 말로 요청합니다.",
        mode: "게시 → Enter",
        tone: "set",
        note: "인스타그램과 페이스북 페이지에 같은 내용이 동시에 올라갑니다. 인스타그램 API에는 예약 기능이 없어서 답하는 즉시 올라갑니다.",
        screen: (n) => review(n, "checks"),
      },
      {
        ey: "STEP 03",
        title: "휴대폰에서<br><em>실제로 확인</em>",
        desc: "휴대폰 인스타그램 앱과 페이스북 페이지에서 게시물이 보이는지, 카드 6장과 캡션이 그대로인지 직접 확인합니다.",
        mode: "인스타 · 페이지 확인",
        tone: "keep",
        note: "보이지 않거나 글자가 잘렸으면 게시물 주소와 함께 Codex에게 알립니다.",
        screen: (n) => stage(`${igPost(n)}${fbPost()}`),
      },
      {
        ey: "STEP 04",
        title: "쓰레드 글<br><em>써 달라고 하기</em>",
        desc: "아래 문장만 보냅니다. 독자는 중소기업 대표, 내용은 정책자금 정보, 말투는 존댓말로 미리 정해 두었습니다.",
        mode: "복사 → 붙여넣기 → Enter",
        tone: "set",
        note: "<b>처음 한 번은</b> 문장 뒤에 메일의 쓰레드 토큰도 붙여 넣습니다. Codex는 이 창에서 요청한 것만 하고, 댓글 활동과 자동 팔로우는 하지 않습니다.",
        copy: [
          { label: "Codex에게 보낼 문장", code: PROMPT_THREADS, prompt: true },
          { label: "내용을 바꾸고 싶을 때", code: "쓰레드 독자는 식당 사장님, 말투는 더 쉽게 바꿔 줘.", prompt: true },
        ],
        screen: (n) =>
          termBase([
            ...head(),
            "",
            tline(
              inputLine(PROMPT_THREADS),
              n,
              "쓰레드 요청 → Enter",
            ),
            ...footerTyping(),
          ]),
      },
      {
        ey: "STEP 05",
        title: "오늘 올릴 4편<br><em>확인하기</em>",
        desc: "Codex가 오늘 올릴 4편을 보여 줍니다. 한 편은 첫 글과 추가 글로 나뉩니다. 이대로 올려도 되면 확인이라고 답합니다.",
        mode: "샘플 확인 → 확인",
        tone: "keep",
        note: "말투나 주제를 바꾸고 싶으면 어느 편을 어떻게 바꿀지 말로 요청합니다.",
        screen: (n) =>
          termBase([
            ...head(),
            `[[b|›]] ${PROMPT_THREADS}`,
            "",
            "[[dim|•]] 미리 정한 컨셉대로 썼습니다. 오늘 올릴 4편 중 1편입니다.",
            "",
            tline(
              "  [[b|1편 · 첫 글]] 정책자금은 공고가 나오면 바로 신청할 수 있는 것처럼 보이지만,",
              n,
              "샘플 1편",
            ),
            "  실제로는 서류 준비에 2~3주가 걸립니다. …",
            "  [[b|1편 · 추가 글]] 신청 직전에 서류를 떼면 기준일이 맞지 않아 다시 발급받는 경우가 …",
            "  [[dim|주제 태그: 정책자금 · 링크 없음 · 존댓말]]",
            "",
            "  이대로 올려도 되면 '확인'이라고 답해 주세요.",
            "",
            inputLine("확인"),
            ...footerTyping().slice(0, 2),
          ]),
      },
      {
        ey: "STEP 06",
        title: "쓰레드 앱에서<br><em>올라간 글 확인</em>",
        desc: "게시 시각이 지나면 쓰레드 앱에서 글이 올라왔는지, 추가 글이 첫 글 아래에 붙었는지 확인합니다.",
        mode: "쓰레드 앱 확인",
        tone: "keep",
        note: "<b>댓글 활동과 자동 팔로우는 권장하지 않습니다.</b> 계정이 제한될 수 있습니다. 댓글과 팔로우는 앱에서 직접 하세요.",
        screen: (n) => stage(thPost(n, "올라간 쓰레드 글")),
      },
      {
        final: 1,
        ey: "CHAPTER 12 COMPLETE",
        title: "Meta 게시글<br><em>완료</em>",
        desc: "인스타그램·페이지 동시 게시와 쓰레드 그날 4편 게시까지 마쳤습니다. 다음은 네이버 블로그 준비입니다.",
        route: [
          "파일 넣기",
          "인스타 + 페이지",
          "쓰레드",
          "13장 이어서",
        ],
      },
    ];
    return scenes.filter((s) => !!s.token === token);
  };
})();
