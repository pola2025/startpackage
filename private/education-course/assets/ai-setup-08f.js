// 08F: write a Naver blog post from a Bizinfo (기업마당) notice. Registered as a part builder for ai-setup-course.js.
// The student only sends one sentence, picks a notice, confirms the fact card, reviews and answers "발행".
// Post images come from ./assets/blog-sample/.
(() => {
  window.AI_SETUP_PARTS = window.AI_SETUP_PARTS || {};
  window.AI_SETUP_PARTS.F = (h) => {
    const { tg, chrome, termBase, head, inputLine, footerTyping, tline } = h;

    /* ---------- sample data ---------- */
    const SAMPLE = "./assets/blog-sample/";
    const img = (name, cls = "") =>
      `<img class="${cls}" src="${SAMPLE}${name}.jpg" alt="">`;
    const POST_DIR = "C:\\bas_mkt\\posts\\20261017-changwon-sme-fund";
    const PROGRAM = "2026년 창원시 중소기업 육성자금 융자지원 계획";
    const TITLE = `${PROGRAM}, 이차보전 조건과 신청 방법`;
    const COMPANY = "OO경영컨설팅";

    const PROMPT_POST = "정책자금 공고로 블로그 글 하나 써 줘.";
    const FIXES = [
      "카드 2번 문구를 본문 표현에 맞춰 다시 써 줘",
      "한도 표를 막대 차트로 바꿔 줘",
      "실사 3번을 은행 창구 장면으로 바꿔 줘",
    ];

/* ---------- facts.html (사실 카드) · values from the real sample post folder ---------- */
const FACTS = [
  [
    "경영안정자금 규모",
    "2,100억 원(연중)",
    "가. 경영안정자금 : 2,100억 원(연중)",
  ],
  ["시설자금 규모", "300억 원(연중)", "나. 시설자금 : 300억 원(연중)"],
  [
    "운영 방식",
    "자금 소진 여부에 따라 총액 안에서 탄력 운영",
    "※ 자금소진 여부에 따라 총액 내에서 탄력적으로 운영",
  ],
  [
    "지원대상",
    "창원시에 본사와 사업장을 둔 중소기업 중 공고 업종",
    "가. 지원대상 : 창원시에 본사와 사업장을 둔 중소기업 중",
  ],
  [
    "지원내용",
    "대출금의 이차보전금 지원",
    "다. 지원내용 : 대출금의 이차보전금 지원",
  ],
  [
    "이차보전율",
    "거치기간 2년 연 2.5%, 분기별 균등 상환기간 1년 연 1.5%",
    "이차보전 : 연 2.5%(2년 거치기간), 연 1.5%(1년 분기별 균등 상환기간)",
  ],
  [
    "대출금리",
    "시중 대출금리에서 이차보전율을 뺀 금리",
    "대출금리 : 시중 대출금리에서 이차보전율을 감한 금리",
  ],
];
const SLUG = "20261017-changwon-sme-fund";
const FILE_FAV = '<span class="f-filefav">▤</span>';
const fileUrl = (name) =>
  `<span class="path">파일 |</span> C:/bas_mkt/posts/${SLUG}/${name}`;
const notice = (html) => `<div class="f-notice">${html}</div>`;
const factsPage = (n) =>
  chrome(
    "사실 카드",
    FILE_FAV,
    fileUrl("facts.html"),
    `<div class="f-page"><div class="f-page-h"><small>사실 카드 · 기업마당 PBLN_000000000127285</small><b>${PROGRAM}</b><span>${PROGRAM} 공고(창원시) · 신청기간 예산 소진시까지</span></div><div class="f-page-body">${notice("왼쪽 “글에 쓸 내용”이 오른쪽 “공고 원문”과 같은지 확인해 주세요. 같으면 Codex에게 <b>확인</b>이라고 답하고, 다르면 어느 항목이 어떻게 다른지 알려 주세요.")}<div class="f-card"><h6>공고에서 확인한 사실 19개</h6><table class="f-ftable"><thead><tr><th>항목</th><th>글에 쓸 내용</th><th>공고 원문</th></tr></thead><tbody>${FACTS.map(
      ([k, v, q], i) => {
        const quote = `<div class="f-quote">${q}</div>`;
        return `<tr><td class="k">${k}</td><td class="v">${v}</td><td>${i === 5 ? tg(quote, n, "공고 원문과 비교", "f-quote-t") : quote}</td></tr>`;
      },
    ).join("")}</tbody></table></div></div></div>`,
  );

/* ---------- review.html (검수 화면) · text from the real sample post ---------- */
const P = (text, cls = "") =>
  `<p class="f-pp ${cls}">${text.replace(/\n/g, "<br>")}</p>`;
const LEAD = [
  "창원시가 경영안정자금과\n시설자금의 대출 이자를\n덜어 주는 육성자금 계획을\n변경해 다시 공고했습니다.",
  "공고 이름은 「2026년 창원시\n중소기업 육성자금 융자지원\n계획」입니다.",
  `${COMPANY}이 공고문을\n처음부터 끝까지 읽고\n신청 전에 알아 두실 내용을\n차례대로 정리했습니다.`,
];
const phoneTop = (leadTarget) =>
  `<div class="f-phone-h"><b>${TITLE}</b></div>${img("cover", "sq")}${P(LEAD[0])}${leadTarget ? leadTarget(P(LEAD[1])) : P(LEAD[1])}${P(LEAD[2])}${img("card-1")}${P("이번 계획의 연간 지원 규모는\n경영안정자금 2,100억 원,\n시설자금 300억 원입니다.")}`;
const phoneBottom = (ctaTarget) =>
  `${img("chart-bar")}${P("정부는 비수도권 집중 공급을,\n창원시는 소상공인 융자 확대를\n내세우고 있습니다.")}${P("정리하면 이번 공고는\n창원시에 본사와 사업장을 둔\n중소기업 가운데 정해진 업종에\n해당할 때 신청할 수 있습니다.")}${P("대출 이자의 일부를 시가\n보전해 주는 방식이며,\n예산이 소진되면 접수가\n끝납니다.")}${P(`${COMPANY}은 신청 전에\n지원 대상 해당 여부와\n한도·서류 준비를\n함께 확인해 드립니다.`)}${P("출처\n2026년 창원시 중소기업 육성자금 융자지원\n계획 공고(창원시 지역경제과, 기업마당\n2026년 10월 16일 등록)\n벤처스퀘어 2025년 12월 23일 「중기부,\n2026년 중소기업 정책자금 4조 4,313억 원\n운용 계획 발표」\n쿠키뉴스 2026년 2월 4일 「창원시, 상반기\n소상공인 융자 360억원으로 확대」", "src")}${ctaTarget ? ctaTarget(img("cta")) : img("cta")}<p class="f-pp tags">#창원시 #중소기업육성자금 #이차보전 #경영안정자금 #시설자금 #정책자금 #창원중소기업</p>`;
const phone = (inner, end) =>
  `<div class="f-phone${end ? " f-phone-end" : ""}"><div class="f-phone-scr">${inner}</div></div>`;
const CHECKS = [
  ["사실 대조", "사실 19개·외부 자료 2건 모두 원문과 일치"],
  ["숫자", "원고의 모든 숫자가 원문에 있음"],
  ["고유명사", "사업명·기관명 11개 원문 표기 유지"],
  ["리라이팅", "원문과 겹치는 구절 14.6%"],
  ["분량", "본문 2,909자"],
  ["모바일 폭", "한 줄 20자 이하 · 문단 4줄 이하"],
  ["구조", "이미지 22장(카드 4·소제목 7·실사 5·차트 4) · CTA 맨 아래"],
  ["표현", "단정·과장 표현 없음"],
];
const LIST5 = [
  "사업명·기관명이 공고와 똑같은가",
  "금액·기간·비율이 사실 카드와 같은가",
  "표지와 카드 4장 문구가 본문 내용과 맞는가",
  "이미지 속 글자가 깨지거나 잘리지 않았는가",
  "CTA의 회사명·전화번호·주소가 맞는가",
];
// o.target: 'checks' | 'lead' | 'feed' | 'cta'; o.done: checked items; o.end: phone scrolled to the end
const review = (n, o = {}) => {
  const T = o.target;
  const FIVE = ["cover", "card-1", "card-2", "card-3", "card-4"];
  const feed = `<div class="f-card"><h6>최초 5장 이미지 미리보기 (네이버 검색 결과)</h6><div class="f-feed">${FIVE.map((x) => `<span>${img(x)}</span>`).join("")}</div><div class="f-feed big">${FIVE.slice(
    0,
    4,
  )
    .map((x) => `<span>${img(x)}</span>`)
    .join("")}</div></div>`;
  const list = `<div class="f-card"><h6>발행 전 체크리스트</h6><ol class="f-list">${LIST5.map((c, i) => `<li class="${o.done > i ? "done" : ""}"><i>${o.done > i ? "✓" : ""}</i>${c}</li>`).join("")}</ol></div>`;
  const checks = `<div class="f-card"><h6>자동 검사 결과</h6><ul class="f-checks">${CHECKS.map(([k, v]) => `<li><i>✓</i><b>${k}</b> ${v}</li>`).join("")}</ul></div>`;
  const leadT =
    T === "lead"
      ? (html) => tg(html, n, "사업명 원문 표기 확인", "f-pp-t", "div")
      : null;
  const ctaT =
    T === "cta"
      ? (html) => tg(html, n, "CTA 회사 정보 확인", "f-cta-t", "div")
      : null;
  const right = `${notice("아래 체크리스트로 확인한 뒤, 이대로 올리려면 Codex에게 <b>발행</b>이라고 답해 주세요. 고칠 곳이 있으면 어느 이미지·문단인지 알려 주세요.")}${T === "feed" ? tg(feed, n, "최초 5장 이미지 미리보기", "f-rv-t", "div") : feed}${list}${T === "checks" ? tg(checks, n, "자동 검사 결과", "f-rv-t", "div") : checks}`;
  return chrome(
    "발행 전 검수",
    FILE_FAV,
    fileUrl("review.html"),
    `<div class="f-page"><div class="f-page-h"><small>발행 전 검수 · ${SLUG}</small><b>${TITLE}</b><span>이미지 22장 · 문단 25개 · 태그 7개</span></div><div class="f-rv-body"><div class="f-rv-left">${phone(o.end ? phoneBottom(ctaT) : phoneTop(leadT), o.end)}</div><div class="f-rv-right"><div class="f-rv-scroll" style="transform:translateY(-${o.scroll || 0}cqw)">${right}</div></div></div></div>`,
  );
};
    /* ---------- terminal pieces ---------- */
    const CANDS = [
      [
        "1",
        "2026년 에너지이용합리화자금 융자사업 변경 공고",
        "한국에너지공단",
        "예산 소진시까지",
        "충분",
      ],
      [
        "2",
        "2026년 10월 문화산업특화보증 공고",
        "한국콘텐츠진흥원",
        "2026-10-01 ~ 2026-10-31",
        "충분",
      ],
      [
        "3",
        "[경남] 창원시 2026년 중소기업 육성자금 지원계획 변경 공고",
        "창원시",
        "예산 소진시까지",
        "충분",
      ],
      [
        "4",
        "[경북] 2026년 2차 관광진흥기금 융자사업 공고",
        "경상북도",
        "2026-10-08 ~ 2026-10-21",
        "충분",
      ],
      [
        "5",
        "[서울] 은평구 2026년 4분기 중소기업육성기금 융자지원 계획 수정 공고",
        "은평구",
        "2026-10-12 ~ 2026-10-23",
        "부족",
      ],
    ];
    const candLines = () => [
      "[[dim|•]] 기업마당 목록에서 접수 중인 금융 분야 공고 5개를 골랐습니다.",
      "",
      "  [[dim|번호  사업명 · 기관 · 신청기간 · 글감   (분야: 모두 금융)]]",
      ...CANDS.map(
        ([no, name, org, period, ok]) =>
          `  [[b|${no}]]     ${name} [[dim|·]] ${org} [[dim|·]] ${period} [[dim|·]] ${ok === "충분" ? `[[g|${ok}]]` : `[[y|${ok}]]`}`,
      ),
      "",
      "  후보 공고입니다. 글로 쓸 공고 번호를 알려 주세요.",
      "",
    ];
    const work = () => [
      "[[b|›]] 확인",
      "",
      "[[dim|•]] 원고를 썼습니다 · 본문 2,909자 · 문단 25개 · 카드 4 · 소제목 7",
      "[[dim|•]] 실사 이미지를 만들었습니다 · 표지 배경 1장 · 본문 실사 5장",
      "[[dim|•]] 이미지를 조립했습니다 · 22장(표지 1 · 카드 4 · 소제목 7 · 실사 5 · 차트 4 · CTA 1)",
      "[[dim|•]] 검사를 통과했습니다 · [[g|사실 대조 · 숫자 · 고유명사 · 리라이팅 14.6% · 분량 2,909자 · 모바일 폭 · 구조 · 표현]]",
      "",
    ];

    /* ---------- concept: roles ---------- */
    const rolesHtml = `<div class="f-roles">
      <div class="f-roles-col"><h5>직접 하는 일 <em>답 세 번</em></h5>
        <div class="card on"><small>01 · 공고 고르기</small><strong>후보 표에서 번호 답하기</strong><p>Codex가 접수 중인 공고 5개를 보여 주면 글로 쓸 번호를 고릅니다.</p><span class="f-say">3번으로 해 줘</span></div>
        <div class="card on"><small>02 · 사실 확인</small><strong>사실 카드와 공고 원문 비교</strong><p>사업명·금액·기간·비율이 공고 원문과 같은지 확인합니다.</p><span class="f-say">확인</span></div>
        <div class="card on"><small>03 · 검수 · 발행</small><strong>검수 화면 확인 후 발행 답하기</strong><p>체크리스트 5개로 확인하고, 고칠 곳은 말로 요청합니다.</p><span class="f-say">발행</span></div>
      </div>
      <div class="f-roles-col agent"><h5>Codex가 하는 일 <em>키트 규칙대로</em></h5>
        <div class="card"><small>조사</small><strong>공고 본문 · 첨부 공고문 읽기</strong><p>부족하면 관련 기사와 2025~2026년 정책 흐름을 출처와 함께 모읍니다.</p></div>
        <div class="card"><small>원고</small><strong>회사 말투로 다시 쓰기</strong><p>사업명·기관명·숫자는 그대로 두고 표현만 바꿉니다. 본문 2,800자 이상입니다.</p></div>
        <div class="card"><small>실사</small><strong>표지 배경 · 본문 실사 4~5장</strong><p>한국 업무현장 장면을 글자 없이 만듭니다.</p></div>
        <div class="card"><small>조립 · 검사</small><strong>이미지 22장 조립, 검사 8가지</strong><p>검사를 모두 통과해야 검수 화면을 보냅니다.</p></div>
      </div>
    </div>`;

    /* ---------- concept: post structure ---------- */
    const bars = (k = 3) =>
      `<div class="f-bars">${Array.from({ length: k }, (_, i) => `<i style="width:${[92, 78, 86, 64][i % 4]}%"></i>`).join("")}</div>`;
    const PARTS = [
      ["cover", "표지", "1", "대형 타이포 + 주제 실사 배경"],
      ["card-1", "메시지 카드", "4", "최초 5장 이미지 · 대형 타이포"],
      ["band-1", "소제목", "7", "회사 · 소제목 · 번호 3구역"],
      ["chart-bar", "차트", "4", "공고·출처 자료의 숫자로 그린 그림"],
      ["photo-1", "실사", "5", "Codex가 만든 업무현장 사진"],
      ["cta", "CTA", "1", "홈페이지 링크 · 고정 디자인"],
    ];
    const structHtml = `<div class="f-struct">
      <div class="f-sphone"><div class="f-sphone-scr">${img("cover")}${bars()}${img("card-1")}${bars(2)}${img("card-2")}${bars(3)}${img("card-3")}${bars(2)}${img("card-4")}${bars(3)}${img("band-1")}${bars(3)}${img("photo-1")}${bars(2)}${img("chart-bar")}</div></div>
      <div class="f-sparts"><div class="f-sparts-h"><b>이미지 22장</b><span>모든 이미지 사이에 문단이 들어갑니다</span></div>${PARTS.map(([f, name, cnt, d]) => `<div class="f-spart">${img(f)}<div><b>${name} <em>${cnt}</em></b><span>${d}</span></div></div>`).join("")}<p class="f-snote">최초 5장 이미지(표지 + 카드 4장)는 네이버 검색 결과의 이미지 5개 미리보기에 그대로 걸립니다. 글을 열지 않아도 메시지가 전달되도록 대형 타이포로 만듭니다.</p></div>
    </div>`;

    /* ---------- 네이버 블로그 글쓰기 화면 · 예약 발행 목록 ---------- */
    // Header follows the 2026-10-17 editor capture. The reserve list (reserve_btn → item rows, trash shown on hover,
    // native confirm) follows the production reserve tool notes; compare once on a real reserved account.
    const NBFAV = '<span class="f-nbfav">b</span>';
    const RESERVE_AT = "2026. 10. 17. 18:30";
    const TOOLS = [
      "사진",
      "MYBOX",
      "동영상",
      "스티커",
      "인용구",
      "구분선",
      "링크",
      "파일",
      "일정",
      "소스코드",
      "표",
      "수식",
      "장소",
    ];
    const TRASH =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/></svg>';
    const nvWrite = (n) =>
      chrome(
        "블로그 글쓰기",
        NBFAV,
        'blog.naver.com<span class="path">/myblog?Redirect=Write&amp;</span>',
        `<div class="f-ed"><div class="f-ed-top"><span class="f-ed-logo"><i>N</i>blog</span><div class="f-ed-act"><span class="f-ed-resv on">예약 발행 <b>1</b>건</span><span class="f-ed-save">저장<em>3</em></span><span class="f-ed-pub">발행</span></div></div><div class="f-ed-tools">${TOOLS.map((t) => `<span><i></i>${t}</span>`).join("")}</div><div class="f-ed-body"><div class="f-ed-title">제목</div><div class="f-ed-text">글감과 함께 나의 일상을 기록해보세요!</div></div><div class="f-ed-layer"><div class="f-ed-layer-h"><b>예약 발행</b><span>1건</span><i>✕</i></div><ul><li class="hover"><div><b>${TITLE}</b><span>${RESERVE_AT} 발행 예정</span></div>${tg(`<span class="f-ed-del">${TRASH}</span>`, n, "삭제", "f-ed-delt")}</li></ul></div></div>`,
      );

    return [
      {
        cover: 1,
        ey: "CHAPTER 15 · BLOG POST",
        title: "기업마당 공고로<br><em>블로그 글 만들기</em>",
        desc: "기업마당의 정부지원사업 공고를 우리 회사가 전하는 소식으로 다시 써서 네이버 블로그에 올립니다. 조사·원고·이미지·검사는 Codex가 맡고, 직접 하는 일은 공고 고르기·사실 확인·발행 승인입니다.",
        route: ["글 요청", "공고 고르기", "사실 확인", "검수", "발행"],
      },
      {
        concept: 1,
        ey: "ROLES",
        title: "세 번만<br><em>답하면 됩니다</em>",
        desc: "글의 품질 기준은 키트 안의 규칙과 검사 도구에 들어 있습니다. 그래서 Codex에게 보내는 문장은 짧아도 됩니다.",
        html: rolesHtml,
      },
      {
        concept: 1,
        ey: "POST STRUCTURE",
        title: "글 한 편의<br><em>구성</em>",
        desc: "표지 다음에 메시지 카드 4장이 나오고, 소제목 7개 아래에 문단과 차트·실사가 번갈아 들어갑니다. 마지막은 출처와 CTA입니다.",
        note: "<b>이 구성은 권장안입니다.</b> 대표님의 실제 운영 내용에 맞게 조정해도 됩니다. 표지 다음 메시지 카드 4장도 대표님에게 맞는 내용으로 자유롭게 바꿀 수 있습니다. 바꿀 구성은 Codex에게 말로 요청합니다.",
        html: structHtml,
      },
      {
        ey: "STEP 01",
        title: "글 하나<br><em>써 달라고 하기</em>",
        desc: "아래 문장을 붙여 넣고 Enter를 누릅니다. 공고를 찾는 일부터 Codex가 합니다. 기업마당에 들어가거나 주소를 복사하지 않습니다.",
        mode: "복사 → 붙여넣기 → Enter",
        tone: "set",
        note: "회사 이름과 전화번호는 11장에서 등록한 것을 그대로 씁니다. 쓰고 싶은 공고가 따로 있으면 그 공고 주소를 문장 뒤에 붙입니다.",
        copy: [
          { label: "정책자금 글", code: PROMPT_POST, prompt: true },
          { label: "창업 지원 글", code: "창업 지원 공고로 블로그 글 하나 써 줘.", prompt: true },
        ],
        screen: (n) =>
          termBase([
            ...head(),
            "",
            tline(inputLine(PROMPT_POST), n, "글 요청 문장 → Enter"),
            ...footerTyping(),
          ]),
      },
      {
        ey: "STEP 02",
        title: "공고 고르고<br><em>번호로 답하기</em>",
        desc: "Codex가 접수 중인 공고 후보 5개를 표로 보여 줍니다. 신청기간과 글감을 보고 글로 쓸 공고의 번호를 답합니다.",
        mode: "3번으로 해 줘 → Enter",
        tone: "set",
        note: "글감이 ‘부족’인 공고는 첨부 공고문이 없어 내용이 짧을 수 있습니다. 가능하면 ‘충분’인 공고를 고릅니다.",
        screen: (n) =>
          termBase([
            ...head(),
            ...candLines(),
            tline(inputLine("3번으로 해 줘"), n, "공고 번호 답하기"),
            ...footerTyping().slice(0, 2),
          ]),
      },
      {
        ey: "STEP 03",
        title: "원문과 비교하고<br><em>‘확인’ 답하기</em>",
        desc: "사실 카드가 브라우저에 저절로 열립니다. ‘글에 쓸 내용’이 오른쪽 공고 원문과 같으면 터미널에 확인이라고 답합니다.",
        mode: "비교 → 확인 → Enter",
        tone: "keep",
        note: "숫자 하나가 틀리면 글 전체가 틀립니다. 금액·비율·기간은 한 글자씩 대조합니다. 다른 곳이 있으면 Codex에게 그 항목을 말해 줍니다.",
        screen: (n) => factsPage(n),
      },
      {
        ey: "STEP 04",
        title: "기다리면<br><em>검수 화면이 열림</em>",
        desc: "글과 이미지가 다 되면 검수 화면이 브라우저에 저절로 열립니다. 자동 검사 8가지가 모두 초록색인지 보고, 왼쪽 글의 사업명과 숫자를 읽어 봅니다.",
        mode: "8가지 모두 ✓ · 사업명 · 숫자",
        tone: "keep",
        note: "이미지를 만드는 동안 시간이 걸립니다. 이미지 생성은 사용 한도를 빨리 쓰므로, 한도가 얼마 남지 않았으면 다음 날 진행합니다.",
        screen: (n) => review(n, { target: "checks", scroll: 22 }),
      },
      {
        ey: "STEP 05",
        title: "앞 이미지 5장과<br><em>맨 아래 연락처</em>",
        desc: "이미지 5장의 글자가 잘 읽히는지, 잘린 곳이 없는지 봅니다. 글을 맨 아래까지 내려 회사 이름과 전화번호도 확인합니다.",
        mode: "이미지 5장 · 회사 이름 · 전화번호",
        tone: "keep",
        note: "<b>최초 5장 이미지를 대형 타이포로 만드는 이유:</b> 네이버에서 검색하면 글마다 이미지 5개가 미리보기로 나옵니다. 글을 열지 않은 사람에게도 이 다섯 장만으로 메시지가 전달되게 하려는 것입니다.",
        screen: (n) => review(n, { target: "feed", done: 2 }),
      },
      {
        ey: "STEP 06",
        title: "고칠 곳은<br><em>말로 요청</em>",
        desc: "고칠 곳은 어느 이미지나 문단인지 짚어서 말합니다. Codex가 고친 뒤 검수 화면을 다시 열어 줍니다.",
        mode: "수정 요청 → Enter",
        tone: "set",
        note: "<b>굵게·밑줄 같은 꾸미기는 Codex에게 맡기지 않습니다.</b> 오류가 잦아 글이 올라간 뒤 직접 하는 편이 빠릅니다.",
        copy: FIXES.map((code, i) => ({
          label: `수정 요청 예시 ${i + 1}`,
          code,
          prompt: true,
        })),
        screen: (n) =>
          termBase([
            ...head(),
            ...work().slice(-2),
            `  검수 화면을 확인해 주세요: ${POST_DIR}\\review.html`,
            "",
            tline(inputLine(FIXES[0]), n, "수정 요청 입력"),
            ...footerTyping().slice(0, 2),
          ]),
      },
      {
        ey: "STEP 07",
        title: "‘발행’이라고<br><em>답하기</em>",
        desc: "검수 화면에 고칠 곳이 없으면 Codex에게 발행이라고 답합니다. Codex가 글쓰기 화면에 제목과 본문을 한 글자씩 입력하고 이미지·태그를 넣은 뒤, 바로 올리지 않고 2시간 뒤로 예약합니다.",
        mode: "발행 → Enter",
        tone: "set",
        note: "<b>네이버 블로그에는 원고를 복사해 붙여 넣지 않습니다.</b> 붙여 넣은 글은 자동 입력으로 감지될 수 있습니다. 입력은 화면 뒤에서 진행되어 창이 뜨지 않습니다. 10분 정도 노트북을 켜 두기만 하면 됩니다.",
        screen: (n) =>
          termBase([
            ...head(),
            `[[b|›]] ${FIXES[0]}`,
            "",
            "[[dim|•]] 카드 2번 문구를 본문 표현에 맞춰 고치고 검사를 다시 통과했습니다.",
            `  검수 화면을 브라우저에 다시 열었습니다.`,
            "",
            tline(inputLine("발행"), n, "발행 답하기"),
            ...footerTyping().slice(0, 2),
          ]),
      },
      {
        ey: "STEP 08",
        title: "예약 결과<br><em>확인하기</em>",
        desc: "입력이 끝나면 Codex가 예약 시각과 글 제목, 결과 코드를 알려 줍니다. 결과 코드 0이면 예약이 정상으로 잡힌 것입니다. 예약 시각이 되면 글이 블로그에 올라옵니다.",
        mode: "결과 코드 0 · 예약 시각",
        tone: "keep",
        note: "시각을 정하고 싶으면 발행 대신 ‘내일 오전 9시에 예약해 줘’처럼 답합니다. 지금부터 2시간 이후 시각만 정할 수 있고, 바로 발행은 하지 않습니다. 결과 코드가 0이 아니면 Codex가 다음 행동을 알려 줍니다. 같은 글을 다시 올리라고 요청하지 않습니다.",
        screen: (n) =>
          termBase([
            ...head(),
            "[[b|›]] 발행",
            "",
            "[[dim|•]] 네이버 세션을 확인했습니다 · [[g|[myblog] 성공]]",
            "[[dim|•]] 제목·본문을 한 글자씩 입력하고 이미지 22장·태그 7개를 넣었습니다.",
            "[[dim|•]] 2시간 뒤로 예약하고 예약 목록에서 제목을 확인했습니다.",
            "",
            tline(
              `  [[g|예약 완료]] · 2026-10-17 18:30 발행 예정 · ${TITLE} · 결과 코드 0`,
              n,
              "예약 결과 · 결과 코드 0",
            ),
            "",
            inputLine(),
            ...footerTyping().slice(0, 2),
          ]),
      },
      {
        ey: "STEP 09",
        title: "취소와 수정은<br><em>네이버에서 직접</em>",
        desc: "글쓰기 화면 위쪽의 ‘예약 발행 1건’을 누르면 예약해 둔 글 목록이 나옵니다. 올리지 않기로 한 글은 줄에 마우스를 올려 휴지통을 누르고 확인합니다.",
        mode: "예약 발행 1건 → 휴지통",
        tone: "set",
        note: "예약했거나 올라간 글은 Codex가 고치지 않습니다. 고칠 곳은 ‘발행’이라고 답하기 전에 모두 말하고, 올라간 뒤에는 그 글의 수정 화면에서 직접 고칩니다.",
        screen: (n) => nvWrite(n),
      },
      {
        final: 1,
        ey: "CHAPTER 15 COMPLETE",
        title: "블로그 글<br><em>예약 완료</em>",
        desc: "공고 고르기, 사실 확인, 검수, 예약 발행까지 마쳤습니다. 다음 글도 STEP 01 문장 하나면 됩니다. 다음 장에서는 콘텐츠 게시를 실습합니다.",
        route: [
          "글 요청",
          "공고 고르기",
          "사실 확인",
          "검수 · 발행",
          "다음 챕터",
        ],
      },
    ];
  };
})();
