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
    return [
      {
        cover: 1,
        ey: "CHAPTER 15 · BLOG POST",
        title: "기업마당 공고로<br><em>블로그 글 만들기</em>",
        desc: "기업마당의 정부지원사업 공고를 우리 회사가 전하는 소식으로 다시 써서 네이버 블로그에 올립니다. 조사·원고·이미지·검사는 Codex가 맡고, 직접 하는 일은 공고 고르기·사실 확인·발행 승인입니다.",
        route: ["글 요청", "공고 고르기", "사실 확인", "검수", "발행"],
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
        desc: "글과 이미지가 다 되면 검수 화면이 브라우저에 저절로 열립니다. 자동 검사가 모두 초록색인지 보고 글을 읽어 봅니다. 고칠 곳은 ‘카드 2번 문구 다시 써 줘’처럼 말하면 Codex가 고쳐서 다시 열어 줍니다.",
        mode: "8가지 모두 ✓ · 사업명 · 숫자",
        tone: "keep",
        note: "이미지를 만드는 동안 시간이 걸립니다. 이미지 생성은 사용 한도를 빨리 쓰므로, 한도가 얼마 남지 않았으면 다음 날 진행합니다.",
        screen: (n) => review(n, { target: "checks", scroll: 22 }),
      },
      {
        ey: "STEP 05",
        title: "‘발행’이라고<br><em>답하기</em>",
        desc: "고칠 곳이 없으면 발행이라고 답합니다. Codex가 화면 뒤에서 글을 넣고 2시간 뒤로 예약합니다. ‘예약 완료’가 보이면 끝입니다.",
        mode: "발행 → Enter",
        tone: "set",
        note: "10분 정도 노트북을 켜 둡니다. 예약했거나 올라간 글을 고치거나 지울 때는 네이버 블로그에서 직접 합니다.",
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
              `  [[g|예약 완료]] · 2026-10-17 18:30 발행 예정 · ${TITLE}`,
              n,
              "예약 완료",
            ),
            "",
            inputLine(),
            ...footerTyping().slice(0, 2),
          ]),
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
