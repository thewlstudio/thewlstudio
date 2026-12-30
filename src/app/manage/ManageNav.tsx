"use client";

import Link from "./_components/GuardedLink";
import { logout } from "./actions";
import { confirmLeaveIfDirty } from "@/lib/formDirtyGuard";
import TourButton from "./_components/tour/TourButton";
import { useState } from "react";
import { useManageMutation } from "./_components/useManageMutation";
import { callManageAction } from "./_components/callManageAction";

/**
 * /manage 하위 화면(로그인 화면 제외)에서 공통으로 쓰는 상단 바.
 * 허브(수정 화면은 목록)로 돌아가는 링크 + 현재 화면 제목 + 로그아웃을 한 곳에서 관리한다.
 *
 * 강사 수정/생성 화면처럼 폼에 미저장 변경사항이 있을 수 있는 페이지에서도
 * 그대로 쓰이므로, 두 액션(허브로 이동 / 로그아웃) 모두 formDirtyGuard를
 * 거쳐 실수로 변경사항을 잃어버리지 않게 확인한다. 내부 링크는 실제 Next
 * 탐색만 검사하므로 새 탭 클릭에는 묻지 않는다. 저장 중에는 이동·로그아웃을
 * 막고, 폼이 없는 화면(허브·목록)에서는 확인 없이 통과한다.
 */
export default function ManageNav({
    title,
    showHubLink = true,
    back = { href: "/manage", label: "관리 허브" },
    eyebrow,
}: {
    title: string;
    showHubLink?: boolean;
    /** 왼쪽 위 되돌아가기 링크. 목록이 있는 수정 화면은 그 목록을 가리킨다. */
    back?: { href: string; label: string };
    /** 제목 위 작은 글씨. 수정 화면은 "작업물 수정"처럼 지금 하는 일을 적고 제목에는 항목 이름을 쓴다. */
    eyebrow?: string;
}) {
    const mutation = useManageMutation();
    const [error, setError] = useState<string | null>(null);
    return (
        <header className={eyebrow ? "" : "mb-8"}>
            <div className="flex flex-wrap items-center justify-between gap-x-3">
            {showHubLink && (
                <Link
                    href={back.href}
                    className="min-h-11 flex items-center text-sm font-semibold text-neutral-500 hover:text-black underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black rounded-sm"
                >
                    ← {back.label}
                </Link>
            )}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-auto">
            <TourButton />
            <Link
                data-tour="nav-help"
                href="/manage/help"
                className="text-sm font-semibold text-neutral-500 hover:text-black transition-colors underline underline-offset-4 min-h-11 px-1 flex items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black rounded-sm"
            >
                사용 안내
            </Link>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    if (!confirmLeaveIfDirty()) return;
                    mutation.run(async (isCurrent) => {
                        setError(null);
                        const result = await callManageAction(async () => { await logout(); return { ok: true }; });
                        if (isCurrent() && !result.ok) setError(result.error);
                    });
                }}
            >
                <button
                    type="submit"
                    disabled={mutation.isBusy}
                    className="text-sm font-semibold text-neutral-500 hover:text-black transition-colors underline underline-offset-4 min-h-11 px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black rounded-sm"
                >
                    {mutation.isPending ? "로그아웃 중…" : "로그아웃"}
                </button>
                {error && <p role="alert" className="text-sm font-semibold text-red-600 mt-1">{error}</p>}
            </form>
            </div>
            </div>
            {eyebrow ? (
                <p className="mt-1 text-sm font-bold text-neutral-600">{eyebrow}</p>
            ) : (
                <p className="mt-1 mb-1.5 text-[10px] font-bold tracking-[0.35em] text-neutral-500 uppercase">White Light Studio</p>
            )}
            <h1 className="text-2xl md:text-3xl font-black tracking-tight break-words [word-break:keep-all]">{title}</h1>
        </header>
    );
}
