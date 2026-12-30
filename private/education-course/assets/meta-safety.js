(() => {
  const parts = window.AI_SETUP_PARTS ||= {};
  const senderGuide = "https://srt.facebook.com/help/instagram/670309656726033/";
  const securityGuide = "https://business-auth.facebook.com/business/learn/lessons/scammer-protection";
  const businessGuide = "https://ko-kr.facebook.com/business/protecting-businesses";
  const suiteGuide = "https://ko-kr.facebook.com/business/tools/meta-business-suite/tips";
  const supportGuide = "https://ko-kr.facebook.com/business/agencies/support";
  const kisaGuide = "https://www.kisa.or.kr/1020601";

  function build({ chrome, esc }) {
    const badge = '<strong class="safe-warning">사기 예시</strong>';
    const favicon = '<span class="g-gfav">M</span>';
    const paragraphs = (lines) => lines.map((line) => `<p>${esc(line)}</p>`).join("");
    const chip = (label) => `<span class="safe-chip">${esc(label)}</span>`;
    const address = (value) => `<span class="safe-address">${esc(value)}</span>`;
    const mark = (number) => `<span class="safe-pin">${number}</span>`;
    const panel = (content) => `<div class="screen light safe-panel">${content}</div>`;
    const slide = (ey, title, desc, screen, extra = {}) =>
      ({ safety: true, ey, title, desc, screen, ...extra });

    const mail = (item) => `
      <article class="safe-mail">
        <header><h3>${esc(item.subject)}</h3>${badge}</header>
        <div class="g-from"><i aria-hidden="true">${esc(item.sender[0])}</i>
          <div><b>${esc(item.sender)}</b>${address(item.from + "@notice.invalid")}<span>나에게</span></div>
          <time>${item.date || ""}</time>
        </div>
        <div class="safe-letter ${item.style || ""}">
          ${item.heading ? `<h4>${esc(item.heading)}</h4>` : ""}
          ${paragraphs(item.text)}
          ${item.detail || ""}
          ${item.button ? chip(item.button) : ""}
          ${item.rebuilt ? "<small>예시로 다시 만든 화면</small>" : ""}
        </div>
      </article>`;

    const stopped = {
      sender: "Meta Business Support", from: "business", date: "11월 11일",
      subject: "귀하의 광고 액세스 권한이 제한되었습니다.",
      heading: "비즈니스 자산 및 광고 게재가 중단되었습니다.",
      text: [
        "시스템 정기 보안 검토 과정에서 귀하의 비즈니스 관리자 및 광고 계정과 연동된 캠페인에서 심각한 정책 위반 사항이 감지되었습니다. 이에 따라 모든 활성 광고가 강제 중단되었습니다.",
        "본 통지 수신 후 48시간 이내에 조치를 취하지 않을 경우, 계정 및 연결된 페이지가 영구적으로 차단됩니다.",
      ],
      button: "계정 소유권 인증 및 복구하기",
    };
    const copyright = {
      sender: "Μеtа-Аccount-Tеаm", from: "rights", date: "8월 28일",
      subject: "페이지 콘텐츠 저작권 침해 안내",
      text: [
        "안녕하세요, 관리자님.",
        "시스템에서 귀하의 페이지에 게시된 콘텐츠와 관련하여 저작권 침해 가능성이 있는 사항을 확인했습니다.",
        "콘텐츠의 소유권 또는 적법한 사용 권한을 확인할 수 있는 정보를 제공해 주세요.",
      ],
      button: "콘텐츠 확인",
    };
    const rights = {
      sender: "Meta Policy Team", from: "policy", date: "12월 9일",
      subject: "지적 재산권 침해 신고 및 권리 확인 안내",
      text: [
        "귀하의 동영상에 사용 권한이 부여되지 않았을 수 있는 콘텐츠가 포함되어 있음을 알려드립니다.",
        "24시간 이내에 재검토를 요청하거나 이의를 제기할 수 있습니다.",
      ],
      button: "사용 권한 확인",
    };
    const legal = {
      ...copyright,
      sender: "가상 법무법인 · 권리자 대리인",
      from: "legal",
      date: "",
      subject: "저작권 침해 및 소명 자료 제출 안내",
      text: [
        "해당 내용은 제3자가 자신의 소유 콘텐츠가 귀하의 페이지에서 사용되고 있음을 확인한 후 관련 정보가 시스템에 전달되면서 확인되었습니다.",
        "관련 사항을 처리하기 위해 해당 콘텐츠를 확인하고, 콘텐츠의 소유권 또는 적법한 사용 권한을 확인할 수 있는 정보를 제공해 주세요.",
      ],
      rebuilt: true,
    };
    const tax = {
      sender: "스마트빌", from: "invoice", date: "12월 15일",
      subject: "전자세금계산서 발급 완료 안내",
      text: [
        "이번 거래와 관련하여 전자세금계산서가 발급되었음을 안내드립니다.",
        "상세 내용은 첨부된 세금계산서 PDF를 확인해 주세요.",
      ],
      style: "safe-invoice",
      detail: `<div class="safe-amount"><span>청구 금액</span><b>296,715원</b></div>
        <span class="safe-file">▤ RKM-0000-0000.zip</span>`,
    };
    const password = {
      sender: "Security Management Team", from: "webmail", date: "10월 13일",
      subject: "계정 비밀번호 갱신 안내",
      heading: "비밀번호 만료 예정 안내.",
      text: [
        "안녕, 전자 메일 암호 오늘 10월13일2026 만료됩니다.",
        "암호를 변경하거나 현재 암호를 계속 사용할 수 있습니다.",
      ],
      button: "동일한 암호 유지",
    };
    const refund = {
      sender: "보낸 사람 이름 가림", from: "order", date: "7월 30일",
      subject: "배송 중 충격으로 제품이 파손되었습니다",
      text: [
        "이번에 받은 상품이 도착 당시부터 손상되어 있었던 것으로 보여 문의드립니다.",
        "관련 파일은 용량이 커서 이메일에 첨부하지 못해 아래 링크에 업로드했습니다.",
        "확인 후 교환, 환불 또는 적절한 해결 절차를 안내해 주시면 감사하겠습니다.",
      ],
      detail: address("files.invalid/damage-video"),
    };

    const inbox = (...items) => chrome("받은편지함 - Gmail", favicon, "mail.google.com",
      `<div class="safe-inbox"><aside class="g-mside">
        <span class="g-compose">✎ 편지쓰기</span><span class="on">받은편지함</span>
        <span>별표편지함</span><span>보낸편지함</span>
        <div class="safe-inbox-list">${items.map((item) => `<span><b>${esc(item.sender)}</b>${esc(item.subject)}</span>`).join("")}</div>
      </aside><div class="safe-open${items.length > 1 ? " safe-pair" : ""}">${items.map(mail).join("")}</div></div>`);

    const chat = (kind, name, bubbles, variant) => `<article class="g-phone safe-phone ${variant}">
      <div class="g-notch"></div><header><span aria-hidden="true">‹</span><div><small>${kind}</small><b>${name}</b></div>${badge}</header>
      <div class="safe-chat-body"><time>오늘</time>${bubbles.map(([label, body, link]) =>
        `<div class="safe-bubble"><b>${label}</b><p>${body}</p>${address(link + ".invalid")}</div>`).join("")}</div>
      <div class="safe-chat-input"><span aria-hidden="true">＋</span> 메시지 입력 <span aria-hidden="true">➤</span></div></article>`;

    const sources = (items) => items.map(([label, href]) => ({ label, href }));
    return [
      slide("해킹과 스미싱 사례", "왜 광고 계정을<br><em>노릴까요?</em>",
        "페이지와 광고 계정을 빼앗으면 이미 연결된 결제 수단으로 광고비를 쓸 수 있습니다.",
        () => panel(`<ol class="safe-steps safe-flow">
          <li><b>가짜 알림이 옵니다</b><p>페이지가 정지된다고 겁을 줍니다.</p></li>
          <li><b>계정과 페이지를 빼앗깁니다</b><p>로그인 정보나 관리 권한이 넘어갑니다.</p></li>
          <li><b>내 카드로 남의 광고가 나갑니다</b><p>모르는 광고가 돌고 내 결제 수단에 비용이 청구됩니다.</p></li>
        </ol>`)),
      slide("메신저 · Facebook 페이지", "페이지로 온<br><em>고객지원 메시지</em>",
        "페이지로 들어온 메시지는 보낸 이름을 누구나 비슷하게 꾸밀 수 있습니다.",
        () => panel(`<div class="safe-phones">${chat("Messenger", "Meta 고객지원", [
          ["페이지 운영 알림", "운영 중인 페이지에 정책 위반이 확인되었습니다. 제한 안내를 확인해 주세요.", "page-notice"],
        ], "messenger")}</div>`), { note: "메시지에 답하거나 링크를 열지 마세요." }),
      slide("메신저 · Instagram", "저작권 경고와<br><em>파란 배지 안내</em>",
        "계정이 정지된다는 경고와 인증 배지를 준다는 제안이 DM으로도 옵니다.",
        () => panel(`<div class="safe-phones">${chat("Instagram DM", "지원팀을 사칭한 계정", [
          ["저작권 위반", "게시물에 저작권 신고가 접수되었습니다. 검토 안내를 확인해 주세요.", "content-notice"],
          ["🔵 파란 배지 안내", "인증 배지 대상입니다. 신청 안내를 확인해 주세요.", "badge-notice"],
        ], "instagram")}</div>`), { note: "Instagram 계정 관련 공식 메일은 계정 센터에서 확인하세요." }),
      slide("스미싱 · 문자와 카카오톡", "일상 알림처럼<br><em>다가오는 스미싱</em>",
        "택배나 과태료를 알려 주는 문자와 부고나 세금 안내를 닮은 카카오톡도 조심하세요.",
        () => panel(`<div class="safe-phones safe-pair">${chat("문자 메시지", "알 수 없는 발신자", [
          ["택배", "주소 확인이 필요해 배송이 보류되었습니다.", "parcel"],
          ["과태료", "교통 위반 과태료 내역을 확인해 주세요.", "traffic"],
        ], "sms")}${chat("카카오톡", "알 수 없는 발신자", [
          ["부고", "부고 소식을 전합니다. 장례식장 안내를 확인해 주세요.", "notice"],
          ["세금", "미납 세금 안내입니다. 고지서를 확인해 주세요.", "tax"],
        ], "kakao")}</div>`), { note: "평소에 쓰던 공식 앱이나 이미 알고 있는 번호로 확인하세요." }),
      slide("2026년 수신 메일 · 광고 중단", "광고가 멈췄다는<br><em>Meta 사칭 메일</em>",
        "광고가 강제로 중단됐다고 겁을 주고, 48시간 안에 복구하라고 재촉합니다.",
        () => inbox(stopped), { note: "광고 제한은 비즈니스 지원 홈에서 먼저 확인하세요." }),
      slide("2026년 수신 메일 · 저작권", "저작권과 지식재산권<br><em>신고를 사칭합니다</em>",
        "페이지 콘텐츠나 동영상에 신고가 들어왔다며 사용 권한을 확인하라고 합니다.",
        () => inbox(copyright, rights), { note: "본문 버튼으로 소명 자료를 보내지 마세요." }),
      slide("메일 · 권리자 대리인", "법무법인이나<br><em>대리인인 척합니다</em>",
        "권리자를 대신해 연락했다며 콘텐츠의 소유권이나 사용 권한을 확인해 달라고 합니다.",
        () => inbox(legal), { note: "이미 알고 있는 연락처로 발신자를 확인하세요." }),
      slide("2026년 수신 메일 · 업무 알림", "세금계산서부터<br><em>파손 항의까지</em>",
        "받을 법한 업무 메일에도 압축 파일이나 외부 주소가 들어 있습니다.",
        () => inbox(tax, password, refund), { note: "거래 기록, 메일 설정, 주문 내역은 평소 쓰는 서비스에서 확인하세요." }),
      slide("가려내는 법", "메일에서 볼<br><em>다섯 가지 신호</em>",
        "이름보다 실제 보낸 주소를 보세요. 단서가 없어도 공식 화면에서 확인하세요.",
        () => chrome("받은편지함 - Gmail", favicon, "mail.google.com",
          `<article class="safe-audit safe-mail">
            <header><h3>페이지 콘텐츠 저작권 침해 안내</h3>${badge}</header>
            <div class="g-from"><i aria-hidden="true">M</i><div>
              <b>${mark(2)} Μеtа-Аccount-Tеаm</b><span>${mark(1)} ${address("rights@notice.invalid")}</span>
            </div></div>
            <div class="safe-letter">
              <p>${mark(3)} <strong>24시간 또는 48시간 안에</strong> 확인하라고 재촉합니다.</p>
              <div>${mark(4)} ${chip("콘텐츠 확인")}</div>
              <div>${mark(5)} <span class="safe-file">▤ RKM-0000-0000.zip</span></div>
              <small>여러 수신 사례의 단서를 한 화면에 모았습니다.</small>
            </div>
          </article>`), {
          note: "<b>1</b> 보낸 주소의 @ 뒤가 Meta 공식 발신 도메인과 다릅니다. <b>2</b> Μеtа에는 비슷하게 생긴 그리스·키릴 글자가 섞였습니다. <b>3</b> 시간을 정해 재촉합니다. <b>4</b> 버튼을 누르라고 합니다. <b>5</b> 압축 파일을 열라고 합니다.<br><br>Meta가 공식 도움말에 공개한 주소 예시는 <b>notification@facebookmail.com</b>, <b>advertise-noreply@facebookmail.com</b>과 <b>@meta.com</b>입니다. 주소가 맞아 보여도 링크는 열지 마세요.",
          links: sources([["Meta 공식 발신 주소 예시", senderGuide], ["Meta 사칭 방지 도움말", securityGuide]]),
        }),
      slide("가장 중요한 확인", "링크는 닫고<br><em>직접 들어가세요</em>",
        "메일과 메시지의 링크는 누르지 마세요. 내 포트폴리오의 알림과 비즈니스 지원 홈에서 같은 조치가 보이지 않으면 그 연락은 사기로 취급하세요.",
        () => chrome("Meta Business Suite · 확인 화면 예시", "∞", "<b>business.facebook.com</b>",
          `<div class="safe-verify">
            <div class="safe-metarow">${mark(1)} <span>주소창에 직접 입력</span><b>business.facebook.com</b></div>
            <div class="safe-metaui">
              <aside><b>Meta Business Suite</b><div>${mark(2)} 비즈니스 포트폴리오 <span aria-hidden="true">▾</span></div><small>내 사업체를 선택하세요</small></aside>
              <section><h3>내 계정에 조치가 있는지 확인</h3>
                <div>${mark(3)} <b>홈 → 업데이트</b><p>페이지와 광고 계정에 관련 알림이 있는지 봅니다.</p></div>
                <div>${mark(4)} <b>비즈니스 지원 홈</b><p>Meta 공식 지원 안내에서 열고 같은 포트폴리오의 계정 제한과 검토 상태를 봅니다.</p></div>
              </section>
            </div>
          </div>`), {
          safety: "verify",
          links: sources([["Meta Business Suite 공식 안내", suiteGuide], ["Meta 비즈니스 지원 홈 공식 안내", supportGuide]]),
        }),
      slide("이미 눌렀을 때", "지금 바로<br><em>계정을 지키세요</em>",
        "창을 닫으세요. 비밀번호나 인증 코드를 입력했거나 권한을 허용했다면 아래 순서대로 확인하세요.",
        () => panel(`<ol class="safe-steps safe-response">
          <li><b>비밀번호를 바꾸세요</b><p>같은 비밀번호를 쓴 다른 계정도 바꾸세요.</p></li>
          <li><b>모르는 기기를 로그아웃하세요</b><p>계정 센터의 비밀번호 및 보안에서 로그인한 기기를 확인하세요.</p></li>
          <li><b>2단계 인증을 켜세요</b><p>계정 센터의 비밀번호 및 보안에서 설정하세요.</p></li>
          <li><b>사람과 권한을 확인하세요</b><p>비즈니스 포트폴리오에서 모르는 사람과 파트너의 권한을 제거하세요.</p></li>
          <li><b>결제 수단과 광고비를 확인하세요</b><p>모르는 광고는 중지하고 승인하지 않은 결제는 카드사에 알리세요.</p></li>
          <li><b>신고하세요</b><p>Meta에 신고하세요. 문자 스미싱은 국번 없이 <strong>118</strong>에 상담하세요.</p></li>
        </ol>`), { links: sources([["Meta 비즈니스 보호 안내", businessGuide], ["한국인터넷진흥원 118", kisaGuide]]) }),
    ];
  }

  parts.MetaSafety = build;
  parts.P = build;
})();
