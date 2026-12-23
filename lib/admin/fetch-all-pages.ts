const MAX_PAGES = 40;

/**
 * 커서로 나뉜 관리자 목록을 끝까지 받는다. 검색·필터·통계를 화면에서 계산하는 목록용이다.
 * 다음 페이지는 X-Next-Cursor 헤더나 본문 nextCursor 로 알린다.
 * shortcut: 최대 2,000건(50건 × 40쪽), 그보다 커지면 검색·필터를 서버로 옮긴다
 */
export async function fetchAllPages<T>(
  url: string,
  pick: (body: any) => T[] = (body) => body,
): Promise<T[]> {
  const items: T[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const params = new URLSearchParams({ pageSize: "50" });
    if (cursor) params.set("cursor", cursor);
    const response: Response = await fetch(`${url}?${params}`);
    if (!response.ok) throw new Error(`목록 조회 실패 (${response.status})`);
    const body = await response.json();
    items.push(...pick(body));
    cursor = response.headers.get("X-Next-Cursor") ?? body?.nextCursor ?? null;
    if (!cursor) return items;
  }
  throw new Error("목록이 너무 많아 모두 불러오지 못했습니다.");
}
