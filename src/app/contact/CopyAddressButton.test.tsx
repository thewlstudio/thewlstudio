// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import CopyAddressButton from "./CopyAddressButton";

const address = "테스트로 123";
const failure = "복사하지 못했어요. 주소를 직접 선택해 복사해 주세요.";
let root: Root;
let host: HTMLDivElement;
let button: HTMLButtonElement;
let status: HTMLElement;
const click = () => act(async () => { button.click(); });

beforeEach(async () => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.useFakeTimers();
    host = document.createElement("div");
    root = createRoot(host);
    await act(async () => root.render(<CopyAddressButton address={address} />));
    button = host.querySelector("button")!;
    expect(button.textContent).toBe("주소 복사");
    expect(host.querySelectorAll('[role="status"]')).toHaveLength(1);
    status = host.querySelector('[role="status"]')!;
    expect(status.getAttribute("aria-live")).toBe("polite");
    expect(status.textContent).toBe("");
    expect(button.contains(status)).toBe(false);
});

afterEach(async () => {
    await act(async () => root.unmount());
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

it.each(["권한 거부", "API 없음"])("%s 때 직접 선택 안내를 표시하고 재시도 성공 후 2초간 복사됨을 표시한다", async (reason) => {
    const writeText = vi.fn().mockRejectedValue(new Error("blocked"));
    const clipboard = { writeText };
    vi.stubGlobal("navigator", { clipboard: reason === "API 없음" ? undefined : clipboard });
    await click();
    expect(button.textContent).toBe("주소 복사");
    expect(status.textContent).toBe(failure);
    expect(status.classList.contains("sr-only")).toBe(false);
    writeText.mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard });
    await click();
    expect(writeText).toHaveBeenCalledWith(address);
    expect(host.querySelector('[role="status"]')).toBe(status);
    expect(status.textContent).not.toContain(failure);
    expect(button.textContent).toBe("주소 복사됨");
    await act(async () => vi.advanceTimersByTime(1999));
    expect(button.textContent).toBe("주소 복사됨");
    await act(async () => vi.advanceTimersByTime(1));
    expect(button.textContent).toBe("주소 복사");
    expect(host.querySelectorAll('[role="status"]')).toHaveLength(1);
    expect(status.textContent).toBe("");
});
