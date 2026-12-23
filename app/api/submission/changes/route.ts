import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { callCore } from "@/lib/d1/core-client";
import { dataServiceErrorResponse } from "@/lib/d1/route-errors";

// GET: 로그인한 수강생 본인의 정보 수정 기록
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = session.user.id;
    const result = await callCore("submission-changes-list", userId, { userId });
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const response = dataServiceErrorResponse(error);
    if (response) return response;
    console.error("GET /api/submission/changes error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
