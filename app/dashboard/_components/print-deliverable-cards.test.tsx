import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { lockedWorkflowTypes } from "@/lib/design-confirm";
import PrintDeliverableCards from "./print-deliverable-cards";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));

beforeEach(() => vi.stubGlobal("React", React));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const submission = {
  사업자등록증URL: "https://example.com/a.png",
  프로필사진URL: "https://example.com/b.png",
  브랜드명: "폴라애드",
  업종: "광고업",
  은행명: "국민은행",
  계좌번호: "1",
};

const setup = (workflows: { type: string; status: string }[]) =>
  render(
    <PrintDeliverableCards
      submission={submission}
      workflows={workflows}
      basicMissing={false}
      shippingRequired
    />,
  );

describe("내 정보 확인·수정", () => {
  it("확정·발주된 품목만 변경할 수 없는 품목으로 본다", () => {
    expect(
      lockedWorkflowTypes([
        { type: "로고", status: "시안확정" },
        { type: "명함", status: "발주요청" },
        { type: "명찰", status: "시안확정" },
        { type: "대봉투", status: "시안중" },
      ]),
    ).toEqual(["로고", "명함"]);
  });

  it("이미 낸 항목은 그 항목만 저장하고 닫으며, 발주된 품목을 안내한다", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal("fetch", fetchMock);
    setup([{ type: "명함", status: "발주완료" }]);
    fireEvent.click(screen.getByText("광고업"));
    expect(screen.getByRole("dialog")).toHaveTextContent(
      "지금 변경할 수 없는 품목: 명함",
    );
    fireEvent.change(screen.getByLabelText(/업종/), {
      target: { value: "컨설팅업" },
    });
    fireEvent.click(screen.getByRole("button", { name: "저장" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      업종: "컨설팅업",
    });
  });

  it("계좌를 고칠 때는 명의자까지 이어서 확인한다", () => {
    setup([]);
    fireEvent.click(screen.getByText("국민은행"));
    expect(screen.getByRole("button", { name: "다음" })).toBeInTheDocument();
  });
});
