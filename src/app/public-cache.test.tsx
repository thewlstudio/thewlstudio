import { beforeEach, describe, expect, it, vi } from "vitest";
import ClassPage from "./class/page";
import CrewPage from "./crew/page";
import WorksPage, { generateMetadata as worksMetadata } from "./works/page";
import StudioPage from "./studio/page";
import ContactPage from "./contact/page";
import RootLayout from "./layout";
import { getSiteSettings } from "@/lib/site-settings-server";

const { read } = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock("@/sanity/lib/client", () => ({ sanityFetch: read }));
vi.mock("@/components/Header", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("./class/ClassClient", () => ({ default: () => null }));
vi.mock("./crew/CrewClient", () => ({ default: () => null }));
vi.mock("./works/WorksClient", () => ({ default: () => null }));
vi.mock("./studio/StudioClient", () => ({ default: () => null }));

beforeEach(() => {
    read.mockReset();
    read.mockImplementation(async ({ query }: { query: string }) => /_type == "(?:studioInfo|siteSettings)"/.test(query) ? null : []);
});

describe("공개 데이터 소비 지점의 캐시 태그", () => {
    it.each([
        { name: "Class", run: () => ClassPage(), tags: [["instructor"], ["siteSettings"]] },
        { name: "Crew 목록", run: () => CrewPage(), tags: [["crew"], ["siteSettings"]] },
        { name: "Works 목록", run: () => WorksPage({ searchParams: Promise.resolve({}) }), tags: [["work"], ["siteSettings"]] },
        { name: "Works 메타데이터", run: () => worksMetadata({ searchParams: Promise.resolve({}) }), tags: [["work"]] },
        { name: "Studio", run: () => StudioPage(), tags: [["studioSpace"], ["studioInfo"], ["siteSettings"]] },
        { name: "루트·Contact 공통 설정", run: () => getSiteSettings(), tags: [["siteSettings"]] },
        { name: "Contact 서버 페이지", run: () => ContactPage(), tags: [["siteSettings"]] },
        { name: "루트 레이아웃·Organization 정보", run: () => RootLayout({ children: null }), tags: [["siteSettings"]] },
    ])("$name은 관리 액션이 갱신하는 태그로 조회한다", async ({ run, tags }) => {
        await run();
        expect(read.mock.calls.map(([options]) => options.tags)).toEqual(tags);
    });
});

import Home from "./page";
import WorkDetail from "./works/[slug]/page";
import CrewDetail from "./crew/[slug]/page";
import NotFound from "./not-found";
import ManageLayout from "./manage/layout";
import { requireSiteSettings } from "@/lib/site-settings-server";
import { FALLBACK_SETTINGS } from "@/lib/site-settings";
import { reportError } from "@/lib/error-reporting";

vi.mock("@/lib/manage-auth", () => ({ getSessionExpiry: async () => null }));
vi.mock("@/lib/error-reporting", () => ({ reportError: vi.fn() }));
vi.mock("./works/[slug]/WorkDetailClient", () => ({ default: () => null }));
vi.mock("./crew/[slug]/CrewDetailClient", () => ({ default: () => null }));

describe("실패한 조회는 정상 공개 콘텐츠로 캐시하지 않는다", () => {
    const failure = new Error("service unavailable");
    const detail = () => ({ params: Promise.resolve({ slug: "one" }) });
    beforeEach(() => {
        vi.mocked(reportError).mockClear();
        read.mockImplementation(async ({ tags, params }) => {
            if (tags[0] === "siteSettings") throw failure;
            if (params?.slug) return tags[0] === "crew"
                ? { name: "크루", koName: "이름", role: "역할", imageUrl: null, sections: [] }
                : { title: "작품", artist: "가수", imageUrl: null, contentBlocks: [] };
            return tags[0] === "studioInfo" ? null : [];
        });
    });
    it.each([
        { route: "/", run: Home }, { route: "/studio", run: StudioPage }, { route: "/contact", run: ContactPage },
        { route: "/class", run: ClassPage }, { route: "/crew", run: CrewPage },
        { route: "/works", run: () => WorksPage({ searchParams: Promise.resolve({}) }) },
        { route: "/works/one", run: () => WorkDetail(detail()) }, { route: "/crew/one", run: () => CrewDetail(detail()) },
    ])("$route 설정 조회 실패가 전파된다", async ({ run }) => {
        await expect(run()).rejects.toBe(failure);
    });
    it("설정 조회 실패에도 관리·404의 루트는 살아 있고 옛 연락처를 쓰지 않는다", async () => {
        const manage = await ManageLayout({ children: "관리" });
        for (const children of [manage, NotFound()]) {
            await expect(RootLayout({ children })).resolves.toBeDefined();
        }
        expect(await getSiteSettings()).toMatchObject({ phone: "", naverReservationUrl: "", instagramUrl: "" });
    });
    it.each([[], false, "잘못된 응답", undefined])("설정 응답 모양 오류 #%#는 전파한다", async value => {
        read.mockResolvedValue(value);
        await expect(requireSiteSettings()).rejects.toThrow("Invalid site settings response");
    });
    it("문서가 없으면 기본값, 전화와 링크만 잘못됐으면 해당 칸만 기본값과 보고", async () => {
        read.mockResolvedValueOnce(null).mockResolvedValueOnce({ ...FALLBACK_SETTINGS, phone: "badnumber", naverReservationUrl: "http://example.com", addressKo: "새 주소" });
        expect((await requireSiteSettings()).settings).toEqual(FALLBACK_SETTINGS);
        expect(reportError).not.toHaveBeenCalled();
        expect((await requireSiteSettings()).settings).toEqual({ ...FALLBACK_SETTINGS, addressKo: "새 주소" });
        expect(vi.mocked(reportError).mock.calls.map(([, err]) => (err as Error).message)).toEqual([
            "Invalid site settings field: phone", "Invalid site settings field: naverReservationUrl",
        ]);
    });
    it.each(["studioSpace", "studioInfo"])("%s 통신 실패 또는 깨진 응답에서 옛 공간·요금으로 대체하지 않는다", async tag => {
        read.mockImplementation(async ({ tags }) => {
            if (tags[0] === tag) throw failure;
            return tags[0] === "studioSpace" ? [] : null;
        });
        await expect(StudioPage()).rejects.toBe(failure);
        read.mockImplementation(async ({ tags }) => tags[0] === tag ? false : tags[0] === "studioSpace" ? [] : null);
        await expect(StudioPage()).rejects.toThrow();
    });
});
