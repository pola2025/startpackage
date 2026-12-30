"use client";

import { useState } from "react";
import { History } from "lucide-react";
import { getHomepageStyleName, getPreviousHomepageStyleName } from "@/lib/homepage-styles";
import { SUBMISSION_SLACK_FIELDS } from "@/lib/notification/submissionSlackFields";

interface Entry {
  id: string;
  createdAt: number;
  changes: { field: string; before?: string; after?: string | null }[];
}

const LABELS: Record<string, string> = {
  ...Object.fromEntries(SUBMISSION_SLACK_FIELDS),
  brandNameEnglish: "영문 브랜드명",
  로고제작요청사항: "로고 설명",
  문자발송사용여부: "문자발송 사용 여부",
  대표자생년월일: "대표자 생년월일",
  사업자등록증URL: "사업자등록증",
  프로필사진URL: "프로필 사진",
  로고URL: "로고 파일",
  로고예시디자인URL: "참고 로고 이미지 1",
  로고예시디자인2URL: "참고 로고 이미지 2",
  대표자신분증URL: "대표자 신분증",
  통신서비스이용증명원URL: "통신서비스 이용증명원",
  신용카드앞면URL: "신용카드 번호 면",
  해외결제카드앞면URL: "해외결제카드 앞면",
  해외결제카드뒷면URL: "해외결제카드 뒷면",
  해외결제카드유효기간: "해외결제카드 유효기간",
  해외결제카드CVC: "해외결제카드 CVC",
  MetaSetupType: "Meta 설정 계정 종류",
  MetaSetupMemo: "Meta 설정 전달 내용",
  MetaGoogleID: "Meta용 구글 ID",
  MetaGooglePW: "Meta용 구글 비밀번호",
};

const VALUE_NAMES: Record<string, string> = {
  instagram: "인스타그램",
  google: "구글",
};

function display(field: string, value?: string | null) {
  if (!value) return "삭제";
  if (field === "홈페이지스타일") return getPreviousHomepageStyleName(value) || getHomepageStyleName(value) || value;
  if (field === "MetaSetupType") return VALUE_NAMES[value] ?? value;
  return value;
}

/** 정보 수정 기록. 펼칠 때만 불러온다 (수강생 대시보드·관리자 제출정보 공용) */
export function SubmissionChangeLog({ url }: { url: string }) {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = async () => {
    setFailed(false);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(String(response.status));
      setEntries((await response.json()).items);
    } catch {
      setFailed(true);
    }
  };

  return (
    <details
      className="rounded-lg border border-slate-200 bg-white text-sm"
      onToggle={(e) => {
        if (e.currentTarget.open) load();
      }}
    >
      <summary className="flex cursor-pointer items-center gap-2 px-3 py-2.5 font-semibold text-slate-900">
        <History className="h-4 w-4 text-slate-500" />
        정보 수정 기록
        <span className="text-xs font-normal text-slate-500">최근 50건</span>
        <span className="ml-auto text-xs font-medium text-gov-blue">보기</span>
      </summary>
      <div className="max-h-72 overflow-y-auto border-t border-slate-100 px-3 py-2 text-xs">
        {failed ? (
          <p className="py-2 text-rose-700">
            기록을 불러오지 못했습니다. 접었다가 다시 펼쳐 주세요.
          </p>
        ) : !entries ? (
          <p className="py-2 text-slate-500">불러오는 중...</p>
        ) : entries.length === 0 ? (
          <p className="break-keep py-2 text-slate-500">
            아직 수정 기록이 없습니다. 2026년 12월 23일 이후에 수정한 내용부터
            기록됩니다.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {entries.map((entry) => (
              <li key={entry.id} className="space-y-1 py-2">
                <time
                  dateTime={new Date(entry.createdAt).toISOString()}
                  className="font-semibold text-slate-900"
                >
                  {new Date(entry.createdAt).toLocaleString("ko-KR", {
                    timeZone: "Asia/Seoul",
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </time>
                {entry.changes.map((change) => (
                  <p key={change.field} className="break-words text-slate-700">
                    <span className="font-medium">
                      {LABELS[change.field] ?? change.field}
                    </span>
                    {": "}
                    {change.before === undefined ? (
                      "새로 변경함"
                    ) : (
                      <>
                        <span className="text-slate-500">
                          {display(change.field, change.before)}
                        </span>
                        {" → "}
                        {display(change.field, change.after)}
                      </>
                    )}
                  </p>
                ))}
              </li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}
