"use client";

import { useState } from "react";
import { HOME_INTRO_SLOTS, type HomeIntroImages } from "@/lib/home-intro-images";
import { InlineError } from "../_components/FormParts";
import { useImageInput } from "../_components/useImageInput";
import CropButton from "../_components/ImageCropper";

const linkBtn = "inline-flex min-h-11 items-center px-1 text-sm font-semibold text-neutral-600 underline underline-offset-4 hover:text-black rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";

/** 접힌 줄에 보일 요약: "5장 모두 기본 사진" / "5장 중 2장 바꿈" */
export function introPhotosSummary(images: HomeIntroImages): string {
    const changed = HOME_INTRO_SLOTS.filter(({ key }) => images[key]).length;
    return changed === 0 ? `${HOME_INTRO_SLOTS.length}장 모두 기본 사진` : `${HOME_INTRO_SLOTS.length}장 중 ${changed}장 바꿈`;
}

/** 소개 사진 한 칸. 서버에는 유지·기본 사진·새 사진 중 하나와, 새 사진일 때 파일을 보낸다. */
function IntroPhoto({ slot, index, current, onChange }: { slot: (typeof HOME_INTRO_SLOTS)[number]; index: number; current: string | null; onChange: () => void }) {
    const { preview, error, processing, onChange: onPhotoChange } = useImageInput();
    const [toDefault, setToDefault] = useState(false);
    const id = `homeIntroImage_${slot.key}`;
    const saved = toDefault || !current ? slot.defaultSrc : current;
    const mode = preview ? "new" : toDefault ? "default" : "keep";
    const isWide = index === HOME_INTRO_SLOTS.length - 1;

    const clearPick = () => {
        const input = document.getElementById(id);
        if (!(input instanceof HTMLInputElement)) return;
        input.value = "";
        input.dispatchEvent(new Event("change", { bubbles: true }));
    };

    return (
        <li className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
            <div className={`relative w-20 shrink-0 sm:w-24 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100 ${isWide ? "aspect-video" : "aspect-square"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview ?? saved} alt={`${slot.label} 사진 미리보기`} loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-sm font-bold break-keep">
                    {index + 1}. {slot.label}
                </p>
                <p role="status" className="mt-0.5 mb-2 text-sm text-neutral-600 leading-relaxed">
                    {processing ? "사진을 준비하는 중…" : preview ? "새 사진을 골랐어요. 저장하면 바뀌어요." : toDefault ? "저장하면 기본 사진으로 돌아가요." : current ? "바꾼 사진이 나오고 있어요." : "기본 사진이 나오고 있어요."}
                </p>
                <input type="hidden" name={`homeIntroMode_${slot.key}`} value={mode} />
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <label htmlFor={id} className="inline-flex h-11 cursor-pointer items-center justify-center rounded-lg border-2 border-black bg-white px-3 text-sm font-bold transition-colors hover:bg-black hover:text-white focus-within:outline-2 focus-within:outline-offset-2">
                        사진 고르기
                    </label>
                    <input
                        id={id}
                        name={id}
                        type="file"
                        accept="image/*"
                        aria-label={`${slot.label} 사진 고르기`}
                        aria-busy={processing}
                        className="sr-only"
                        onChange={(e) => {
                            if (e.currentTarget.files?.length) setToDefault(false);
                            void onPhotoChange(e);
                            onChange();
                        }}
                    />
                    <CropButton inputId={id} currentUrl={saved} defaultRatio={isWide ? 16 / 9 : 1} />
                    {preview ? (
                        <button type="button" onClick={clearPick} aria-label={`${slot.label} 고른 사진 취소`} className={linkBtn}>고른 사진 취소</button>
                    ) : current ? (
                        <button type="button" aria-label={toDefault ? `${slot.label} 되돌리기 취소` : `${slot.label} 기본 사진으로 되돌리기`} onClick={() => { setToDefault(!toDefault); onChange(); }} className={linkBtn}>
                            {toDefault ? "되돌리기 취소" : "기본 사진으로 되돌리기"}
                        </button>
                    ) : null}
                </div>
                {error && <p role="alert" className="mt-1.5 text-sm font-semibold text-red-600">{error}</p>}
                <InlineError id={id} />
            </div>
        </li>
    );
}

/** 홈 소개 영역의 사진 5장. 칸의 자리·크기·흑백 효과는 고정이고 사진만 바꾼다. */
export default function IntroPhotos({ images, onChange }: { images: HomeIntroImages; onChange: () => void }) {
    return (
        <ul className="divide-y divide-neutral-200">
            {HOME_INTRO_SLOTS.map((slot, index) => (
                <IntroPhoto key={slot.key} slot={slot} index={index} current={images[slot.key]} onChange={onChange} />
            ))}
        </ul>
    );
}
