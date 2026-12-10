// 수강생 대시보드 "시작 안내 영상" — 영상 주소, 구간, 자동 표시 기준을 한곳에 둔다.

export interface GuideVideoChapter {
  /** 구간 시작 위치(초) */
  start: number;
  title: string;
}

export const GUIDE_VIDEO = {
  src: "/guides/videos/startpackage-guide-01.mp4",
  poster: "/guides/videos/startpackage-guide-01-poster.jpg",
  title: "스타트패키지 시작 안내",
  durationLabel: "3분 42초",
  chapters: [
    { start: 0, title: "시작" },
    { start: 10.05, title: "정보 입력" },
    { start: 25.63, title: "제출 마감" },
    { start: 34.8, title: "로고가 먼저" },
    { start: 49.45, title: "이런 요청은 어렵습니다" },
    { start: 62.15, title: "인쇄 가능한 색으로" },
    { start: 71.46, title: "수정은 2회까지 무료" },
    { start: 79.79, title: "시안 일정과 알림" },
    { start: 91.09, title: "도메인도 먼저" },
    { start: 107.04, title: "인쇄물 제작" },
    { start: 123.96, title: "대표자 본인 확정" },
    { start: 142, title: "홈페이지 준비물" },
    { start: 159.94, title: "문자와 알림톡" },
    { start: 188.56, title: "이용 기간" },
    { start: 195.59, title: "문의는 이렇게" },
    { start: 210.7, title: "마무리" },
  ] as readonly GuideVideoChapter[],
};

/**
 * 자동 표시 대상: 이 날짜 이후 교육을 시작한 기수(29기, 2026-11-25 개강부터).
 * 지난 기수는 사이드바 배너로만 본다.
 */
export const GUIDE_VIDEO_AUTO_OPEN_FROM = new Date("2026-11-25T00:00:00+09:00");

/** 한 번 띄운 뒤 다시 자동으로 띄우지 않도록 남기는 표시 */
export const GUIDE_VIDEO_SEEN_KEY = "sp-guide-video-01-seen";

/** D1 은 날짜를 ISO 문자열로 줄 수 있어 Date 로 바꿔 비교한다. */
export function isGuideVideoAutoOpenCohort(
  교육시작일?: Date | string | null,
): boolean {
  if (!교육시작일) return false;
  const 시작일 = new Date(교육시작일);
  if (Number.isNaN(시작일.getTime())) return false;
  return 시작일 >= GUIDE_VIDEO_AUTO_OPEN_FROM;
}

/** 구간 시작 위치를 m:ss 로 표시한다. */
export function formatChapterTime(seconds: number): string {
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

// 구간을 눌러 이동하면 브라우저가 시작 위치보다 아주 조금 앞을 보고할 수 있어 여유를 둔다.
const CHAPTER_START_TOLERANCE = 0.25;

/** 재생 위치가 속한 구간 번호 */
export function activeChapterIndex(currentTime: number): number {
  let index = 0;
  GUIDE_VIDEO.chapters.forEach((chapter, i) => {
    if (currentTime + CHAPTER_START_TOLERANCE >= chapter.start) index = i;
  });
  return index;
}

/**
 * 아직 자동으로 띄운 적이 없으면 표시를 남기고 true 를 돌려준다.
 * 저장소를 읽거나 쓸 수 없으면 "한 번만"을 지킬 수 없으므로 띄우지 않는다(배너로는 언제든 본다).
 */
export function claimGuideVideoAutoOpen(): boolean {
  try {
    if (localStorage.getItem(GUIDE_VIDEO_SEEN_KEY)) return false;
    localStorage.setItem(GUIDE_VIDEO_SEEN_KEY, new Date().toISOString());
    return true;
  } catch {
    return false;
  }
}

/** 영상을 끝까지 본 기기에 남기는 표시 */
export const GUIDE_VIDEO_WATCHED_KEY = "sp-guide-video-01-watched";

export function markGuideVideoWatched() {
  try {
    localStorage.setItem(GUIDE_VIDEO_WATCHED_KEY, new Date().toISOString());
  } catch {
    // 저장이 막힌 브라우저에서는 기록 없이 넘어간다.
  }
  // 기기를 바꾸거나 브라우저 기록이 지워져도 다시 묶이지 않게 회원 계정에도 남긴다.
  try {
    fetch("/api/user/guide-video-watched", {
      method: "POST",
      keepalive: true,
    }).catch(() => {});
  } catch {
    // 전송 실패는 영상 화면을 막지 않는다.
  }
}

/**
 * 휴대폰 화면에서 끝까지 본 기록이 없으면 닫지 못하는 영상으로 띄운다.
 * 기록은 회원 계정(users.guideVideoWatchedAt)이 기준이고, 이 기기에 남은 표시도 본 것으로 친다.
 */
export function needsForcedGuideVideo(watchedOnAccount: boolean): boolean {
  if (watchedOnAccount) return false;
  try {
    return (
      window.matchMedia("(max-width: 767px)").matches &&
      !localStorage.getItem(GUIDE_VIDEO_WATCHED_KEY)
    );
  } catch {
    return false;
  }
}

// ── 다른 자동 팝업과 겹치지 않게 ──
// 영상이 자동으로 떠 있는 동안 기수 마감 팝업·시안 확인 팝업은 영상이 닫힐 때까지 기다린다.
// 문의 팝업은 원래 다른 대화상자가 모두 닫힌 뒤에 뜨므로 따로 손대지 않는다.
const AUTO_POPUPS_RELEASED = "sp-guide-video-auto-closed";
let otherAutoPopupsHeld = false;

export function holdOtherAutoPopups() {
  otherAutoPopupsHeld = true;
}

export function releaseOtherAutoPopups() {
  if (!otherAutoPopupsHeld) return;
  otherAutoPopupsHeld = false;
  window.dispatchEvent(new Event(AUTO_POPUPS_RELEASED));
}

/** 영상이 자동으로 떠 있으면 닫힌 뒤에, 아니면 바로 run 을 부른다. */
export function runAfterGuideVideoAutoOpen(run: () => void) {
  if (!otherAutoPopupsHeld) {
    run();
    return;
  }
  window.addEventListener(AUTO_POPUPS_RELEASED, run, { once: true });
}
