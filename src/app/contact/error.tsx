"use client";

import ErrorFallback from "@/components/ErrorFallback";

export default function ContactError({
    error,
    retry,
}: {
    error: unknown;
    retry: () => void;
}) {
    return (
        <ErrorFallback
            error={error}
            retry={retry}
            title="연락처 정보를 불러오지 못했어요"
            message="잠시 뒤 다시 시도해 주세요."
            logLabel="ContactError"
        />
    );
}
