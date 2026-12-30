import "server-only";
import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { sanityFetch } from "@/sanity/lib/client";
import { FALLBACK_SETTINGS, mergeSettings, type SiteSettings } from "./site-settings";
import { HOME_INTRO_IMAGES_PROJECTION, mergeHomeIntroImages } from "./home-intro-images";
import { mergeClassCurriculum } from "./class-curriculum";
import { reportError } from "./error-reporting";

const settingsQuery = `*[_type == "siteSettings" && _id == "siteSettings"][0]{
    phone, addressKo, addressEn, mapQuery, naverMapPlaceUrl, naverReservationUrl, instagramUrl, blogUrl, homeHeadline, homeIntro,
    classCurriculum, ${HOME_INTRO_IMAGES_PROJECTION}
}`;

// 같은 렌더의 레이아웃과 공개 페이지가 성공·실패 모두 공유한다.
// 조회 실패를 기본값으로 바꾸면 ISR이 예전 연락처를 정상 페이지로 저장한다.
export const requireSiteSettings = cache(async () => {
    try {
        const raw = await sanityFetch<Record<string, unknown> | null>({ query: settingsQuery, tags: ["siteSettings"] });
        if (raw !== null && (!raw || typeof raw !== "object" || Array.isArray(raw))) throw new Error("Invalid site settings response");
        const settings = mergeSettings(raw);
        // 조회에 성공한 문서의 잘못된 칸은 해당 기본값으로만 대체하고 원문 없이 보고한다.
        for (const key of Object.keys(settings) as (keyof SiteSettings)[]) {
            const value = raw?.[key];
            if (value != null && (typeof value !== "string" || value.trim() && value.trim() !== settings[key])) {
                reportError("siteSettings 항목 기본값 사용", new Error(`Invalid site settings field: ${key}`));
            }
        }
        return { settings, images: mergeHomeIntroImages(raw?.homeIntroImages), curriculum: mergeClassCurriculum(raw?.classCurriculum) };
    } catch (err) {
        unstable_rethrow(err);
        reportError("siteSettings 조회 실패", err);
        throw err;
    }
});

// 관리·404에도 필요한 루트 레이아웃은 유지한다. 장애 중에는 옛 연락처를 구조화 데이터에 넣지 않는다.
export async function getSiteSettings(): Promise<SiteSettings> {
    try {
        return (await requireSiteSettings()).settings;
    } catch (err) {
        unstable_rethrow(err);
        return { ...FALLBACK_SETTINGS, phone: "", addressKo: "", addressEn: "", naverReservationUrl: "", naverMapPlaceUrl: "", instagramUrl: "", blogUrl: "", mapQuery: "" };
    }
}
