import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { callCore } from "@/lib/d1/core-client";
import { dataServiceErrorResponse } from "@/lib/d1/route-errors";

// GET: 관리자가 보는 수강생 정보 수정 기록
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth();
    const userRole = (session?.user as any)?.role;
    if (!session || !["super", "designer", "operator"].includes(userRole)) {
      return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
    }
    const { id: userId } = await params;
    const result = await callCore("submission-changes-list", session.user.id, { userId });
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const response = dataServiceErrorResponse(error);
    if (response) return response;
    console.error("수정 기록 조회 오류:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
