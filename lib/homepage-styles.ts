export type HomepageStyleOption = {
  url: string;
  name: string;
  paid?: boolean;
  previewUrl?: string;
  description?: string;
  pageCount?: number;
  category?: "current" | "new" | "interactive";
  localSnapshotFallback?: boolean;
  previewImage?: string;
  previewImageMobile?: string;
};

// 지금 고를 수 있는 스타일은 1번부터 이어서 센다. 내린 옛 스타일은 번호가 겹치므로 「이전 스타일」로 부른다.
// 신청 기록은 이름이 아니라 주소로 저장하므로 이름을 바꿔도 이미 고른 선택은 그대로다.
export const RETIRED_HOMEPAGE_STYLES = [
  { url: "https://www.jnipartners.co.kr", name: "이전 스타일 1" },
  { url: "https://bizcoaching.co.kr/", name: "이전 스타일 2" },
  { url: "https://startpackage-demo-style3.vercel.app/", name: "이전 스타일 3" },
  { url: "https://biznuri.co.kr/", name: "이전 스타일 4" },
  { url: "https://www.wiztion.com/", name: "이전 스타일 5" },
  { url: "https://brpartners.kr/", name: "이전 스타일 6" },
  { url: "https://startpackagedemo.vercel.app/", name: "이전 스타일 7" },
  { url: "https://hopebizgroup.com/", name: "이전 스타일 8" },
  { url: "https://gopartners.cc/", name: "이전 스타일 9" },
] as const;

export const HOMEPAGE_STYLE_OPTIONS: HomepageStyleOption[] = [
  {
    url: "https://polaai.co.kr/samples/funding/selection/index.html",
    previewUrl: "/samples/funding/selection/index.html",
    name: "스타일 1 · 선택형",
    category: "new",
    pageCount: 3,
    description: "목적을 고르고 필요한 자금의 안내를 읽는 홈페이지",
  },
  {
    url: "https://polaai.co.kr/samples/funding/dialogue/index.html",
    previewUrl: "/samples/funding/dialogue/index.html",
    name: "스타일 2 · 대화형",
    category: "new",
    pageCount: 4,
    description: "질문을 선택하며 안내를 읽고 진행절차까지 확인하는 홈페이지",
  },
  {
    url: "https://polaai.co.kr/samples/funding/proposal/index.html",
    previewUrl: "/samples/funding/proposal/index.html",
    name: "스타일 3 · 제안형",
    category: "new",
    pageCount: 3,
    description: "자금 제안서와 준비 내용을 문서 흐름으로 살펴보는 홈페이지",
  },
  {
    url: "https://polaai.co.kr/samples/funding/comparison/index.html",
    previewUrl: "/samples/funding/comparison/index.html",
    name: "스타일 4 · 비교형",
    category: "new",
    pageCount: 3,
    description: "두 자금의 차이와 상황별 준비 방향을 나란히 비교하는 홈페이지",
  },
  {
    url: "https://polaai.co.kr/samples/funding/briefing/index.html",
    previewUrl: "/samples/funding/briefing/index.html",
    name: "스타일 5 · 브리핑형",
    category: "new",
    pageCount: 4,
    description: "사진과 설명으로 자금안내·상담준비를 읽는 홈페이지",
  },
  {
    url: "https://polaai.co.kr/samples/funding/plan/index.html",
    previewUrl: "/samples/funding/plan/index.html",
    name: "스타일 6 · 계획서형",
    category: "interactive",
    pageCount: 4,
    description: "상담 내용을 사업계획서 한 장에 차례로 채워 보여 주는 홈페이지",
  },
  {
    url: "https://polaai.co.kr/samples/funding/words/index.html",
    previewUrl: "/samples/funding/words/index.html",
    name: "스타일 7 · 큰글자형",
    category: "interactive",
    pageCount: 4,
    description: "화면을 채우는 큰 글자로 하는 일을 먼저 전하는 홈페이지",
  },
  {
    url: "https://polaai.co.kr/samples/funding/folio/index.html",
    previewUrl: "/samples/funding/folio/index.html",
    name: "스타일 8 · 분석형",
    category: "interactive",
    pageCount: 4,
    description: "컨설턴트의 분석 화면이 움직이며 지원사업 계획으로 모이는 홈페이지",
  },
  {
    url: "https://polaai.co.kr/samples/funding/atlas/index.html",
    previewUrl: "/samples/funding/atlas/index.html",
    name: "스타일 9 · 거리형",
    category: "interactive",
    pageCount: 4,
    description: "다섯 사업장이 선 거리를 둘러보며 필요한 제도를 찾는 홈페이지",
  },
  {
    url: "https://polaai.co.kr/samples/funding/day/index.html",
    previewUrl: "/samples/funding/day/index.html",
    name: "스타일 10 · 일정형",
    category: "interactive",
    pageCount: 4,
    description: "하루의 상담 일정을 따라가며 자금 준비 과정을 보여 주는 홈페이지",
  },
];

const PAID_HOMEPAGE_STYLE_URLS = [
  "https://jsbizfunding.kr/",
  "https://startpackage-demo4.vercel.app/",
  "https://richway-biz.com/",
  // 레거시 (이전 데이터 호환용) — 유료옵션 3 이전 URL
  "https://startpackagedemo5.vercel.app/",
];

const PAID_HOMEPAGE_STYLE_LABELS = ["유료옵션1", "유료옵션2", "유료옵션3"];

export function normalizeHomepageStyleUrl(url?: string | null) {
  const trimmed = url?.trim();
  if (!trimmed) return "";

  try {
    const parsed = new URL(trimmed);
    parsed.hash = "";
    parsed.search = "";
    const path =
      parsed.pathname === "/" ? "" : parsed.pathname.replace(/\/+$/, "");
    return `${parsed.protocol}//${parsed.hostname.toLowerCase()}${path}`;
  } catch {
    return trimmed.replace(/\/+$/, "");
  }
}

function normalizeHomepageStyleLabel(label?: string | null) {
  return label?.trim().replace(/\s+/g, "") || "";
}

export function isPaidHomepageStyle(url?: string | null) {
  const normalizedUrl = normalizeHomepageStyleUrl(url);
  const normalizedLabel = normalizeHomepageStyleLabel(url);

  return (
    PAID_HOMEPAGE_STYLE_URLS.some(
      (paidUrl) => normalizeHomepageStyleUrl(paidUrl) === normalizedUrl,
    ) || PAID_HOMEPAGE_STYLE_LABELS.includes(normalizedLabel)
  );
}

// 레거시 (이전 데이터 호환용) — 데모 사이트로 저장된 기존 선택값
//
// 목록에서 뺀 URL 도 여기에 남겨야 한다. 지우기만 하면 그 URL 을 고른 기존 제출건이
// `getHomepageStyleName` 에서 null 이 되어 어드민에 스타일 이름이 사라진다.
const PAID_HOMEPAGE_STYLE_NAMES: Record<string, string> = {
  "https://jsbizfunding.kr/": "유료옵션 1",
  "https://startpackage-demo4.vercel.app/": "유료옵션 2",
  "https://richway-biz.com/": "유료옵션 3",
  "https://startpackagedemo5.vercel.app/": "유료옵션 3",
};

const RETIRED_HOMEPAGE_STYLE_NAMES: Record<string, string> = {
  ...Object.fromEntries(RETIRED_HOMEPAGE_STYLES.map((style) => [style.url, style.name])),
  "https://startpackage-demo2.vercel.app/": "이전 스타일 8",
  "https://startpackage-demo3.vercel.app/": "이전 스타일 9",
  // 스타일 3 이력 — jmbiz.imweb.me → yjbiz.co.kr → startpackage-demo-style3
  "https://jmbiz.imweb.me/": "이전 스타일 3",
  "https://yjbiz.co.kr/": "이전 스타일 3",
  // 초기 예시 사이트 이력
  "https://mjgood.imweb.me/": "이전 스타일 2",
  "https://bizen.co.kr/": "이전 스타일 2",
  "https://ksupport-center.imweb.me/": "이전 스타일 4",
  "https://fpbiz.imweb.me/": "이전 스타일 6",
  "https://www.k-eai.kr/index.html": "이전 스타일 6",
};

export function isRetiredHomepageStyle(url?: string | null) {
  const normalizedUrl = normalizeHomepageStyleUrl(url);
  return Object.keys(RETIRED_HOMEPAGE_STYLE_NAMES).some(
    (retiredUrl) => normalizeHomepageStyleUrl(retiredUrl) === normalizedUrl,
  );
}

export const RETIRED_HOMEPAGE_STYLE_MESSAGE =
  "현재 선택할 수 없는 스타일입니다. 목록에서 다시 선택해 주세요.";

export function isNewRetiredHomepageStyleSelection(
  requested?: string | null,
  saved?: unknown,
) {
  return isRetiredHomepageStyle(requested) &&
    normalizeHomepageStyleUrl(requested) !==
      normalizeHomepageStyleUrl(typeof saved === "string" ? saved : null);
}

export function getPreviousHomepageStyleName(url?: string | null) {
  if (!isPaidHomepageStyle(url)) return null;
  return getHomepageStyleName(url)?.replace("유료옵션", "이전 옵션") ?? null;
}

export function getHomepageStyleName(url?: string | null) {
  const normalizedUrl = normalizeHomepageStyleUrl(url);

  const labelIndex = PAID_HOMEPAGE_STYLE_LABELS.indexOf(normalizeHomepageStyleLabel(url));
  if (labelIndex >= 0) return PAID_HOMEPAGE_STYLE_NAMES[PAID_HOMEPAGE_STYLE_URLS[labelIndex]];

  const matched = HOMEPAGE_STYLE_OPTIONS.find(
    (style) => normalizeHomepageStyleUrl(style.url) === normalizedUrl,
  )?.name;
  if (matched) return matched;

  const legacy = Object.entries({
    ...PAID_HOMEPAGE_STYLE_NAMES,
    ...RETIRED_HOMEPAGE_STYLE_NAMES,
  }).find(
    ([legacyUrl]) => normalizeHomepageStyleUrl(legacyUrl) === normalizedUrl,
  )?.[1];

  return legacy || null;
}
