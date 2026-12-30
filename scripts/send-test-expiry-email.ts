/**
 * 서비스 만료 안내 이메일 테스트 발송 스크립트
 * 실행: npx tsx scripts/send-test-expiry-email.ts
 */

import { config } from "dotenv";
config({ path: ".env" });

const emailHtml = `<p>[스타트패키지] 기본 지원 종료일은 2025년 12월 31일입니다.</p>`;

async function sendTestEmail() {
  const RESEND_API_KEY = process.env.RESEND_API_KEY;

  if (!RESEND_API_KEY) {
    console.error("❌ RESEND_API_KEY가 설정되지 않았습니다.");
    process.exit(1);
  }

  console.log("📧 테스트 이메일 발송 중...");
  console.log("   수신자: framei@naver.com");
  console.log("   제목: [테스트] 기본 지원 종료일 안내");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "스타트패키지 <noreply@polaai.co.kr>",
        to: ["framei@naver.com"],
        subject: "[테스트] 기본 지원 종료일 안내",
        html: emailHtml,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("❌ Resend API 오류:", error);
      process.exit(1);
    }

    const data = await response.json();
    console.log("✅ 이메일 발송 성공!");
    console.log("   Message ID:", data.id);
  } catch (error) {
    console.error("❌ 이메일 발송 실패:", error);
    process.exit(1);
  }
}

sendTestEmail();
