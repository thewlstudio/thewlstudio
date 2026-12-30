import type { Metadata } from "next";
import "./manage.css";
import { getSessionExpiry } from "@/lib/manage-auth";
import { ToastProvider } from "./_components/Toast";
import SessionWatcher from "./_components/SessionWatcher";
import { TourProvider } from "./_components/tour/TourProvider";
import ChecklistTracker from "./_components/checklist/ChecklistTracker";

// 인증 쿠키를 읽는 분기나 개별 페이지 설정과 무관하게 관리 화면 전체를 비캐시로 유지한다.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: { default: "홈페이지 관리", template: "%s | 홈페이지 관리" },
    // 관리 화면은 검색엔진에 절대 노출되면 안 된다
    robots: { index: false, follow: false, nocache: true },
};

export default async function ManageLayout({ children }: { children: React.ReactNode }) {
    const expiresAt = await getSessionExpiry();
    // 사이트 본문과 분리된 밝은 배경 — 루트 레이아웃의 검정 배경을 덮는다
    return (
        <div className="bg-neutral-50 text-black min-h-screen">
            <ToastProvider>
                <TourProvider>
                    {/* 만료 안내는 화면 맨 위에서 자리를 차지해 제목·이동 링크를 가리지 않는다 */}
                    {expiresAt && <SessionWatcher expiresAt={expiresAt} />}
                    {children}
                    <ChecklistTracker />
                </TourProvider>
            </ToastProvider>
        </div>
    );
}
