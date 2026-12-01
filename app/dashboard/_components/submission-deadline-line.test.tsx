import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import SubmissionDeadlineLine from "./submission-deadline-line";

// 29기: 개강 2026-11-25, 자료제출마감일 = 개강일 + 21일
const DEADLINE = "2026-12-16T00:00:00.000Z";

function at(iso: string) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(iso));
}

describe("SubmissionDeadlineLine", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("counts down to the deadline stored on the cohort without the old 4-week note", () => {
    at("2026-12-01T03:00:00.000Z");
    render(<SubmissionDeadlineLine deadline={DEADLINE} />);

    const line = screen.getByText("자료 제출 마감 D-15");
    expect(line).toHaveClass("text-gray-500");
    expect(line).not.toHaveTextContent("교육시작");
  });

  it("turns amber in the last week and shows D-Day on the deadline itself", () => {
    at("2026-12-12T03:00:00.000Z");
    const view = render(<SubmissionDeadlineLine deadline={DEADLINE} />);
    expect(screen.getByText("자료 제출 마감 D-4")).toHaveClass(
      "text-amber-700",
    );
    view.unmount();

    at("2026-12-16T03:00:00.000Z");
    render(<SubmissionDeadlineLine deadline={new Date(DEADLINE)} />);
    expect(screen.getByText("자료 제출 마감 D-Day")).toBeInTheDocument();
  });

  it("points to the admin inquiry after the deadline", () => {
    at("2026-12-17T03:00:00.000Z");
    render(<SubmissionDeadlineLine deadline={DEADLINE} />);

    expect(screen.getByText(/자료 제출 기간 종료/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "관리자 문의" })).toHaveAttribute(
      "href",
      "/dashboard/communication",
    );
  });

  it("hides the line when the cohort has no deadline", () => {
    const empty = render(<SubmissionDeadlineLine deadline={null} />);
    expect(empty.container).toBeEmptyDOMElement();
    empty.unmount();

    const broken = render(<SubmissionDeadlineLine deadline="not-a-date" />);
    expect(broken.container).toBeEmptyDOMElement();
  });

  it("does not change the date object it was given", () => {
    at("2026-12-01T03:00:00.000Z");
    const deadline = new Date(DEADLINE);
    render(<SubmissionDeadlineLine deadline={deadline} />);
    expect(deadline.toISOString()).toBe(DEADLINE);
  });
});
