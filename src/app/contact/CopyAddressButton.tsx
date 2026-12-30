"use client";

import { useState, useRef, useEffect } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyAddressButton({ address }: { address: string }) {
    const [copied, setCopied] = useState(false);
    const [failed, setFailed] = useState(false);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current !== null) window.clearTimeout(timerRef.current);
        };
    }, []);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(address);
            if (timerRef.current !== null) window.clearTimeout(timerRef.current);
            setFailed(false);
            setCopied(true);
            timerRef.current = window.setTimeout(() => setCopied(false), 2000);
        } catch {
            // 권한 거부·미지원 환경에서는 직접 복사할 수 있게 주소 아래에 알린다.
            if (timerRef.current !== null) window.clearTimeout(timerRef.current);
            setCopied(false);
            setFailed(true);
        }
    };

    return (
        <>
            <button
                type="button"
                onClick={handleCopy}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-black border-b border-transparent hover:border-black pb-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
                {copied ? (
                    <>
                        <Check size={12} strokeWidth={2} aria-hidden="true" />
                        <span>주소 복사됨</span>
                    </>
                ) : (
                    <>
                        <Copy size={12} strokeWidth={1.75} aria-hidden="true" />
                        <span>주소 복사</span>
                    </>
                )}
            </button>
            {/* 결과를 읽어 줄 영역은 내용이 바뀌기 전부터 있어야 한다. 성공은 버튼 글자로 이미 보인다. */}
            <p role="status" aria-live="polite" className={failed ? "mt-2 text-xs leading-relaxed text-neutral-600 break-keep" : "sr-only"}>
                {failed ? "복사하지 못했어요. 주소를 직접 선택해 복사해 주세요." : copied ? "주소가 복사됐어요." : ""}
            </p>
        </>
    );
}
