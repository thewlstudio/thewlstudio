"use client";

import Link from "./_components/GuardedLink";
import { useId, useState, useSyncExternalStore } from "react";
import SetupChecklist from "./_components/checklist/SetupChecklist";
import { checklist, STEPS } from "./_components/checklist/storage";

const TIPS = [
    <>위에서 고칠 항목을 고르고, 목록에서 수정할 내용을 눌러요.</>,
    <>고친 뒤 화면 아래의 <b>저장하기</b>를 누르면 홈페이지에 바로 반영돼요. 누르기 전에는 바뀌지 않아요.</>,
    <>실수해도 괜찮아요. 삭제는 <b>휴지통</b>으로 가서 <b>되돌리기</b>가 되고, 잠깐 숨기려면 <b>홈페이지에서 숨김</b>을 선택하세요.</>,
];

/**
 * 허브의 처음 사용 안내. 관리 항목 아래에 한 줄로 접혀 있고, 누르면 요약 세 가지와 처음 설정 목록이 펼쳐진다.
 * 숨기면 이 브라우저에서는 나타나지 않으며 사용 안내 화면에서 다시 보이게 할 수 있다.
 */
export default function FirstTimeGuide() {
    // 서버에서는 숨긴 상태로 그리고, 브라우저에 저장된 값을 읽어 보여준다 (깜빡임·불일치 방지)
    const snap = useSyncExternalStore(checklist.subscribe, checklist.snapshot, () => "|h");
    const [open, setOpen] = useState(false);
    const panelId = useId();
    const [doneList, hiddenFlag] = snap.split("|");
    if (hiddenFlag === "h") return null;

    const done = new Set(doneList ? doneList.split(",") : []);
    const count = STEPS.filter((s) => done.has(s.id)).length;

    return (
        <section data-tour="hub-checklist" aria-labelledby={`${panelId}-title`} className="mt-3 rounded-2xl border border-neutral-200 bg-white">
            <h2 id={`${panelId}-title`}>
                <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpen((v) => !v)}
                    className="flex w-full min-h-12 items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold hover:bg-neutral-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                >
                    <span className="min-w-0 break-keep">
                        처음이신가요? <span className="font-semibold text-neutral-600">사용법과 처음 설정 {count}/{STEPS.length}</span>
                    </span>
                    <span className="shrink-0 text-neutral-600 underline underline-offset-4">{open ? "접기" : "펼치기"}</span>
                </button>
            </h2>
            <div id={panelId} hidden={!open} className="border-t border-neutral-200 p-4 md:p-5">
                <ol className="space-y-2.5 text-sm text-neutral-700 leading-relaxed">
                    {TIPS.map((tip, i) => (
                        <li key={i} className="flex gap-3">
                            <span aria-hidden="true" className="w-6 h-6 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                            <span>{tip}</span>
                        </li>
                    ))}
                </ol>
                <hr className="my-5 border-neutral-200" />
                <SetupChecklist done={done} />
                <div className="flex flex-wrap items-center gap-3 mt-5">
                    <Link
                        href="/manage/help"
                        className="h-11 px-4 rounded-lg border-2 border-black text-sm font-bold flex items-center hover:bg-black hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                    >
                        자세한 사용 안내 보기
                    </Link>
                    <button
                        type="button"
                        onClick={() => checklist.setHidden(true)}
                        className="h-11 px-3 text-sm font-semibold text-neutral-600 hover:text-black underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black rounded-sm"
                    >
                        이 안내 숨기기
                    </button>
                </div>
            </div>
        </section>
    );
}
