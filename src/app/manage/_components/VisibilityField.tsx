"use client";

import HelpTip from "./HelpTip";

/** 저장 막대 위 한 줄 안내. 공개면 바로 반영, 숨김이면 홈페이지에 안 나온다고 알려 준다. */
export function saveNote(isCreate: boolean, isActive: boolean): string {
    if (isActive) return `${isCreate ? "추가" : "저장"}하면 홈페이지에 바로 반영돼요.`;
    return isCreate ? "추가해도 홈페이지에는 아직 나오지 않아요." : "저장하면 홈페이지에서 숨겨져요.";
}

/** 숨김일 때 폼 맨 위에 보이는 안내. `where`는 "홈페이지 크루 목록"처럼 이 항목이 나오는 자리. */
export function VisibilityBanner({ isActive, where }: { isActive: boolean; where: string }) {
    if (isActive) return null;
    return (
        <div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-bold text-amber-800">
            ‘홈페이지에서 숨김’을 선택했어요. 저장해도 {where}에는 나오지 않아요. 저장한 뒤 &lsquo;홈페이지에서 미리보기&rsquo;로 확인할 수 있어요.
        </div>
    );
}

/** 강사·Crew·Works·Studio 공통 "공개 상태" 선택. 문구와 모양을 한 곳에서 맞춘다. */
export function VisibilityField({ isActive, onChange, where }: { isActive: boolean; onChange: (next: boolean) => void; where: string }) {
    return (
        <fieldset id="visibility" tabIndex={-1} data-tour="form-visibility" aria-labelledby="visibility-title">
            <legend className="mb-1.5 flex items-center gap-2 text-sm font-bold">
                <span id="visibility-title">공개 상태</span>
                <HelpTip title="공개 상태" body={`**홈페이지에서 숨김**을 선택하면 ${where}에는 나오지 않고, 저장 후 ‘홈페이지에서 미리보기’로 확인할 수 있어요.`} />
            </legend>
            <p className="text-sm text-neutral-600 mb-2 leading-relaxed">
                숨겨도 데이터는 공개돼요. 비밀번호나 개인정보는 적지 마세요.
            </p>
            <div className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-2">
                {[true, false].map((v) => (
                    <button
                        key={String(v)}
                        type="button"
                        aria-pressed={isActive === v}
                        onClick={() => onChange(v)}
                        className={`min-h-11 whitespace-nowrap px-3 rounded-xl text-sm font-bold border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${isActive === v ? "bg-black text-white border-black" : "bg-white text-neutral-700 border-neutral-300 hover:border-neutral-500"}`}
                    >
                        {v ? "공개" : "홈페이지에서 숨김"}
                    </button>
                ))}
            </div>
        </fieldset>
    );
}
