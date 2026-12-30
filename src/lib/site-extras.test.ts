import { expect, it } from "vitest";
import { settingsReadState } from "./manage-settings-read";
import { summarizeValue } from "./manage-history";
import { mergeHomeIntroImages } from "./home-intro-images";
import { DEFAULT_CLASS_CURRICULUM, mergeClassCurriculum } from "./class-curriculum";
import { FALLBACK_SETTINGS } from "./site-settings";
import { stripWon } from "./price-text";

const doc = { _id: "siteSettings", _type: "siteSettings", _rev: "r1", ...FALLBACK_SETTINGS };
it("공통 설정에 선택 항목이 없어도 기본값 경고를 추가하지 않는다", () => {
    expect(settingsReadState("siteSettings", doc)).toEqual({ kind: "ready", fields: [] });
    expect(settingsReadState("siteSettings", { ...doc, classCurriculum: null, homeIntroImages: null })).toEqual({ kind: "ready", fields: [] });
});
it.each([
    { classCurriculum: { privateItems: ["a", 1] } }, { classCurriculum: { groupTitle: "<bad>" } },
    { classCurriculum: { groupItems: Array(13).fill("수업") } }, { homeIntroImages: [] },
    { homeIntroImages: { slot4: "https://outside.test/p.jpg" } },
])("깨진 선택 항목은 관리 화면에서 덮어쓰지 않는다 #%#", value => {
    expect(settingsReadState("siteSettings", { ...doc, ...value }).kind).toBe("blocked");
});
it("커리큘럼은 칸별로만 대체하고 양끝 괄호를 없앤다", () => {
    expect(mergeClassCurriculum({ groupItems: [" 수업 "], groupTitle: " ", groupNote: "(3인)", privateItems: ["<bad>"] }))
        .toEqual({ ...DEFAULT_CLASS_CURRICULUM, groupItems: ["수업"], groupNote: "3인" });
});
it("Sanity 보안 주소만 사진 교체에 사용한다", () => {
    const slot5 = "https://cdn.sanity.io/images/custom.jpg";
    expect(mergeHomeIntroImages({ slot1: "/images/test.jpg", slot2: "http://cdn.sanity.io/images/x.jpg", slot3: "https://cdn.sanity.io.evil.test/x", slot4: 123, slot5 }))
        .toEqual({ slot1: null, slot2: null, slot3: null, slot4: null, slot5 });
});
it("변경 이력에 사진 위치와 수업 내용을 보여 준다", () => {
    expect(summarizeValue({ slot2: {}, slot4: {} })).toBe("교체 사진 2장 (2, 4번)");
    expect(summarizeValue({ privateItems: ["기타"], groupTitle: "그룹", groupNote: "4인", groupItems: ["합창", "합주"] }))
        .toBe("개인 수업: 기타 / 그룹 (4인): 합창 · 합주");
});
it.each([["45,000원", "45,000"], ["45,000 원 원", "45,000"], ["무료","무료"], ["문의","문의"], ["지원","지원"], ["",""]])("금액 단위 정리 %s", (raw, expected) => {
    expect(stripWon(raw)).toBe(expected);
});
