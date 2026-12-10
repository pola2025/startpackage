import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  GUIDE_VIDEO_SEEN_KEY,
  GUIDE_VIDEO_WATCHED_KEY,
  releaseOtherAutoPopups,
} from "@/lib/guide-video";
import {
  GuideVideoAutoOpen,
  GuideVideoBanner,
  GuideVideoDialog,
} from "./guide-video-notice";
import { SupportContactPopup } from "./support-contact-notice";
import { SystemAlertModal } from "./system-alert-modal";

const VIDEO_TITLE = "스타트패키지 시작 안내";

function ControlledDialog({
  onOpenChange,
}: {
  onOpenChange?: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(true);
  return (
    <GuideVideoDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        onOpenChange?.(next);
      }}
    />
  );
}

function videoElement() {
  const video = document.querySelector("video");
  if (!video) throw new Error("video not rendered");
  return video;
}

describe("GuideVideoNotice", () => {
  let play: ReturnType<typeof vi.fn>;
  let pause: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    localStorage.clear();
    play = vi.fn(() => Promise.resolve());
    pause = vi.fn();
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause);
  });

  afterEach(() => {
    cleanup();
    releaseOtherAutoPopups();
    localStorage.clear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("shows the sidebar banner with its length and opens on click", () => {
    const onOpen = vi.fn();
    render(<GuideVideoBanner onOpen={onOpen} />);

    const banner = screen.getByRole("button", { name: /시작 안내 영상/ });
    expect(banner).toHaveTextContent("3분 42초 · 구간별로 골라 보기");

    fireEvent.click(banner);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("plays the video beside the list of 16 chapters", () => {
    render(<ControlledDialog />);

    expect(
      screen.getByRole("heading", { name: VIDEO_TITLE }),
    ).toBeInTheDocument();
    const video = videoElement();
    expect(video).toHaveAttribute(
      "src",
      "/guides/videos/startpackage-guide-01.mp4",
    );
    expect(video).toHaveAttribute(
      "poster",
      "/guides/videos/startpackage-guide-01-poster.jpg",
    );
    expect(video).toHaveAttribute("controls");
    expect(video).toHaveAttribute("playsinline");
    expect(video).toHaveAttribute("preload", "metadata");

    const chapters = within(
      screen.getByRole("list", { name: "구간 목록" }),
    ).getAllByRole("button");
    expect(chapters).toHaveLength(16);
    expect(chapters[0]).toHaveTextContent("0:00시작");
    expect(chapters[1]).toHaveTextContent("0:10정보 입력");
    expect(chapters[15]).toHaveTextContent("3:30마무리");
    expect(chapters[0]).toHaveAttribute("aria-current", "true");
  });

  it("jumps to a chapter, plays it and highlights the chapter being played", () => {
    render(<ControlledDialog />);
    const video = videoElement();

    const logoFirst = screen.getByRole("button", { name: /로고가 먼저/ });
    fireEvent.click(logoFirst);
    expect(video.currentTime).toBe(34.8);
    expect(play).toHaveBeenCalledTimes(1);
    expect(logoFirst).toHaveAttribute("aria-current", "true");

    video.currentTime = 75;
    fireEvent.timeUpdate(video);
    expect(
      screen.getByRole("button", { name: /수정은 2회까지 무료/ }),
    ).toHaveAttribute("aria-current", "true");
    expect(logoFirst).not.toHaveAttribute("aria-current");
  });

  it("stops the video when the dialog closes", async () => {
    const onOpenChange = vi.fn();
    render(<ControlledDialog onOpenChange={onOpenChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(pause).toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
    await waitFor(() =>
      expect(
        screen.queryByRole("heading", { name: VIDEO_TITLE }),
      ).not.toBeInTheDocument(),
    );
  });

  it("opens by itself once for an eligible cohort and never again after closing", async () => {
    const first = render(<GuideVideoAutoOpen eligible />);

    expect(
      await screen.findByRole("heading", { name: VIDEO_TITLE }),
    ).toBeInTheDocument();
    expect(localStorage.getItem(GUIDE_VIDEO_SEEN_KEY)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    first.unmount();

    render(<GuideVideoAutoOpen eligible />);
    await act(async () => {});
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not open by itself for earlier cohorts", async () => {
    render(<GuideVideoAutoOpen eligible={false} />);
    await act(async () => {});

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(localStorage.getItem(GUIDE_VIDEO_SEEN_KEY)).toBeNull();
  });

  it("on a phone keeps the video open until it has been watched to the end, even after an earlier auto-open", async () => {
    localStorage.setItem(GUIDE_VIDEO_SEEN_KEY, "2026-12-01");
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: true })),
    );
    render(<GuideVideoAutoOpen eligible />);
    await screen.findByRole("heading", { name: VIDEO_TITLE });

    // 닫기 버튼·Esc 로 닫히지 않는다
    fireEvent.click(screen.getByText("Close"));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    // 이어서 본 곳보다 앞으로 건너뛰면 되돌린다
    const video = videoElement();
    video.currentTime = 1;
    fireEvent.timeUpdate(video);
    video.currentTime = 200;
    fireEvent.seeking(video);
    expect(video.currentTime).toBe(1);

    fireEvent.ended(video);
    expect(localStorage.getItem(GUIDE_VIDEO_WATCHED_KEY)).toBeTruthy();
    fireEvent.click(screen.getByText("Close"));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("on a phone does not force the video once it has been watched", async () => {
    localStorage.setItem(GUIDE_VIDEO_SEEN_KEY, "2026-12-01");
    localStorage.setItem(GUIDE_VIDEO_WATCHED_KEY, "2026-12-01");
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: true })),
    );
    render(<GuideVideoAutoOpen eligible />);
    await act(async () => {});
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("on another phone does not force the video when the account already has a watched record", async () => {
    localStorage.setItem(GUIDE_VIDEO_SEEN_KEY, "2026-12-01");
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: true })),
    );
    render(<GuideVideoAutoOpen eligible watched />);
    await act(async () => {});
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("keeps the screen working when storage is blocked", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });

    render(<GuideVideoAutoOpen eligible />);
    await act(async () => {});

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("keeps the cohort deadline popup and the contact popup behind the auto-opened video", async () => {
    const alert = {
      id: "alert-29",
      title: "29기 자료제출 마감 안내",
      content: "2026년 12월 16일",
      type: "warning",
      priority: 1,
      cohortId: "cohort-29",
      phoneNumber: null,
      endDate: "2026-12-16T00:00:00.000Z",
    };
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ success: true, alerts: [alert] })),
    );

    // 레이아웃 순서 그대로: 문의 팝업·기수 마감 팝업 다음에 대시보드 본문
    render(
      <>
        <SupportContactPopup />
        <SystemAlertModal />
        <GuideVideoAutoOpen eligible />
      </>,
    );

    await screen.findByRole("heading", { name: VIDEO_TITLE });
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    // 문의 팝업이 기다리는 600ms 가 지나도 영상 하나만 떠 있다
    await new Promise((resolve) => setTimeout(resolve, 700));
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(screen.queryByText(alert.title)).not.toBeInTheDocument();

    // 영상을 닫으면 기수 마감 팝업이 뜨고 문의 팝업은 계속 기다린다
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Close" }),
    );
    expect(await screen.findByText(alert.title)).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: VIDEO_TITLE }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "문의는 채팅으로 남겨주세요" }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByRole("dialog")).toHaveLength(1);

    // 기수 마감 팝업을 닫으면 그다음에 문의 팝업
    fireEvent.click(screen.getByRole("button", { name: "닫기" }));
    expect(
      await screen.findByRole("heading", {
        name: "문의는 채팅으로 남겨주세요",
      }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
  });
});
