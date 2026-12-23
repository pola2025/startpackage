"use client";

import { useEffect, useRef, useState } from "react";
import { redirect } from "next/navigation";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { Sidebar } from "@/components/ui/sidebar";
import { BottomTabBar } from "@/components/ui/bottom-tab-bar";
import { DesignConfirmationModal } from "@/components/ui/design-confirmation-modal";
import { MessageNotificationModal } from "@/components/ui/message-notification-modal";
import { SystemAlertModal } from "@/components/ui/system-alert-modal";
import { CohortAnnouncementPopup } from "@/components/ui/cohort-announcement-popup";
import { MobileMoreMenu } from "@/components/ui/mobile-more-menu";
import {
  InquiryFloatingButton,
  InquiryStrip,
  SupportContactPopup,
} from "@/components/ui/support-contact-notice";
import { loginPathFor } from "@/lib/auth/return-path";
import { PrintOrderGuideStrip } from "@/components/ui/print-order-guide-notice";
import { MetaSetupStrip } from "@/components/ui/meta-setup-notice";
import {
  GuideVideoBanner,
  GuideVideoDialog,
} from "@/components/ui/guide-video-notice";
import type { MetaSetupStage } from "@/lib/submission/parts";

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(0);
  const [pendingDesignCount, setPendingDesignCount] = useState(0);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showGuideVideo, setShowGuideVideo] = useState(false);
  const [metaSetupStage, setMetaSetupStage] = useState<MetaSetupStage | null>(
    null,
  );
  // 로그인한 적이 있으면 로그아웃·세션 만료이므로 돌아갈 화면을 남기지 않는다.
  const wasAuthenticated = useRef(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  // 미확인 메시지 가져오기
  const fetchUnreadCount = async () => {
    try {
      const response = await fetch("/api/communication/unread-count");
      if (response.ok) {
        const data = await response.json();
        setUnreadCount(data.unreadCount);
      }
    } catch (error) {
      console.error("Failed to fetch unread count:", error);
    }
  };

  // 시안 검토 요청 개수 가져오기
  const fetchPendingDesignCount = async () => {
    try {
      const response = await fetch("/api/workflows/pending-confirmation");
      if (response.ok) {
        const data = await response.json();
        setPendingDesignCount(data.workflows?.length || 0);
      }
    } catch (error) {
      console.error("Failed to fetch pending design count:", error);
    }
  };

  // Meta 설정요청 단계 (메뉴의 "필수" 표시용)
  const fetchMetaSetupStage = async () => {
    try {
      const response = await fetch("/api/meta-setup");
      if (response.ok) {
        const data = await response.json();
        setMetaSetupStage(data.stage ?? null);
      }
    } catch (error) {
      console.error("Failed to fetch meta setup stage:", error);
    }
  };

  // 로그인 직후 1회만 부르고, 요청 화면이 보내는 이벤트 때만 다시 부른다 (폴링 없음)
  const userRole = (session?.user as any)?.role;
  useEffect(() => {
    if (status !== "authenticated" || userRole === "admin") return;
    fetchMetaSetupStage();
    const onUpdated = () => fetchMetaSetupStage();
    window.addEventListener("meta-setup-updated", onUpdated);
    return () => window.removeEventListener("meta-setup-updated", onUpdated);
  }, [status, userRole]);

  useEffect(() => {
    if (status === "authenticated") wasAuthenticated.current = true;
    if (status === "unauthenticated") {
      // 알림톡 버튼 등으로 바로 들어온 방문자는 로그인 뒤 이 화면으로 돌아온다.
      router.push(wasAuthenticated.current ? "/" : loginPathFor(pathname, window.location.search));
    } else if (
      status === "authenticated" &&
      userRole === "admin"
    ) {
      router.push("/admin");
    } else if (status === "authenticated") {
      // 초기 데이터 가져오기
      fetchUnreadCount();
      fetchPendingDesignCount();

      // SSE 는 끊겼을 때만 화면 이동 시 다시 연결한다
      if (
        eventSourceRef.current &&
        eventSourceRef.current.readyState !== EventSource.CLOSED
      ) {
        return;
      }
      const eventSource = new EventSource("/api/notifications/stream");
      eventSourceRef.current = eventSource;

      eventSource.onopen = () => {
        console.log("✅ SSE 연결 성공");
      };

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log("📩 SSE 이벤트 수신:", data);

          if (data.type === "new_message") {
            // 배지 카운트 새로고침
            fetchUnreadCount();

            // 문의하기 페이지가 아닌 경우에만 모달 표시
            if (!window.location.pathname.includes("/communication")) {
              setShowNotificationModal(true);
            }
          }
        } catch (error) {
          console.error("SSE 메시지 파싱 실패:", error);
        }
      };

      eventSource.onerror = (error) => {
        console.error("❌ SSE 연결 오류:", error);
        eventSource.close();
      };
    }
  }, [status, userRole, router, pathname]);

  useEffect(() => () => eventSourceRef.current?.close(), []);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-navy-900 flex items-center justify-center">
        <div className="text-white animate-pulse">로딩 중...</div>
      </div>
    );
  }

  if (
    status === "unauthenticated" ||
    (session?.user as any)?.role === "admin"
  ) {
    return null;
  }

  // 일반 사용자 레이아웃
  return (
    <div className="relative min-h-screen bg-gray-50">
      {/* 진행 관련 문의처 안내 */}
      <SupportContactPopup />

      {/* 26-3기 안내 팝업 - 비활성화 */}
      {/* <CohortAnnouncementPopup /> */}

      {/* 시스템 알림 모달 - 모든 사용자 */}
      <SystemAlertModal />

      {/* 시안 확인 자동 모달 */}
      <DesignConfirmationModal />

      {/* 메시지 알림 모달 - SSE로 제어 */}
      {showNotificationModal && (
        <MessageNotificationModal
          onRead={() => {
            fetchUnreadCount();
            setShowNotificationModal(false);
          }}
          onClose={() => setShowNotificationModal(false)}
        />
      )}

      {/* Subtle Pattern Background */}
      <div className="fixed inset-0 pattern-background opacity-50" />

      {/* Sidebar */}
      <Sidebar
        userName={session?.user?.name || "사용자"}
        unreadCount={unreadCount}
        pendingDesignCount={pendingDesignCount}
        metaSetupStage={metaSetupStage}
      />

      {/* Main Content */}
      <main className="relative lg:ml-64 pt-16 lg:pt-0 min-h-screen pb-bottom-bar">
        {/* 디자인 문의 · Meta 설정요청 · 인쇄물 발주 안내 띠 */}
        <InquiryStrip />
        <MetaSetupStrip stage={metaSetupStage} />
        <PrintOrderGuideStrip />
        {/* 사이드바가 없는 화면에서는 본문 위에서 바로 영상을 연다 */}
        <div className="pt-3 lg:hidden">
          <GuideVideoBanner onOpen={() => setShowGuideVideo(true)} />
        </div>

        <div className="mx-auto p-3 sm:p-4 md:p-6 lg:max-w-[1200px]">
          {children}
        </div>

        {/* Footer */}
        <footer className="mt-8 sm:mt-12 border-t border-gray-200 bg-white py-4 sm:py-6">
          <div className="container mx-auto px-4 text-center text-xs sm:text-sm text-gray-500">
            <p>© 비즈액터스쿨 스타트패키지. All rights reserved.</p>
          </div>
        </footer>
      </main>

      {/* PC 오른쪽 아래 디자인 문의 버튼 */}
      <InquiryFloatingButton />

      {/* 모바일 하단 탭 바 */}
      <BottomTabBar
        pendingDesignCount={pendingDesignCount}
        unreadCount={unreadCount}
        onMoreClick={() => setShowMoreMenu(true)}
      />

      {/* 모바일 더보기 메뉴 */}
      <MobileMoreMenu
        open={showMoreMenu}
        onOpenChange={setShowMoreMenu}
        userName={session?.user?.name || "사용자"}
        unreadCount={unreadCount}
        metaSetupStage={metaSetupStage}
        onGuideVideoOpen={() => setShowGuideVideo(true)}
      />

      {/* 더보기 메뉴에서 여는 시작 안내 영상 */}
      <GuideVideoDialog open={showGuideVideo} onOpenChange={setShowGuideVideo} />
    </div>
  );
}
