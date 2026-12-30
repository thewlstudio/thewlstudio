// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRoot, type Root } from "react-dom/client";
import { act } from "react";
import { VisibilityBanner, VisibilityField, saveNote } from "./VisibilityField";
import SaveStatus from "./SaveStatus";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement; let root: Root;
beforeEach(() => { host = document.createElement("div"); document.body.append(host); root = createRoot(host); });
afterEach(() => { act(() => root.unmount()); host.remove(); });

describe("공개 상태 선택(4개 영역 공통)", () => {
    it("공개·홈페이지에서 숨김 두 버튼과 현재 선택(aria-pressed)을 보여 준다", () => {
        act(() => root.render(<VisibilityField isActive={false} where="홈페이지 Works 목록" onChange={() => {}} />));
        const [pub, hid] = Array.from(host.querySelectorAll("button[aria-pressed]"));
        expect([pub.textContent, pub.getAttribute("aria-pressed")]).toEqual(["공개", "false"]);
        expect([hid.textContent, hid.getAttribute("aria-pressed")]).toEqual(["홈페이지에서 숨김", "true"]);
        const tip = host.querySelector<HTMLButtonElement>('button[aria-label="공개 상태 도움말"]')!;
        expect(tip.getAttribute("aria-expanded")).toBe("false");
        expect(host.textContent).not.toContain("홈페이지 Works 목록에는 나오지 않고");
        expect(host.textContent).toContain("숨겨도 데이터는 공개돼요. 비밀번호나 개인정보는 적지 마세요.");
        act(() => tip.click());
        expect(tip.getAttribute("aria-expanded")).toBe("true");
        expect(host.textContent).toContain("홈페이지 Works 목록에는 나오지 않고");
        expect(host.textContent).toContain("미리보기");
        expect(host.textContent).toContain("숨겨도 데이터는 공개돼요. 비밀번호나 개인정보는 적지 마세요.");
    });
    it("버튼을 누르면 그 값으로 알린다", () => {
        const onChange = vi.fn();
        act(() => root.render(<VisibilityField isActive onChange={onChange} where="x" />));
        act(() => { (host.querySelectorAll("button[aria-pressed]")[1] as HTMLButtonElement).click(); });
        expect(onChange).toHaveBeenCalledWith(false);
    });
    it("숨김일 때만 상단 안내를 보여 준다", () => {
        act(() => root.render(<VisibilityBanner isActive where="홈페이지 크루 목록" />));
        expect(host.textContent).toBe("");
        act(() => root.render(<VisibilityBanner isActive={false} where="홈페이지 크루 목록" />));
        expect(host.querySelector('[role="status"]')?.textContent).toContain("‘홈페이지에서 숨김’을 선택했어요. 저장해도 홈페이지 크루 목록에는 나오지 않아요.");
    });
});

describe("저장 안내 문구", () => {
    it.each([[true, true, "추가하면 홈페이지에 바로 반영돼요."], [false, true, "저장하면 홈페이지에 바로 반영돼요."], [true, false, "추가해도 홈페이지에는 아직 나오지 않아요."], [false, false, "저장하면 홈페이지에서 숨겨져요."]])("만들기=%s 공개=%s → %s", (create, active, text) => {
        expect(saveNote(create, active)).toBe(text);
    });
    it("홈페이지에서 숨김을 선택했으면 '바로 반영'이라고 말하지 않고 미리보기를 안내한다", () => {
        act(() => root.render(<SaveStatus state={{ ok: true }} hidden />));
        expect(host.textContent).toContain("홈페이지에서 숨긴 항목이에요");
        expect(host.textContent).not.toContain("바로 반영");
        act(() => root.render(<SaveStatus state={{ ok: true }} />));
        expect(host.textContent).toContain("홈페이지에 바로 반영돼요");
    });
});
