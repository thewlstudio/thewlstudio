// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LoginForm, { type LoginState } from "./LoginForm";
import { SESSION_EXPIRY_KEY } from "./session-renewal";

let host: HTMLDivElement;
let root: Root;
const loginAction = vi.fn<(previous: LoginState, data: FormData) => Promise<LoginState>>();
async function mount(reauth = false) {
    await act(async () => root.render(<LoginForm reauth={reauth} loginAction={loginAction} />));
    const field = host.querySelector("input")!;
    await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, "typed-value");
        field.dispatchEvent(new Event("input", { bubbles: true }));
    });
    return field;
}
beforeEach(() => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    loginAction.mockReset();
    localStorage.clear();
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
});
afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
    vi.restoreAllMocks();
    localStorage.clear();
});

describe("관리자 로그인 폼", () => {
    it("비밀번호 보기와 숨기기는 값을 바꾸거나 제출하지 않는다", async () => {
        const input = await mount();
        expect([input.type, input.name, input.autocomplete]).toEqual(["password", "password", "current-password"]);
        expect(input.classList.contains("text-base")).toBe(true);
        const toggle = host.querySelector<HTMLButtonElement>('button[aria-label="비밀번호 보기"]')!;
        expect(toggle.type).toBe("button");
        expect([...toggle.classList]).toEqual(expect.arrayContaining(["w-12", "h-12"]));
        await act(async () => toggle.click());
        expect(input.type).toBe("text");
        expect(toggle.getAttribute("aria-label")).toBe("비밀번호 숨기기");
        await act(async () => toggle.click());
        expect(input.type).toBe("password");
        expect(input.value).toBe("typed-value");
        expect(loginAction).not.toHaveBeenCalled();
    });
    it("검증 중 중복 제출을 막고 실패해도 입력과 오류 연결을 유지한다", async () => {
        const originalUrl = window.location.href;
        let resolve!: (value: LoginState) => void;
        loginAction.mockImplementationOnce(() => new Promise((done) => { resolve = done; }));
        const input = await mount();
        const button = host.querySelector<HTMLButtonElement>('button[type="submit"]')!;
        const form = input.form!;
        await act(async () => { form.requestSubmit(); form.requestSubmit(); });
        expect(button.disabled).toBe(true);
        expect(button.textContent).toBe("확인 중...");
        await act(async () => form.requestSubmit());
        await act(async () => resolve({ error: "다시 확인해 주세요." }));
        expect(loginAction).toHaveBeenCalledTimes(1);
        expect(loginAction.mock.calls[0][1].get("password")).toBe("typed-value");
        expect(input.value).toBe("typed-value");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        const alert = host.querySelector('[role="alert"]')!;
        expect(alert.textContent).toBe("다시 확인해 주세요.");
        expect(alert.id).toBeTruthy();
        expect(input.getAttribute("aria-describedby")).toBe(alert.id);
        expect(button.disabled).toBe(false);
        expect(window.location.href).toBe(originalUrl);
        expect(localStorage.length).toBe(0);
    });
    it.each([true, false])("연장 재시도 성공 시 상태와 허브 링크를 제공한다 (저장소 차단 %s)", async (blocked) => {
        const expiresAt = Date.now() + 43200000;
        loginAction.mockResolvedValueOnce({ error: "다시 입력" }).mockResolvedValueOnce({ expiresAt });
        if (blocked) vi.spyOn(Object.getPrototypeOf(localStorage), "setItem").mockImplementation(() => { throw new Error("blocked"); });
        const form = (await mount(true)).form!;
        await act(async () => form.requestSubmit());
        expect(localStorage.getItem(SESSION_EXPIRY_KEY)).toBeNull();
        await act(async () => form.requestSubmit());
        expect(host.querySelector('[role="status"]')?.textContent).toBe("로그인이 연장되었어요. 이 탭을 닫고 작업하던 화면에서 저장해 주세요.");
        expect(host.querySelector('a[href="/manage"]')?.textContent).toBe("관리 허브");
        expect(host.querySelector("form")).toBeNull();
        expect(localStorage.getItem(SESSION_EXPIRY_KEY)).toBe(blocked ? null : String(expiresAt));
    });
});
