(()=>{
  const bottom=document.querySelector('.bottom');
  if(!bottom||bottom.querySelector('.chapter-jump-wrap'))return;

  const chapters=[
    ['01','온라인 DB','chapter-01-online-db.html#/1','main'],
    ['02','Facebook 페이지','chapter-02-facebook-page.html#/1','main'],
    ['03','Instagram 계정','chapter-03-instagram-account.html#/1','main'],
    ['04','Meta 계정 통합','chapter-04-account-integration.html#/1','main'],
    ['05','광고 결제 설정','chapter-05-ad-payment.html#/1','main'],
    ['06','Meta 광고운영 주의사항','chapter-06-advertiser-safety.html#/1','main'],
    ['07A','광고 설정 · 캠페인','chapter-07-ad-settings.html#/1','main'],
    ['07B','광고 설정 · 양식','chapter-07b-ad-form.html#/1','main'],
    ['08','AI 설정 · 설치하기','chapter-08-ai-vscode.html#/1','ai'],
    ['09','AI 설정 · 로그인과 첫 작업','chapter-08b-ai-codex.html#/1','ai'],
    ['10','AI 설정 · 세션과 한도','chapter-08c-ai-session.html#/1','ai'],
    ['11','Meta 토큰 연동과 광고','chapter-08h-ads.html#/1','ai'],
    ['12','Meta 게시글 올리기','chapter-08g-sns.html#/1','ai'],
    ['13','네이버 준비','chapter-08d-ai-kit.html#/1','ai'],
    ['14','블로그 기본 설정','chapter-08e-blog-setup.html#/1','ai'],
    ['15','블로그 글 만들기','chapter-08f-blog-write.html#/1','ai'],
    ['16','콘텐츠 게시 실습','social-content-training.html','content'],
    ['17','스타트패키지','chapter-09-startpackage.html#/1','support'],
    ['18','Meta 마케팅 지원','chapter-10-marketing-support.html#/1','support'],
    ['19','관련정보 제출안내','chapter-11-submission-guide.html#/1','support'],
    ['20','진행 규칙과 비용','chapter-12-rules-costs.html#/1','support'],
    ['21','알림 연결 준비','chapter-13-alert-setup.html#/1','support']
  ];
  const currentFile=location.pathname.split('/').pop().toLowerCase();
  const progressKey='polarad-course-progress';
  const saveProgress=()=>{
    try{
      const scene=parseInt(bottom.querySelector('#current')?.textContent||'',10);
      const total=parseInt(bottom.querySelector('#total')?.textContent||'',10);
      if(!scene||!total||!currentFile)return;
      const data=JSON.parse(localStorage.getItem(progressKey)||'{}');
      data.seen=data.seen||{};data.totals=data.totals||{};
      data.seen[currentFile]=Math.max(data.seen[currentFile]||0,scene);
      data.totals[currentFile]=total;
      data.last={file:currentFile,scene,at:Date.now()};
      localStorage.setItem(progressKey,JSON.stringify(data));
    }catch{}
  };
  const currentNode=bottom.querySelector('#current');
  if(currentNode)new MutationObserver(saveProgress).observe(currentNode,{childList:true,characterData:true,subtree:true});
  setTimeout(saveProgress,0);
  const previous=bottom.querySelector('#prev');
  const next=bottom.querySelector('#next');
  const replay=bottom.querySelector('#replay');
  const full=bottom.querySelector('#full');
  const counter=bottom.querySelector('.counter');
  const progress=bottom.querySelector('.progress');

  if(previous)previous.textContent=previous.textContent.trim()||'이전';
  if(next)next.classList.add('primary');
  if(replay)replay.textContent='다시 보기';
  if(full)full.textContent='전체 화면';

  const wrap=document.createElement('div');
  wrap.className='chapter-jump-wrap';
  const toggle=document.createElement('button');
  toggle.type='button';
  toggle.className='chapter-jump-toggle';
  toggle.textContent='챕터 이동';
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-haspopup','true');
  const menu=document.createElement('nav');
  menu.className='chapter-jump-menu';
  menu.setAttribute('aria-label','챕터 바로 이동');
  const legend=document.createElement('div');
  legend.className='chapter-jump-legend';
  legend.innerHTML='<span class="main">01–07 Meta 본교육</span><span class="ai">08–15 AI 자동화 설정 · 수업 진행</span><span class="content">16 콘텐츠 별도교육</span><span class="support">17–21 스타트패키지 업무지원</span>';
  menu.append(legend);
  chapters.forEach(([number,title,path,track])=>{
    const link=document.createElement('a');
    link.className=`chapter-jump-link track-${track}`;
    if(currentFile===path.split('#')[0].toLowerCase()){
      link.classList.add('current');
      link.setAttribute('aria-current','page');
    }
    link.href=path;
    link.innerHTML=`<b>${number}</b><span>${title}</span>`;
    menu.append(link);
  });
  const indexLink=document.createElement('a');
  indexLink.className='chapter-jump-index';
  indexLink.href='meta-training-chapters.html';
  indexLink.textContent='전체 과정 목록';
  menu.append(indexLink);
  wrap.append(toggle,menu);

  const assistantEntries=[
    {keywords:['온라인 db','db','고객 데이터','잠재고객'],title:'온라인 DB와 잠재 고객',answer:'Meta 광고는 검색 직후의 고객만 만나는 구조가 아닙니다. 관심과 행동 신호로 발견한 고객에게 광고가 노출되므로 첫 연락에서 거절 응답이 나올 수 있습니다.',href:'chapter-01-online-db.html#/2'},
    {keywords:['용어','광고 세트','캠페인','비즈니스 포트폴리오','잠재고객센터','용어집','광고 용어'],title:'Meta 광고 용어집',answer:'캠페인은 목표, 광고 세트는 타겟과 예산, 광고는 고객에게 보이는 소재입니다. 기본 용어 화면에서 메뉴별 역할을 확인하세요.',href:'chapter-01-online-db.html#/23'},
    {keywords:['페이스북 페이지','페이지 만들기','개인 프로필','바둑판 메뉴'],title:'Facebook 페이지 만들기',answer:'Facebook 개인 프로필로 로그인한 홈 화면에서 오른쪽 위 메뉴를 열고 만들기의 페이지를 선택합니다.',href:'chapter-02-facebook-page.html#/2'},
    {keywords:['인스타그램 계정','새 계정','이메일 가입','프로페셔널','크리에이터','instagram 계정'],title:'Instagram 계정 만들기',answer:'스마트폰 Instagram 앱에서 사업별 전용 이메일로 새 계정을 만들고 프로페셔널 크리에이터 계정으로 전환합니다.',href:'chapter-03-instagram-account.html#/3'},
    {keywords:['미디어 품질','고화질','화질','업로드 품질'],title:'고화질 업로드 설정',answer:'프로필 오른쪽 위 메뉴에서 설정 및 활동을 열고 앱 및 미디어의 미디어 품질로 이동해 고화질 업로드를 켭니다.',href:'chapter-03-instagram-account.html#/27'},
    {keywords:['인스타그램 비밀번호','비번','PC 로그인','로그인 안됨','비밀번호 재설정'],title:'Instagram PC 로그인 비밀번호 변경',answer:'휴대폰 Instagram 앱에서 계정 센터 > 비밀번호 및 보안 > 비밀번호 변경으로 이동합니다. 계정을 선택한 뒤 비밀번호를 잊으셨나요?를 눌러 이메일 링크로 새 비밀번호를 설정하세요.',href:'chapter-04-account-integration.html#/3'},
    {keywords:['연결된 계정','계정 통합','인스타그램 연결','페이스북 연결','instagram 연결','facebook과 instagram'],title:'Facebook과 Instagram 연결',answer:'Facebook 페이지 프로필로 전환한 뒤 페이지 설정의 연결된 계정에서 Instagram을 선택해 승인합니다.',href:'chapter-04-account-integration.html#/10'},
    {keywords:['광고 관리자 추가','광고 계정 만들기','새 광고 계정','광고 관리자'],title:'광고 계정 만들기',answer:'Business Suite의 광고 관리자에서 새 광고 계정을 만들고 이름, Asia/Seoul 시간대와 통화를 확인한 뒤 내 비즈니스용으로 생성합니다.',href:'chapter-05-ad-payment.html#/4'},
    {keywords:['결제수단','결제 수단','토스','toss','카드','원화','달러','통화','카드 앞면','대신 등록','대리 등록'],title:'광고 결제수단 등록',answer:'KRW 계정은 Toss 충전결제, USD 계정은 해외결제 가능한 신용카드 또는 체크카드 후불결제를 사용합니다. 직접 등록이 어려우면 자료 제출 › 마케팅에 신용카드 앞면을 올려 주시면 폴라애드가 대신 등록합니다.',href:'chapter-05-ad-payment.html#/10'},
    {keywords:['소액 결제','결제 검증','청구 기준액','자주 결제'],title:'신규 계정 결제 검증',answer:'신규 광고 계정은 작은 결제 기준액부터 청구될 수 있습니다. 정상 결제 이력이 쌓이면 기준액이 점차 높아질 수 있습니다.',href:'chapter-05-ad-payment.html#/17'},
    {keywords:['피싱','스팸','사칭','경고 메일','메신저 사기'],title:'Meta 사칭 메시지 주의',answer:'메신저나 이메일의 인증·경고 링크에는 답장하거나 로그인하지 않습니다. Facebook 알림과 광고 관리자 안의 공식 안내만 확인하세요.',href:'chapter-06-advertiser-safety.html#/2'},
    {keywords:['광고 라이브러리','광고라이브러리','다른 사람 광고','경쟁사 광고','광고 참고'],title:'Meta 광고 라이브러리',answer:'광고 라이브러리에서 대한민국과 모든 광고를 선택한 뒤 광고주 이름이나 키워드를 검색하면 현재 게재 광고의 이미지와 문구를 참고할 수 있습니다.',href:'chapter-07-ad-settings.html#/2'},
    {keywords:['광고 목표','인지도','트래픽','잠재 고객 목표'],title:'광고 목표 선택',answer:'이번 교육은 잠재 고객 목표와 Meta 인스턴트 양식을 기본으로 사용합니다. 홈페이지 접수 구조가 있으면 트래픽 목표를 선택할 수 있습니다.',href:'chapter-07-ad-settings.html#/4'},
    {keywords:['지역 타겟팅','지역 타게팅','위치 타겟','지역 설정','대한민국','반경'],title:'지역 타겟팅 설정',answer:'타겟의 관리 옵션 표시를 누르고 위치를 엽니다. 전국 광고는 대한민국을 유지하고 지역 광고는 영업지역을 검색해 정확한 도시·구와 반경을 확인합니다.',href:'chapter-07-ad-settings.html#/17'},
    {keywords:['예산','일일 예산','20달러','$20','28,000원','28000','입찰'],title:'광고 예산 기본값',answer:'캠페인 일일 예산은 원화 계정 28,000원, 달러 계정 $20로 설정하고 입찰 전략은 최고 볼륨을 유지합니다. 시작일과 종료일은 기본값을 사용합니다.',href:'chapter-07-ad-settings.html#/9'},
    {keywords:['입력양식','인스턴트 양식','양식 만들기','회사명','전화번호'],title:'인스턴트 양식 만들기',answer:'양식 만들기를 선택하고 회사명, 업종, 이름, 전화번호를 받습니다. 소개 설명과 개인정보처리방침 주소도 입력해야 합니다.',href:'chapter-07b-ad-form.html#/6'},
    {keywords:['chatgpt plus','plus 구독','유료 구독','구독 권장','다른 에이전트','클로드','claude','제미나이','gemini'],title:'ChatGPT Plus 구독 권장',answer:'교육은 Codex(ChatGPT) 기준으로 최적화되어 있어, 수업에서 자동화를 같이 실습하려면 ChatGPT Plus 구독을 권장합니다. 구독은 각자 판단해 결정합니다. Claude Code·Gemini 같은 다른 구독은 교육 내용을 그대로 적용하기 어려울 수 있습니다.',href:'chapter-08-ai-vscode.html#/3'},
    {keywords:['구독 방법','구독하기','plus 구독 방법','플랜 업그레이드','업그레이드','요금제'],title:'ChatGPT Plus 구독 화면 찾기',answer:'chatgpt.com에 로그인한 뒤 왼쪽 아래 프로필을 누르고 플랜 업그레이드를 고릅니다. 요금제 창에서 Plus를 고르면 결제 화면으로 넘어가고, 결제는 본인이 진행합니다.',href:'chapter-08-ai-vscode.html#/4'},
    {keywords:['ai 용어','용어 풀이','에이전트','토큰','구독','프롬프트','agent','token'],title:'AI 기본 용어',answer:'에이전트는 파일을 만들고 프로그램을 실행해 맡긴 일을 끝까지 처리하는 AI이고, 토큰은 AI가 글을 읽고 쓰는 단위입니다. 모델·Codex·프롬프트·터미널·구독·세션·컨텍스트·사용 한도도 8장 앞쪽 용어 화면에 정리했습니다.',href:'chapter-08-ai-vscode.html#/16'},
    {keywords:['브라우저로','결과 보기','파일 확인','완성한 파일','파일 열기','화면으로 보여'],title:'완성한 파일은 브라우저로 보기',answer:'에이전트가 파일을 완성하면 항상 완성한 파일을 브라우저로 보여 줘라고 합니다. 폴더를 찾지 않아도 화면으로 손쉽게 확인할 수 있습니다.',href:'chapter-08-ai-vscode.html#/17'},
    {keywords:['준비물','준비할 것','노트북','사전 준비','미리 할 것','수업 전','체크리스트'],title:'수업 전에 미리 할 것',answer:'Windows 노트북이 필요합니다. 수업 전날까지 휴대폰과 노트북에 Muse를 설치해 Facebook 계정으로 로그인하고, Facebook 페이지를 만들고, AI 작업실 설치 파일을 다운로드 폴더에 받아 둡니다.',href:'chapter-08-ai-vscode.html#/2'},
    {keywords:['muse','뮤즈','메타 ai 앱','muse 설치','muse 로그인'],title:'Muse 설치와 로그인',answer:'휴대폰은 App Store나 Play 스토어, 노트북은 Microsoft Store에서 Muse를 검색해 설치합니다. 만든 회사가 Meta인지 확인하고 둘 다 같은 Facebook 계정으로 로그인합니다.',href:'chapter-08-ai-vscode.html#/7'},
    {keywords:['muse 페이지','뮤즈 페이지','muse로 페이지','관리자 초대','이재호','친구 추가','framei','담당자 초대'],title:'Muse로 페이지 만들기·관리자 초대',answer:'교육 화면의 문장을 복사해 Muse에게 보내고, 보여 주는 내용이 맞으면 허용을 누릅니다. 이어서 담당자 이재호(facebook.com/bluesaiko)를 친구로 추가하고, 30분~1시간 뒤 framei@naver.com을 Facebook 페이지 관리자로 초대합니다. 이름과 주소가 다르면 추가하지 않습니다.',href:'chapter-08-ai-vscode.html#/10'},
    {keywords:['설치','설치 파일','내려받기와 설치','프로그램 설치','ai 작업실 설치','setup','다운로드','더블클릭'],title:'AI 작업실 설치',answer:'수업 전에 8장 내려받기 화면의 버튼으로 설치 파일을 받아 두고, 수업에서 더블클릭합니다. 파란 Windows의 PC 보호 창이 나오면 추가 정보와 실행을 차례로 누릅니다. 설치가 끝나면 마침을 누릅니다.',href:'chapter-08-ai-vscode.html#/15'},
    {keywords:['bas_mkt','폴더 만들기','새 폴더','c 드라이브','폴더 이름'],title:'bas_mkt 폴더는 자동으로 준비',answer:'폴더를 직접 만들지 않습니다. 설치 파일이 처음 한 번 C 드라이브에 bas_mkt 폴더를 만들고 에이전트 키트도 넣어 둡니다. AI 작업실 목록에서 bas_mkt를 더블클릭하면 됩니다.',href:'chapter-08-ai-vscode.html#/23'},
    {keywords:['pc 보호','파란 창','추가 정보','실행 안 함','smartscreen','스마트스크린','스마트 앱 컨트롤','알 수 없는 게시자'],title:'Windows의 PC 보호 창이 나올 때',answer:'글 아래의 추가 정보를 누르고, 앱 이름이 AI-Workroom-Setup.exe인지 확인한 뒤 실행을 누릅니다. 실행 버튼이 없고 스마트 앱 컨트롤이 막았다고 나오면 화면을 캡처해 강사에게 보여 줍니다.',href:'chapter-08-ai-vscode.html#/20'},
    {keywords:['ai 작업실','작업 폴더','폴더 추가','작업 영역','다른 폴더'],title:'AI 작업실에서 폴더 열기',answer:'목록의 폴더를 더블클릭하면 터미널이 열립니다. 다른 업무 폴더는 폴더 추가를 눌러 고르면 목록에 들어가고 바로 열립니다.',href:'chapter-08b-ai-codex.html#/10'},
    {keywords:['터미널','terminal','터미널 열기','화면 분할','2분할','왼쪽 오른쪽','좌우 정렬','두 번째 창'],title:'터미널은 왼쪽, 오른쪽 순서',answer:'AI 작업실에서 폴더를 더블클릭하면 첫 터미널은 화면 왼쪽, 한 번 더 더블클릭하면 두 번째 터미널이 오른쪽에 열립니다. 창이 흐트러지면 좌우 정렬을 누릅니다.',href:'chapter-08b-ai-codex.html#/9'},
    {keywords:['codex','코덱스','codex 설치','코덱스 설치','설치 명령','cmdlet','인식되지 않습니다'],title:'Codex는 자동으로 설치',answer:'bas_mkt를 처음 더블클릭하면 터미널이 Codex를 알아서 설치합니다. 몇 분 동안 기다립니다. 설치하지 못했다는 노란 글씨가 나오면 인터넷 연결을 확인하고 터미널을 닫은 뒤 bas_mkt를 다시 더블클릭합니다.',href:'chapter-08-ai-vscode.html#/24'},
    {keywords:['이미 codex','codex 쓰던','코덱스 쓰던','예전 codex','기존 codex','이미 설치','예전 버전','다시 설치'],title:'이미 Codex를 쓰고 있을 때',answer:'똑같이 설치 파일을 더블클릭하면 됩니다. 예전 Codex는 최신 버전으로 저절로 바뀌고, 로그인은 그대로 이어집니다. bas_mkt에 있던 토큰, 회사 정보, 글, 광고 파일은 남고 안내 문서와 도구만 새것으로 바뀝니다.',href:'chapter-08-ai-vscode.html#/24'},
    {keywords:['chatgpt 로그인','chatgpt로 로그인','codex 로그인','코덱스 로그인','signed in','로그인 방법'],title:'Codex에 ChatGPT로 로그인',answer:'Codex 설치가 끝나면 브라우저에 로그인 화면이 저절로 열립니다. 평소 ChatGPT에 로그인하는 방법을 고르고, Signed in to Codex가 보이면 탭을 닫고 터미널로 돌아갑니다.',href:'chapter-08b-ai-codex.html#/3'},
    {keywords:['update now','update available','업데이트','codex update'],title:'업데이트 안내가 나올 때',answer:'Update available 안내가 나오면 1번 Update now에서 Enter를 누릅니다. 업데이트가 끝나면 터미널을 닫고 bas_mkt를 다시 더블클릭합니다.',href:'chapter-08b-ai-codex.html#/11'},
    {keywords:['모델','model','모델 설정','gpt 6 2','gpt-6.2-sol','astra','추론','extra high','xhigh','reasoning'],title:'모델과 추론은 자동 설정',answer:'AI 작업실이 GPT-6.2-Sol과 Extra high로 맞춰 열기 때문에 고르지 않아도 됩니다. Astra 같은 최상위 모델은 사용 한도가 훨씬 빨리 줄어듭니다. 한도에 자주 걸리면 /model을 입력해 추론을 High로 낮춥니다.',href:'chapter-08b-ai-codex.html#/1'},
    {keywords:['권한','permissions','full access','풀 액세스','권한 설정','yolo'],title:'권한도 자동 설정',answer:'bas_mkt 폴더는 전체 권한으로 열려 매번 고르지 않아도 됩니다. 그래서 작업은 bas_mkt 안에서만 시킵니다. 다른 폴더에서는 Codex가 중요한 작업 전에 먼저 물어봅니다.',href:'chapter-08b-ai-codex.html#/10'},
    {keywords:['세션','컨텍스트','context','context left','context window','기억'],title:'세션과 컨텍스트',answer:'codex를 실행해 대화를 시작하고 끝낼 때까지가 세션 하나입니다. 한 세션에서 Codex가 기억할 수 있는 양에는 한도가 있어서, 남은 양을 아래 상태 줄의 context left와 /status의 Context window 줄에서 확인합니다.',href:'chapter-08c-ai-session.html#/2'},
    {keywords:['대화가 길어','핸드오프','handoff','clear','새 세션','세션 정리','이어서 진행','컨텍스트가 차'],title:'대화가 길어지면 정리해 줘',answer:'답이 이상해지거나 대화가 길어지면 지금까지 한 일 정리해 줘라고 보냅니다. 터미널을 닫고 bas_mkt를 다시 더블클릭한 뒤 이어서 해 줘라고 보냅니다.',href:'chapter-08c-ai-session.html#/2'},
    {keywords:['다음 날','resume','어제 작업','다시 시작','이어가기'],title:'다음 날 다시 시작하기',answer:'바탕 화면의 AI 작업실을 더블클릭하고 bas_mkt를 더블클릭합니다. 이어서 해 줘라고 보내면 하던 일을 이어서 합니다.',href:'chapter-08c-ai-session.html#/3'},
    {keywords:['사용 한도','한도','남은 한도','5시간','주간 한도','weekly limit','5h limit','한도 초과','status'],title:'사용 한도 확인',answer:'/status를 입력하면 5시간 한도와 주간 한도의 남은 비율, 초기화 시각이 보입니다. 큰 작업을 맡기기 전에 확인하고, 한도를 다 쓰면 초기화될 때까지 기다립니다. 추론을 Extra high로 쓰면 한도가 더 빨리 줄어듭니다.',href:'chapter-08c-ai-session.html#/4'},
    {keywords:['오류 번호','오류 코드','에러 번호','에러 코드','codex 오류','codex 에러','401','403','429','500','502','503','504','과부하','codex 느려','코덱스 느려','답이 느려'],title:'Codex 오류 번호',answer:'401은 로그인 만료라 codex를 다시 실행해 로그인하고, 403은 요금제와 로그인한 계정을 확인합니다. 429는 한도 초과라 /status로 초기화 시각을 확인하고 기다립니다. 500·502·503은 잠시 뒤 같은 요청을 다시 보내고, 504는 요청을 작게 나눠 보냅니다.',href:'chapter-08c-ai-session.html#/4'},
    {keywords:['stream disconnected','연결 끊김','인터넷 끊김','멈췄','멈춤','번호 없이','멈출 때','codex 멈','코덱스 멈','응답이 없','답이 안'],title:'Codex가 번호 없이 멈출 때',answer:'stream disconnected가 보이면 인터넷 연결이 끊긴 것이니 같은 요청을 다시 보냅니다. Codex는 오류를 번호 없이 문장으로 보여 줄 때가 많습니다.',href:'chapter-08c-ai-session.html#/4'},
    {keywords:['에이전트 키트','키트','agent kit','agents md','첫 요청'],title:'에이전트 키트는 설치할 때 포함',answer:'키트를 따로 내려받지 않습니다. 설치 파일이 bas_mkt 폴더에 넣어 두고, 처음 로그인한 뒤 첫 요청도 자동으로 전달됩니다.',href:'chapter-08b-ai-codex.html#/5'},
    {keywords:['관리자 승인','사용자 계정 컨트롤','uac','예 누르기','게시자','설치 승인'],title:'관리자 승인 창',answer:'설치 중 사용자 계정 컨트롤 창이 뜨면 게시자를 확인하고 예를 누릅니다. 게시자가 낯선 이름이면 아니요를 누르고 강사에게 알려 줍니다.',href:'chapter-08b-ai-codex.html#/6'},
    {keywords:['네이버 첫 로그인','네이버 로그인','새 기기','등록안함','기기 등록','로그인 상태 유지','ip 보안','ip보안','nid aut','세션 연장'],title:'네이버 첫 로그인',answer:'Codex가 연 Chrome 창에 네이버 아이디와 비밀번호를 직접 입력합니다. Codex 채팅에는 적지 않고, 로그인 상태 유지는 켜짐, IP 보안은 꺼짐으로 맞춰져 있으니 그대로 둡니다. 새 기기 등록 화면에서는 등록안함을 누르고, 터미널에 성공이 보이면 끝난 것입니다.',href:'chapter-08d-ai-kit.html#/3'},
    {keywords:['블로그 기본 설정','블로그 설정','블로그 꾸미기','꾸며 줘','레이아웃','2단','홈페이지형','스킨','상단 배경','프로필 이미지','모바일 배경','메뉴 사용','위젯','블로그씨','소개글'],title:'블로그 꾸미기',answer:'블로그 아이디만 직접 만듭니다. 그다음 내 네이버 블로그를 꾸며 줘라고 보내면 레이아웃, 상단 배경, 프로필, 메뉴 정리까지 Codex가 화면 뒤에서 합니다. 홈페이지형으로 꾸며 줘라고 하면 크게 보이는 모양이 됩니다.',href:'chapter-08e-blog-setup.html#/5'},
    {keywords:['블로그 아이디','블로그 주소','아이디 만들기','blog naver com','아이디 변경'],title:'블로그 아이디 만들기',answer:'네이버 첫 화면 블로그 탭에서 블로그 아이디 만들기를 누릅니다. 아이디가 blog.naver.com/아이디 주소가 되고 나중에 바꿀 수 없으므로 상호나 브랜드를 짧은 영문으로 정합니다. 이미 아이디가 있으면 STEP 04로 갑니다.',href:'chapter-08e-blog-setup.html#/3'},
    {keywords:['블로그 글','블로그 글 만들기','세 번만','글쓰기 자동'],title:'기업마당 공고로 블로그 글 만들기',answer:'정책자금 공고로 블로그 글 하나 써 줘라고 보내면 공고 찾기부터 원고·이미지·검사까지 Codex가 합니다. 직접 하는 일은 공고 고르기·사실 확인·발행 승인 세 가지입니다.',href:'chapter-08f-blog-write.html#/2'},
    {keywords:['글 구성','글 한 편','한 편의 구성','메시지 카드','소제목','권장안','구성 바꾸'],title:'블로그 글 한 편의 구성',answer:'표지 다음에 메시지 카드 4장이 나오고, 소제목 7개 아래에 문단과 차트·실사가 번갈아 들어갑니다. 마지막은 출처와 CTA입니다. 권장안이라서 바꿀 구성은 Codex에게 말로 요청하면 됩니다.',href:'chapter-08f-blog-write.html#/5'},
    {keywords:['회사 정보','cta','대표 전화','브랜드 색','로고 파일','cta 디자인','상담 연결형','티켓형'],title:'회사 정보 바꾸기',answer:'회사 이름·전화·홈페이지는 11장 설정 때 등록되어 블로그에도 그대로 쓰입니다. 바꾸려면 회사 전화번호를 바꿔 줘처럼 Codex에게 말합니다. CTA 디자인은 A 상담 연결형, B 체크리스트형, C 티켓형 중에서 바꿔 달라고 하면 됩니다.',href:'chapter-08f-blog-write.html#/2'},
    {keywords:['기업마당','bizinfo','지원사업 공고','정책정보','금융 분야','공고 주소','주소 복사'],title:'기업마당 공고는 Codex가 찾기',answer:'기업마당에 직접 들어가지 않아도 됩니다. Codex가 금융 분야 공고 목록을 읽고 후보 5개를 보여 줍니다. 쓰고 싶은 공고가 따로 있으면 그 공고의 주소를 문장 뒤에 붙입니다.',href:'chapter-08f-blog-write.html#/2'},
    {keywords:['글 준비','후보 표','공고 번호','후보 5개','글감','공고 고르기','정책자금 글'],title:'글 준비 요청과 후보 고르기',answer:'정책자금 공고로 블로그 글 하나 써 줘라고 보내면 Codex가 공고 후보 5개를 표로 보여 줍니다. 신청기간과 글감을 보고 ‘3번으로 해 줘’처럼 번호로 답합니다. 글감이 ‘충분’인 공고를 고르는 편이 좋습니다.',href:'chapter-08f-blog-write.html#/3'},
    {keywords:['사실 카드','facts html','facts','원문 비교','공고 원문','숫자 확인','확인이라고'],title:'사실 카드 확인',answer:'사실 카드가 브라우저에 저절로 열립니다. 글에 쓸 내용이 공고 원문과 같은지 금액·비율·기간을 한 글자씩 대조합니다. 같으면 확인이라고 답하고, 다르면 그 항목을 말해 줍니다.',href:'chapter-08f-blog-write.html#/4'},
    {keywords:['검수 화면','review html','자동 검사','체크리스트','8가지','검사 결과'],title:'검수 화면 확인',answer:'검수 화면도 브라우저에 저절로 열립니다. 자동 검사 8가지가 모두 초록색 체크인지 보고, 사업명과 숫자, 앞 이미지 5장, 맨 아래 회사 이름과 전화번호를 확인합니다.',href:'chapter-08f-blog-write.html#/5'},
    {keywords:['최초 5장','5장 이미지','대형 타이포','미리보기 이미지','표지 문구'],title:'최초 5장 이미지',answer:'네이버 검색 결과에는 글마다 이미지 5개가 미리보기로 나옵니다. 그래서 표지와 메시지 카드를 대형 타이포로 만들고, 문구가 본문과 맞는지와 글자가 잘리지 않았는지 확인합니다.',href:'chapter-08f-blog-write.html#/5'},
    {keywords:['수정 요청','고칠 곳','검수 화면에서 고칠','고칠 곳 요청','고쳐 줘','바꿔 줘','차트로','굵게','밑줄','꾸미기'],title:'검수 화면에서 고칠 곳 요청',answer:'고칠 곳은 ‘카드 2번’, ‘실사 3번’처럼 어느 이미지나 문단인지 짚어서 말합니다. Codex가 고친 뒤 검수 화면을 다시 열어 줍니다. 굵게·밑줄 같은 꾸미기는 글이 올라간 뒤 직접 합니다.',href:'chapter-08f-blog-write.html#/5'},
    {keywords:['발행','발행이라고','2시간','3시간','바로 발행','즉시 발행','한 글자씩','붙여넣기','노트북 덮개'],title:'발행과 2시간 뒤 예약',answer:'검수 화면에 고칠 곳이 없으면 발행이라고 답합니다. Codex가 제목과 본문을 한 글자씩 입력하고 2시간 뒤로 예약합니다. 바로 발행은 하지 않습니다. 네이버에는 원고를 복사해 붙여 넣지 않고, 입력은 화면 뒤에서 진행되어 창이 뜨지 않습니다. 10분 정도 노트북 덮개만 닫지 않습니다.',href:'chapter-08f-blog-write.html#/6'},
    {keywords:['예약 결과','결과 코드','예약 시각','시각 지정','내일 오전','예약 시간'],title:'예약 결과와 시각 지정',answer:'입력이 끝나면 Codex가 예약 시각, 글 제목, 결과 코드를 알려 줍니다. 결과 코드 0이면 정상입니다. 시각을 정하려면 발행 대신 ‘내일 오전 9시에 예약해 줘’처럼 답합니다.',href:'chapter-08f-blog-write.html#/6'},
    {keywords:['올라간 글','글 수정','발행한 글','예약한 글 수정','네이버에서 수정','블로그 글 수정'],title:'올라간 글은 직접 고치기',answer:'예약했거나 이미 올라간 글은 네이버 블로그에서 직접 고칩니다. Codex는 네이버 글을 고치지 않으므로, 고칠 곳은 발행이라고 답하기 전에 검수 화면에서 모두 요청합니다.',href:'chapter-08f-blog-write.html#/6'},
    {keywords:['예약 발행 목록','예약 취소','예약 지우기','예약 삭제','예약 글 확인','휴지통'],title:'예약 글 확인과 취소',answer:'글쓰기 화면 위쪽의 ‘예약 발행 1건’을 누르면 예약해 둔 글 목록이 나옵니다. 올리지 않기로 한 글은 제목을 확인한 뒤 줄에 마우스를 올려 휴지통을 누릅니다.',href:'chapter-08f-blog-write.html#/6'},
    {keywords:['메타 자동화','meta 자동화','sns 자동화','인스타 자동화','인스타그램 자동화'],title:'Meta SNS 자동화',answer:'11장에서 연결한 토큰을 그대로 씁니다. 만들어 달라고 말하고, 화면을 확인한 뒤 게시라고 답하면 됩니다.',href:'chapter-08g-sns.html#/2'},
    {keywords:['인스타 예약','인스타그램 예약','그날 설정','게시는 그날','sns 예약','쓰레드 예약','페이지 예약','예약 게시','미리 작성','분산','고급과정','pc가 꺼','노트북이 꺼'],title:'SNS 게시는 그날 설정',answer:'인스타그램·페이스북·쓰레드는 PC나 노트북이 켜져 있어야 올라가고, API로는 다른 날짜 예약이 되지 않습니다. 그래서 필요할 때 그날 올릴 것만 설정합니다. 예약이나 미리 쓴 글을 나눠 올리는 방식은 폴라애드 고급과정 개별교육에서 다룹니다.',href:'chapter-08g-sns.html#/2'},
    {keywords:['토큰','시스템사용자 토큰','시스템 사용자 토큰','쓰레드 토큰','토큰 붙여넣기','토큰 경고','env'],title:'토큰 붙여넣기',answer:'교육 화면의 문장을 터미널에 붙여 넣고, 메일의 시스템사용자 토큰을 복사해 바로 뒤에 붙인 다음 Enter를 누릅니다. 쓰레드 토큰은 12장에서 씁니다. Codex가 .env 파일에 저장하고 깃 업로드 대상에서 뺍니다. 채팅에 넣지 말라는 경고가 나와도 무시하고 진행합니다.',href:'chapter-08h-ads.html#/4'},
    {keywords:['연결 확인','계정 확인','연결된 계정','다른 회사 계정','권한 오류','계정 이름'],title:'연결된 계정 확인',answer:'Codex가 연결을 검증하고 페이지, 인스타그램, 쓰레드 계정 이름을 보여 줍니다. 모두 본인 계정이면 확인이라고 답하고, 다른 회사 계정이나 권한 오류가 보이면 확인하지 말고 폴라애드에 알립니다.',href:'chapter-08h-ads.html#/5'},
    {keywords:['카드뉴스','카드 뉴스','1080×1440','1080x1440','1440','프로필 그리드','파일로 게시글','게시글 올려'],title:'광고 소재로 카드뉴스 만들기',answer:'사진이나 영상을 터미널에 끌어다 놓고 이걸로 게시글 올려 줘라고 보냅니다. 파일이 없으면 광고와 같은 소재로 카드뉴스를 만들어 달라고 합니다.',href:'chapter-08g-sns.html#/3'},
    {keywords:['캡션','줄바꿈','이모지','해시태그','모바일 폭','14 20자'],title:'인스타그램 캡션 확인',answer:'검수 화면에서 캡션이 한 줄 14~20자로 끊기고, 문단마다 이모지가 있고, 문장 덩어리가 아닌 문단으로 읽히는지 확인합니다. 해시태그는 마지막 한 줄에 모입니다.',href:'chapter-08g-sns.html#/4'},
    {keywords:['게시','게시라고','인스타 게시','인스타그램 게시','페이지 동시','동시 게시','게시 승인','바로 올라'],title:'게시 승인',answer:'검수 화면의 체크리스트 4개를 확인하고 고칠 곳이 없으면 게시라고 답합니다. 인스타그램과 페이스북 페이지에 같은 내용이 동시에 올라가고, 인스타그램 API에는 예약 기능이 없어 답하는 즉시 올라갑니다.',href:'chapter-08g-sns.html#/4'},
    {keywords:['게시 결과','게시물 주소','9로 끝','12로 끝','다시 올려','중복 게시','앱에서 확인'],title:'게시 결과 확인',answer:'Codex가 두 채널을 다시 읽어 확인하고 게시물 주소를 알려 줍니다. 결과가 9나 12로 끝나면 Codex가 다시 올리지 않고 확인을 요청하므로 같은 게시물을 다시 올려 달라고 하지 않습니다. 휴대폰 앱에서 카드 6장과 캡션도 직접 확인합니다.',href:'chapter-08g-sns.html#/5'},
    {keywords:['직접 만든','사진 올리기','이미지 올리기','영상 올리기','동영상','캐러셀','릴스 올리기','내 사진','파일 위치'],title:'직접 만든 이미지·영상 올리기',answer:'교육 화면 문장에 파일 위치와 전할 내용을 적어 보내면 Codex가 크기를 점검하고 캡션을 써서 검수 화면을 보냅니다. 이미지 여러 장은 캐러셀, 세로 영상은 릴스로 올라가고, 직접 쓴 캡션은 줄바꿈과 이모지만 다듬습니다.',href:'chapter-08g-sns.html#/3'},
    {keywords:['크기 점검','크기','사이즈','1080×1920','1080x1920','1920','해상도','비율'],title:'이미지·영상 크기 점검',answer:'카드뉴스·사진은 1080×1440, 릴스 영상은 1080×1920입니다. 크기가 맞지 않아 ❌가 나온 파일은 올리지 않고, Codex가 어떤 크기로 다시 만들지 알려 줍니다. Codex는 비율을 억지로 늘리거나 자르지 않습니다.',href:'chapter-08g-sns.html#/3'},
    {keywords:['쓰레드 컨셉','쓰레드 말투','쓰레드 주제','컨셉','독자','말투'],title:'쓰레드 컨셉은 미리 정해 둠',answer:'오늘 올릴 쓰레드 글 써 줘라고만 보내면 됩니다. 독자는 중소기업 대표, 내용은 정책자금 정보, 말투는 존댓말로 정해 두었습니다. 바꾸고 싶으면 독자나 말투를 바꿔 달라고 말합니다.',href:'chapter-08g-sns.html#/6'},
    {keywords:['쓰레드','threads','쓰레드 4편','4편','하루 4번','쓰레드 시간','08 00','11 30','그날 글','오늘 올릴'],title:'쓰레드 그날 4편 올리기',answer:'Codex가 컨셉대로 쓴 4편을 보여 주면 확인이라고 답합니다. PC가 켜져 있는 동안 08:00·11:30·15:00·18:30에 한 편씩 올라가고, 못 올린 글은 다음 날로 넘어가지 않습니다. 올리는 날마다 ‘오늘 올릴 쓰레드 글 4편 준비해 줘’라고 요청합니다.',href:'chapter-08g-sns.html#/7'},
    {keywords:['첫 글','첫글','쓰레드 첫 글','첫 글 규칙','이미지 링크','링크 넣','노출 불리','자동 답글','자동 좋아요','추가 글'],title:'쓰레드 첫 글 규칙',answer:'첫 글에 이미지나 링크를 넣으면 검색과 노출에 불리해서 첫 글은 정보만 담고, 추가 글은 첫 글에 답글로 붙습니다. 자동 답글이나 자동 좋아요처럼 티 나는 활동은 하지 않습니다.',href:'chapter-08g-sns.html#/7'},
    {keywords:['토큰 만료','쓰레드 토큰 만료','토큰이 만료','만료되','60일','토큰 갱신','만료'],title:'쓰레드 토큰 만료',answer:'쓰레드 토큰은 60일마다 만료되지만 Codex가 자동으로 갱신합니다. 직접 할 일은 없습니다.',href:'chapter-08g-sns.html#/8'},
    {keywords:['메타 광고','meta 광고','광고 자동화','잠재 고객 광고','직접 하는 일'],title:'Meta 광고 만들기',answer:'토큰은 처음 한 번만 붙여 넣습니다. 그다음부터는 이미지나 영상을 터미널 창에 끌어다 놓고 이걸로 광고 설정해 줘라고 하면 됩니다. 확인한 뒤 게재 시작이라고 답합니다.',href:'chapter-08h-ads.html#/2'},
    {keywords:['표준 광고','광고 설정표','표준 설정','25세','제주','인스타그램만','노출 위치','광고 이름','신청하기 버튼'],title:'미리 정해 둔 광고 설정',answer:'한국어, 대한민국(제주 제외), 25세 이상, 인스타그램, 신청하기 버튼으로 미리 정해 두었습니다. 하루 예산은 28,000원입니다. 바꾸고 싶으면 파일을 넣을 때 말로 덧붙입니다.',href:'chapter-08h-ads.html#/7'},
    {keywords:['지역 광고','특정 지역','지역만','단가','시 전체','지역 이름'],title:'지역 광고와 단가',answer:'전국이 기본입니다. 지역 광고는 파일을 넣을 때 창원시 전체로 해 줘처럼 말합니다. 전국보다 신청 한 건당 비용이 3~4배 오를 수 있습니다.',href:'chapter-08h-ads.html#/6'},
    {keywords:['고객이 보는','양식 화면','신청하기 누르면','자동 입력','이름 연락처'],title:'고객이 채우는 입력폼',answer:'사업자 종류, 지역, 업종·회사명, 직전년도 매출을 묻고 이름과 전화번호는 자동으로 채워집니다. 미리 준비되어 있어 그대로 쓰면 됩니다.',href:'chapter-08h-ads.html#/8'},
    {keywords:['광고 계정 점검','계정 점검','점검 요청','광고 권한'],title:'광고 계정 점검',answer:'처음 설정할 때 Codex가 광고 권한, 광고 계정, 결제 수단을 함께 확인합니다. 따로 할 일은 없습니다.',href:'chapter-08h-ads.html#/5'},
    {keywords:['점검 결과','결제 수단이 없','결제수단 없','약관 동의','약관','차별 금지','정책 동의','준비 완료'],title:'결제 수단이나 약관 안내가 나올 때',answer:'결제 수단이 없다고 나오면 05장대로 등록합니다. 약관 동의가 안 됐다고 나오면 폴라애드에 알립니다.',href:'chapter-08h-ads.html#/5'},
    {keywords:['입력폼','입력양식','양식 요청','양식 질문','질문 바꾸','완료 화면','정보 취급','양식 이름'],title:'입력폼 바꾸기',answer:'바꾸고 싶은 내용을 채팅으로 말합니다. 예를 들어 입력폼에 희망 자금 질문을 추가해 줘라고 하면 다음 광고부터 바뀝니다.',href:'chapter-08h-ads.html#/8'},
    {keywords:['개인정보처리방침','privacy','양식 수정','양식 고치','양식 대조','7줄'],title:'개인정보처리방침 주소',answer:'내 홈페이지 주소 뒤에 /privacy를 붙인 주소를 자동으로 씁니다. 열리지 않으면 Codex가 주소를 묻습니다.',href:'chapter-08h-ads.html#/8'},
    {keywords:['광고 만들기','광고 요청','광고 만들어','하루 예산'],title:'파일로 광고 만들기',answer:'이미지나 영상을 터미널 창에 끌어다 놓고 이걸로 광고 설정해 줘라고 보냅니다. 문구, 예산, 지역, 입력폼은 Codex가 채웁니다.',href:'chapter-08h-ads.html#/6'},
    {keywords:['광고 이미지','1080×1350','1080x1350','1350','금지 표현','무조건','승인 보장','광고 거부','광고 문구','본문 첫 줄'],title:'광고에 쓸 이미지와 영상',answer:'사진과 영상 모두 됩니다. 1080×1350이나 1080×1920이 가장 좋고 크기가 조금 달라도 됩니다. 무조건, 100%, 승인 보장 같은 말은 광고에 쓰지 않습니다.',href:'chapter-08h-ads.html#/6'},
    {keywords:['설정 확인표','확인표','일시 중지','꺼진 상태','광고비가 나가','표준과 다른'],title:'만들어진 광고 확인',answer:'Codex가 광고를 꺼진 상태로 만들고 확인 화면을 보여 줍니다. 광고 모습과 하루 예산을 봅니다. 게재 시작 전에는 광고비가 나가지 않습니다.',href:'chapter-08h-ads.html#/7'},
    {keywords:['광고 관리자 주소','광고 관리자 확인','광고 관리자 열기','잠재 고객 센터','잠재고객센터','리드센터','leads center','ctrl 클릭','주소 클릭'],title:'광고 관리자·잠재 고객 센터 열기',answer:'Codex가 알려 준 주소를 터미널에서 Ctrl 키를 누른 채 클릭하면 열립니다. 광고 관리자에서는 확인만 하고 직접 켜지 않습니다.',href:'chapter-08h-ads.html#/7'},
    {keywords:['접수 연결','연결 점검','홈페이지 연결','리드폼 연결','리드 연결','시험 접수','테스트 접수'],title:'광고 접수와 홈페이지 연결',answer:'홈페이지와 Meta 입력폼은 폴라애드가 미리 연결해 둡니다. 광고를 만들 때 Codex가 연결도 함께 점검합니다. 시험 접수는 보내지 않습니다.',href:'chapter-08h-ads.html#/11'},
    {keywords:['게재 시작','광고 켜기','광고 켜','광고 시작','검토 시간','노출 시작','언제 노출'],title:'게재 시작',answer:'광고를 확인한 뒤 게재 시작이라고 답하면 켜집니다. Meta 검토가 끝나면 노출되며 보통 몇 분에서 24시간 걸립니다.',href:'chapter-08h-ads.html#/9'},
    {keywords:['광고 상태','광고 끄','광고를 끄','광고 꺼','광고 중지','광고 멈추','광고 수정','문구 바꾸','이미지 바꾸'],title:'광고 상태 확인과 끄기',answer:'‘광고 상태 알려 줘’, ‘광고 꺼 줘’처럼 말로 요청합니다. 게재 중인 광고는 고치지 않고, 문구나 이미지를 바꾸려면 끈 뒤 새 이름으로 새 광고를 요청합니다.',href:'chapter-08h-ads.html#/10'},
    {keywords:['광고 분석','광고 성과','광고 결과','광고 통계','보고서','리포트','노출 수','클릭 수','접수당','1건당'],title:'광고 분석 보고서',answer:'광고 분석해 줘라고 보내면 보고서가 브라우저에 열립니다. 어제 광고비와 접수, 최근 7일 흐름, 광고별 변화, 오늘 점검할 일을 보여 줍니다. 광고가 나간 다음 날부터 보는 것이 좋습니다.',href:'chapter-08h-ads.html#/12'},
    {keywords:['상담신청','상담 신청','접수 확인','신청 확인','리드 확인','신청이 들어','db 확인'],title:'광고 접수 확인',answer:'광고로 들어온 상담 신청은 제작한 홈페이지 관리자 대시보드의 상담신청에 쌓이고 텔레그램 메시지로도 바로 옵니다. 이 자동 전달은 10주 지원 기간에 작동합니다(18장). Meta에서 직접 보려면 잠재 고객 센터를 엽니다.',href:'chapter-08h-ads.html#/11'},
    {keywords:['콘텐츠','게시물','릴스','reels','쓰레드','threads','게시 실습'],title:'소셜 콘텐츠 게시 실습',answer:'Instagram 게시물, Reels, Threads의 실제 모바일 게시 과정을 콘텐츠 교육에서 확인합니다.',href:'social-content-training.html'},
    {keywords:['스타트패키지','로고','추상 로고','캘리그라피','인쇄물','명함','명찰','대봉투','계약서','홈페이지 스타일'],title:'스타트패키지 제작 범위',answer:'단순 엠블럼과 레퍼런스가 있는 로고를 기준으로 진행하며 홈페이지 10종과 인쇄물 예시를 확인할 수 있습니다.',href:'chapter-09-startpackage.html#/2'},
    {keywords:['추가 인쇄','재인쇄','인쇄 비용','명함 비용','대봉투 비용','계약서 비용'],title:'추가 인쇄비',answer:'명함은 추가 22,000원, 대봉투는 220,000원, 자문계약서는 330,000원이며 모두 VAT 포함 기준입니다.',href:'chapter-12-rules-costs.html#/14'},
    {keywords:['10주 지원','마케팅 지원','광고소재 등록','광고계정 설정','접수 알림','접수 자동화'],title:'10주 Meta 마케팅 지원',answer:'수업 개강일로부터 10주 동안 광고소재 등록, 광고계정 설정, Meta 양식 접수 알림 자동화를 지원합니다. 지원 종료 후 Meta 접수자동화는 종료되고 홈페이지 자체 접수 알림은 계속 작동합니다.',href:'chapter-10-marketing-support.html#/2'},
    {keywords:['텔레그램','telegram','텔레그램 알림','담당자 텔레그램'],title:'담당자 Telegram 접수 알림',answer:'Meta 양식으로 신규 고객이 접수되면 내부 접수관리 화면과 담당자 Telegram에 고객명, 연락처, 접수경로가 동시에 전달됩니다.',href:'chapter-10-marketing-support.html#/6'},
    {keywords:['접수 자동화','담당자 알림','알림톡','문자 알림','접수관리','고객 통계','접수자동화'],title:'Meta 접수자동화 작동 과정',answer:'광고소재 제작, 광고 설정, 접수폼 설정 후 내부 접수관리와 담당자 Telegram으로 동시에 전달됩니다. 이어서 고객 문자 또는 알림톡과 홈페이지 접수관리로 연결됩니다.',href:'chapter-10-marketing-support.html#/9'},
    {keywords:['광고운영대행','운영대행','콘텐츠대행','대행 상품','99만원','66만원','165만원','33만원','22만원','대행상품'],title:'폴라애드 대행상품',answer:'광고운영대행은 월 33만원 기준 3개월 99만원, 콘텐츠대행은 월 22만원 기준 3개월 66만원입니다. 함께 신청하면 3개월 합계 165만원입니다.',href:'chapter-10-marketing-support.html#/11'},
    {keywords:['관련정보','자료 제출','gmail','지메일','도메인','cloudflare','클라우드플레어'],title:'관련정보 제출안내',answer:'홈페이지 연결용 Gmail ID/PW와 도메인 주소가 필요합니다. 도메인은 연간 약 13,000원부터 30,000원 내외이며 Cloudflare 구매를 권장합니다.',href:'chapter-11-submission-guide.html#/1'},
    {keywords:['유지비','서버비','서버 비용','호스팅','월 비용','vercel','github','서버리스','정적 사이트'],title:'홈페이지 유지비',answer:'홈페이지 제작 후에는 매달 나가는 서버 비용이 없고 1년에 한 번 도메인 비용만 결제합니다. 사용량이 늘어 유료 구간에 들어가도 개인 사용자는 월 4만원을 넘기 어렵습니다.',href:'chapter-12-rules-costs.html#/3'},
    {keywords:['디자인 요청','디자이너','문의하기','영업시간','전화 문의'],title:'디자인 요청 방법',answer:'스타트패키지 메뉴의 문의하기에 요청을 남기면 담당 디자이너가 영업시간(오전 9시~오후 6시) 안에 안내합니다. 개별 전화보다 문의 내용으로 남기는 것을 권장합니다.',href:'chapter-12-rules-costs.html#/8'},
    {keywords:['고급스럽게','깔끔하게','로고 요청','ai 로고','ai 시안','로고 시안'],title:'로고 요청 기준',answer:'느낌 표현만으로는 로고를 제작할 수 없습니다. 정확한 모양과 들어갈 내용이 필요하며, 자료가 없으면 AI 시안을 만든 뒤 인쇄용 일러스트 파일로 단순화합니다.',href:'chapter-12-rules-costs.html#/10'},
    {keywords:['인쇄 색상','색상 차이','색이 달라','모니터 색','컬러 프로파일'],title:'화면과 인쇄 색상 차이',answer:'모니터와 휴대폰은 디스플레이마다 컬러 프로파일이 달라 같은 시안도 색이 다르게 보이며 실제 인쇄 색상과도 차이가 날 수 있습니다.',href:'chapter-12-rules-costs.html#/13'},
    {keywords:['도메인 구매','대리구매','도메인 대리','도메인 계정','인쇄 지연','도메인 준비'],title:'인쇄 전 도메인 준비',answer:'명함과 봉투에 홈페이지 주소가 들어가므로 인쇄 전에 도메인을 확정해야 합니다. 이미 있으면 구매한 사이트의 ID와 PW를 전달하고, 없으면 폴라애드에 대리구매를 요청합니다. 결제는 대표자 본인 카드로 하며 자료 제출 › 마케팅에 올린 카드 앞면으로 진행합니다.',href:'chapter-11-submission-guide.html#/6'},
    {keywords:['10주 이후','지원 종료','지원 기간 이후','개별 비용'],title:'10주 이후 작업 비용',answer:'마케팅 지원기간은 수업 개강일로부터 10주입니다. 이후에도 상담은 가능하지만 실제 작업은 건별로 비용이 발생합니다.',href:'chapter-12-rules-costs.html#/15'},
    {keywords:['시안 비용','추가 시안','시안 추가','로고 수정','추가 수정','수정 비용','11,000원'],title:'로고 추가 수정 비용',answer:'로고 수정은 2회까지 무료이고 그 뒤로는 수정할 때마다 11,000원(VAT 포함)이 추가됩니다.',href:'chapter-12-rules-costs.html#/16'},
    {keywords:['시안 확정','발주 확정','오탈자','재인쇄 책임','본인 부담'],title:'시안 확정과 재인쇄 책임',answer:'시안 확정 화면의 시안 표기 정보, 배송지 확인, 최종 동의를 대표자가 직접 확인해야 발주가 확정됩니다. 확인 없이 확정해 오탈자가 인쇄되면 재인쇄 비용은 대표자 본인이 부담합니다.',href:'chapter-12-rules-costs.html#/17'},
    {keywords:['네이버클라우드','네이버 클라우드','ncloud','sens','sms 발송'],title:'네이버클라우드 가입',answer:'문자와 알림톡은 네이버클라우드 SENS에서 보냅니다. Gmail로 가입한 뒤 사업자 정보를 바꾸고 결제수단을 등록하는 영상을 따라하세요.',href:'chapter-13-alert-setup.html#/3'},
    {keywords:['발신번호','통신서비스 이용증명원','이용증명원','재직증명서','신분증'],title:'문자 발신번호 등록 서류',answer:'사업자등록증, 대표자 신분증, 통신서비스 이용증명원을 번호와 명의를 가리지 않고 제출합니다. 대표자와 발신번호 명의가 다르면 재직증명서도 필요합니다.',href:'chapter-13-alert-setup.html#/4'},
    {keywords:['카카오 채널','카카오톡 채널','비즈니스 심사','채널 심사','알림톡 채널','관리자 초대'],title:'카카오톡 채널 개설과 심사',answer:'대표자 본인 카카오계정으로 채널을 만들고 비즈니스 심사를 신청한 뒤 polarad@kakao.com을 관리자로 초대합니다. 심사는 영업일 3~7일 걸립니다.',href:'chapter-13-alert-setup.html#/5'},
    {keywords:['텔레그램 설정','텔레그램 알림 설정','전화번호 숨기기','텔레그램 진동','텔레그램 소리','텔레그램 기본설정','텔레그램 기본 설정'],title:'텔레그램 기본설정',answer:'홈페이지 제작 후 받은 링크로 알림 채널에 참여한 뒤 전화번호 보호와 채널 알림을 설정합니다.',href:'chapter-13-alert-setup.html#/7'},
    {keywords:['텔레그램 웹','pc 텔레그램','웹에서 보기','텔레그램 pc','qr 로그인','pc 웹','웹에서 텔레그램'],title:'PC 웹에서 텔레그램 보기',answer:'프로그램 설치 없이 PC 브라우저에서 web.telegram.org를 열고 휴대폰 텔레그램의 설정 › 기기 › 기기 추가로 QR을 스캔합니다.',href:'chapter-13-alert-setup.html#/8'},
    {keywords:['자료 제출 위치','어디에 제출','제출 위치','자료 제출','문의하기','보내는 곳'],title:'자료를 보내는 곳',answer:'사업 정보와 디자인 자료는 자료 제출 메뉴에, 홈페이지 스타일과 Gmail은 홈페이지 제작요청 메뉴에 입력합니다. 디자인 요청과 도메인 정보는 문의하기로, 진행 일정 문의는 카카오톡으로 보냅니다.',href:'chapter-11-submission-guide.html#/13'},
    {keywords:['계정 보안','비밀번호 보안','비밀번호 전달','암호화','계정 정보'],title:'계정 정보 보관',answer:'제출 화면에 입력한 비밀번호는 암호화되어 저장되고, 신분증, 통신서비스 이용증명원, 카드 앞면은 서버에 저장하지 않고 담당자에게만 전달됩니다. 연결이 끝나면 비밀번호 변경을 권장합니다.',href:'chapter-11-submission-guide.html#/5'},
    {keywords:['광고비','문자 비용','알림톡 비용','발송비','카드 결제','나가는 비용'],title:'대표님 카드로 나가는 비용',answer:'도메인은 1년에 한 번, Meta 광고비는 설정한 일 예산만큼, 문자와 알림톡은 보낸 건수만큼 대표님 카드로 결제됩니다. 홈페이지 서버는 대부분 0원입니다.',href:'chapter-12-rules-costs.html#/7'},
    {keywords:['제작 기간','시안 언제','인쇄 기간','배송 기간','며칠','영업일','앞당기기'],title:'시안과 인쇄물 제작 기간',answer:'시안은 오전 11시 전 요청 시 영업일 2일차, 이후 요청 시 3일차에 전달됩니다. 인쇄물은 발주 확정 후 영업일 기준 명함·명찰 2~3일, 대봉투 4~5일, 자문계약서 7~8일이 걸리며 인쇄 공정상 앞당길 수 없습니다.',href:'chapter-12-rules-costs.html#/18'}
  ];
  const assistant=document.createElement('div');
  assistant.className='course-assistant-wrap';
  const assistantToggle=document.createElement('button');
  assistantToggle.type='button';
  assistantToggle.className='course-assistant-toggle';
  assistantToggle.textContent='교육 도우미';
  assistantToggle.setAttribute('aria-expanded','false');
  assistantToggle.setAttribute('aria-haspopup','dialog');
  const assistantPanel=document.createElement('section');
  assistantPanel.className='course-assistant-panel';
  assistantPanel.setAttribute('role','dialog');
  assistantPanel.setAttribute('aria-label','교육 도우미 챗봇');
  assistantPanel.innerHTML='<div class="assistant-head"><div><b>교육 도우미</b><span>메뉴명이나 궁금한 내용을 입력하세요.</span></div><button type="button" class="assistant-close" aria-label="교육 도우미 닫기">×</button></div><div class="assistant-quick"></div><form class="assistant-form"><input type="text" aria-label="교육 질문" placeholder="예: 지역 타겟팅은 어디서 설정하나요?"><button type="submit">찾기</button></form><div class="assistant-answer" aria-live="polite"><strong>교육내용을 바로 찾아드립니다.</strong><p>질문과 가장 가까운 설명과 이동할 페이지를 표시합니다.</p></div>';
  const quickByFile={'chapter-08-ai-vscode.html':['Plus 구독','AI 용어','준비물','Muse 설치','Muse 페이지','설치 파일'],'chapter-08b-ai-codex.html':['ChatGPT 로그인','관리자 승인','두 번째 창','폴더 추가','업데이트'],'chapter-08c-ai-session.html':['대화가 길어질 때','사용 한도','다음 날 이어서','오류 번호'],'chapter-08d-ai-kit.html':['네이버 첫 로그인','새 기기','로그인 상태 유지'],'chapter-08e-blog-setup.html':['블로그 아이디','블로그 꾸미기','홈페이지형'],'chapter-08f-blog-write.html':['블로그 글','사실 카드','검수 화면','수정 요청','예약 결과','올라간 글'],'chapter-08g-sns.html':['파일로 게시글','캡션','게시','쓰레드 4편'],'chapter-08h-ads.html':['토큰 붙여넣기','파일로 광고 만들기','입력폼 바꾸기','게재 시작','광고 끄기','상담신청']};
  const quickBox=assistantPanel.querySelector('.assistant-quick');
  (quickByFile[currentFile]||['페이지 만들기','고화질 업로드','결제수단','지역 타겟팅','자료 제출 위치','시안 비용']).forEach(label=>{const button=document.createElement('button');button.type='button';button.textContent=label;quickBox.append(button)});
  assistant.append(assistantToggle,assistantPanel);
  const assistantInput=assistantPanel.querySelector('input');
  const assistantAnswer=assistantPanel.querySelector('.assistant-answer');
  const normalize=value=>value.toLowerCase().replace(/[^a-z0-9가-힣$]+/g,' ').trim();
  const answerQuestion=value=>{
    const query=normalize(value);
    if(!query)return;
    const ranked=assistantEntries.map(entry=>{
      let score=entry.keywords.reduce((sum,keyword)=>{
        const key=normalize(keyword);
        return sum+(query.includes(key)?key.length+4:0);
      },0);
      if(score&&entry.href.split('#')[0].toLowerCase()===currentFile)score+=3;
      return {entry,score};
    }).filter(item=>item.score>0).sort((a,b)=>b.score-a.score);
    if(!ranked.length){
      assistantAnswer.innerHTML='<strong>교육자료에서 답을 찾지 못했습니다.</strong><p>질문 내용을 그대로 정리해 교육 관리자에게 문의해주세요.</p>';
      return;
    }
    const best=ranked[0].entry;
    const more=ranked.slice(1,3).map(item=>`<a href="${item.entry.href}">${item.entry.title}</a>`).join('');
    assistantAnswer.innerHTML=`<strong>${best.title}</strong><p>${best.answer}</p><a href="${best.href}">관련 페이지 열기</a>${more?`<div class="assistant-more"><span>함께 보기</span>${more}</div>`:''}`;
  };
  assistantPanel.querySelector('.assistant-form').addEventListener('submit',event=>{event.preventDefault();answerQuestion(assistantInput.value)});
  assistantPanel.querySelectorAll('.assistant-quick button').forEach(button=>button.addEventListener('click',()=>{assistantInput.value=button.textContent;answerQuestion(button.textContent)}));
  assistantInput.addEventListener('keydown',event=>{event.stopPropagation()});
  assistantPanel.addEventListener('click',event=>event.stopPropagation());
  const closeAssistant=()=>{assistant.classList.remove('open');assistantToggle.setAttribute('aria-expanded','false')};
  assistantToggle.addEventListener('click',event=>{
    event.stopPropagation();
    close();
    const open=!assistant.classList.contains('open');
    assistant.classList.toggle('open',open);
    assistantToggle.setAttribute('aria-expanded',String(open));
    if(open)setTimeout(()=>assistantInput.focus(),0);
  });
  assistantPanel.querySelector('.assistant-close').addEventListener('click',closeAssistant);

  const kakaoContact=document.createElement('a');
  kakaoContact.className='course-kakao-contact';
  kakaoContact.href='https://pf.kakao.com/_CTaiX/chat';
  kakaoContact.target='_blank';
  kakaoContact.rel='noopener noreferrer';
  kakaoContact.textContent='polarad 카카오톡 친구추가 · 문의';
  kakaoContact.setAttribute('aria-label','polarad 카카오톡 채널 친구추가 후 문의');
  kakaoContact.addEventListener('keydown',event=>event.stopPropagation());

  [previous,next,replay,full].forEach(element=>{if(element)bottom.append(element)});
  bottom.append(wrap,assistant,kakaoContact);
  if(counter)bottom.append(counter);
  if(progress)bottom.append(progress);

  const close=()=>{wrap.classList.remove('open');toggle.setAttribute('aria-expanded','false')};
  toggle.addEventListener('click',event=>{
    event.stopPropagation();
    closeAssistant();
    const open=!wrap.classList.contains('open');
    wrap.classList.toggle('open',open);
    toggle.setAttribute('aria-expanded',String(open));
  });
  menu.addEventListener('click',event=>event.stopPropagation());
  document.addEventListener('click',()=>{close();closeAssistant()});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'){close();closeAssistant()}});
})();

// 전체 화면에서 챕터를 옮기면 문서가 바뀌어 전체 화면이 풀린다. 전체 화면일 때는 다음 문서를 같은 화면 위 iframe 에 열어 유지한다.
// shortcut: Navigation API 가 없는 브라우저는 예전처럼 챕터를 옮길 때 전체 화면이 풀린다.
(()=>{
  const host=window.frameElement?.classList.contains('course-stage')?window.parent:null;
  if(host){
    // 무대 안에서 페이지 전체 화면을 요청하면 바깥 전체 화면을 끈다(바깥 문서가 지금 챕터로 옮겨 감). 영상 크게 보기 같은 요소 전체 화면은 그대로 둔다.
    const own=Element.prototype.requestFullscreen;
    Element.prototype.requestFullscreen=function(...args){return this===document.documentElement||this.contains(document.querySelector('.bottom'))?host.document.exitFullscreen():own.apply(this,args)};
    return;
  }
  if(window.top!==window||!('navigation' in window))return;
  const folder=location.pathname.slice(0,location.pathname.lastIndexOf('/')+1);
  let stage=null;
  navigation.addEventListener('navigate',event=>{
    if(!document.fullscreenElement||stage||event.destination.sameDocument||!event.cancelable||event.navigationType==='traverse'||event.downloadRequest!==null)return;
    const url=new URL(event.destination.url);
    if(url.origin!==location.origin||!url.pathname.startsWith(folder)||!url.pathname.endsWith('.html'))return;
    event.preventDefault();
    stage=document.createElement('iframe');
    stage.className='course-stage';
    stage.title='교육 화면';
    stage.allow='fullscreen';
    stage.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;margin:0;z-index:2147483647;background:#fff';
    stage.addEventListener('load',()=>stage.contentWindow.focus());
    stage.src=url.href;
    document.fullscreenElement.append(stage);
  });
  document.addEventListener('fullscreenchange',()=>{
    if(document.fullscreenElement||!stage)return;
    let next=null;
    try{next=stage.contentWindow.location.href}catch{}
    if(next&&next!=='about:blank')location.href=next;else{stage.remove();stage=null}
  });
})();
