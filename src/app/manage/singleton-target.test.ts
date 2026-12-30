import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { saveCurriculum } from "./instructors/curriculum/actions";
import { DEFAULT_CLASS_CURRICULUM } from "@/lib/class-curriculum";
import { pngFile } from "@/test/image-file";
import { saveSettings } from "./contact/actions";
import { saveStudioInfo } from "./studio/info/actions";
import { FALLBACK_SETTINGS } from "@/lib/site-settings";
import { studioInfoPayload } from "@/test/studio-payloads";

type Raw = Record<string, unknown>;
const { client, patch, auth, tag, invalidate, report } = vi.hoisted(() => ({
    client: { assets: { upload: vi.fn() }, getDocument: vi.fn(), create: vi.fn(), patch: vi.fn() },
    patch: { ifRevisionId: vi.fn(), set: vi.fn(), commit: vi.fn() },
    auth: vi.fn(), tag: vi.fn(), invalidate: vi.fn(), report: vi.fn(),
}));
vi.mock("@/lib/manage-auth", () => ({ requireAuth: auth }));
vi.mock("@/sanity/lib/writeClient", () => ({ getWriteClient: () => client }));
vi.mock("next/cache", () => ({ updateTag: tag, revalidatePath: invalidate }));
vi.mock("@/lib/error-reporting", () => ({ reportError: report }));
let existing: unknown;
let fields: Raw;
function form(revision = "original-revision") {
    const data = new FormData();
    data.set("_rev", revision);
    data.set("privateItems", " 기타 \r\n\n 보컬 ");
    data.set("groupItems", "합주"); data.set("groupTitle", "밴드"); data.set("groupNote", " (3명) ");
    for (const [key, value] of Object.entries(FALLBACK_SETTINGS)) data.set(key, value);
    data.set("dataJson", JSON.stringify(studioInfoPayload())); return data;
}
const inherit = (doc: Raw, key: string) => {
    const own = { ...doc }; delete own[key]; return Object.assign(Object.create({ [key]: doc[key] }), own);
};
beforeEach(() => {
    vi.resetAllMocks(); vi.spyOn(console, "error").mockImplementation(() => {});
    auth.mockResolvedValue(undefined); existing = undefined; fields = {};
    client.getDocument.mockImplementation(async () => existing);
    client.create.mockImplementation(async (doc: Raw) => ({ ...doc, _rev: "created-revision" }));
    client.patch.mockReturnValue(patch); patch.ifRevisionId.mockReturnValue(patch);
    patch.set.mockImplementation((value: Raw) => { fields = value; return patch; });
    patch.commit.mockImplementation(async () => ({ ...(existing as Raw), ...fields, _rev: "updated-revision" }));
});
afterEach(() => vi.restoreAllMocks());

describe.each([
    { type: "siteSettings", save: saveSettings, paths: [["/", "layout"]] },
    { type: "siteSettings", save: saveCurriculum, paths: [["/class"], ["/manage/instructors/curriculum"], ["/manage/contact"]] },
    { type: "studioInfo", save: saveStudioInfo, paths: [["/studio"]] },
])("$type 단일 설정 문서 저장 경계", ({ type, save, paths }) => {
    const doc = () => ({ _id: type, _type: type, _rev: "original-revision" });
    it.each([
        { name: "null", make: () => null }, { name: "false", make: () => false },
        { name: "0", make: () => 0 }, { name: "빈 문자열", make: () => "" }, { name: "NaN", make: () => NaN },
        { name: "빈 배열", make: () => [] }, { name: "빈 객체", make: () => ({}) },
        { name: "배열 문서", make: () => Object.assign([], doc()) },
        { name: "공백 버전", make: () => ({ ...doc(), _rev: " \t\n" }) },
        { name: "버전 누락", make: () => ({ _id: type, _type: type }) },
        { name: "버전 자료형", make: () => ({ ...doc(), _rev: 1 }) },
        { name: "상속 ID", make: () => inherit(doc(), "_id") },
        { name: "상속 종류", make: () => inherit(doc(), "_type") },
        { name: "상속 버전", make: () => inherit(doc(), "_rev") },
        { name: "다른 ID", make: () => ({ ...doc(), _id: "other" }) },
        { name: "다른 종류", make: () => ({ ...doc(), _type: "other" }) },
    ])("$name 응답을 없음이나 정상 문서로 추측하지 않는다", async ({ make }) => {
        existing = make(); const result = await save(null, form());
        expect(result).toMatchObject({ ok: false, error: expect.stringContaining("문서") });
        expect(client.getDocument).toHaveBeenCalledExactlyOnceWith(type);
        expect(client.create).not.toHaveBeenCalled(); expect(client.patch).not.toHaveBeenCalled();
        expect(tag).not.toHaveBeenCalled(); expect(invalidate).not.toHaveBeenCalled();
    });
    it.each([new Error("DO_NOT_ECHO"), { statusCode: 503, message: "DO_NOT_ECHO" }, "DO_NOT_ECHO"])("조회 예외 #%#는 고정된 저장 전 실패 안내만 반환한다", async (error) => {
        client.getDocument.mockRejectedValue(error); const result = await save(null, form());
        expect(result).toMatchObject({ ok: false, error: expect.stringContaining("불러오지 못해 저장하지 않았어요") });
        expect(JSON.stringify(result)).not.toContain("DO_NOT_ECHO");
        expect(report).toHaveBeenCalledWith("saveManagedSingleton:read", error);
        expect(client.create).not.toHaveBeenCalled(); expect(client.patch).not.toHaveBeenCalled(); expect(tag).not.toHaveBeenCalled();
    });
    it("SDK의 문서 없음 값인 undefined일 때만 고정 ID로 생성한다", async () => {
        expect(await save(null, form(""))).toEqual({ ok: true, updatedFrom: "" });
        expect(client.create).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ _id: type, _type: type }));
        expect(client.patch).not.toHaveBeenCalled(); expect(client.getDocument).toHaveBeenCalledTimes(1);
        expect(tag).toHaveBeenCalledExactlyOnceWith(type); expect(invalidate.mock.calls).toEqual(paths);
    });
    it("정상 원본은 같은 조회 버전으로만 수정하고 부가 정보를 유지한다", async () => {
        existing = { ...doc(), extra: { preserve: true } }; const before = structuredClone(existing);
        expect(await save(null, form())).toEqual({ ok: true, updatedFrom: "original-revision" }); expect(existing).toEqual(before);
        expect(fields).not.toHaveProperty("extra"); expect(fields).not.toHaveProperty("_id"); expect(fields).not.toHaveProperty("_rev");
        expect(client.patch).toHaveBeenCalledExactlyOnceWith(type); expect(patch.ifRevisionId).toHaveBeenCalledExactlyOnceWith("original-revision");
        expect(client.getDocument).toHaveBeenCalledTimes(1); expect(client.create).not.toHaveBeenCalled();
        expect(tag).toHaveBeenCalledExactlyOnceWith(type); expect(invalidate.mock.calls).toEqual(paths);
    });
    it("최초 생성이 겹치면 다른 요청의 문서를 패치로 덮어쓰지 않는다", async () => {
        const other = { ...doc(), _rev: "other-request", preserve: true };
        client.create.mockImplementation(async () => { existing = other; throw { statusCode: 409 }; });
        expect(await save(null, form(""))).toMatchObject({ ok: false, error: expect.stringContaining("바뀌었어요") });
        expect(existing).toBe(other); expect(client.create).toHaveBeenCalledTimes(1); expect(client.patch).not.toHaveBeenCalled();
        expect(client.getDocument).toHaveBeenCalledTimes(1); expect(tag).not.toHaveBeenCalled();
    });
    it("수정 충돌을 새 생성이나 최신 버전 재조회로 우회하지 않는다", async () => {
        existing = doc(); patch.commit.mockRejectedValue({ statusCode: 409 });
        expect(await save(null, form())).toMatchObject({ ok: false, error: expect.stringContaining("바뀌었어요") });
        expect(patch.commit).toHaveBeenCalledTimes(1); expect(client.getDocument).toHaveBeenCalledTimes(1);
        expect(client.create).not.toHaveBeenCalled(); expect(tag).not.toHaveBeenCalled();
    });
});

describe("소개 사진과 커리큘럼은 같은 설정 문서의 상대 필드를 유지한다", () => {
    const original = { asset: { _ref: "image-original" }, crop: { left: 0.3 }, hotspot: { x: 0.5 } };
    const doc = { _id: "siteSettings", _type: "siteSettings", _rev: "original-revision",
        homeIntroImages: { slot1: original, slot2: original, extra: 3 }, classCurriculum: DEFAULT_CLASS_CURRICULUM };
    beforeEach(() => { existing = structuredClone(doc); client.assets.upload.mockResolvedValue({ _id: "image-new" }); });
    const withPhoto = (file: File = pngFile("photo.png")) => {
        const data = form(); data.set("homeIntroMode_slot3", "new"); data.set("homeIntroImage_slot3", file); return data;
    };
    it("유지할 사진의 crop과 추가 정보까지 보존하며 지정한 사진만 교체·삭제한다", async () => {
        const data = withPhoto(); data.set("homeIntroMode_slot2", "default");
        expect(await saveSettings(null, data)).toEqual({ ok: true, updatedFrom: doc._rev });
        expect(fields.homeIntroImages).toEqual({ _type: "homeIntroImages", slot1: original, extra: 3, slot3: { _type: "image", asset: { _type: "reference", _ref: "image-new" } } });
        expect(existing).toEqual(doc); expect(fields).not.toHaveProperty("classCurriculum");
        expect(client.getDocument).toHaveBeenCalledTimes(1); expect(client.assets.upload).toHaveBeenCalledTimes(1);
    });
    it("사진 입력 없는 폼은 사진을 패치하지 않는다", async () => {
        expect((await saveSettings(null, form())).ok).toBe(true);
        expect(fields).not.toHaveProperty("homeIntroImages"); expect(client.assets.upload).not.toHaveBeenCalled();
    });
    it("낡은 화면에서는 업로드 전에 멈춘다", async () => {
        const data = withPhoto(); data.set("_rev", "stale");
        expect(await saveSettings(null, data)).toMatchObject({ ok: false, error: expect.stringContaining("다른 창") });
        expect(client.assets.upload).not.toHaveBeenCalled(); expect(client.patch).not.toHaveBeenCalled();
    });
    it.each(["누락", "중복", "잘못된 선택", "형식", "장당", "합계"])("사진 %s 오류는 해당 칸으로 연결한다", async (kind) => {
        const data = withPhoto();
        const id = "homeIntroImage_slot3";
        if (kind === "누락") data.delete(id);
        if (kind === "중복") data.append(id, pngFile("second.png"));
        if (kind === "잘못된 선택") data.set("homeIntroMode_slot3", "other");
        if (kind === "형식") data.set(id, new File(["<html>"], "image.jpg", { type: "image/jpeg" }));
        if (kind === "장당") data.set(id, new File([new Uint8Array(2800001)], "image.jpg", { type: "image/jpeg" }));
        if (kind === "합계") data.set("extra", "x".repeat(3800000));
        expect(await saveSettings(null, data)).toMatchObject({ ok: false, fields: [{ id }] });
        expect(client.assets.upload).not.toHaveBeenCalled(); expect(client.patch).not.toHaveBeenCalled();
    });
    it.each([true, false])("커리큘럼 먼저 생성=%s, 다른 화면은 최신 버전에서 자기 칸만 쓴다", async (first) => {
        existing = undefined;
        const [create, save] = first ? [saveCurriculum, saveSettings] : [saveSettings, saveCurriculum];
        expect(await create(null, form(""))).toEqual({ ok: true, updatedFrom: "" });
        const input = client.create.mock.calls[0][0];
        existing = { ...input, _rev: "created" };
        expect((await save(null, form(""))).ok).toBe(false);
        expect(client.patch).not.toHaveBeenCalled();
        expect(await save(null, form("created"))).toEqual({ ok: true, updatedFrom: "created" });
        expect(fields).not.toHaveProperty(first ? "classCurriculum" : "phone");
        expect({ ...input, ...fields }).toMatchObject({ ...FALLBACK_SETTINGS, classCurriculum: {
            privateItems: ["기타", "보컬"], groupNote: "3명", groupTitle: "밴드", groupItems: ["합주"],
        } });
    });
    it("전부 비우면 기본 목록으로 돌아간다", async () => {
        const data = form(); for (const k of Object.keys(DEFAULT_CLASS_CURRICULUM)) data.set(k, " ");
        expect((await saveCurriculum(null, data)).ok).toBe(true);
        expect(fields.classCurriculum).toMatchObject(DEFAULT_CLASS_CURRICULUM);
    });
    it.each([["groupTitle", "<b>"], ["groupTitle", "가".repeat(41)], ["groupNote", "나".repeat(31)], ["privateItems", "다".repeat(61)], ["groupItems", "라\n".repeat(13)]])("%s 길이·형식 위반 #%#에 해당 칸을 반환한다", async (id, value) => {
        const data = form(); data.set(id, value);
        expect(await saveCurriculum(null, data)).toMatchObject({ ok: false, fields: [{ id }] });
        expect(client.patch).not.toHaveBeenCalled();
    });
    it("회원권 금액만 통화 중복을 제거한다", async () => {
        existing = { _id: "studioInfo", _type: "studioInfo", _rev: doc._rev };
        const data = form(); data.set("dataJson", JSON.stringify({ ...studioInfoPayload(), memberships: [{ num: "1", label: "회원권", sub: "", price: "45,000 원 원" }] }));
        expect((await saveStudioInfo(null, data)).ok).toBe(true);
        expect(fields.memberships).toMatchObject([{ price: "45,000" }]);
    });
});
