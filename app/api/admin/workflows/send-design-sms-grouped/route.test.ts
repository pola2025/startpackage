import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  callDataService: vi.fn(),
  sendMemberNotice: vi.fn(),
  resolveNoticeOutcome: vi.fn(),
  recordMemberNotice: vi.fn(),
  logOutboundNotice: vi.fn(),
}));

vi.mock("@/auth", () => ({
  auth: async () => ({ user: { id: "admin-1", role: "operator", name: "운영" } }),
}));
vi.mock("@/lib/prisma", () => ({ default: {} }));
vi.mock("@/lib/d1/runtime", () => ({ isD1RuntimeEnabled: () => true }));
vi.mock("@/lib/d1/service-client", () => ({ callDataService: mocks.callDataService }));
vi.mock("@/lib/d1/route-errors", () => ({ dataServiceErrorResponse: () => null }));
vi.mock("@/lib/notification/memberNotice", () => ({
  sendMemberNotice: mocks.sendMemberNotice,
  resolveNoticeOutcome: mocks.resolveNoticeOutcome,
  recordMemberNotice: mocks.recordMemberNotice,
}));
vi.mock("@/lib/notification/notificationService", () => ({
  logOutboundNotice: mocks.logOutboundNotice,
}));

import { POST } from "./route";

describe("단체 시안 안내", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.callDataService.mockImplementation(async (_op: string, input: { userId: string }) => ({
      user: { id: input.userId, 이름: input.userId, 연락처: "01066246615" },
      workflows: [{ type: "명함" }],
    }));
    mocks.sendMemberNotice.mockResolvedValue({ via: "sms", channel: "LMS" });
    mocks.resolveNoticeOutcome.mockResolvedValue({ channel: "LMS", status: "성공" });
  });

  it("기록은 한 건씩 저장하고 저장하지 못한 건수를 알려 준다", async () => {
    let saving = 0;
    let most = 0;
    mocks.recordMemberNotice.mockImplementation(async (input: { userId: string }) => {
      most = Math.max(most, ++saving);
      await new Promise((resolve) => setTimeout(resolve, 1));
      saving--;
      if (input.userId === "u2") throw new Error("저장 실패");
    });

    const data = ["u1", "u2", "u3", "u4"].map((userId) => ({ userId, workflowIds: ["w"] }));
    const response = await POST(
      new Request("https://x/api", { method: "POST", body: JSON.stringify({ data }) }) as never,
    );

    expect(await response.json()).toMatchObject({ success: 4, failed: 0, recordFailed: 1 });
    expect(most).toBe(1);
    expect(mocks.recordMemberNotice).toHaveBeenCalledTimes(4);
    expect(mocks.logOutboundNotice).toHaveBeenCalledTimes(3);
  });
});
