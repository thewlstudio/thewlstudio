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
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-black border-b border-transparent hover:border-black pb-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
            {copied ? (
                <>
                    <Check size={12} strokeWidth={2} aria-hidden="true" />
                    <span role="status">주소 복사됨</span>
                </>
            ) : (
                <>
                    <Copy size={12} strokeWidth={1.75} aria-hidden="true" />
                    <span>주소 복사</span>
                </>
            )}
        </button>
    );
}
