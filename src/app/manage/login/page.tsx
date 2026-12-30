import { redirect } from "next/navigation";
import { createSession, getSessionExpiry, isAuthenticated, isManageConfigured } from "@/lib/manage-auth";
import LoginForm, { type LoginState } from "./LoginForm";

export const metadata = {
    title: "관리자 로그인",
    robots: { index: false, follow: false },
};

export default async function ManageLoginPage({
    searchParams,
}: {
    searchParams: Promise<{ reauth?: string | string[] }>;
}) {
    const reauth = (await searchParams).reauth === "1";

    if (!reauth && (await isAuthenticated())) {
        redirect("/manage");
    }

    async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
        "use server";
        const password = formData.get("password");
        if (!(await createSession(typeof password === "string" ? password : ""))) {
            return { error: "비밀번호가 맞지 않아요. 다시 확인해 주세요." };
        }
        if (!reauth) redirect("/manage");

        const expiresAt = await getSessionExpiry();
        return expiresAt ? { expiresAt } : { error: "로그인 연장을 확인하지 못했어요. 다시 시도해 주세요." };
    }

    if (!isManageConfigured()) {
        return (
            <main id="main-content" className="min-h-screen bg-neutral-50 text-black flex items-center justify-center px-6">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-neutral-200 p-8">
                    <h1 className="text-xl font-bold mb-3">설정이 필요해요</h1>
                    <p className="text-sm text-neutral-600 leading-relaxed">
                        관리자 화면을 쓰려면 환경변수 <code className="bg-neutral-100 px-1.5 py-0.5 rounded">MANAGE_PASSWORD</code> 와{" "}
                        <code className="bg-neutral-100 px-1.5 py-0.5 rounded">MANAGE_SECRET</code> 이 필요해요.
                        설정 방법은 개발자에게 문의해 주세요.
                    </p>
                </div>
            </main>
        );
    }

    return (
        <main id="main-content" className="min-h-screen bg-neutral-50 text-black flex items-center justify-center px-6">
            <div className="max-w-sm w-full">
                <div className="text-center mb-8">
                    <p className="text-[10px] font-bold tracking-[0.35em] text-neutral-500 uppercase mb-2">
                        White Light Studio
                    </p>
                    <h1 className="text-2xl font-black tracking-tight">홈페이지 관리</h1>
                </div>

                <LoginForm key={reauth ? "renew" : "login"} reauth={reauth} loginAction={login} />
            </div>
        </main>
    );
}
