/**
 * 기본 지원 종료일 안내 - 문자 및 이메일 발송 스크립트
 * 실행: npx tsx scripts/send-expiry-notifications.ts
 */

import { config } from "dotenv";
config({ path: ".env" });

import { sendSMS } from "../lib/sms/ncpSensClient";

// 발송 대상자 목록
const recipients = [
  { name: "김지완", phone: "01051814465", email: "kyjkyj4465@gmail.com" },
  { name: "김민수", phone: "01079257958", email: "ksenanrkd@naver.com" },
  { name: "정승화", phone: "01052228176", email: "hare_guu@naver.com" },
  { name: "이빈", phone: "01086630131", email: "matrixbin@naver.com" },
  { name: "유희강", phone: "01031931001", email: "yhk7205@naver.com" },
  { name: "안정현", phone: "01052447919", email: "dksxlawkd7919@naver.com" },
];

// 문자 메시지 생성 (이모지 제거 - NCP SENS 미지원)
function getSMSContent(name: string): string {
  return `[스타트패키지] ${name} 대표님의 기본 지원 종료일은 2025년 12월 31일입니다.`;
}

// 이메일 HTML 생성
function getEmailHTML(): string {
  return `<p>[스타트패키지] 기본 지원 종료일은 2025년 12월 31일입니다.</p>`;
}

// 이메일 발송 함수
async function sendEmail(to: string): Promise<{ success: boolean; messageId?: string }> {
  const RESEND_API_KEY = process.env.RESEND_API_KEY;

  if (!RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY가 설정되지 않았습니다.");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: "스타트패키지 <noreply@polaai.co.kr>",
      to: [to],
      subject: "기본 지원 종료일 안내",
      html: getEmailHTML(),
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "이메일 발송 실패");
  }

  const data = await response.json();
  return { success: true, messageId: data.id };
}

// 메인 실행
async function main() {
  console.log("========================================");
  console.log("기본 지원 종료일 안내 발송 시작");
  console.log("========================================\n");

  const results: { name: string; sms: string; email: string }[] = [];

  for (const recipient of recipients) {
    console.log(`\n📤 ${recipient.name}님 발송 중...`);

    let smsResult = "실패";
    let emailResult = "실패";

    // SMS 발송
    try {
      const smsContent = getSMSContent(recipient.name);
      await sendSMS(recipient.phone, smsContent);
      smsResult = "성공";
      console.log(`  ✅ SMS 발송 성공: ${recipient.phone}`);
    } catch (error: any) {
      console.log(`  ❌ SMS 발송 실패: ${error.message}`);
    }

    // 이메일 발송
    try {
      const emailRes = await sendEmail(recipient.email);
      emailResult = "성공";
      console.log(`  ✅ 이메일 발송 성공: ${recipient.email} (ID: ${emailRes.messageId})`);
    } catch (error: any) {
      console.log(`  ❌ 이메일 발송 실패: ${error.message}`);
    }

    results.push({ name: recipient.name, sms: smsResult, email: emailResult });

    // API 부하 방지를 위한 대기
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  // 결과 요약
  console.log("\n========================================");
  console.log("발송 결과 요약");
  console.log("========================================");

  console.log("\n| 이름 | SMS | 이메일 |");
  console.log("|------|-----|--------|");
  for (const r of results) {
    console.log(`| ${r.name} | ${r.sms} | ${r.email} |`);
  }

  const smsSuccess = results.filter((r) => r.sms === "성공").length;
  const emailSuccess = results.filter((r) => r.email === "성공").length;

  console.log(`\n📊 SMS: ${smsSuccess}/${results.length} 성공`);
  console.log(`📊 이메일: ${emailSuccess}/${results.length} 성공`);
}

main().catch(console.error);
