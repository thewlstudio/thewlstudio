"use client";

import { useLayoutEffect } from "react";

/**
 * 메뉴와 모달이 동시에 열렸을 때 하나만 닫아도 다른 쪽의 스크롤 잠금은 유지한다.
 * 잠금 요청을 토큰(symbol) 단위로 집계해, 요청이 하나라도 남아 있으면
 * 계속 잠가두고 전부 해제됐을 때만 원래 값으로 복원한다.
 */
const activeLocks = new Set<symbol>();
const listeners = new Set<() => void>();
let previousBodyOverflow: string | null = null;

export const isBodyScrollLocked = () => activeLocks.size > 0;
export const subscribeBodyScrollLock = (listener: () => void) => {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
};

function acquireBodyScrollLock(token: symbol) {
    if (activeLocks.has(token)) return;

    if (activeLocks.size === 0) {
        previousBodyOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
    }

    activeLocks.add(token);
    listeners.forEach((listener) => listener());
}

function releaseBodyScrollLock(token: symbol) {
    if (!activeLocks.delete(token)) return;

    if (activeLocks.size === 0) {
        document.body.style.overflow = previousBodyOverflow ?? "";
        previousBodyOverflow = null;
    }
    listeners.forEach((listener) => listener());
}

export function useBodyScrollLock(active: boolean) {
    // Suspense가 소유 화면을 보존한 채 숨길 때도 해제하고, 다시 표시하면 재획득한다.
    useLayoutEffect(() => {
        if (!active) return;

        const token = Symbol("body-scroll-lock");
        acquireBodyScrollLock(token);

        return () => {
            releaseBodyScrollLock(token);
        };
    }, [active]);
}
