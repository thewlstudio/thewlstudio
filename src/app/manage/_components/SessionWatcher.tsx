"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SESSION_EXPIRY_KEY } from "../login/session-renewal";

/**
 * 로그인(12시간) 만료가 가까워지면 알려 준다. 만료되면 저장이 실패하므로,
 * 작성 중인 내용이 화면에 그대로 있다는 점과 새 탭에서 다시 로그인하는 방법을 함께 안내한다.
 */
const WARN_MS = 15 * 60 * 1000;

export default function SessionWatcher({ expiresAt }: { expiresAt: number }) {
    const pathname = usePathname();
    const [renewedUntil, setRenewedUntil] = useState(0);
    const [now, setNow] = useState<number | null>(null);
    useEffect(() => {
        const tick = () => setNow(Date.now());
        const onStorage = (event: StorageEvent) => {
            if (event.key !== SESSION_EXPIRY_KEY || !event.newValue || !/^[1-9]\d*$/.test(event.newValue)) return;
            const expiry = Number(event.newValue);
            const current = Date.now();
            if (!Number.isSafeInteger(expiry) || expiry <= current || expiry > current + 12 * 60 * 60 * 1000) return;
            setRenewedUntil((previous) => Math.max(previous, expiry));
            setNow(current);
        };
        window.addEventListener("storage", onStorage);
        tick();
        const id = setInterval(tick, 30_000);
        return () => {
            clearInterval(id);
            window.removeEventListener("storage", onStorage);
        };
    }, []);
    if (now === null || pathname === "/manage/login" || pathname === "/manage/login/") return null;
    const left = Math.max(expiresAt, renewedUntil) - now;
    if (left > WARN_MS) return null;
    const expired = left <= 0;
    const minutes = Math.max(1, Math.ceil(left / 60000));

    return (
        <div role="status" aria-live="polite" className="sticky top-0 mx-auto z-[70] max-w-md w-[calc(100%-2rem)] rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 shadow-lg">
            <p className="text-sm font-bold text-amber-900">
                {expired ? "로그인이 만료됐어요." : `약 ${minutes}분 뒤에 로그인이 만료돼요.`}
            </p>
            <p className="text-sm text-amber-900 mt-0.5 leading-relaxed">
                작성 중인 내용은 이 화면에 그대로 있어요.{" "}
                <a href="/manage/login?reauth=1" target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4">
                    새 탭에서 다시 로그인
                </a>
                한 뒤 이 화면으로 돌아와 저장해 주세요.
            </p>
        </div>
    );
}
