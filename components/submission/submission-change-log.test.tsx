import React from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { SubmissionChangeLog } from "./submission-change-log";

beforeEach(() => vi.stubGlobal("React", React));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("펼치면 수정 시각(한국 시간)과 바뀐 내용을 보여 준다", async () => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      items: [
        {
          id: "1",
          createdAt: Date.UTC(2026, 11, 23, 5, 30),
          changes: [
            { field: "업종", before: "광고업", after: "컨설팅업" },
            { field: "네이버클라우드PW" },
          ],
        },
      ],
    }),
  });
  vi.stubGlobal("fetch", fetchMock);
  const { container } = render(<SubmissionChangeLog url="/x" />);
  expect(fetchMock).not.toHaveBeenCalled();
  const details = container.querySelector("details")!;
  details.open = true;
  details.dispatchEvent(new Event("toggle"));
  expect(await screen.findByText(/2026\. 12\. 23\. 오후 2:30/)).toBeInTheDocument();
  expect(container).toHaveTextContent("업종: 광고업 → 컨설팅업");
  expect(container).toHaveTextContent("네이버 클라우드 비밀번호: 새로 변경함");
});
