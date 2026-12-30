// @vitest-environment jsdom
import { act, StrictMode } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Template from "./template";

const route = vi.hoisted(() => ({ path: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.path }));

const page = () => <StrictMode><Template key={route.path}><main>{route.path}</main></Template></StrictMode>;
let root: Root | undefined;
let host: HTMLDivElement;
const wrapper = () => host.querySelector<HTMLElement>("[data-public-motion]")!;
function expectVisible() {
    expect(["", "1"]).toContain(wrapper().style.opacity);
    expect(["", "none"]).toContain(wrapper().style.transform);
}

beforeEach(() => {
    route.path = "/";
    host = document.createElement("div");
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.stubGlobal("requestAnimationFrame", () => 1);
    vi.stubGlobal("cancelAnimationFrame", () => {});
});
afterEach(async () => {
    await act(async () => root?.unmount());
    root = undefined;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

it.each([false, true])("동작 줄이기 %s — 두 서버 렌더와 첫 수화는 본문을 숨기지 않고 이후 경로 이동만 전환한다", async (reduced) => {
    vi.stubGlobal("matchMedia", () => ({ matches: reduced, addEventListener() {}, removeEventListener() {} }));
    const error = vi.spyOn(console, "error");
    const recovery = vi.fn();
    host.innerHTML = renderToString(page());
    expectVisible();
    const first = wrapper();
    await act(async () => { root = hydrateRoot(host, page(), { onRecoverableError: recovery }); });
    expect(wrapper()).toBe(first);
    expectVisible();
    expect(recovery).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();

    route.path = "/works";
    // 비동기 act로 다음 프레임까지 기다리면 Motion이 이미 중간값을 적용할 수 있다.
    act(() => root!.render(page()));
    expect(wrapper()).not.toBe(first);
    if (reduced) expectVisible();
    else {
        expect(wrapper().style.opacity).toBe("0.92");
        expect(wrapper().style.transform).toBe("translateY(4px)");
    }
    const anotherRequest = document.createElement("div");
    anotherRequest.innerHTML = renderToString(page());
    expect(["", "1"]).toContain(anotherRequest.querySelector("div")!.style.opacity);
    expect(["", "none"]).toContain(anotherRequest.querySelector("div")!.style.transform);
});
