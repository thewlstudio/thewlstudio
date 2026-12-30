// @vitest-environment jsdom
import { renderToString } from "react-dom/server";
import { expect, it, vi } from "vitest";
import Template from "./template";
import StudioPage from "./studio/page";
import WorksPage from "./works/page";
import CrewPage from "./crew/page";
import ClassPage from "./class/page";
import WorkDetailPage from "./works/[slug]/page";
import CrewDetailPage from "./crew/[slug]/page";

const { read, route } = vi.hoisted(() => ({ read: vi.fn(), route: { path: "/" } }));
vi.mock("next/navigation", () => ({ usePathname: () => route.path }));
vi.mock("@/sanity/lib/client", () => ({ sanityFetch: read }));
vi.mock("@/sanity/lib/image", () => ({ urlFor: vi.fn() }));
vi.mock("@/lib/site-settings-server", () => ({ requireSiteSettings: async () => ({}) }));
vi.mock("@/components/Header", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));

const work = { slug: "one", title: "작품", artist: "아티스트", contentBlocks: [{ _type: "descriptionBlock", paragraphs: ["소개"] }] };
const crew = { slug: "one", name: "CREW", koName: "크루", role: "역할", sections: [{ _type: "aboutSection", text: "소개" }] };
const detail = () => ({ params: Promise.resolve({ slug: "one" }) });

function expectVisible(element: HTMLElement) {
    expect(["", "1"]).toContain(element.style.opacity);
    expect(["", "none"]).toContain(element.style.transform);
}

it.each([
    { path: "/studio", page: StudioPage, responses: [[], null], subtitle: "h1 + p", below: "#equipment h2" },
    { path: "/works", page: () => WorksPage({ searchParams: Promise.resolve({}) }), responses: [[work]], below: "h2" },
    { path: "/crew", page: CrewPage, responses: [[crew]], below: "h2" },
    { path: "/class", page: ClassPage, responses: [[]], subtitle: "h1 + p", below: "h2" },
    { path: "/works/one", page: () => WorkDetailPage(detail()), responses: [work], subtitle: "#page-title > p", below: "main > div p" },
    { path: "/crew/one", page: () => CrewDetailPage(detail()), responses: [crew], subtitle: "#page-title > p", below: "h2" },
])("$path 서버 HTML은 제목과 부제를 즉시 표시하고 아래 본문에는 등장 효과를 유지한다", async ({ path, page, responses, subtitle, below }) => {
    route.path = path;
    read.mockReset();
    for (const response of responses) read.mockResolvedValueOnce(response);
    const host = document.createElement("div");
    host.innerHTML = renderToString(<Template>{await page()}</Template>);

    const bodyMotion = host.querySelector(below)?.closest<HTMLElement>("[data-public-motion]");
    expect(bodyMotion?.style.opacity).toBe("0");
    expect(bodyMotion?.style.transform).toMatch(/^translateY\(/);

    expect(host.querySelectorAll("main h1")).toHaveLength(1);
    const heading = host.querySelector<HTMLElement>("main h1")!;
    const group = heading.parentElement!;
    if (subtitle) expect(group.querySelector(subtitle)).not.toBeNull();
    group.querySelectorAll<HTMLElement>("*").forEach(expectVisible);
    for (let parent: HTMLElement | null = group; parent; parent = parent.parentElement) expectVisible(parent);
});
