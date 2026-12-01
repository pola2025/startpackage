import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { GuideVideoDialog } from "./guide-video-notice";

describe("GuideVideoDialog 크게 보기", () => {
  it("안내 문구를 보여 주고 버튼을 누르면 영상을 전체 화면으로 연다", () => {
    const requestFullscreen = vi.fn().mockResolvedValue(undefined);
    const play = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(HTMLMediaElement.prototype, "play", {
      configurable: true,
      value: play,
    });
    Object.defineProperty(HTMLElement.prototype, "requestFullscreen", {
      configurable: true,
      value: requestFullscreen,
    });

    render(<GuideVideoDialog open onOpenChange={() => {}} />);

    expect(screen.getByText(/전체 화면으로 크게 보세요/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "크게 보기" }));
    expect(requestFullscreen).toHaveBeenCalledTimes(1);
  });
});
