/**
 * tlaroc2020@naver.com 별도 안내 이메일 발송
 */
import { config } from "dotenv";
config({ path: ".env" });

const emailHtml = `<p>[스타트패키지] 기본 지원 종료일은 2025년 12월 31일입니다.</p>`;

async function send() {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: "폴라애드 <noreply@polaai.co.kr>",
      to: ["tlaroc2020@naver.com"],
      subject: "기본 지원 종료일 안내",
      html: emailHtml,
    }),
  });
  const data = await res.json();
  console.log("이메일 발송:", res.ok ? "✅ 성공" : "❌ 실패");
  console.log("수신자: tlaroc2020@naver.com");
  console.log("Message ID:", data.id);
}

send();
