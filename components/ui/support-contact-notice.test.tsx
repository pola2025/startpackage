import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  SupportContactCard,
  SupportContactPopup,
} from "./support-contact-notice";

describe("SupportContactNotice", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it("on a phone asks to submit on a PC every time, then shows the chat popup unless dismissed today", async () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: true })),
    );
    const first = render(<SupportContactPopup />);
    await screen.findByRole("heading", { name: "자료 제출은 PC에서 해 주세요" });
    expect(screen.getAllByRole("dialog")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "확인" }));
    await screen.findByRole("heading", { name: "문의는 채팅으로 남겨주세요" });
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    first.unmount();

    // 문의 안내를 오늘 하루 닫아 두어도 PC 제출 안내는 다시 뜬다
    localStorage.setItem(
      "support-contact-notice-dismissed-until-v1",
      new Date(Date.now() + 3600_000).toISOString(),
    );
    render(<SupportContactPopup />);
    await screen.findByRole("heading", { name: "자료 제출은 PC에서 해 주세요" });
    fireEvent.click(screen.getByRole("button", { name: "확인" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("leads with the chat entry buttons in the dashboard popup", async () => {
    render(<SupportContactPopup />);

    expect(
      await screen.findByRole("heading", {
        name: "문의는 채팅으로 남겨주세요",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /디자인 문의하기/ }),
    ).toHaveAttribute("href", "/dashboard/communication?new=design");
    expect(
      screen.getByRole("link", { name: /자료·정보 추가 전달/ }),
    ).toHaveAttribute("href", "/dashboard/communication?new=materials");
    expect(
      screen.getByRole("link", { name: "그 밖의 문의 남기기" }),
    ).toHaveAttribute("href", "/dashboard/communication");
  });

  it("says what the phone and mail contacts are for in the popup", async () => {
    render(<SupportContactPopup />);
    await screen.findByRole("heading", { name: "문의는 채팅으로 남겨주세요" });

    expect(screen.getByRole("link", { name: "010-9897-9834" })).toHaveAttribute(
      "href",
      "tel:01098979834",
    );
    expect(screen.getByText("홈페이지·마케팅 문의 전용")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "mkt@polarad.co.kr" }),
    ).toHaveAttribute("href", "mailto:mkt@polarad.co.kr");
    expect(screen.getByText("4MB가 넘는 파일·영상 전달")).toBeInTheDocument();
  });

  it("puts the designer's direct number first in the popup", async () => {
    render(<SupportContactPopup />);
    await screen.findByRole("heading", { name: "문의는 채팅으로 남겨주세요" });

    const links = screen.getAllByRole("link", { name: /^010-/ });
    expect(links[0]).toHaveTextContent("010-6624-6615");
    expect(links[0]).toHaveAttribute("href", "tel:01066246615");
    expect(screen.getByText("시안·로고·인쇄물 디자인 문의")).toBeInTheDocument();
  });

  it("remembers the today-only dismissal", async () => {
    render(<SupportContactPopup />);
    await screen.findByRole("heading", { name: "문의는 채팅으로 남겨주세요" });

    fireEvent.click(screen.getByLabelText("오늘 하루 보지 않기"));
    fireEvent.click(screen.getByRole("button", { name: "닫기" }));

    await waitFor(() =>
      expect(
        localStorage.getItem("support-contact-notice-dismissed-until-v1"),
      ).toBeTruthy(),
    );
  });

  it("shows the chat buttons above the labelled contacts in the fixed desktop card", () => {
    render(<SupportContactCard />);

    expect(
      screen.getByRole("link", { name: "디자인 문의하기" }),
    ).toHaveAttribute("href", "/dashboard/communication?new=design");
    expect(
      screen.getByRole("link", { name: "자료·정보 추가 전달" }),
    ).toHaveAttribute("href", "/dashboard/communication?new=materials");
    expect(screen.getByRole("link", { name: "010-9897-9834" })).toHaveAttribute(
      "href",
      "tel:01098979834",
    );
    expect(screen.getByText("홈페이지·마케팅 문의 전용")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "mkt@polarad.co.kr" }),
    ).toHaveAttribute("href", "mailto:mkt@polarad.co.kr");
    expect(screen.getByText("4MB가 넘는 파일·영상 전달")).toBeInTheDocument();
  });
});
