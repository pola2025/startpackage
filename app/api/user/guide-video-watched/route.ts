import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { isD1RuntimeEnabled } from "@/lib/d1/runtime";
import { callDataService } from "@/lib/d1/service-client";

// POST: 시작 안내 영상을 끝까지 본 시각을 회원에게 남긴다. 이미 있으면 그대로 둔다.
export async function POST() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return NextResponse.json({ error: "로그인이 필요합니다" }, { status: 401 });
  }
  try {
    // shortcut: 운영은 D1 런타임이라 Prisma 분기를 두지 않았다, Prisma 로 돌리게 되면 여기서 update 한다.
    if (isD1RuntimeEnabled()) {
      await callDataService("shared-domain/guide-video-watched", { userId });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[guide-video-watched]", (error as Error).message?.slice(0, 200));
    return NextResponse.json({ error: "저장하지 못했습니다" }, { status: 500 });
  }
}
