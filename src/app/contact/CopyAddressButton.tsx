"use client";

import { useState, useRef, useEffect } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyAddressButton({ address }: { address: string }) {
    const [copied, setCopied] = useState(false);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current !== null) window.clearTimeout(timerRef.current);
        };
    }, []);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(address);
            setCopied(true);
            if (timerRef.current !== null) window.clearTimeout(timerRef.current);
            timerRef.current = window.setTimeout(() => setCopied(false), 2000);
        } catch {
            // 클립보드 API가 차단된 환경에서는 조용히 무시한다.
        }
    };

    return (
        <button
            type="button"
            onClick={handleCopy}
            className="mt-3 inline-flex items-center gap-2 px-3.5 py-2 border border-black/15 text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-neutral-700 hover:bg-black hover:text-white hover:border-black transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
            {copied ? (
                <>
                    <Check size={13} strokeWidth={2} aria-hidden="true" />
                    <span role="status">주소 복사됨</span>
                </>
            ) : (
                <>
                    <Copy size={13} strokeWidth={1.75} aria-hidden="true" />
                    <span>주소 복사</span>
                </>
            )}
        </button>
    );
}
