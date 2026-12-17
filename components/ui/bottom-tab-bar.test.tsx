import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }));

import { BottomTabBar } from "./bottom-tab-bar";

describe("BottomTabBar inquiry tab", () => {
  afterEach(() => cleanup());

  it("shows the inquiry tab in the middle with the unread count", () => {
    render(<BottomTabBar pendingDesignCount={0} unreadCount={3} />);

    const links = screen.getAllByRole("link");
    expect(links.map((l) => l.textContent)).toEqual([
      "홈",
      "제작현황",
      "3문의하기",
      "시안확인",
    ]);
    expect(links[2]).toHaveAttribute("href", "/dashboard/communication");
  });
});
