import { Children, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { manageLoginHref, safeManageNext } from "@/lib/manage-login-path";
import LoginPage from "./page";
import LoginForm from "./LoginForm";
import NewWorkPage from "../works/new/page";
import WorkForm from "../works/[id]/WorkForm";

const { auth, session, redirect } = vi.hoisted(() => ({
    auth: vi.fn(), session: vi.fn(), redirect: vi.fn((path: string) => { throw new Error("redirect:" + path); }),
}));
vi.mock("@/lib/manage-auth", () => ({ isAuthenticated: auth, createSession: session, isManageConfigured: () => true }));
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("../works/[id]/WorkForm", () => ({ default: () => null }));
vi.mock("../ManageNav", () => ({ default: () => null }));

function findProps(node: ReactNode, type: unknown): Record<string, unknown> | undefined {
    for (const child of Children.toArray(node)) {
        if (!isValidElement<Record<string, unknown>>(child)) continue;
        if (child.type === type) return child.props;
        const found = findProps(child.props.children as ReactNode, type);
        if (found) return found;
    }
}
beforeEach(() => { vi.clearAllMocks(); auth.mockResolvedValue(false); session.mockResolvedValue(true); });

describe("관리 로그인 뒤 원래 화면으로 돌아가기", () => {
    it.each([undefined, null, ["/manage"], "https://outside.test", "//outside.test", "/manage//x", "/manage/../x",
        "/manage/.", "/manage/\\evil", "/manage/%2f", "/manage/%5c", "/manage/%252f", "/manage/%2E%2E",
        "/manage/login", "/manage/LOGIN/x", "/manage/%6Cogin", "/manage/preview", "/manage/p%72eview/x",
        "/manage/\n", "/manage/%00", "/manage/%", "/manage?next=/manage", "/manage-x", "/manage/" + "x".repeat(300),
    ])("잘못된 경로 #%#는 거부한다", value => {
        expect(safeManageNext(value)).toBeNull();
    });
    it.each([
        ["/manage/works/new", "/manage/works/new"], ["/manage", "/manage"], ["/manage/login", "/manage"],
        ["//outside.test", "/manage"], ["/manage/%70review", "/manage"],
    ])("%s 로그인 전후 목적지는 %s로 고정한다", async (next, target) => {
        expect(manageLoginHref(next)).toBe(target === "/manage" ? "/manage/login" : "/manage/login?next=%2Fmanage%2Fworks%2Fnew");
        const props = { searchParams: Promise.resolve({ next }) };
        const view = await LoginPage(props);
        const login = findProps(view, LoginForm)!.loginAction as (prev: null, data: FormData) => Promise<unknown>;
        const form = new FormData();
        form.set("next", "//outside.test");
        form.set("password", "test");
        await expect(login(null, form)).rejects.toThrow("redirect:" + target);
        expect(session).toHaveBeenCalledWith("test");
        expect(redirect).toHaveBeenCalledExactlyOnceWith(target);
        auth.mockResolvedValue(true);
        await expect(LoginPage(props)).rejects.toThrow("redirect:" + target);
        expect(redirect).toHaveBeenLastCalledWith(target);
    });
    it("로그인 전에도 비밀번호와 시크릿 동시 교체·재배포 방법을 볼 수 있다", async () => {
        const html = renderToStaticMarkup(await LoginPage({ searchParams: Promise.resolve({}) }));
        for (const text of ["비밀번호를 잊으셨나요?", "MANAGE_PASSWORD", "MANAGE_SECRET", "함께", "Redeploy"]) expect(html).toContain(text);
    });
    it("새 작업물 작성 폼에 처음부터 숨김을 전달한다", async () => {
        auth.mockResolvedValue(true);
        expect(findProps(await NewWorkPage(), WorkForm)).toMatchObject({ mode: "create", data: { isActive: false } });
    });
});
