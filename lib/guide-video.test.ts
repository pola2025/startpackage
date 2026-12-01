import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  GUIDE_VIDEO,
  GUIDE_VIDEO_SEEN_KEY,
  activeChapterIndex,
  claimGuideVideoAutoOpen,
  formatChapterTime,
  holdOtherAutoPopups,
  isGuideVideoAutoOpenCohort,
  releaseOtherAutoPopups,
  runAfterGuideVideoAutoOpen,
} from "./guide-video";

describe("guide video data", () => {
  it("points at the video files and lists the 16 chapters in order", () => {
    expect(GUIDE_VIDEO.src).toBe("/guides/videos/startpackage-guide-01.mp4");
    expect(GUIDE_VIDEO.poster).toBe(
      "/guides/videos/startpackage-guide-01-poster.jpg",
    );
    expect(GUIDE_VIDEO.durationLabel).toBe("3분 42초");
    expect(GUIDE_VIDEO.chapters).toHaveLength(16);
    const starts = GUIDE_VIDEO.chapters.map((chapter) => chapter.start);
    expect([...starts].sort((a, b) => a - b)).toEqual(starts);
    expect(GUIDE_VIDEO.chapters[0]).toEqual({ start: 0, title: "시작" });
    expect(GUIDE_VIDEO.chapters[15]).toEqual({ start: 210.7, title: "마무리" });
  });

  it("shows chapter starts as m:ss", () => {
    expect(formatChapterTime(0)).toBe("0:00");
    expect(formatChapterTime(10.05)).toBe("0:10");
    expect(formatChapterTime(142)).toBe("2:22");
    expect(formatChapterTime(210.7)).toBe("3:30");
  });

  it("finds the chapter the playback position belongs to", () => {
    expect(activeChapterIndex(0)).toBe(0);
    expect(activeChapterIndex(9.5)).toBe(0);
    // 구간으로 이동하면 시작보다 아주 조금 앞이 보고될 수 있다
    expect(activeChapterIndex(10.04)).toBe(1);
    expect(activeChapterIndex(75)).toBe(6);
    expect(activeChapterIndex(222)).toBe(15);
  });
});

describe("isGuideVideoAutoOpenCohort", () => {
  it("includes cohorts that start on or after 2026-11-25 (29th)", () => {
    expect(isGuideVideoAutoOpenCohort("2026-11-25T00:00:00.000Z")).toBe(true);
    // 한국 시간 자정으로 저장된 개강일
    expect(isGuideVideoAutoOpenCohort("2026-11-24T15:00:00.000Z")).toBe(true);
    expect(
      isGuideVideoAutoOpenCohort(new Date("2027-01-06T00:00:00.000Z")),
    ).toBe(true);
  });

  it("leaves out earlier cohorts and missing or broken dates", () => {
    expect(isGuideVideoAutoOpenCohort("2026-10-29T00:00:00.000Z")).toBe(false);
    expect(isGuideVideoAutoOpenCohort(null)).toBe(false);
    expect(isGuideVideoAutoOpenCohort(undefined)).toBe(false);
    expect(isGuideVideoAutoOpenCohort("not-a-date")).toBe(false);
  });
});

describe("claimGuideVideoAutoOpen", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("claims only once per browser", () => {
    expect(claimGuideVideoAutoOpen()).toBe(true);
    expect(localStorage.getItem(GUIDE_VIDEO_SEEN_KEY)).toBeTruthy();
    expect(claimGuideVideoAutoOpen()).toBe(false);
  });

  it("does not claim when storage cannot be used", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(claimGuideVideoAutoOpen()).toBe(false);
  });
});

describe("runAfterGuideVideoAutoOpen", () => {
  afterEach(() => releaseOtherAutoPopups());

  it("runs right away when the video is not shown automatically", () => {
    const run = vi.fn();
    runAfterGuideVideoAutoOpen(run);
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("waits until the automatically shown video closes, then runs once", () => {
    const run = vi.fn();
    holdOtherAutoPopups();
    runAfterGuideVideoAutoOpen(run);
    expect(run).not.toHaveBeenCalled();

    releaseOtherAutoPopups();
    releaseOtherAutoPopups();
    expect(run).toHaveBeenCalledTimes(1);
  });
});
