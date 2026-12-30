import { describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const auth = vi.hoisted(() => vi.fn());
vi.mock("@/auth", () => ({ auth }));

describe("마케팅 연장 신청 종료", () => {
  it("로그인하지 않은 요청은 거부한다", async () => {
    auth.mockResolvedValueOnce(null);
    expect((await POST()).status).toBe(401);
  });

  it("로그인한 회원에게도 신청 종료를 알린다", async () => {
    auth.mockResolvedValueOnce({ user: { id: "fixture" } });
    const response = await POST();
    expect(response.status).toBe(410);
    expect(await response.json()).toEqual({ error: "신청이 종료되었습니다." });
  });
});
