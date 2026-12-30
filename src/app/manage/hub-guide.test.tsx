// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Hub from "./page";
import { TourProvider } from "./_components/tour/TourProvider";
import { STEPS } from "./_components/checklist/storage";

vi.mock("next/navigation", () => ({ usePathname: () => "/manage" }));
vi.mock("./actions", () => ({ logout: vi.fn() }));
vi.mock("@/lib/manage-auth", () => ({ isAuthenticated: async () => true }));
vi.mock("@/sanity/lib/client", () => ({
    client: {
        fetch: async (query: string) => query.includes('"instructors": count(')
            ? { instructors: 7, instructorsHidden: 1, crew: 3, crewHidden: 0, works: 8, worksHidden: 0, rooms: 4, lobbies: 1 }
            : [],
    },
}));

let root: Root;
let host: HTMLDivElement;
beforeEach(async () => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    vi.useFakeTimers();
    localStorage.clear();
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 240, 64));
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
    const page = await Hub();
    await act(async () => root.render(<TourProvider>{page}</TourProvider>));
});
afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
    localStorage.clear();
});

describe("허브 안내", () => {
    it("관리 카드 다음에 접힌 안내를 두고 펼치면 사용법 세 가지와 처음 설정 목록이 보인다", async () => {
        const cards = host.querySelector('[data-tour="hub-cards"]')!;
        const guide = host.querySelector('[data-tour="hub-checklist"]')!;
        expect(cards.compareDocumentPosition(guide) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        const toggle = guide.querySelector<HTMLButtonElement>("button[aria-expanded]")!;
        const panel = document.getElementById(toggle.getAttribute("aria-controls")!)!;
        expect(toggle.getAttribute("aria-expanded")).toBe("false");
        expect(panel.hidden).toBe(true);
        await act(async () => toggle.click());
        expect(toggle.getAttribute("aria-expanded")).toBe("true");
        expect(panel.hidden).toBe(false);
        expect(panel.querySelectorAll(":scope > ol > li")).toHaveLength(3);
        expect(panel.querySelector('[role="progressbar"]')?.getAttribute("aria-valuenow")).toBe("0");
        for (const step of STEPS) expect(panel.textContent).toContain(step.title);
        await act(async () => toggle.click());
        expect(panel.hidden).toBe(true);
    });
    it("첫 방문에도 투어는 수동으로 열리고 닫은 기록을 저장하지 않는다", async () => {
        const start = [...host.querySelectorAll("button")].find((node) => node.textContent === "이 화면 안내")!;
        for (const target of host.querySelectorAll<HTMLElement>("[data-tour]")) target.scrollIntoView = vi.fn();
        await act(async () => vi.advanceTimersByTimeAsync(5000));
        expect(document.querySelector('[role="dialog"]')).toBeNull();
        await act(async () => start.click());
        const dialog = document.querySelector('[role="dialog"]')!;
        expect(dialog.textContent).toContain("고칠 항목 고르기");
        expect(dialog.textContent).not.toContain("앞으로 자동으로 보지 않기");
        expect(dialog.querySelector('input[type="checkbox"]')).toBeNull();
        const skip = [...dialog.querySelectorAll("button")].find((node) => node.textContent === "건너뛰기")!;
        await act(async () => skip.click());
        expect(document.querySelector('[role="dialog"]')).toBeNull();
        expect(localStorage.length).toBe(0);
        await act(async () => start.click());
        expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    });
});
