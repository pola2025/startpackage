import { calculateDday, formatDday } from "@/lib/utils";

// 머리 상자의 자료 제출 마감 줄.
// 기수에 저장된 자료제출마감일(개강일 + 21일, 4주차 첫 수업일)로 계산해 옆의 "마감 D-n" 표시와 같은 날을 가리킨다.
// 마감일이 없는 기수는 줄을 숨긴다.
export default function SubmissionDeadlineLine({
  deadline,
}: {
  deadline: Date | string | null | undefined;
}) {
  if (!deadline) return null;
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return null;

  // calculateDday·formatDday 는 넘긴 Date 의 시각을 바꾸므로 복사본을 넘긴다.
  const daysRemaining = calculateDday(new Date(date));
  const expired = daysRemaining < 0;

  return (
    <p
      className={`text-[11px] mt-0.5 font-medium ${
        daysRemaining <= 7 ? "text-amber-700" : "text-gray-500"
      }`}
    >
      {expired ? (
        <>
          자료 제출 기간 종료 — 추가 진행은{" "}
          <a
            href="/dashboard/communication"
            className="underline font-semibold"
          >
            관리자 문의
          </a>
        </>
      ) : (
        <>자료 제출 마감 {formatDday(new Date(date))}</>
      )}
    </p>
  );
}
