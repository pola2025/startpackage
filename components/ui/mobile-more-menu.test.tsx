import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("next-auth/react", () => ({ signOut: vi.fn() }));

import { MobileMoreMenu } from "./mobile-more-menu";

function OpenMenu({ onGuideVideoOpen }: { onGuideVideoOpen: () => void }) {
  const [open, setOpen] = useState(true);
  return (
    <MobileMoreMenu
      open={open}
      onOpenChange={setOpen}
      userName="수강생"
      unreadCount={0}
      onGuideVideoOpen={onGuideVideoOpen}
    />
  );
}

describe("MobileMoreMenu guide video item", () => {
  afterEach(() => {
    cleanup();
  });

  it("closes the menu first and then asks for the guide video", async () => {
    const onGuideVideoOpen = vi.fn();
    render(<OpenMenu onGuideVideoOpen={onGuideVideoOpen} />);

    fireEvent.click(screen.getByRole("button", { name: "시작 안내 영상" }));

    await waitFor(() => expect(onGuideVideoOpen).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
