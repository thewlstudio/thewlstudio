"use client";

import { Eye, EyeOff } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import Link from "../_components/GuardedLink";
import { SESSION_EXPIRY_KEY } from "./session-renewal";

export type LoginState = { error: string; expiresAt?: never } | { expiresAt: number; error?: never } | null;

export default function LoginForm({ loginAction, reauth }: {
    loginAction: (previous: LoginState, formData: FormData) => Promise<LoginState>;
    reauth: boolean;
}) {
    const [state, action, pending] = useActionState(loginAction, null);
    const submitted = useRef(false);
    const expiresAt = state?.expiresAt;
    const error = state?.error;

    useEffect(() => {
        if (!pending) submitted.current = false;
    }, [pending, state]);

    useEffect(() => {
        if (!expiresAt) return;
        try {
            localStorage.setItem(SESSION_EXPIRY_KEY, String(expiresAt));
        } catch {
            // 저장소가 차단돼도 서버가 발급한 쿠키는 그대로 유효하다.
        }
    }, [expiresAt]);

    const card = "bg-white rounded-2xl shadow-sm border border-neutral-200 p-6 space-y-4";
    if (expiresAt) {
        return (
            <div className={card}>
                <p role="status">로그인이 연장되었어요. 이 탭을 닫고 작업하던 화면에서 저장해 주세요.</p>
                <Link href="/manage" className="block font-bold underline underline-offset-4">관리 허브</Link>
            </div>
        );
    }

    return (
        <form
            action={action}
            className={card}
            onSubmit={(event) => {
                // pending이 반영되기 전 같은 프레임의 두 번째 제출도 막는다.
                if (pending || submitted.current) event.preventDefault();
                else submitted.current = true;
            }}
        >
            <PasswordField error={error} />
            {error && (
                <p id="password-error" role="alert" className="text-sm font-semibold text-red-600">
                    {error}
                </p>
            )}
            <button
                type="submit"
                disabled={pending}
                className="w-full h-12 rounded-xl bg-black text-white font-bold hover:bg-neutral-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait"
            >
                {pending ? "확인 중..." : reauth ? "로그인 연장하기" : "들어가기"}
            </button>
        </form>
    );
}

// 성공 시 입력칸을 내리면서 비밀번호 상태도 함께 버린다.
function PasswordField({ error }: { error?: string }) {
    const [password, setPassword] = useState("");
    const [visible, setVisible] = useState(false);
    return (
        <div>
            <label htmlFor="password" className="block text-sm font-bold mb-2">
                비밀번호
            </label>
            <div className="relative">
                <input
                    id="password"
                    name="password"
                    type={visible ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    required
                    autoFocus
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? "password-error" : undefined}
                    className="w-full h-12 pl-4 pr-14 rounded-xl border border-neutral-300 text-base focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
                />
                <button
                    type="button"
                    aria-label={visible ? "비밀번호 숨기기" : "비밀번호 보기"}
                    onClick={() => setVisible(!visible)}
                    className="absolute top-0 right-0 w-12 h-12 flex items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-black"
                >
                    {visible ? <EyeOff aria-hidden size={20} /> : <Eye aria-hidden size={20} />}
                </button>
            </div>
        </div>
    );
}
