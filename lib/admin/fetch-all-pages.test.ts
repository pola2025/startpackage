import { afterEach, expect, it, vi } from "vitest";
import { fetchAllPages } from "./fetch-all-pages";

afterEach(() => vi.unstubAllGlobals());

it("헤더와 본문 커서를 따라 마지막 쪽까지 이어 받는다", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ tips: [1] }, { headers: { "X-Next-Cursor": "a/b" } }))
    .mockResolvedValueOnce(Response.json({ tips: [2], nextCursor: "c" }))
    .mockResolvedValueOnce(Response.json({ tips: [3], nextCursor: null }));
  vi.stubGlobal("fetch", fetchMock);
  expect(await fetchAllPages<number>("/x", (body) => body.tips)).toEqual([1, 2, 3]);
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
    "/x?pageSize=50",
    "/x?pageSize=50&cursor=a%2Fb",
    "/x?pageSize=50&cursor=c",
  ]);
});

it("중간에 실패하면 일부만 보여 주지 않고 오류를 낸다", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 500 })));
  await expect(fetchAllPages("/x")).rejects.toThrow("500");
});
