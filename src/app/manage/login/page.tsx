import { redirect } from "next/navigation";
import { createSession, getSessionExpiry, isAuthenticated, isManageConfigured } from "@/lib/manage-auth";
import { safeManageNext } from "@/lib/manage-login-path";
import LoginForm, { type LoginState } from "./LoginForm";

export const metadata = {
    title: "관리자 로그인",
    robots: { index: false, follow: false },
};

export default async function ManageLoginPage({
    searchParams,
}: {
    searchParams: Promise<{ reauth?: string | string[]; next?: string | string[] }>;
}) {
    const query = await searchParams;
    const reauth = query.reauth === "1";
    // 로그인이 풀리기 전에 보던 화면. 관리 화면 밖의 주소는 버리고 허브로 간다.
    const next = safeManageNext(query.next) ?? "/manage";

    if (!reauth && (await isAuthenticated())) {
        redirect(next);
    }

    async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
        "use server";
        const password = formData.get("password");
        if (!(await createSession(typeof password === "string" ? password : ""))) {
            return { error: "비밀번호가 맞지 않아요. 다시 확인해 주세요." };
        }
        if (!reauth) redirect(next);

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
                <ForgotPassword />
            </div>
        </main>
    );
}

/** 비밀번호는 화면에서 다시 만들 수 없고 배포 설정에서 바꾼다. 로그인하지 못한 상태에서도 볼 수 있어야 한다. */
function ForgotPassword() {
    return (
        <details className="group mt-5 text-sm text-neutral-600">
            <summary className="mx-auto flex min-h-11 w-fit cursor-pointer list-none items-center px-2 font-semibold underline underline-offset-4 hover:text-black rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black [&::-webkit-details-marker]:hidden">
                비밀번호를 잊으셨나요?
            </summary>
            <div className="mt-1 space-y-3 rounded-2xl border border-neutral-200 bg-white p-5 leading-relaxed break-keep">
                <p>이 화면에서는 비밀번호를 다시 만들 수 없어요. 홈페이지를 관리해 주는 담당자에게 아래 내용을 보여 주세요.</p>
                <ol className="list-decimal space-y-1.5 pl-5">
                    <li>Vercel에 로그인해 이 홈페이지의 Settings → Environment Variables를 열어요.</li>
                    <li><strong className="whitespace-nowrap">MANAGE_PASSWORD</strong>와 <strong className="whitespace-nowrap">MANAGE_SECRET</strong>을 서로 다른 새 값으로 <strong>함께</strong> 바꿔요.</li>
                    <li>Deployments에서 다시 배포(Redeploy)하면 새 비밀번호로 들어올 수 있어요.</li>
                </ol>
                <p>비밀번호만 바꾸면 이미 로그인한 기기는 최대 12시간 동안 그대로 쓸 수 있어요. 두 값을 함께 바꿔야 모두 로그아웃돼요.</p>
            </div>
        </details>
    );
}
