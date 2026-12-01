import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("next-auth/react", () => ({ signOut: vi.fn() }));

import { Sidebar } from "./sidebar";

const VIDEO_TITLE = "스타트패키지 시작 안내";

describe("Sidebar guide video banner", () => {
  afterEach(() => {
    cleanup();
  });

  it("sits right above the print order banner for every member", () => {
    render(
      <Sidebar userName="수강생" unreadCount={0} pendingDesignCount={0} />,
    );

    const videoBanner = screen.getByRole("button", { name: /시작 안내 영상/ });
    const printBanner = screen.getByRole("link", { name: /인쇄물 발주 안내/ });
    expect(
      videoBanner.compareDocumentPosition(printBanner) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("opens the video and keeps it open while the sidebar redraws", () => {
    const view = render(
      <Sidebar userName="수강생" unreadCount={0} pendingDesignCount={0} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /시작 안내 영상/ }));
    expect(
      screen.getByRole("heading", { name: VIDEO_TITLE }),
    ).toBeInTheDocument();

    // 새 메시지 수가 바뀌어 사이드바가 다시 그려져도 닫히지 않는다
    view.rerender(
      <Sidebar userName="수강생" unreadCount={3} pendingDesignCount={1} />,
    );
    expect(
      screen.getByRole("heading", { name: VIDEO_TITLE }),
    ).toBeInTheDocument();
  });
});
