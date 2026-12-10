"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronRight, Maximize2, PlayCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  GUIDE_VIDEO,
  activeChapterIndex,
  claimGuideVideoAutoOpen,
  formatChapterTime,
  holdOtherAutoPopups,
  markGuideVideoWatched,
  needsForcedGuideVideo,
  releaseOtherAutoPopups,
} from "@/lib/guide-video";

interface GuideVideoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 끝까지 보기 전에는 닫기와 앞으로 건너뛰기를 막는다 */
  mustWatch?: boolean;
  onWatched?: () => void;
}

// 왼쪽(모바일은 위) 영상, 오른쪽(모바일은 아래) 구간 목록
export function GuideVideoDialog({
  open,
  onOpenChange,
  mustWatch = false,
  onWatched,
}: GuideVideoDialogProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(0);
  // 이어서 재생해 도달한 가장 먼 위치. 건너뛰기로는 늘지 않는다.
  const watchedUntil = useRef(0);

  const handleOpenChange = (next: boolean) => {
    if (!next && mustWatch) return;
    if (!next) {
      videoRef.current?.pause();
      setActive(0);
    }
    onOpenChange(next);
  };

  const playFrom = (index: number) => {
    setActive(index);
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = GUIDE_VIDEO.chapters[index].start;
    // 재생이 막혀도(브라우저 정책 등) 위치 이동은 그대로 둔다.
    video.play()?.catch(() => {});
  };

  // 작은 화면에서는 목업 글자가 잘 안 보여서 전체 화면 보기를 권한다. iOS Safari는 webkitEnterFullscreen만 된다.
  const enlarge = () => {
    const video = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (!video) return;
    video.play()?.catch(() => {});
    if (video.requestFullscreen) {
      video.requestFullscreen().catch(() => video.webkitEnterFullscreen?.());
    } else {
      video.webkitEnterFullscreen?.();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className={cn(
          "flex max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-5xl flex-col gap-0 overflow-hidden rounded-xl bg-white p-0 sm:rounded-xl",
          mustWatch && "[&>button:last-child]:hidden",
        )}
      >
        <DialogHeader className="border-b border-gray-200 px-5 py-4 pr-12 text-left">
          <DialogTitle className="text-base text-navy-900">
            {GUIDE_VIDEO.title}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {mustWatch
              ? `${GUIDE_VIDEO.durationLabel} · 처음 한 번은 끝까지 보셔야 닫을 수 있습니다`
              : `${GUIDE_VIDEO.durationLabel} · 구간을 누르면 그 장면부터 재생됩니다`}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2 border-b border-amber-200 bg-amber-50 px-5 py-2 text-xs text-amber-900">
          <Maximize2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0">
            작게 보면 화면 글자가 잘 보이지 않습니다. 전체 화면으로 크게 보세요.
          </span>
          <button
            type="button"
            onClick={enlarge}
            className="ml-auto shrink-0 rounded-md bg-navy-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          >
            크게 보기
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <div className="flex shrink-0 items-center bg-black lg:flex-1">
            <video
              ref={videoRef}
              src={GUIDE_VIDEO.src}
              poster={GUIDE_VIDEO.poster}
              controls
              playsInline
              preload="metadata"
              onTimeUpdate={(e) => {
                const video = e.currentTarget;
                const ahead = video.currentTime - watchedUntil.current;
                if (!video.seeking && ahead > 0 && ahead < 2)
                  watchedUntil.current = video.currentTime;
                setActive(activeChapterIndex(video.currentTime));
              }}
              onSeeking={(e) => {
                const video = e.currentTarget;
                if (mustWatch && video.currentTime > watchedUntil.current + 1)
                  video.currentTime = watchedUntil.current;
              }}
              onEnded={() => {
                markGuideVideoWatched();
                onWatched?.();
              }}
              className="aspect-video w-full"
            />
          </div>

          {/* PC에서는 목록이 영상 높이를 넘지 않고 안에서 스크롤된다 */}
          <div className="relative min-h-0 flex-1 overflow-y-auto border-t border-gray-200 lg:w-72 lg:flex-none lg:overflow-visible lg:border-l lg:border-t-0">
            <ol
              aria-label="구간 목록"
              className="space-y-0.5 p-2 lg:absolute lg:inset-0 lg:overflow-y-auto"
            >
              {GUIDE_VIDEO.chapters.map((chapter, index) => {
                const isActive = index === active;
                return (
                  <li key={chapter.start}>
                    <button
                      type="button"
                      onClick={() => playFrom(index)}
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-gold-500",
                        isActive
                          ? "bg-gold-50 font-semibold text-gold-700"
                          : "text-gray-700 hover:bg-gray-100",
                      )}
                    >
                      <span className="w-9 shrink-0 text-xs tabular-nums text-gray-500">
                        {formatChapterTime(chapter.start)}
                      </span>
                      <span className="min-w-0">{chapter.title}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// PC 사이드바·모바일 서랍 메뉴의 배너. 대화상자는 사이드바가 들고 있어 메뉴가 다시 그려져도 닫히지 않는다.
export function GuideVideoBanner({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="mx-3 mb-2 flex w-[calc(100%-1.5rem)] items-center gap-2.5 rounded-xl border border-gold-300 bg-gold-50 p-3 text-left text-navy-900 outline-none hover:bg-gold-100 focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-900">
        <PlayCircle className="h-4 w-4 text-gold-300" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-bold">시작 안내 영상</span>
        <span className="block text-[11px] text-gray-500">
          {GUIDE_VIDEO.durationLabel} · 구간별로 골라 보기
        </span>
      </span>
      <ChevronRight
        className="ml-auto h-4 w-4 shrink-0 opacity-60"
        aria-hidden="true"
      />
    </button>
  );
}

// 대상 기수의 대시보드 첫 진입 때 한 번만 띄운다. 닫으면 다시 자동으로 뜨지 않는다.
// 휴대폰에서는 끝까지 본 기록이 생길 때까지 들어올 때마다 닫지 못하게 띄운다.
export function GuideVideoAutoOpen({
  eligible,
  watched = false,
}: {
  eligible: boolean;
  /** 회원 계정에 끝까지 본 기록이 있는지 */
  watched?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [mustWatch, setMustWatch] = useState(false);

  useEffect(() => {
    if (!eligible) return;
    // 다른 안내 창이 이미 떠 있으면 겹치지 않게 이번에는 띄우지 않는다.
    if (document.querySelector('[role="dialog"]')) return;
    const forced = needsForcedGuideVideo(watched);
    if (!claimGuideVideoAutoOpen() && !forced) return;
    setMustWatch(forced);
    holdOtherAutoPopups();
    setOpen(true);
  }, [eligible, watched]);

  // 영상이 떠 있는 채로 화면을 벗어나도 기다리던 팝업이 뜨게 한다.
  useEffect(() => {
    if (!open) return;
    holdOtherAutoPopups();
    return releaseOtherAutoPopups;
  }, [open]);

  return (
    <GuideVideoDialog
      open={open}
      mustWatch={mustWatch}
      onWatched={() => setMustWatch(false)}
      onOpenChange={(next) => {
        setOpen(next);
        // 닫는 것과 같은 렌더에서 기다리던 팝업을 열어 문의 팝업이 끼어들지 않게 한다.
        if (!next) releaseOtherAutoPopups();
      }}
    />
  );
}
