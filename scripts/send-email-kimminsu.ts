/**
 * 김민수님 이메일 재발송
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
      from: "스타트패키지 <noreply@polaai.co.kr>",
      to: ["aksenanrkd@naver.com"],
      subject: "기본 지원 종료일 안내",
      html: emailHtml,
    }),
  });
  const data = await res.json();
  console.log("김민수님 이메일 발송:", res.ok ? "✅ 성공" : "❌ 실패");
  console.log("수신자: aksenanrkd@naver.com");
  console.log("Message ID:", data.id);
}

send();
