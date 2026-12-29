const A='./assets/';
const go=(html,n,cls='',label='')=>`<button class="${cls} target" data-go="${n}" data-detail-label="${label}">${html}</button>`;
const focusGroup=(html,n,cls='',label='')=>`<div class="${cls} target" data-go="${n}" data-detail-label="${label}">${html}</div>`;
const chrome=(inside,title='광고 관리자')=>`<div class="browser"><div class="chrome"><i class="chrome-dot"></i><div class="tab">Meta Business Suite</div><div class="tab">${title}</div><div class="tab add">+</div></div><div class="address"><span>‹</span><span>›</span><div class="url">adsmanager.facebook.com</div><span>☆</span></div><div class="app">${inside}</div></div>`;
const rail=()=>`<aside class="ads-rail"><div class="rail-logo"><img src="${A}meta-glyph.svg" alt="Meta"></div><div class="rail-icon">개요</div><div class="rail-icon active">광고</div><div class="rail-icon">보고</div><div class="rail-icon">타겟</div><div style="flex:1"></div><div class="rail-icon">설정</div></aside>`;
const adsFrame=inside=>`<div class="ads">${rail()}<div class="ads-work"><div class="ads-head"><b>광고 관리자</b><span>캠페인 · 광고 세트 · 광고</span><div class="account-chip">광고 계정</div></div>${inside}</div></div>`;
function campaignTable(n){return chrome(adsFrame(`<div class="ads-body"><div class="toolbar">${go('+ 만들기',n,'ui-btn green','캠페인 만들기')}<button class="ui-btn">복제</button><button class="ui-btn">수정</button><button class="ui-btn">A/B 테스트</button></div><div class="levels"><div class="level active">캠페인</div><div class="level">광고 세트</div><div class="level">광고</div></div><div class="table"><div class="tr head"><span></span><span>캠페인</span><span>게재</span><span>결과</span><span>예산</span></div><div class="tr"><span class="check-box"></span><span class="table-name">홈페이지 상담 캠페인</span><span>활동 중</span><span>잠재 고객</span><span>일일 예산</span></div><div class="tr"><span class="check-box"></span><span class="table-name">잠재 고객 양식 캠페인</span><span>꺼짐</span><span>양식</span><span>$20.00</span></div></div></div>`));}
function objectiveModal(selected,n){const items=['인지도','트래픽','참여','잠재 고객','앱 홍보','판매'];const auction=selected?'<div class="select-line">경매</div>':go('경매',n,'select-line','구매 유형 · 경매');const objectiveItems=items.map(x=>x===selected?go(`<span class="radio"></span>${x}`,n,'objective-item selected',`${x} 목표`):`<div class="objective-item"><span class="radio"></span>${x}</div>`).join('');return chrome(adsFrame(`<div class="ads-body"><div class="levels"><div class="level active">캠페인</div><div class="level">광고 세트</div><div class="level">광고</div></div><div class="modal-shade"><div class="objective-modal"><div class="modal-head"><b>새 캠페인 만들기</b><span>×</span></div><div class="modal-body"><div class="objective-title">구매 유형 선택</div>${auction}<div class="objective-title">캠페인 목표 선택</div><div class="objective-grid">${objectiveItems}</div><div class="objective-info">${selected==='잠재 고객'?'<b>잠재 고객</b><br>인스턴트 양식에서 연락처와 신청 정보를 받습니다.':'구매 유형은 경매로 두고 캠페인 목표를 선택합니다.'}</div></div><div class="modal-foot"><button class="ui-btn">취소</button><button class="ui-btn ${selected?'blue':'ghost'}">계속</button></div></div></div></div>`));}
const tree=(level)=>`<aside class="tree"><div class="tree-row ${level==='campaign'?'active':''}">캠페인</div><div class="tree-row ${level==='adset'?'active':''}">광고 세트</div><div class="tree-row ${level==='ad'?'active':''}">광고</div></aside>`;
const score=()=>`<aside class="editor-side"><div class="score"><strong>캠페인 점수</strong><b>76</b><p>필수 설정을 마치면 상태와 예상 규모를 확인할 수 있습니다.</p></div></aside>`;
function editorShell(level,body){return chrome(`<div class="editor">${tree(level)}<section class="editor-main"><div class="editor-top"><strong>${level==='campaign'?'새 잠재 고객 캠페인':level==='adset'?'새 잠재 고객 광고 세트':'새 잠재 고객 광고'}</strong><span class="save">임시 저장됨</span></div>${body}</section>${score()}<div class="editor-foot"><button class="ui-btn">돌아가기</button><button class="ui-btn blue">다음</button></div></div>`,'광고 관리자 · 수정');}
function campaignEditor(focus,n){
  if(focus==='name'){
    return editorShell('campaign',`<div class="campaign-focus-card"><div class="focus-head"><span class="ok">✓</span>캠페인 이름</div><div class="focus-body">${go('YYMMDD_잠재고객양식',n,'field wide','캠페인 이름')}<div class="format-note">날짜 · 목적 · 양식 종류가 한 줄에 보이게 적습니다.</div></div></div><div class="fold-card">캠페인 상세 정보 · 경매 · 잠재 고객</div><div class="fold-card">예산 · 캠페인 예산</div>`);
  }
  if(focus==='special'){
    const none=go('<span class="mini-radio"></span>선택 안 함',n,'menu-item selected','특별 광고 카테고리 · 선택 안 함');
    return editorShell('campaign',`<div class="campaign-focus-card"><div class="focus-head"><span class="ok">✓</span>특별 광고 카테고리</div><div class="focus-body"><p class="target-copy">신용, 고용, 주택, 사회 문제·선거·정치 광고에 해당할 때만 선택합니다.</p><div class="setting-row"><strong>카테고리</strong><div class="field selected">선택 안 함</div><span class="setting-status off">미선택</span></div><div class="inline-menu">${none}<div class="menu-item"><span class="mini-radio"></span>신용</div><div class="menu-item"><span class="mini-radio"></span>고용</div><div class="menu-item"><span class="mini-radio"></span>주택</div><div class="menu-item"><span class="mini-radio"></span>사회 문제·선거·정치</div></div></div></div><div class="fold-card">예산 · 일일 $20.00 · 최고 볼륨</div>`);
  }
  if(focus==='bid'){
    const bid=go('<span class="mini-radio"></span>최고 볼륨',n,'menu-item selected','입찰 전략 · 최고 볼륨');
    return editorShell('campaign',`<div class="campaign-focus-card"><div class="focus-head"><span class="ok">✓</span>예산 <small>어드밴티지+ 설정</small></div><div class="focus-body"><div class="setting-row"><strong>일일 예산</strong><div class="field selected">$20.00 USD</div><span class="setting-status">설정</span></div><div class="setting-row"><strong>캠페인 입찰 전략</strong><div class="field selected">최고 볼륨</div><span class="setting-status keep">그대로</span></div><div class="inline-menu">${bid}<div class="menu-item"><span class="mini-radio"></span>결과당 비용 목표</div><div class="menu-item"><span class="mini-radio"></span>입찰가 한도</div></div><div class="setting-row"><strong>예산 일정</strong><div class="field">선택한 옵션이 없습니다</div><span class="setting-status off">설정 안 함</span></div></div></div><div class="fold-card">A/B 테스트 · 해제</div><div class="fold-card">특별 광고 카테고리</div>`);
  }
  const amount=go('$20.00',n,'field selected','일일 예산 · 20달러');
  return editorShell('campaign',`<div class="campaign-focus-card"><div class="focus-head"><span class="ok">✓</span>예산 <small>어드밴티지+ 설정</small></div><div class="focus-body"><div class="budget-choice"><div class="choice-line on"><span class="choice-dot"></span><div><b>캠페인 예산</b><span>광고 세트에 자동 분배</span></div></div><div class="choice-line"><span class="choice-dot"></span><div><b>광고 세트 예산</b><span>세트별로 직접 설정</span></div></div></div><div class="setting-row"><strong>일일 예산</strong><div class="amount-line"><div class="field">일일 예산</div>${amount}<div class="field">USD</div></div><span class="setting-status">설정</span></div><div class="setting-row"><strong>캠페인 입찰 전략</strong><div class="field">최고 볼륨</div><span class="setting-status keep">그대로</span></div><div class="setting-row"><strong>예산 일정</strong><div class="field">선택한 옵션이 없습니다</div><span class="setting-status off">설정 안 함</span></div></div></div><div class="fold-card">A/B 테스트 · 해제</div><div class="fold-card">특별 광고 카테고리</div>`);
}
function adsetEditor(view,n){
  let body='';
  if(view==='conversion'||view==='instant'){
    const conversion=view==='conversion'?go('웹사이트 및 인스턴트 양식',n,'field','전환 위치 펼치기'):'<div class="field">웹사이트 및 인스턴트 양식</div>';
    const instant=view==='instant'?go('인스턴트 양식',n,'drop-option selected','단일 전환 위치 · 인스턴트 양식'):'<div class="drop-option selected">인스턴트 양식</div>';
    body=`<div class="panel"><div class="panel-title">전환</div><div class="panel-body"><div class="form-row"><div><b>전환 위치</b><small>잠재 고객을 확보할 위치</small></div>${conversion}</div></div></div>${view==='instant'?`<div class="drop-menu conversion-drop"><div class="drop-group">여러 전환 위치</div><div class="drop-option">웹사이트 및 인스턴트 양식</div><div class="drop-option">웹사이트 및 통화</div><div class="drop-option">인스턴트 양식 및 Messenger</div><div class="drop-group">단일 전환 위치</div>${instant}</div>`:''}`;
  }else if(view==='basics'||view==='performance'){
    const page=view==='basics'?go('내 비즈니스 페이지',n,'field selected','Facebook 페이지 선택'):'<div class="field selected">내 비즈니스 페이지</div>';
    const performance=view==='performance'?go('잠재 고객 수 극대화',n,'field','성과 목표 · 잠재 고객 수 극대화'):'<div class="field">잠재 고객 수 극대화</div>';
    body=`<div class="panel"><div class="panel-title">전환</div><div class="panel-body"><div class="form-row"><div><b>전환 위치</b></div><div class="field selected">인스턴트 양식</div><span class="setting-status">설정</span></div><div class="form-row"><div><b>Facebook 페이지</b></div>${page}<span class="setting-status">설정</span></div><div class="form-row"><div><b>성과 목표</b></div>${performance}<span class="setting-status keep">그대로</span></div><div class="form-row"><div><b>결과당 비용 목표</b></div><div class="field">없음</div><span class="setting-status off">설정 안 함</span></div></div></div>`;
  }else if(view==='schedule'){
    const dates=`<div class="form-row"><div><b>시작 날짜</b><small>기본 시작 일정</small></div><div class="field">기본값</div><span class="setting-status keep">변경 안 함</span></div><div class="form-row"><div><b>종료 날짜</b><small>종료일을 지정하지 않음</small></div><div class="field">계속 게재</div><span class="setting-status keep">변경 안 함</span></div>`;
    body=`<div class="panel"><div class="panel-title">예산 및 일정</div><div class="panel-body"><div class="form-row"><div><b>예산 전략</b></div><div class="field">캠페인 예산 · $20.00</div><span class="setting-status keep">확인</span></div>${focusGroup(dates,n,'schedule-group no-touch','시작 및 종료 날짜 · 변경하지 않음')}<div class="schedule-warning">종료 날짜 없이 계속 게재하면 광고를 끌 때까지 예산이 계속 지출됩니다.</div></div></div>`;
  }else if(['audienceClosed','audience','locationSearch','locationPick','locationDone','age','language'].includes(view)){
    const expanded=view!=='audienceClosed';
    let controls='';
    if(view==='audienceClosed'){
      controls=`<div class="target-summary"><b>위치</b><span>포함: 대한민국</span></div>${go('관리 옵션 표시',n,'manage-options','타겟 · 관리 옵션 표시')}<div class="target-summary"><b>최소 연령</b><span>18</span></div><div class="target-summary"><b>언어</b><span>모든 언어</span></div>`;
    }else if(view==='audience'){
      controls=`<button class="manage-options">관리 옵션 숨기기</button><div class="target-line"><div><b>위치</b><small>광고를 표시할 국가</small></div>${go('포함: 대한민국',n,'target-control','위치 · 대한민국')}</div><div class="target-line"><div><b>최소 연령</b><small>제어 범위</small></div><div class="target-control">18</div></div><div class="target-line"><div><b>언어</b><small>선택 사항</small></div><div class="target-control">모든 언어</div></div>`;
    }else if(view==='locationSearch'){
      controls=`<button class="manage-options">관리 옵션 숨기기</button><div class="location-editor"><div class="location-editor-head"><b>위치</b><span class="branch-tag">지역 광고 예시</span><span class="location-mode">포함</span></div>${go('지역명, 도시 또는 우편번호 검색',n,'location-search','위치 검색창')}<div class="location-selection"><span class="location-chip">대한민국 ×</span></div></div><div class="target-line"><div><b>최소 연령</b></div><div class="target-control">18</div></div><div class="target-line"><div><b>언어</b></div><div class="target-control">모든 언어</div></div>`;
    }else if(view==='locationPick'){
      controls=`<button class="manage-options">관리 옵션 숨기기</button><div class="location-editor"><div class="location-editor-head"><b>위치</b><span class="branch-tag">지역 광고 예시</span><span class="location-mode">포함</span></div><div class="location-search">서울특별시</div><div class="location-results">${go('<b>서울특별시, 대한민국</b><small>도시 · 예상 도달 범위 표시</small>',n,'location-result','서울특별시 검색 결과')}<button class="location-result"><b>서울특별시 강남구, 대한민국</b><small>행정구역</small></button><button class="location-result"><b>서울특별시 송파구, 대한민국</b><small>행정구역</small></button></div></div>`;
    }else if(view==='locationDone'){
      controls=`<button class="manage-options">관리 옵션 숨기기</button><div class="location-editor"><div class="location-editor-head"><b>위치</b><span class="branch-tag">지역 광고 예시</span><span class="location-mode">포함</span></div><div class="location-selection">${go('서울특별시',n,'location-chip','포함 지역 · 서울특별시')}<span class="location-radius">반경 25km</span></div><div class="target-tip">전국 광고면 대한민국을 유지하고, 지역 광고면 대한민국을 지운 뒤 실제 영업지역만 남깁니다.</div></div><div class="target-line"><div><b>최소 연령</b></div><div class="target-control">18</div></div><div class="target-line"><div><b>언어</b></div><div class="target-control">모든 언어</div></div>`;
    }else if(view==='age'){
      controls=`<button class="manage-options">관리 옵션 숨기기</button><div class="target-line"><div><b>위치</b><small>전국 광고 기준</small></div><div class="target-control">포함: 대한민국</div></div><div class="age-wrap"><div class="target-line"><div><b>최소 연령</b><small>목록에서 선택</small></div><div class="target-control">25</div></div><div class="age-pop"><div class="age-item">22</div><div class="age-item">23</div><div class="age-item">24</div>${go('25',n,'age-item selected','최소 연령 · 25세')}</div></div><div class="target-line"><div><b>언어</b><small>선택 사항</small></div><div class="target-control">모든 언어</div></div>`;
    }else{
      controls=`<button class="manage-options">관리 옵션 숨기기</button><div class="target-line"><div><b>위치</b><small>전국 광고 기준</small></div><div class="target-control">포함: 대한민국</div></div><div class="target-line"><div><b>최소 연령</b><small>제어 범위</small></div><div class="target-control">25</div></div><div class="language-open"><div class="target-line"><div><b>언어</b><small>언어 검색</small></div><div class="target-control">선택</div></div><div class="language-choice"><div class="language-search">언어 검색</div>${go('한국어',n,'language-chip','언어 · 한국어')}</div></div>`;
    }
    const locationFlow=['locationSearch','locationPick','locationDone'].includes(view);
    body=`<div class="target-panel${locationFlow?' location-flow':''}"><div class="focus-head"><span class="ok">✓</span>타겟 <small>어드밴티지+ 설정</small></div><div class="focus-body"><p class="target-copy">제어 옵션과 추천 사항을 사용해 광고가 도달할 범위를 설정합니다.</p>${view==='audienceClosed'?'<div class="target-summary saved-note"><b>저장된 타겟 사용</b><span>사용 안 함</span></div>':''}<div class="target-summary control-note"><b>제어</b><span>설정 범위를 벗어난 사람에게는 도달하지 않습니다.</span></div>${controls}${expanded?'<div class="target-tip">위치 · 최소 연령 · 언어만 확인하고 상세 타게팅은 비워둡니다.</div>':''}</div></div>`;
  }else{
    body=`<div class="panel"><div class="panel-title">노출 위치 <small>어드밴티지+ 설정</small></div><div class="panel-body"><p class="placement-note">현재 화면에서는 광고 세트별 노출 위치 또는 플랫폼 제외 기능을 사용하지 않습니다.</p><div class="form-row"><div><b>어드밴티지+ 노출 위치</b><small>반응 가능성이 높은 위치에 자동 게재</small></div>${go('변경하지 않음',n,'field selected','어드밴티지+ 노출 위치')}<span class="setting-status keep">그대로</span></div><div class="form-row"><div><b>가치 조정</b></div><div class="field">설정 없음</div><span class="setting-status off">설정 안 함</span></div></div></div>`;
  }
  return editorShell('adset',body);
}
function adEditor(view,n){
  let body='';
  if(view==='identity'){
    body=`<div class="panel"><div class="panel-title">파트너십 광고 <span class="setting-status off">해제</span></div></div><div class="panel"><div class="panel-title">대표 계정</div><div class="panel-body">${focusGroup(`<div class="profile-logo"><img src="${A}polarad-profile-logo.png" alt=""></div><div><b>내 비즈니스 페이지</b><small>연결된 Instagram 계정</small></div><div class="socials"><img src="${A}facebook-glyph.svg" alt="Facebook"><img src="${A}instagram-app-logo.svg" alt="Instagram"></div>`,n,'profile-strip','Facebook 페이지와 Instagram 계정')}<div style="margin-top:12px"><button class="ui-btn">대표 계정 수정</button></div></div></div>`;
  }else if(['format','slideshow','multi'].includes(view)){
    const singleHtml=`<div class="format-title"><span class="format-radio"></span>단일 이미지 또는 동영상</div><div class="asset-preview"><span class="asset-box"></span></div><div class="format-count">이미지 또는 영상 1개</div>`;
    const slideHtml=`<div class="format-title"><span class="format-radio"></span>슬라이드</div><div class="asset-preview"><span class="asset-box"></span><span class="asset-box"></span></div><div class="format-count">이미지 또는 영상 2개 이상</div>`;
    const single=view==='format'?go(singleHtml,n,'format-option selected','단일 이미지 또는 동영상 · 소재 1개'):`<div class="format-option ${view==='slideshow'?'':'selected'}">${singleHtml}</div>`;
    const slide=view==='slideshow'?go(slideHtml,n,'format-option selected','슬라이드 · 소재 2개 이상'):`<div class="format-option">${slideHtml}</div>`;
    const multi=view==='multi'?go('<i></i>',n,'toggle','여러 광고주의 광고 · 해제'):'<div class="toggle"><i></i></div>';
    body=`<div class="ad-format-card"><div class="focus-head"><span class="ok">✓</span>광고 설정</div><div class="focus-body"><div class="setting-row"><strong>설정 방식</strong><div class="field">광고 만들기</div><span class="setting-status keep">그대로</span></div><div class="format-options">${single}${slide}</div>${view==='multi'?`<div class="setting-row"><strong>여러 광고주의 광고</strong><div><small>다른 광고와 함께 표시될 수 있음</small></div><div class="inline-control">${multi}<span class="setting-status off">해제</span></div></div>`:'<div class="format-note">단일 형식은 소재 1개, 슬라이드는 이미지 또는 영상이 2개 이상 필요합니다.</div>'}</div></div>`;
  }else{
    body=`<div class="panel"><div class="panel-title">랜딩 페이지</div><div class="panel-body"><div class="form-preview"><div class="form-card"><b>인스턴트 양식</b><p style="font-size:12px;color:#667386">광고를 누르면 Meta 안에서 입력양식이 열립니다.</p>${go('인스턴트 양식 만들기',n,'ui-btn blue','인스턴트 양식 만들기')}<button class="ui-btn" style="margin-left:5px">양식 관리</button><div class="form-row"><div><b>SMS 인증 필요</b></div><div class="toggle"><i></i></div><span class="setting-status off">해제</span></div></div><div class="phone-mini"><div class="logo"></div><b>상담 신청</b><div class="mini-field">회사명</div><div class="mini-field">업종</div><div class="mini-field">이름</div><div class="mini-field">전화번호</div><div class="mini-btn">계속</div></div></div></div></div>`;
  }
  return editorShell('ad',body);
}
function formLaunch(n,focus='choice'){
  const manual=`<div class="launch-mark">＋</div><div><b>양식 만들기</b><small>원하는 항목을 직접 입력합니다.</small></div><span class="launcher-radio"></span>`;
  const manualChoice=focus==='choice'?go(manual,n,'launcher-option selected','아래쪽 · 양식 만들기'):`<div class="launcher-option selected">${manual}</div>`;
  const continueButton=focus==='continue'?go('계속',n,'ui-btn blue','양식 만들기 선택 후 · 계속'):'<button class="ui-btn blue">계속</button>';
  return chrome(`<div class="editor">${tree('ad')}<section class="editor-main"><div class="panel"><div class="panel-title">인스턴트 양식</div></div></section>${score()}<div class="modal-shade"><div class="launcher"><h3>인스턴트 양식 만들기</h3><div class="launcher-option"><div class="launch-mark">AI</div><div><b>양식 생성</b><small>웹사이트 주소를 바탕으로 자동 생성</small></div><span class="launcher-radio"></span></div>${manualChoice}<div class="launcher-foot">${continueButton}</div></div></div></div>`,'광고 관리자 · 광고');
}
function formBuilder(view,n){
  let content='';
  if(view==='type'||view==='type-options'){
    const submissions=view==='type'?go('<div><b>더 많은 제출 수</b><small>모바일에서 빠르게 작성하고 제출</small></div><span class="radio"></span>',n,'builder-row selected','양식 유형 · 더 많은 제출 수'):'<div class="builder-row selected"><div><b>더 많은 제출 수</b><small>모바일에서 빠르게 작성하고 제출</small></div><span class="radio"></span></div>';
    const options=`<div class="off-line">SMS 일회성 암호 인증 <span>해제</span></div><div class="off-line">유연한 양식 표시 <span>해제</span></div>`;
    const optionBlock=view==='type-options'?focusGroup(options,n,'focus-group','SMS 인증과 유연한 양식 표시 · 해제'):options;
    content=`<h3>양식 유형</h3><p>제출 수와 잠재 고객당 비용에 영향을 줄 수 있습니다.</p>${submissions}<div class="builder-row"><div><b>더 확실한 의향</b><small>검토 단계와 전화번호 인증 추가</small></div><span class="radio"></span></div>${optionBlock}`;
  }else if(view==='intro'){
    const description=go('신청 내용을 확인한 뒤 담당자가 연락드립니다.',n,'builder-textarea','소개 · 필수 설명 입력');
    content=`<h3>소개</h3><p>인사말을 사용하면 제목과 설명을 모두 입력해야 다음으로 넘어갑니다.</p><div class="intro-setting"><b>배경 이미지</b><small>선택 사항</small><div class="toggle"><i></i></div></div><div class="intro-setting"><b>인사말</b><small>선택 사항</small><div class="toggle on"><i></i></div></div><span class="builder-label">제목<span class="builder-required">필수</span></span><div class="builder-input">상담 신청</div><span class="builder-label">설명<span class="builder-required">필수</span></span><div class="copy-style"><span class="selected"><i></i>단락</span><span><i></i>리스트</span></div>${description}<div class="intro-required-note">설명이 비어 있으면 다음 버튼을 눌러도 진행되지 않습니다.</div>`;
  }else if(view==='questions'){
    const contactFields=`<div class="question-list"><div class="question"><b>회사명</b><span>단답형 질문</span></div><div class="question"><b>업종</b><span>단답형 질문</span></div><div class="question"><b>이름</b><span>연락처 정보</span></div><div class="question"><b>전화번호</b><span>연락처 정보</span></div></div><div class="off-line">Email <span>삭제</span></div>`;
    content=`<h3>질문</h3><p>접수에 필요한 최소 정보만 요청합니다.</p><button class="ui-btn blue">질문 추가</button>${focusGroup(contactFields,n,'focus-group','회사명 · 업종 · 이름 · 전화번호')}`;
  }else if(view==='add-question'){
    content=`<h3>질문 추가</h3><p>회사명과 업종은 같은 방식으로 한 번씩 추가합니다.</p><div class="builder-row"><b>선다형 질문</b></div>${go('<b>단답형 질문</b>',n,'builder-row selected','단답형 질문')}<div class="builder-row"><b>조건부 질문</b></div><div class="builder-input">질문: 회사명</div><div class="builder-input">질문: 업종</div>`;
  }else if(view==='privacy'){
    content=`<h3>개인정보처리방침</h3><p>고객 정보를 수집하므로 회사의 개인정보처리방침 주소를 연결합니다.</p>${go('https://회사도메인/privacy',n,'builder-input','개인정보처리방침 링크')}<div class="builder-input">링크 텍스트 · 개인정보처리방침</div><div class="privacy-box" style="margin-top:13px">맞춤 고지는 필요한 경우에만 추가합니다.</div>`;
  }else{
    content=`<h3>잠재 고객용 메시지</h3><p>제출 직후 고객에게 완료 사실과 다음 행동을 알려줍니다.</p><div class="builder-input">제목 · 신청이 완료되었습니다</div><div class="builder-input">설명 · 확인 후 연락드리겠습니다</div><div class="end-actions">${go('웹사이트로 이동',n,'end-action selected','웹사이트로 이동')}<div class="end-action">파일 보기</div><div class="end-action">전화 걸기</div><div class="end-action">일정 예약</div></div><div class="builder-input">웹사이트 주소</div>`;
  }
  const step=view==='type'||view==='type-options'?'양식 유형':view==='intro'?'소개':view==='questions'||view==='add-question'?'질문':view==='privacy'?'개인정보처리방침':'종료';
  const nav=['양식 유형','소개','질문','개인정보처리방침','종료'];
  const preview=view==='end'?'<b>신청 완료</b><div class="line"></div><div class="line" style="width:70%"></div><div class="mini-btn">웹사이트 보기</div>':view==='intro'?'<b>상담 신청</b><div class="preview-copy">신청 내용을 확인한 뒤 담당자가 연락드립니다.</div><div class="mini-btn">계속</div>':'<b>상담 신청</b><div class="mini-field">회사명</div><div class="mini-field">업종</div><div class="mini-field">이름</div><div class="mini-field">전화번호</div><div class="mini-btn">계속</div>';
  return chrome(`<div class="editor">${tree('ad')}<section class="editor-main"></section>${score()}<div class="builder"><aside class="builder-nav"><h3>양식 만들기</h3>${nav.map(x=>`<div class="builder-step ${x===step?'active':''} ${nav.indexOf(x)<nav.indexOf(step)?'done':''}">${x}</div>`).join('')}</aside><section class="builder-content">${content}</section><aside class="builder-preview"><div class="builder-phone"><div class="brand-ball"></div>${preview}</div></aside><div class="builder-bottom"><button class="ui-btn">임시 저장</button><button class="ui-btn blue">${view==='end'?'양식 만들기':'다음'}</button></div></div></div>`,'광고 관리자 · 양식 만들기');
}
function reviewScreen(n){return chrome(`<div class="editor">${tree('ad')}<section class="editor-main review-list"><div class="editor-top"><strong>변경 사항 확인</strong><span class="save">게시 전</span></div><div class="panel"><div class="panel-title">캠페인</div><div class="panel-body"><div class="form-row"><div><b>잠재 고객</b></div><div class="field selected">일일 $20.00 · 최고 볼륨</div><span class="setting-status">완료</span></div></div></div><div class="panel"><div class="panel-title">광고 세트</div><div class="panel-body"><div class="form-row"><div><b>인스턴트 양식</b><small>전국 광고 기준</small></div><div class="field selected">대한민국 · 최소 25세 · 한국어</div><span class="setting-status">완료</span></div><div class="form-row"><div><b>약관 동의함</b></div><div class="field selected">홍보할 Facebook 페이지</div><span class="setting-status">확인</span></div></div></div><div class="panel"><div class="panel-title">광고</div><div class="panel-body"><div class="form-row"><div><b>대표 계정 · 양식</b></div><div class="field selected">연결 완료</div><span class="setting-status">완료</span></div></div></div></section>${score()}<div class="editor-foot"><button class="ui-btn">돌아가기</button>${go('동의하고 게시',n,'ui-btn blue no-touch','교육 중 누르지 않기')}</div></div>`,'광고 관리자 · 검토');}
const courseScenes=[
  {cover:1,part:'A',ey:'CHAPTER 07A · META ADS',title:'잠재 고객 광고<br><em>캠페인 · 광고 세트</em>',desc:'다른 광고를 먼저 살펴본 뒤 캠페인과 광고 세트에서 바꿀 값만 설정합니다.',route:['광고 라이브러리','캠페인','광고 세트']},
  {cover:1,part:'B',ey:'CHAPTER 07B · META ADS',title:'잠재 고객 광고<br><em>광고 · 인스턴트 양식</em>',desc:'07A에서 만든 광고 세트에 이어 광고와 Meta 인스턴트 양식을 완성합니다.',route:['광고','인스턴트 양식','게시 전 확인']},
  {concept:'adLibrary',part:'A',ey:'BEFORE ADS',title:'광고 카테고리는<br><em>모든 광고 선택</em>',desc:'오른쪽 연습 화면에서 광고 카테고리를 누르고 ‘모든 광고’를 직접 선택해 보세요.'},
  {concept:'adLibraryRead',part:'A',ey:'AD RESEARCH',title:'이미지와 문구를<br><em>비교해 보세요</em>',desc:'같은 업종도 어떤 표현으로 고객의 관심을 끄는지 확인합니다.'},
  {concept:'goals',part:'A',ey:'CAMPAIGN OBJECTIVE',title:'목표는<br><em>세 가지만 구분</em>',desc:'인지도, 트래픽, 잠재 고객이 어떤 상황에 맞는지 구분합니다. 이번 교육은 잠재 고객으로 설정합니다.'},
 {ey:'STEP 01',title:'캠페인 화면에서<br><em>만들기</em>',desc:'광고 관리자 캠페인 탭의 초록색 만들기 버튼에서 시작합니다.',mode:'설정',screen:'campaign'},
 {ey:'STEP 02',title:'구매 유형은<br><em>경매 그대로</em>',desc:'캠페인 목표 목록이 열리면 구매 유형은 바꾸지 않습니다.',mode:'그대로',screen:'objectives'},
 {ey:'STEP 03',title:'목표는<br><em>잠재 고객</em>',desc:'인스턴트 양식 접수를 만들기 위한 캠페인 목표입니다.',mode:'설정',screen:'leads'},
 {ey:'STEP 04',title:'이름은 날짜와<br><em>목적이 보이게</em>',desc:'광고 목록에서 바로 알아볼 수 있는 이름을 사용합니다.',mode:'설정',screen:'campaignName'},
 {ey:'STEP 05',title:'일일 예산은<br><em>28,000원</em>',desc:'캠페인 예산을 사용하고 하루 예산을 원화 계정은 28,000원, 달러 계정은 $20로 입력합니다. 화면은 달러 계정 예시입니다.',mode:'설정',screen:'budget'},
 {ey:'STEP 06',title:'입찰 전략은<br><em>최고 볼륨</em>',desc:'결과당 비용 목표와 예산 일정은 설정하지 않습니다.',mode:'그대로',screen:'bid'},
 {ey:'STEP 07',title:'특별 광고 카테고리<br><em>선택하지 않음</em>',desc:'주택, 고용, 금융, 사회 이슈에 해당하지 않으면 비워둡니다.',mode:'설정 안 함',screen:'special'},
 {ey:'STEP 08',title:'전환 위치를<br><em>먼저 펼칩니다</em>',desc:'기본값인 웹사이트 및 인스턴트 양식을 그대로 쓰지 않습니다.',mode:'설정',screen:'conversion'},
 {ey:'STEP 09',title:'단일 전환 위치<br><em>인스턴트 양식</em>',desc:'Meta 안에서 바로 접수받는 구조를 선택합니다.',mode:'설정',screen:'instant'},
 {ey:'STEP 10',title:'홍보할<br><em>Facebook 페이지</em>',desc:'사업에 맞는 비즈니스 페이지를 정확히 선택합니다.',mode:'설정',screen:'basics'},
 {concept:'leadgenTerms',part:'A',ey:'STEP 10-1',title:'광고 전에<br><em>약관 동의 한 번</em>',desc:'약관에 동의하지 않은 페이지는 광고를 켤 때 동의 안내가 뜨고 광고가 게재되지 않습니다.'},
 {concept:'leadgenTermsSteps',part:'A',ey:'STEP 10-2',title:'페이지를 고르고<br><em>동의</em>',desc:'Facebook에 로그인한 뒤 위쪽에서 홍보할 페이지를 고르세요. 페이지 옆에 ‘동의함’이 보이면 끝입니다.'},
 {ey:'STEP 11',title:'성과 목표는<br><em>잠재 고객 수 극대화</em>',desc:'결과당 비용 목표는 입력하지 않습니다.',mode:'그대로',screen:'performance'},
 {ey:'STEP 12',title:'시작·종료 날짜는<br><em>건드리지 않음</em>',desc:'시작일과 종료일은 기본값 그대로 두고 별도로 설정하지 않습니다.',mode:'그대로',screen:'schedule'},
 {ey:'STEP 13',title:'타겟에서 먼저<br><em>관리 옵션 표시</em>',desc:'위치, 최소 연령, 언어는 이 버튼을 눌러야 나타납니다.',mode:'먼저 누름',screen:'audienceClosed'},
 {ey:'STEP 14',title:'위치 항목을 눌러<br><em>지역 검색 열기</em>',desc:'대한민국 전체 또는 실제 영업지역을 선택할 수 있는 위치 설정을 엽니다.',mode:'설정',screen:'audience'},
 {ey:'STEP 15 · 지역 광고일 때',title:'검색창에<br><em>영업지역 입력</em>',desc:'도시, 구, 우편번호 중 실제로 고객을 받을 지역명을 입력합니다.',mode:'설정',screen:'locationSearch'},
 {ey:'STEP 16 · 지역 광고일 때',title:'검색 결과에서<br><em>정확한 지역 선택</em>',desc:'같은 이름의 지역이 있을 수 있으므로 도시와 행정구역 표시를 함께 확인합니다.',mode:'설정',screen:'locationPick'},
 {ey:'STEP 17 · 지역 광고일 때',title:'포함 지역과<br><em>반경 확인</em>',desc:'지역 광고 예시입니다. 전국 광고는 대한민국을 그대로 두고 다음 단계로 넘어갑니다.',mode:'확인',screen:'locationDone'},
 {ey:'STEP 18',title:'최소 연령은<br><em>25세</em>',desc:'최소 연령 목록을 열고 25를 선택합니다.',mode:'설정',screen:'age'},
 {ey:'STEP 19',title:'언어를 펼쳐<br><em>한국어</em>',desc:'언어 영역을 열고 한국어를 검색해 선택합니다.',mode:'설정',screen:'language'},
 {ey:'STEP 20',title:'노출 위치는<br><em>변경하지 않음</em>',desc:'현재 화면에서는 Advantage+ 노출 위치를 그대로 사용합니다.',mode:'그대로',screen:'placements'},
 {concept:'closing',part:'A',ey:'07A COMPLETE',title:'캠페인과 광고 세트<br><em>설정을 마쳤습니다.</em>',desc:'이어서 07B에서 같은 화면의 광고 단계와 Meta 인스턴트 양식을 설정합니다.'},
 {ey:'STEP 21',title:'대표 계정은<br><em>페이지 + Instagram</em>',desc:'광고에 표시될 Facebook 페이지와 연결된 Instagram 계정을 확인합니다.',mode:'확인',screen:'identity'},
 {ey:'STEP 22',title:'단일 이미지 또는 동영상은<br><em>소재 1개</em>',desc:'이미지 1개 또는 영상 1개로 광고할 때 선택합니다.',mode:'1개',screen:'format'},
 {ey:'STEP 23',title:'슬라이드는<br><em>소재 2개 이상</em>',desc:'이미지 또는 영상을 두 개 이상 넘겨 보여줄 때 선택합니다.',mode:'2개 이상',screen:'slideshow'},
 {ey:'STEP 24',title:'여러 광고주의 광고<br><em>해제</em>',desc:'소재가 잘리거나 다른 광고와 함께 표시되지 않도록 끕니다.',mode:'해제',screen:'multi'},
 {ey:'STEP 25',title:'인스턴트 양식<br><em>새로 만들기</em>',desc:'랜딩 페이지 단계에서 기존 양식이 아니라 이번 광고에 맞는 새 인스턴트 양식을 만듭니다.',mode:'설정',screen:'formEntry'},
 {ey:'STEP 26',title:'아래쪽에서<br><em>양식 만들기</em>',desc:'원하는 항목을 직접 입력하는 양식 만들기를 선택합니다.',mode:'설정',screen:'formLaunch'},
 {ey:'STEP 27',title:'선택한 뒤<br><em>계속</em>',desc:'양식 만들기가 선택된 것을 확인하고 계속을 누릅니다.',mode:'설정',screen:'formContinue'},
 {ey:'STEP 28',title:'양식 유형은<br><em>더 많은 제출 수</em>',desc:'검토 단계를 추가하지 않고 빠르게 접수받습니다.',mode:'설정',screen:'formType'},
 {ey:'STEP 29',title:'SMS 인증과<br><em>유연한 표시 해제</em>',desc:'추가 인증과 자동 질문 변경을 사용하지 않습니다.',mode:'해제',screen:'formOptions'},
 {ey:'STEP 30',title:'소개에는<br><em>설명까지 필수</em>',desc:'인사말을 켠 상태에서는 제목과 설명을 모두 입력해야 다음으로 넘어갑니다.',mode:'필수',screen:'formIntro'},
 {ey:'STEP 31',title:'맞춤 질문은<br><em>단답형</em>',desc:'회사명과 업종을 각각 단답형 질문으로 추가합니다.',mode:'설정',screen:'addQuestion'},
 {ey:'STEP 32',title:'받을 정보는<br><em>네 가지</em>',desc:'회사명, 업종, 이름, 전화번호만 남기고 Email은 삭제합니다.',mode:'설정',screen:'questions'},
 {ey:'STEP 33',title:'개인정보<wbr>처리방침<br><em>주소 연결</em>',desc:'고객 정보를 받는 회사의 개인정보처리방침 페이지를 연결합니다.',mode:'필수',screen:'privacy'},
 {ey:'STEP 34',title:'종료 화면에서<br><em>다음 행동 안내</em>',desc:'완료 메시지와 웹사이트 주소를 입력합니다.',mode:'설정',screen:'end'},
 {ey:'STEP 35',title:'세 계층을 확인하고<br><em>게시 전 멈춤</em>',desc:'교육 화면에서는 누르지 않습니다. 실제 광고 관리자에서는 결제수단 · 예산 · 지역을 확인한 뒤 대표님이 직접 동의하고 게시를 누릅니다.',mode:'교육 화면에서는 누르지 않음',screen:'review'},
 {concept:'final',part:'B',ey:'READY TO BUILD',title:'목표는 잠재 고객<br><em>전환 위치는 인스턴트 양식</em>',desc:'바꾸는 값만 설정하고 나머지는 그대로 두면 됩니다.'},
 {concept:'closing',part:'B',ey:'COURSE COMPLETE',title:'수고하셨습니다.<br><em>이제 직접 운영할 차례입니다.</em>',desc:'실제 광고 관리자에서 같은 순서로 설정한 뒤 대표님이 직접 게시합니다. 경로가 막히면 하단 교육 도우미에서 메뉴명이나 설정명을 검색하세요.'}
];
const part=document.body.dataset.part==='B'?'B':'A';
const scenes=courseScenes.filter(s=>(s.part||(parseInt(s.ey.slice(5),10)>20?'B':'A'))===part);
function conceptSlide(s){
  if(s.concept==='leadgenTerms'||s.concept==='leadgenTermsSteps'){
    const url='https://www.facebook.com/ads/leadgen/tos';
    const steps=s.concept==='leadgenTermsSteps';
    const cards=steps
      ? [['01','주소 열기'],['02','내 페이지 고르기'],['03','약관 읽고 동의'],['04','동의함 확인']]
      : [['누가 하나요','페이지 전체 관리 권한이 있는 사람만 가능'],['언제 하나요','광고를 켜기 전, 페이지마다 한 번'],['어디에 적용되나요','광고 관리자와 프로그램(API)으로 만든 광고 모두']];
    return `<section class="slide"><div class="concept lead-terms">
      <div class="concept-copy"><span class="step-no">${s.ey}</span><h1>${s.title}</h1><p>${s.desc}</p></div>
      <div class="library-panel"><div class="library-bar"><i></i>잠재 고객용 광고 약관</div>
        <div class="library-body">
          <div class="library-url">${url.slice('https://www.'.length)}</div>
          <div class="library-steps${steps?' four':''}">${cards.map(([label,text])=>`<div class="library-step"><b>${label}</b><strong>${text}</strong></div>`).join('')}</div>
          <p class="library-scope">${steps?'약관 미동의로 반려된 광고는 동의한 뒤 다시 게시하세요.':'광고 계정 권한만으로는 동의할 수 없습니다. 임시 광고를 만들 필요는 없습니다.'}</p>
          <a class="library-link" href="${url}" target="_blank" rel="noopener noreferrer">약관 열기</a>
          ${steps?'':`<button type="button" class="library-link leadgen-copy" data-leadgen-url="${url}" aria-live="polite">주소 복사</button>`}
        </div>
      </div></div></section>`;
  }
  if(s.concept==='adLibrary')return `<section class="slide"><div class="concept"><div class="concept-copy"><span class="step-no">${s.ey}</span><h1>${s.title}</h1><p>${s.desc}</p></div><div class="library-panel library-site"><div class="library-site-head"><img src="${A}meta-glyph.svg" alt=""><b>광고 라이브러리</b><span>광고 라이브러리 보고서 &nbsp; API</span></div><div class="library-site-body"><span class="library-site-kicker">META AD LIBRARY</span><h2>광고 라이브러리</h2><p>Meta 기술에서 현재 게재 중인 광고를 검색할 수 있습니다.</p><div class="library-search-title"><h3>광고 검색</h3><small>국가와 광고 카테고리를 선택하세요</small></div><div class="library-control-row"><div class="library-field"><label>국가</label><div class="library-select" aria-label="국가 대한민국">대한민국 <span class="chevron" aria-hidden="true">⌄</span></div></div><div class="library-field library-category-field"><label for="library-category-toggle">광고 카테고리</label><button type="button" id="library-category-toggle" class="library-select category library-category-toggle" aria-expanded="false" aria-controls="library-category-menu"><span class="library-selected">광고 카테고리 선택</span><span class="chevron" aria-hidden="true">⌄</span></button><div id="library-category-menu" class="library-dropdown" hidden><button type="button" class="library-all-choice">모든 광고</button><div>사회 문제, 선거 또는 정치</div><div>주택</div><div>고용</div><div>금융 상품 및 서비스</div></div></div></div><form class="library-query" action="https://www.facebook.com/ads/library/" method="get" target="_blank" rel="noopener noreferrer"><input type="hidden" name="country" value="KR"><input type="hidden" name="ad_type" value="all"><input type="search" name="q" aria-label="광고주 또는 키워드 검색" placeholder="광고주 또는 키워드 검색" required disabled><button type="submit" disabled>검색</button></form><div class="library-practice" aria-live="polite">모든 광고가 선택됐습니다. 이제 광고주 이름이나 키워드를 검색해 보세요.</div><div class="library-site-footer"><span>교육용 연습 화면</span><a class="library-link" href="https://www.facebook.com/ads/library/?country=KR&amp;ad_type=all" target="_blank" rel="noopener noreferrer">실제 Meta 광고 라이브러리 열기</a></div></div></div></div></section>`;
  if(s.concept==='adLibraryRead')return `<section class="slide"><div class="concept"><div class="concept-copy"><span class="step-no">${s.ey}</span><h1>${s.title}</h1><p>${s.desc}</p></div><div class="library-panel library-example"><small>가상 예시 · 실제 광고 화면이 아닙니다</small><div class="library-ads"><article class="library-ad"><div class="library-ad-head">광고주 A<small>예시 광고</small></div><div class="library-art">무료 상담 안내</div><p>첫 문장과 제안 내용을 비교</p></article><article class="library-ad"><div class="library-ad-head">광고주 B<small>예시 광고</small></div><div class="library-art">서비스 특징 소개</div><p>이미지 구성과 행동 유도 비교</p></article></div><p class="library-scope">일반 광고는 주로 현재 게재 중인 광고를 볼 수 있습니다. 이 화면만으로 성과·매출·상세 타게팅은 알 수 없습니다.</p></div></div></section>`;
  if(s.concept==='goals')return `<section class="slide"><div class="concept"><div class="concept-copy"><span class="step-no">${s.ey}</span><h1>${s.title}</h1><p>${s.desc}</p></div><div class="goal-stack"><div class="goal-row active"><div class="goal-icon">A</div><div><strong>인지도</strong><span>상호와 이름을 먼저 기억시킬 때</span></div><b>가끔 사용</b></div><div class="goal-row active"><div class="goal-icon">T</div><div><strong>트래픽</strong><span>신청할 홈페이지 화면이 준비된 경우</span></div><b>조건부 사용</b></div><div class="goal-row active recommended"><div class="goal-icon">L</div><div><strong>잠재 고객</strong><span>광고 안에서 연락처를 바로 받을 때</span></div><b>교육 기본값</b></div><div class="goal-row goal-skip"><div class="goal-icon">−</div><div><strong>참여 · 앱 홍보 · 판매</strong><span>이번 과정에서는 설정하지 않습니다</span></div><b>제외</b></div></div></div></section>`;
 if(s.concept==='closing')return `<section class="slide"><div class="course-close"><span class="step-no">${s.ey}</span><h1>${s.title}</h1><p>${s.desc}</p><strong>비즈액터스쿨 온라인마케팅 교육 · 폴라애드</strong></div></section>`;
 return `<section class="slide"><div class="final-stage"><span class="step-no">${s.ey}</span><h1>${s.title}</h1><p>${s.desc}</p><div class="final-route"><span>잠재 고객</span><span>인스턴트 양식</span><span>일일 28,000원 · $20</span><span>게시 전 검토</span></div></div></section>`;
}
const screens={campaign:n=>campaignTable(n),objectives:n=>objectiveModal('',n),leads:n=>objectiveModal('잠재 고객',n),campaignName:n=>campaignEditor('name',n),budget:n=>campaignEditor('budget',n),bid:n=>campaignEditor('bid',n),special:n=>campaignEditor('special',n),conversion:n=>adsetEditor('conversion',n),instant:n=>adsetEditor('instant',n),basics:n=>adsetEditor('basics',n),performance:n=>adsetEditor('performance',n),schedule:n=>adsetEditor('schedule',n),audienceClosed:n=>adsetEditor('audienceClosed',n),audience:n=>adsetEditor('audience',n),locationSearch:n=>adsetEditor('locationSearch',n),locationPick:n=>adsetEditor('locationPick',n),locationDone:n=>adsetEditor('locationDone',n),age:n=>adsetEditor('age',n),language:n=>adsetEditor('language',n),placements:n=>adsetEditor('placements',n),identity:n=>adEditor('identity',n),format:n=>adEditor('format',n),slideshow:n=>adEditor('slideshow',n),multi:n=>adEditor('multi',n),formEntry:n=>adEditor('form',n),formLaunch:n=>formLaunch(n,'choice'),formContinue:n=>formLaunch(n,'continue'),formType:n=>formBuilder('type',n),formOptions:n=>formBuilder('type-options',n),formIntro:n=>formBuilder('intro',n),addQuestion:n=>formBuilder('add-question',n),questions:n=>formBuilder('questions',n),privacy:n=>formBuilder('privacy',n),end:n=>formBuilder('end',n),review:n=>reviewScreen(n)};
const wideSteps=new Set([1,2,3,8,9,10,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29]);
const stage=document.getElementById('stage');stage.innerHTML=scenes.map((s,i)=>s.cover?`<section class="slide${i===0?' active':''}"><div class="hero"><p class="eyebrow">${s.ey}</p><h1>${s.title}</h1><p>${s.desc}</p><div class="hero-route">${s.route.map(x=>`<span>${x}</span>`).join('<i></i>')}</div></div></section>`:s.concept?conceptSlide(s):`<section class="slide"${wideSteps.has(parseInt(s.ey.slice(5),10))?' data-detail-scale="wide"':''}><div class="lesson"><div class="lesson-copy"><span class="step-no">${s.ey}</span><h1>${s.title}</h1><p>${s.desc}</p><span class="mode ${['설정','필수','확인','먼저 누름','1개','2개 이상'].includes(s.mode)?'set':s.mode==='그대로'?'keep':'stop'}">${s.mode}</span></div><div class="screen-stage">${screens[s.screen](Math.min(i+1,scenes.length-1))}</div></div></section>`).join('');
const librarySite=stage.querySelector('.library-site');
if(librarySite){
  const categoryToggle=librarySite.querySelector('.library-category-toggle');
  categoryToggle.setAttribute('aria-label','광고 카테고리 선택');
  const categoryMenu=librarySite.querySelector('.library-dropdown');
  const allAds=librarySite.querySelector('.library-all-choice');
  const searchInput=librarySite.querySelector('.library-query input[type="search"]');
  const searchButton=librarySite.querySelector('.library-query button');
  const suggestions=document.createElement('div');
  suggestions.className='library-suggestions';
  suggestions.innerHTML='<strong>추천 검색어</strong><button type="button" data-keyword="경영컨설팅" disabled>경영컨설팅</button><button type="button" data-keyword="정책자금" disabled>정책자금</button><button type="button" data-keyword="정부정책자금" disabled>정부정책자금</button>';
  librarySite.querySelector('.library-query').after(suggestions);
  const keywordButtons=[...suggestions.querySelectorAll('button')];
  keywordButtons.forEach(button=>button.addEventListener('click',()=>{searchInput.value=button.dataset.keyword;searchInput.focus()}));
  const closeCategory=()=>{categoryMenu.hidden=true;categoryToggle.setAttribute('aria-expanded','false')};
  categoryToggle.addEventListener('click',event=>{event.stopPropagation();const opening=categoryMenu.hidden;categoryMenu.hidden=!opening;categoryToggle.setAttribute('aria-expanded',String(opening));if(opening)allAds.focus()});
  allAds.addEventListener('click',event=>{event.stopPropagation();categoryToggle.querySelector('.library-selected').textContent='모든 광고';categoryToggle.setAttribute('aria-label','광고 카테고리: 모든 광고');categoryToggle.classList.add('done');librarySite.classList.add('selected');searchInput.disabled=false;searchButton.disabled=false;keywordButtons.forEach(button=>button.disabled=false);closeCategory();searchInput.focus()});
  librarySite.addEventListener('keydown',event=>{if(event.key==='Escape'&&!categoryMenu.hidden){closeCategory();categoryToggle.focus()}event.stopPropagation()});
  document.addEventListener('click',event=>{if(!librarySite.contains(event.target))closeCategory()});
}
const slides=[...document.querySelectorAll('.slide')];let index=0;const current=document.getElementById('current'),total=document.getElementById('total'),progress=document.getElementById('progress'),prevButton=document.getElementById('prev'),nextButton=document.getElementById('next');const previousChapter=part==='A'?'chapter-06-advertiser-safety.html#/14':'chapter-07-ad-settings.html#/999',nextChapter=part==='A'?'chapter-07b-ad-form.html#/1':'chapter-08-ai-vscode.html#/1';total.textContent=String(slides.length).padStart(2,'0');
function show(n){index=Math.max(0,Math.min(slides.length-1,n));slides.forEach((s,i)=>s.classList.toggle('active',i===index));current.textContent=String(index+1).padStart(2,'0');progress.style.width=`${(index+1)/slides.length*100}%`;prevButton.textContent=index===0?'이전 챕터':'이전';nextButton.textContent=index===slides.length-1?(part==='A'?'07B 이어서':'AI 자동화 설정'):'다음';history.replaceState(null,'',`#/${index+1}`)}
function move(delta){if(delta<0&&index===0){location.href=previousChapter;return}if(delta>0&&index===slides.length-1){location.href=nextChapter;return}show(index+delta)}
document.addEventListener('click',e=>{const target=e.target.closest('[data-go]');if(target){e.stopPropagation();show(Number(target.dataset.go))}});prevButton.onclick=()=>move(-1);nextButton.onclick=()=>move(1);document.getElementById('replay').onclick=()=>show(0);document.getElementById('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();const nextKeys=new Set(['ArrowRight','ArrowDown','PageDown',' ','Enter','MediaTrackNext']),previousKeys=new Set(['ArrowLeft','ArrowUp','PageUp','Backspace','MediaTrackPrevious']);addEventListener('keydown',e=>{if(e.repeat)return;if(nextKeys.has(e.key)){e.preventDefault();move(1);return}if(previousKeys.has(e.key)){e.preventDefault();move(-1);return}if(e.key==='Home')show(0);if(e.key==='End')show(slides.length-1);if(e.key.toLowerCase()==='r')show(index);if(e.key.toLowerCase()==='f')document.getElementById('full').click()});show(Math.max(0,(parseInt(location.hash.split('/')[1],10)||1)-1));
document.querySelectorAll('.library-link').forEach(link=>link.addEventListener('keydown',event=>{
  if(!link.closest('.lead-terms')||event.key==='Enter'||event.key===' ')event.stopPropagation();
}));
const copyTerms=stage.querySelector('.leadgen-copy');
copyTerms?.addEventListener('click',async()=>{
  try{
    await navigator.clipboard.writeText(copyTerms.dataset.leadgenUrl);
    copyTerms.textContent='복사 완료';
  }catch{
    const address=copyTerms.parentElement.querySelector('.library-url');
    const fullAddress=document.createElement('input');
    fullAddress.readOnly=true;
    fullAddress.value=copyTerms.dataset.leadgenUrl;
    fullAddress.className='library-url';
    fullAddress.setAttribute('aria-label','복사할 전체 주소');
    address.replaceWith(fullAddress);
    fullAddress.select();
    copyTerms.textContent='선택한 주소를 복사하세요';
    fullAddress.addEventListener('blur',()=>fullAddress.replaceWith(address),{once:true});
  }
});
