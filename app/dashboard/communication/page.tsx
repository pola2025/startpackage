"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  DESIGNER_PHONE,
  DESIGNER_TEL,
} from "@/components/ui/support-contact-notice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  MessageSquare,
  Send,
  Paperclip,
  Plus,
  CheckCircle,
  Clock,
  Loader2,
  Calendar as CalendarIcon,
  ChevronLeft,
  Camera,
  Image as ImageIcon,
  FolderOpen,
  Download,
} from "lucide-react";
import { ImageModal } from "@/components/ui/image-modal";
import Image from "next/image";
import { useIsMobile } from "@/hooks/use-media-query";
import { DraggableBottomSheet } from "@/components/ui/bottom-sheet";
import {
  AttachmentFileChip,
  AttachmentPreview,
} from "@/components/communication/attachment-file-chip";
import {
  COMMUNICATION_UPLOAD_ACCEPT,
  COMMUNICATION_UPLOAD_MAX_BYTES,
  COMMUNICATION_UPLOAD_MAX_LABEL,
  isImageAttachment,
} from "@/lib/communication/attachments";

import { format } from "date-fns";
import { ko } from "date-fns/locale";

interface CommunicationThread {
  id: string;
  title: string;
  category: string;
  status: string;
  lastReplyAt: string;
  createdAt: string;
  expectedCompletionDate: string | null;
  messages: CommunicationMessage[];
  _count: {
    messages: number;
  };
}

interface CommunicationMessage {
  id: string;
  authorType: string;
  authorName: string;
  content: string;
  attachments: string[];
  createdAt: string;
  expectedCompletionDate: string | null;
  isReadByUser: boolean;
  readByUserAt: string | null;
  isReadByAdmin: boolean;
  readByAdminAt: string | null;
}

// 버튼으로 들어온 문의(/dashboard/communication?new=design 등)의 작성창 설정
type NewThreadPresetKey = "general" | "design" | "materials";
const NEW_THREAD_PRESETS: Record<
  NewThreadPresetKey,
  {
    category: string;
    title: string;
    heading: string;
    description: string;
    placeholder: string;
    submitLabel: string;
  }
> = {
  general: {
    category: "일반",
    title: "",
    heading: "새 문의 작성",
    description: "문의 내용을 작성하시면 관리자가 확인 후 답변드립니다",
    placeholder: "문의 내용을 자세히 입력해주세요",
    submitLabel: "등록",
  },
  design: {
    category: "디자인",
    title: "디자인 문의",
    heading: "디자인 문의",
    description: "내용을 남기시면 담당 디자이너가 확인한 뒤 답변드립니다",
    placeholder:
      "어떤 제작물의 어느 부분이 궁금하신지 적어주세요.\n예) 명함 뒷면 연락처 글씨 크기",
    submitLabel: "등록",
  },
  materials: {
    category: "추가자료",
    title: "추가 자료 전달",
    heading: "자료·정보 추가 전달",
    description: "제출 이후에 더 보내실 서류나 바뀐 정보를 남겨주세요",
    placeholder:
      "어떤 자료인지, 어디에 반영하면 되는지 적어주세요.\n예) 바뀐 사업자등록증, 명함에 넣을 새 주소",
    submitLabel: "보내기",
  },
};

export default function UserCommunicationPage() {
  // useSearchParams 는 Suspense 경계 안에서만 쓸 수 있다.
  return (
    <Suspense fallback={null}>
      <UserCommunicationContent />
    </Suspense>
  );
}

function UserCommunicationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [threads, setThreads] = useState<CommunicationThread[]>([]);
  const [selectedThread, setSelectedThread] =
    useState<CommunicationThread | null>(null);
  const [loading, setLoading] = useState(true);
  const [newThreadOpen, setNewThreadOpen] = useState(false);

  // 새 스레드 작성
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("일반");
  const [newContent, setNewContent] = useState("");
  const [newAttachments, setNewAttachments] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);
  const [newPresetKey, setNewPresetKey] =
    useState<NewThreadPresetKey>("general");
  const newPreset = NEW_THREAD_PRESETS[newPresetKey];

  // 작성창을 닫거나 등록을 마치면 입력값과 프리셋을 처음 상태로 돌린다.
  const resetNewThreadForm = () => {
    setNewTitle("");
    setNewCategory("일반");
    setNewContent("");
    setNewAttachments([]);
    setNewPresetKey("general");
  };

  // ?new=design|materials 로 들어오면 해당 프리셋으로 작성창을 연다.
  const newParam = searchParams.get("new");
  useEffect(() => {
    if (newParam !== "design" && newParam !== "materials") return;
    const preset = NEW_THREAD_PRESETS[newParam];
    setNewPresetKey(newParam);
    setNewTitle(preset.title);
    setNewCategory(preset.category);
    setNewContent("");
    setNewAttachments([]);
    setSelectedThread(null);
    setNewThreadOpen(true);
    // 새로고침할 때 작성창이 다시 열리지 않게 주소에서 값을 뺀다.
    router.replace("/dashboard/communication", { scroll: false });
  }, [newParam, router]);

  // 답글 작성
  const [replyContent, setReplyContent] = useState("");
  const [replyAttachments, setReplyAttachments] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);

  // 새 메시지 알림
  const [newMessageAlert, setNewMessageAlert] = useState(false);
  const [lastMessageCount, setLastMessageCount] = useState(0);
  const [messageCursor, setMessageCursor] = useState<string | null>(null);
  const [loadingMoreMessages, setLoadingMoreMessages] = useState(false);
  const [threadCursor, setThreadCursor] = useState<string | null>(null);
  const [loadingMoreThreads, setLoadingMoreThreads] = useState(false);

  // 이미지 첨부 바텀시트 상태
  const [attachmentSheetOpen, setAttachmentSheetOpen] = useState(false);

  // 모바일 감지
  const isMobile = useIsMobile();

  // 상대 시간 표시 함수
  const getRelativeTime = (date: string): string => {
    const now = new Date();
    const targetDate = new Date(date);
    const diffInSeconds = Math.floor(
      (now.getTime() - targetDate.getTime()) / 1000,
    );

    if (diffInSeconds < 60) return "방금 전";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}분 전`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)}시간 전`;
    if (diffInSeconds < 604800)
      return `${Math.floor(diffInSeconds / 86400)}일 전`;

    return format(targetDate, "M월 d일 HH:mm", { locale: ko });
  };

  // 날짜별 메시지 그룹핑 (역순 - 최신 메시지가 위로)
  const groupMessagesByDate = (messages: CommunicationMessage[]) => {
    const groups: Array<
      | { type: "date"; date: string }
      | { type: "message"; data: CommunicationMessage; index: number }
    > = [];
    let currentDate: string | null = null;

    // 메시지를 역순으로 순회 (최신 메시지부터)
    [...messages].reverse().forEach((message, reverseIndex) => {
      const originalIndex = messages.length - 1 - reverseIndex;
      const messageDate = format(new Date(message.createdAt), "yyyy-MM-dd", {
        locale: ko,
      });

      if (messageDate !== currentDate) {
        groups.push({ type: "date", date: messageDate });
        currentDate = messageDate;
      }

      groups.push({ type: "message", data: message, index: originalIndex });
    });

    return groups;
  };

  // 연속 메시지 체크 (역순에서는 다음 메시지와 비교)
  const isConsecutiveMessage = (
    currentMsg: CommunicationMessage,
    nextMsg: CommunicationMessage | null,
  ): boolean => {
    if (!nextMsg) return false;

    const sameAuthor = currentMsg.authorType === nextMsg.authorType;
    const timeDiff =
      new Date(nextMsg.createdAt).getTime() -
      new Date(currentMsg.createdAt).getTime();
    const withinFiveMinutes = timeDiff < 5 * 60 * 1000;

    return sameAuthor && withinFiveMinutes;
  };

  // 알림 수신 처리기는 처음 렌더의 값을 잡고 있으므로 열린 문의는 ref 로 읽는다
  const selectedThreadIdRef = useRef<string | null>(null);
  selectedThreadIdRef.current = selectedThread?.id ?? null;

  const fetchThreads = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        "/api/communication/threads?pageSize=20",
      );
      const data = await response.json();

      if (response.ok) {
        setThreads(Array.isArray(data) ? data : (data.items ?? []));
        setThreadCursor(data.nextCursor ?? null);
        // 선택된 스레드 업데이트
        const openThreadId = selectedThreadIdRef.current;
        if (openThreadId) {
          const response = await fetch(
            `/api/communication/threads/${openThreadId}?pageSize=50`,
          );
          // 받는 사이 다른 문의를 열었으면 덮어쓰지 않는다
          if (response.ok && selectedThreadIdRef.current === openThreadId) {
            const updated = await response.json();

            const updatedMessages = Array.isArray(updated.messages)
              ? updated.messages
              : (updated.messages?.items ?? []);
            setMessageCursor(updated.messages?.nextCursor ?? null);
            updated.messages = updatedMessages;
            // 새 메시지 감지
            if (
              lastMessageCount > 0 &&
              updated.messages.length > lastMessageCount
            ) {
              setNewMessageAlert(true);
            }

            setSelectedThread(updated);
            setLastMessageCount(updated.messages.length);
          }
        }
      }
    } catch (error) {
      console.error("Failed to fetch threads:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadMoreThreads = async () => {
    if (!threadCursor || loadingMoreThreads) return;
    setLoadingMoreThreads(true);
    try {
      const response = await fetch(
        `/api/communication/threads?pageSize=20&cursor=${encodeURIComponent(threadCursor)}`,
      );
      if (!response.ok) return;
      const page = await response.json();
      setThreads((current) => [...current, ...(page.items ?? [])]);
      setThreadCursor(page.nextCursor ?? null);
    } finally {
      setLoadingMoreThreads(false);
    }
  };

  // 스레드 선택 시 읽음 처리
  const handleSelectThread = async (thread: CommunicationThread) => {
    const response = await fetch(
      `/api/communication/threads/${thread.id}?pageSize=50`,
    );
    const detail = response.ok ? await response.json() : thread;
    const messages = Array.isArray(detail.messages)
      ? detail.messages
      : (detail.messages?.items ?? []);
    setSelectedThread({ ...thread, ...detail, messages });
    setMessageCursor(detail.messages?.nextCursor ?? null);
    setLastMessageCount(messages.length);
    setNewMessageAlert(false);

    // 읽음 처리
    try {
      await fetch("/api/communication/mark-read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadId: thread.id }),
      });
    } catch (error) {
      console.error("Failed to mark as read:", error);
    }
  };

  const loadMoreMessages = async () => {
    if (!selectedThread || !messageCursor || loadingMoreMessages) return;
    setLoadingMoreMessages(true);
    try {
      const response = await fetch(
        `/api/communication/threads/${selectedThread.id}?pageSize=50&cursor=${encodeURIComponent(messageCursor)}`,
      );
      if (!response.ok) return;
      const page = await response.json();
      const older = Array.isArray(page.messages)
        ? page.messages
        : (page.messages?.items ?? []);
      setSelectedThread((current) =>
        current
          ? {
              ...current,
              messages: [...current.messages, ...older].sort(
                (a, b) =>
                  new Date(a.createdAt).getTime() -
                  new Date(b.createdAt).getTime(),
              ),
            }
          : current,
      );
      setMessageCursor(page.messages?.nextCursor ?? null);
    } finally {
      setLoadingMoreMessages(false);
    }
  };

  useEffect(() => {
    fetchThreads();

    // ✅ SSE 연결로 실시간 스레드 업데이트
    const eventSource = new EventSource("/api/notifications/stream");

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === "new_message") {
          console.log("📩 새 메시지 도착, 스레드 목록 새로고침");
          fetchThreads(); // 스레드 목록 자동 새로고침
        }
      } catch (error) {
        console.error("SSE 메시지 파싱 실패:", error);
      }
    };

    eventSource.onerror = (error) => {
      console.error("❌ SSE 연결 오류:", error);
      eventSource.close();
    };

    return () => {
      console.log("🔌 문의하기 페이지 SSE 연결 종료");
      eventSource.close();
    };
  }, []);

  const handleFileUpload = async (file: File, isNewThread: boolean = false) => {
    // 영상 파일만 제외
    if (file.type.startsWith("video/")) {
      alert(
        "영상 파일은 업로드할 수 없습니다.\n영상은 mkt@polarad.co.kr로 메일 발송 부탁드립니다.",
      );
      return;
    }

    // 서버 함수 본문 한도 때문에 이보다 큰 파일은 메일로 받는다.
    if (file.size > COMMUNICATION_UPLOAD_MAX_BYTES) {
      alert(
        `파일 크기는 ${COMMUNICATION_UPLOAD_MAX_LABEL} 이하여야 합니다.\n더 큰 파일은 mkt@polarad.co.kr로 메일 발송 부탁드립니다.`,
      );
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      // 1:1 문의 첨부 이미지는 슬랙 Q&A 채널에 원본을 올린다.
      formData.append("purpose", "inquiry");

      const response = await fetch("/api/communication/upload", {
        method: "POST",
        body: formData,
      });

      // 413 에러 등 JSON이 아닌 응답 처리
      if (!response.ok) {
        if (response.status === 413) {
          alert(
            `파일이 너무 큽니다. ${COMMUNICATION_UPLOAD_MAX_LABEL} 이하의 파일만 업로드 가능합니다.\n더 큰 파일은 mkt@polarad.co.kr로 메일 발송 부탁드립니다.`,
          );
          return;
        }

        let errorMessage = "업로드 실패";
        try {
          const data = await response.json();
          errorMessage = data.error || errorMessage;
        } catch {
          errorMessage = `업로드 실패 (${response.status})`;
        }
        alert(errorMessage);
        return;
      }

      const data = await response.json();
      if (isNewThread) {
        setNewAttachments([...newAttachments, data.url]);
      } else {
        setReplyAttachments([...replyAttachments, data.url]);
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert("업로드 중 오류가 발생했습니다.\n네트워크 연결을 확인해주세요.");
    } finally {
      setUploading(false);
    }
  };

  const handleCreateThread = async () => {
    if (!newTitle.trim() || !newContent.trim()) {
      alert("제목과 내용을 입력해주세요");
      return;
    }

    setCreating(true);
    try {
      const response = await fetch("/api/communication/threads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          category: newCategory,
          content: newContent,
          attachments: newAttachments,
        }),
      });

      if (response.ok) {
        resetNewThreadForm();
        setNewThreadOpen(false);
        fetchThreads();
      } else {
        alert("문의 등록 실패");
      }
    } catch (error) {
      console.error("Create thread error:", error);
      alert("문의 등록 중 오류가 발생했습니다");
    } finally {
      setCreating(false);
    }
  };

  const handleSendReply = async () => {
    if (!selectedThread || !replyContent.trim()) return;

    setSending(true);
    try {
      const response = await fetch("/api/communication/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId: selectedThread.id,
          content: replyContent,
          attachments: replyAttachments,
        }),
      });

      if (response.ok) {
        setReplyContent("");
        setReplyAttachments([]);
        fetchThreads();
      } else {
        alert("답글 전송 실패");
      }
    } catch (error) {
      console.error("Send reply error:", error);
      alert("답글 전송 중 오류가 발생했습니다");
    } finally {
      setSending(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return (
          <Badge
            variant="outline"
            className="bg-yellow-50 text-yellow-700 border-yellow-200"
          >
            <Clock className="w-3 h-3 mr-1" />
            대기중
          </Badge>
        );
      case "in_progress":
        return (
          <Badge
            variant="outline"
            className="bg-gold-50 text-navy-700 border-gold-200"
          >
            진행중
          </Badge>
        );
      case "resolved":
        return (
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200"
          >
            <CheckCircle className="w-3 h-3 mr-1" />
            완료
          </Badge>
        );
      default:
        return null;
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "방금";
    if (minutes < 60) return `${minutes}분 전`;
    if (hours < 24) return `${hours}시간 전`;
    if (days < 7) return `${days}일 전`;
    return date.toLocaleDateString("ko-KR");
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div
      className={`${isMobile && selectedThread ? "h-[calc(100dvh-60px)]" : ""}`}
    >
      {/* 헤더 - 모바일 상세뷰에서는 숨김 */}
      {(!isMobile || !selectedThread) && (
        <>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                문의하기
              </h1>
              <p className="text-gray-600 mt-1 md:mt-2 text-sm md:text-base">
                담당자와 1:1 문의 및 답변
              </p>
              <p className="mt-1 text-sm text-gray-600">
                디자이너 직접 연락{" "}
                <a
                  href={DESIGNER_TEL}
                  className="font-semibold text-navy-700 underline underline-offset-2"
                >
                  {DESIGNER_PHONE}
                </a>
              </p>
            </div>
            <Dialog
              open={newThreadOpen}
              onOpenChange={(open) => {
                setNewThreadOpen(open);
                if (!open) resetNewThreadForm();
              }}
            >
              <DialogTrigger asChild>
                <Button
                  className="bg-navy-900 hover:bg-navy-800"
                  size={isMobile ? "sm" : "default"}
                >
                  <Plus className="w-4 h-4 mr-1 md:mr-2" />
                  <span className="hidden sm:inline">새 문의 작성</span>
                  <span className="sm:hidden">문의</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>{newPreset.heading}</DialogTitle>
                  <DialogDescription>{newPreset.description}</DialogDescription>
                </DialogHeader>

                {/* 입력 영역 */}
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">제목</Label>
                    <Input
                      id="title"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="문의 제목을 입력하세요"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">카테고리</Label>
                    <Select value={newCategory} onValueChange={setNewCategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="디자인">디자인</SelectItem>
                        <SelectItem value="추가자료">추가자료</SelectItem>
                        <SelectItem value="홈페이지">홈페이지</SelectItem>
                        <SelectItem value="일반">일반</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="content">내용</Label>
                    <Textarea
                      id="content"
                      value={newContent}
                      onChange={(e) => setNewContent(e.target.value)}
                      placeholder={newPreset.placeholder}
                      rows={6}
                      className="resize-none"
                    />
                  </div>
                  {newAttachments.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {newAttachments.map((url, idx) => (
                        <div key={idx} className="relative w-20 h-20">
                          <AttachmentPreview url={url} className="w-20 h-20" />
                          <button
                            onClick={() =>
                              setNewAttachments(
                                newAttachments.filter((_, i) => i !== idx),
                              )
                            }
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div>
                    <input
                      type="file"
                      id="new-thread-file"
                      accept={COMMUNICATION_UPLOAD_ACCEPT}
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file, true);
                        e.target.value = "";
                      }}
                      disabled={uploading}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={uploading}
                      onClick={() =>
                        document.getElementById("new-thread-file")?.click()
                      }
                    >
                      <Paperclip className="w-4 h-4 mr-2" />
                      {uploading ? "업로드 중..." : "파일 첨부"}
                    </Button>
                  </div>
                </div>

                {/* 안내 영역 (아코디언) */}
                <details
                  className="rounded-lg border border-gray-200 bg-gray-50"
                  open={newPresetKey === "materials"}
                >
                  <summary className="flex items-center gap-2 px-4 py-3 cursor-pointer text-sm font-medium text-gray-700 select-none list-none">
                    <MessageSquare className="w-4 h-4 text-gray-400 shrink-0" />
                    파일 첨부 안내
                  </summary>
                  <div className="px-4 pb-3 text-xs text-gray-500 space-y-1 border-t border-gray-200 pt-3">
                    <p>
                      • 이미지와 문서(PDF·한글·오피스·ZIP), 파일당{" "}
                      {COMMUNICATION_UPLOAD_MAX_LABEL}까지 가능
                    </p>
                    <p>
                      • {COMMUNICATION_UPLOAD_MAX_LABEL}가 넘는 파일과 영상은{" "}
                      <a
                        href="mailto:mkt@polarad.co.kr"
                        className="text-gold-600 underline font-medium"
                      >
                        mkt@polarad.co.kr
                      </a>
                      로 메일 발송 부탁드립니다
                    </p>
                  </div>
                </details>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setNewThreadOpen(false);
                      resetNewThreadForm();
                    }}
                  >
                    취소
                  </Button>
                  <Button
                    onClick={handleCreateThread}
                    disabled={
                      creating || !newTitle.trim() || !newContent.trim()
                    }
                    className="bg-navy-900 hover:bg-navy-800"
                  >
                    {creating ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : null}
                    {creating ? "등록 중..." : newPreset.submitLabel}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* 안내 배너 (아코디언) */}
          <details className="rounded-lg border border-gold-200 bg-gold-50 mb-5">
            <summary className="flex items-center gap-2 px-4 py-3 cursor-pointer select-none list-none">
              <MessageSquare className="w-4 h-4 text-gold-600 shrink-0" />
              <span className="text-sm font-semibold text-navy-900">
                문의 안내사항
              </span>
              <span className="text-xs text-gray-500 ml-1">
                — 영업일 기준 1~2일 내 처리
              </span>
            </summary>
            <div className="px-4 pb-4 border-t border-gold-200 pt-3">
              <ul className="space-y-1.5 text-xs md:text-sm text-gray-600">
                <li>
                  • 문의 사항은{" "}
                  <span className="font-medium text-navy-800">
                    영업일 기준 1일 이내
                  </span>{" "}
                  답변드립니다.
                </li>
                <li>
                  • 주말은 업무 처리가 어려우며, 평일 기준으로 처리됩니다.
                </li>
                <li>
                  • 긴급사항(홈페이지 사용불가, 광고계정 정지 등) 외에는 반드시
                  본 게시판을 이용해 주시기 바랍니다.
                </li>
                <li>
                  • 문의사항 메일:{" "}
                  <a
                    href="mailto:mkt@polarad.co.kr"
                    className="text-gold-600 underline font-medium"
                  >
                    mkt@polarad.co.kr
                  </a>
                </li>
              </ul>
            </div>
          </details>
        </>
      )}

      <div
        className={`grid grid-cols-1 lg:grid-cols-3 gap-6 ${isMobile && selectedThread ? "h-full" : ""}`}
      >
        {/* 스레드 목록 - 모바일: 선택된 스레드가 있으면 숨김 */}
        <Card
          className={`lg:col-span-1 flex flex-col ${selectedThread ? "hidden lg:flex" : "flex"} h-[calc(100dvh-300px)] md:h-[calc(100vh-250px)]`}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold text-gray-900">
                내 문의 목록
              </CardTitle>
              {threads.length > 0 && (
                <span className="text-xs text-gray-400 font-medium">
                  {threads.length}건
                </span>
              )}
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto pt-0 px-3 pb-3">
            {loading ? (
              <div className="flex items-center justify-center py-12 gap-2 text-gray-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">불러오는 중...</span>
              </div>
            ) : threads.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                  <MessageSquare className="w-7 h-7 text-gray-300" />
                </div>
                <p className="text-sm text-gray-500 mb-1">
                  문의 내역이 없습니다
                </p>
                <p className="text-xs text-gray-400">
                  위 버튼으로 새 문의를 작성해보세요
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {threads.map((thread) => (
                  <div
                    key={thread.id}
                    onClick={() => handleSelectThread(thread)}
                    className={`p-3.5 rounded-lg cursor-pointer transition-all border ${
                      selectedThread?.id === thread.id
                        ? "bg-gold-50 border-gold-300 shadow-sm"
                        : "bg-white border-gray-200 hover:border-gold-200 hover:bg-gold-50/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate leading-snug">
                          {thread.title}
                        </p>
                      </div>
                      {getStatusBadge(thread.status)}
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Badge
                          variant="outline"
                          className="text-[10px] px-1.5 py-0 h-4 font-normal"
                        >
                          {thread.category}
                        </Badge>
                        <span className="text-[11px] text-gray-400">
                          {thread._count.messages}개
                        </span>
                      </div>
                      <span className="text-[11px] text-gray-400">
                        {formatTime(thread.lastReplyAt)}
                      </span>
                    </div>
                  </div>
                ))}
                {threadCursor && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={loadMoreThreads}
                    disabled={loadingMoreThreads}
                  >
                    {loadingMoreThreads ? "불러오는 중..." : "이전 문의 더보기"}
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 대화 내용 - 모바일: 스레드 선택 시에만 표시 */}
        <Card
          className={`lg:col-span-2 flex flex-col ${selectedThread ? "flex" : "hidden lg:flex"} ${isMobile ? "h-full border-0 shadow-none rounded-none" : "h-[calc(100vh-250px)]"}`}
        >
          {selectedThread ? (
            <>
              <CardHeader
                className={`border-b ${isMobile ? "py-3 px-4 bg-white sticky top-0 z-20" : "py-4"}`}
              >
                <div className="flex items-center gap-3">
                  {/* 모바일 뒤로가기 버튼 */}
                  {isMobile && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedThread(null)}
                      className="h-9 w-9 shrink-0"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </Button>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <CardTitle
                        className={`${isMobile ? "text-base" : "text-xl"} truncate`}
                      >
                        {selectedThread.title}
                      </CardTitle>
                      {getStatusBadge(selectedThread.status)}
                    </div>
                    {!isMobile && (
                      <div className="flex items-center gap-2 mt-1">
                        <Badge
                          variant="outline"
                          className="text-xs font-normal"
                        >
                          {selectedThread.category}
                        </Badge>
                        <span className="text-xs text-gray-400">
                          {selectedThread._count?.messages ?? selectedThread.messages.length}개 메시지 ·{" "}
                          {formatTime(selectedThread.lastReplyAt)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </CardHeader>

              {/* 새 메시지 알림 */}
              {newMessageAlert && (
                <div className="sticky top-0 z-10 mx-3 sm:mx-6 mt-3">
                  <div className="bg-navy-900 text-white px-4 py-2 rounded-lg shadow-lg flex items-center justify-between animate-bounce">
                    <span className="text-sm font-medium">
                      새 메시지가 도착했습니다
                    </span>
                    <button
                      onClick={() => setNewMessageAlert(false)}
                      className="text-white hover:text-gray-200"
                    >
                      ×
                    </button>
                  </div>
                </div>
              )}

              {messageCursor && (
                <div className="px-3 sm:px-6">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={loadMoreMessages}
                    disabled={loadingMoreMessages}
                  >
                    {loadingMoreMessages
                      ? "불러오는 중..."
                      : "이전 메시지 더보기"}
                  </Button>
                </div>
              )}

              {/* 메시지 목록 - 모바일 패딩 최적화 */}
              <CardContent
                className={`flex-1 overflow-y-auto p-3 sm:p-6 space-y-4 bg-gray-50 ${isMobile ? "pb-36" : ""}`}
              >
                {groupMessagesByDate(selectedThread.messages).map(
                  (item, groupIndex) => {
                    if (item.type === "date") {
                      return (
                        <div
                          key={`date-${groupIndex}`}
                          className="flex items-center gap-3 my-6"
                        >
                          <div className="flex-1 h-px bg-gray-300" />
                          <span className="text-xs text-gray-600 font-semibold px-3 py-1 bg-white rounded-full border border-gray-200 shadow-sm">
                            {format(
                              new Date(item.date),
                              "yyyy년 M월 d일 EEEE",
                              { locale: ko },
                            )}
                          </span>
                          <div className="flex-1 h-px bg-gray-300" />
                        </div>
                      );
                    }

                    const message = item.data;
                    const nextMessage =
                      item.index < selectedThread.messages.length - 1
                        ? selectedThread.messages[item.index + 1]
                        : null;
                    const isConsecutive = isConsecutiveMessage(
                      message,
                      nextMessage,
                    );

                    // 시스템 메시지 렌더링
                    if (message.authorType === "system") {
                      return (
                        <div
                          key={message.id}
                          className="flex justify-center my-4"
                        >
                          <div className="max-w-[90%] sm:max-w-[70%] bg-gray-100 border border-gray-200 rounded-lg p-4 text-center">
                            <div className="flex items-center justify-center gap-2 mb-2">
                              <span className="text-xs font-semibold text-gray-500">
                                시스템 안내
                              </span>
                            </div>
                            <p className="whitespace-pre-wrap text-sm text-gray-600 leading-relaxed">
                              {message.content}
                            </p>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div key={message.id}>
                        <div
                          className={`flex ${message.authorType === "admin" ? "justify-start" : "justify-end"} ${
                            isConsecutive ? "mt-1" : "mt-4"
                          }`}
                        >
                          <div
                            className={`max-w-[85%] sm:max-w-[80%] ${message.authorType === "admin" ? "" : ""}`}
                          >
                            {/* 작성자 정보 (연속 메시지가 아닐 때만 표시) */}
                            {!isConsecutive && (
                              <div
                                className={`flex items-center gap-2 mb-1 ${message.authorType === "admin" ? "" : "justify-end"}`}
                              >
                                <span className="text-xs font-semibold text-gray-700">
                                  {message.authorName}
                                </span>
                                {message.authorType === "admin" && (
                                  <Badge className="bg-gold-100 text-navy-700 border-gold-300 text-[10px] py-0 px-2">
                                    관리자
                                  </Badge>
                                )}
                                <span className="text-xs text-gray-500">
                                  {format(
                                    new Date(message.createdAt),
                                    "HH:mm",
                                    { locale: ko },
                                  )}
                                </span>
                              </div>
                            )}

                            {/* 메시지 버블 */}
                            <div
                              className={`rounded-lg p-4 ${
                                message.authorType === "admin"
                                  ? "bg-white border-2 border-gold-200"
                                  : "bg-navy-900 text-white"
                              } ${isConsecutive ? "shadow-sm" : "shadow-md"}`}
                            >
                              <p
                                className={`whitespace-pre-wrap text-sm ${message.authorType === "admin" ? "text-gray-800" : "text-white"}`}
                              >
                                {message.content}
                              </p>
                              {message.authorType === "admin" &&
                                message.expectedCompletionDate && (
                                  <div className="flex items-center gap-1 text-sm text-gold-600 mt-3 bg-gold-50 px-3 py-1.5 rounded-full inline-flex w-fit">
                                    <CalendarIcon className="w-4 h-4 flex-shrink-0" />
                                    <span className="font-medium text-xs sm:text-sm">
                                      완료 예상일:{" "}
                                      {format(
                                        new Date(
                                          message.expectedCompletionDate,
                                        ),
                                        "yyyy년 M월 d일",
                                        { locale: ko },
                                      )}
                                    </span>
                                  </div>
                                )}
                              {message.attachments.length > 0 && (
                                <div className="space-y-2 mt-3">
                                  {message.attachments.map((url, idx) =>
                                    !isImageAttachment(url) ? (
                                      <div key={idx}>
                                        <AttachmentFileChip
                                          url={url}
                                          tone={
                                            message.authorType === "admin"
                                              ? "light"
                                              : "dark"
                                          }
                                        />
                                      </div>
                                    ) : (
                                      <div
                                        key={idx}
                                        className="relative w-full"
                                      >
                                        <Image
                                          src={url}
                                          alt="첨부 이미지"
                                          width={800}
                                          height={600}
                                          className="rounded-lg max-w-full h-auto border"
                                          unoptimized
                                        />
                                        <a
                                          href={url}
                                          download
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className={`mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                                            message.authorType === "admin"
                                              ? "bg-gold-100 text-navy-700 hover:bg-gold-200"
                                              : "bg-white/20 text-white hover:bg-white/30"
                                          }`}
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            // 직접 다운로드 시도
                                            fetch(url)
                                              .then((res) => res.blob())
                                              .then((blob) => {
                                                const blobUrl =
                                                  window.URL.createObjectURL(
                                                    blob,
                                                  );
                                                const a =
                                                  document.createElement("a");
                                                a.href = blobUrl;
                                                a.download =
                                                  url.split("/").pop() ||
                                                  "download";
                                                document.body.appendChild(a);
                                                a.click();
                                                document.body.removeChild(a);
                                                window.URL.revokeObjectURL(
                                                  blobUrl,
                                                );
                                              })
                                              .catch(() => {
                                                // fallback: 새 탭에서 열기
                                                window.open(url, "_blank");
                                              });
                                            e.preventDefault();
                                          }}
                                        >
                                          <Download className="w-3.5 h-3.5" />
                                          다운로드
                                        </a>
                                      </div>
                                    ),
                                  )}
                                </div>
                              )}
                              {/* 연속 메시지일 때는 상대 시간 표시 */}
                              {isConsecutive && (
                                <p
                                  className={`text-[10px] mt-2 ${message.authorType === "admin" ? "text-gray-400" : "text-gold-200"}`}
                                >
                                  {getRelativeTime(message.createdAt)}
                                </p>
                              )}
                              {/* 읽음 상태 표시 */}
                              {message.authorType === "user" &&
                                message.isReadByAdmin &&
                                message.readByAdminAt && (
                                  <p className="text-[10px] mt-1 text-green-500">
                                    읽음 ·{" "}
                                    {format(
                                      new Date(message.readByAdminAt),
                                      "M월 d일 HH:mm",
                                      { locale: ko },
                                    )}
                                  </p>
                                )}
                              {message.authorType === "admin" &&
                                message.isReadByUser &&
                                message.readByUserAt && (
                                  <p className="text-[10px] mt-1 text-gray-400">
                                    읽음 ·{" "}
                                    {format(
                                      new Date(message.readByUserAt),
                                      "M월 d일 HH:mm",
                                      { locale: ko },
                                    )}
                                  </p>
                                )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  },
                )}
              </CardContent>

              {/* 답글 작성 - 모바일 최적화 */}
              <div
                className={`p-3 sm:p-4 border-t ${isMobile ? "fixed-input-above-tab" : "bg-white"}`}
              >
                <div className="space-y-2">
                  {replyAttachments.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {replyAttachments.map((url, idx) => (
                        <div
                          key={idx}
                          className="relative w-14 h-14 sm:w-16 sm:h-16"
                        >
                          <AttachmentPreview
                            url={url}
                            className="w-14 h-14 sm:w-16 sm:h-16"
                          />
                          <button
                            onClick={() =>
                              setReplyAttachments(
                                replyAttachments.filter((_, i) => i !== idx),
                              )
                            }
                            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                            aria-label="첨부 이미지 삭제"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 모바일 입력 UI */}
                  {isMobile ? (
                    <div className="flex items-end gap-2">
                      <input
                        type="file"
                        id="reply-file"
                        accept={COMMUNICATION_UPLOAD_ACCEPT}
                        capture="environment"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(file, false);
                          e.target.value = "";
                        }}
                        disabled={uploading}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={uploading}
                        onClick={() => setAttachmentSheetOpen(true)}
                        className="h-10 w-10 shrink-0"
                      >
                        <Paperclip className="w-5 h-5 text-gray-500" />
                      </Button>
                      <Textarea
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        placeholder="메시지 입력..."
                        className="resize-none min-h-[60px] max-h-[160px] text-base flex-1 py-3"
                        rows={2}
                      />
                      <Button
                        onClick={handleSendReply}
                        disabled={!replyContent.trim() || sending}
                        size="icon"
                        className="h-10 w-10 shrink-0"
                      >
                        <Send className="w-5 h-5" />
                      </Button>
                    </div>
                  ) : (
                    /* 데스크탑 입력 UI */
                    <>
                      <Textarea
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        onKeyDown={(e) => {
                          // Enter로 전송, Shift+Enter로 줄바꿈
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            if (replyContent.trim() && !sending) {
                              handleSendReply();
                            }
                          }
                        }}
                        placeholder="답글을 입력하세요... (Enter: 전송, Shift+Enter: 줄바꿈)"
                        className="resize-none min-h-[100px] text-base"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <input
                            type="file"
                            id="reply-file-desktop"
                            accept={COMMUNICATION_UPLOAD_ACCEPT}
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleFileUpload(file, false);
                              e.target.value = "";
                            }}
                            disabled={uploading}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            disabled={uploading}
                            onClick={() =>
                              document
                                .getElementById("reply-file-desktop")
                                ?.click()
                            }
                          >
                            <Paperclip className="w-4 h-4 mr-2" />
                            {uploading ? "업로드 중..." : "파일"}
                          </Button>
                        </div>
                        <Button
                          onClick={handleSendReply}
                          disabled={!replyContent.trim() || sending}
                        >
                          <Send className="w-4 h-4 mr-2" />
                          {sending ? "전송 중..." : "전송"}
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </>
          ) : (
            <CardContent className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <MessageSquare className="w-8 h-8 text-gray-300" />
                </div>
                <p className="text-sm font-medium text-gray-500 mb-1">
                  문의를 선택하세요
                </p>
                <p className="text-xs text-gray-400">
                  왼쪽 목록에서 문의를 선택하면
                  <br />
                  대화 내용을 확인할 수 있습니다
                </p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>

      {/* 이미지 첨부 바텀시트 (모바일) */}
      <DraggableBottomSheet
        open={attachmentSheetOpen}
        onOpenChange={setAttachmentSheetOpen}
        title="파일 첨부"
        description="첨부할 파일을 선택하세요 (영상 제외)"
      >
        <div className="p-4 pb-8">
          <div className="grid grid-cols-3 gap-3">
            <input
              type="file"
              id="camera-input-comm"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleFileUpload(file, false);
                  setAttachmentSheetOpen(false);
                }
                e.target.value = "";
              }}
              disabled={uploading}
            />
            <button
              onClick={() =>
                document.getElementById("camera-input-comm")?.click()
              }
              disabled={uploading}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-gray-200 hover:border-gold-300 hover:bg-gold-50 transition-colors"
            >
              <div className="w-12 h-12 rounded-full bg-gold-100 flex items-center justify-center">
                <Camera className="w-6 h-6 text-gold-600" />
              </div>
              <span className="text-sm font-medium text-gray-700">카메라</span>
            </button>

            <input
              type="file"
              id="gallery-input-comm"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleFileUpload(file, false);
                  setAttachmentSheetOpen(false);
                }
                e.target.value = "";
              }}
              disabled={uploading}
            />
            <button
              onClick={() =>
                document.getElementById("gallery-input-comm")?.click()
              }
              disabled={uploading}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-gray-200 hover:border-gold-300 hover:bg-gold-50 transition-colors"
            >
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <ImageIcon className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-sm font-medium text-gray-700">갤러리</span>
            </button>

            <input
              type="file"
              id="file-input-comm"
              accept={COMMUNICATION_UPLOAD_ACCEPT}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleFileUpload(file, false);
                  setAttachmentSheetOpen(false);
                }
                e.target.value = "";
              }}
              disabled={uploading}
            />
            <button
              onClick={() =>
                document.getElementById("file-input-comm")?.click()
              }
              disabled={uploading}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-gray-200 hover:border-gold-300 hover:bg-gold-50 transition-colors"
            >
              <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                <FolderOpen className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-sm font-medium text-gray-700">파일</span>
            </button>
          </div>
          {uploading && (
            <div className="mt-4 text-center text-sm text-gray-500">
              업로드 중...
            </div>
          )}
        </div>
      </DraggableBottomSheet>
    </div>
  );
}
