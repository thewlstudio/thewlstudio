import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uploadImageIfPresent, validateManageUploadForm } from "./manage-upload";
import { EMPTY_MANAGE_IMAGE, MAX_MANAGE_IMAGE_BYTES } from "./manage-image-policy";
import type { getWriteClient } from "@/sanity/lib/writeClient";

const upload = vi.fn();
const client = { assets: { upload } } as unknown as ReturnType<typeof getWriteClient>;
const png = Buffer.from("89504e470d0a1a0a", "hex");
const photo = (size = 12, name = "photo.png", type = "image/png") => {
    const bytes = new Uint8Array(size);
    bytes.set(png.subarray(0, size));
    return new File([bytes], name, { type });
};
beforeEach(() => { upload.mockReset(); upload.mockResolvedValue({ _id: "image-test" }); vi.spyOn(console, "error").mockImplementation(() => {}); });
afterEach(() => vi.restoreAllMocks());

describe("공통 서버 이미지 업로드", () => {
    it.each([null, undefined, photo(0, "", "application/octet-stream")])("선택하지 않은 파일은 업로드하지 않고 null을 반환한다 #%#", async (value) => {
        expect(await uploadImageIfPresent(client, value)).toBeNull();
        expect(upload).not.toHaveBeenCalled();
    });
    it("Next 서버 액션이 만드는 미선택 파일(이름 'undefined')도 선택 안 함으로 본다", async () => {
        // Next의 멀티파트 해석기는 미선택 input을 new File([], undefined)로 만든다.
        const unselected = new File([], undefined as unknown as string);
        expect(unselected.name).toBe("undefined");
        expect(await uploadImageIfPresent(client, unselected)).toBeNull();
        const form = new FormData();
        form.set("imageFile", unselected);
        form.set("bgImageFile", photo(0, "", "application/octet-stream"));
        expect(() => validateManageUploadForm(form)).not.toThrow();
        expect(upload).not.toHaveBeenCalled();
    });
    it.each(["not-a-file", "", 0, false, {}, new Blob(["bytes"], { type: "image/png" })])("File이 아닌 값은 내부 TypeError 대신 다시 선택 안내를 반환한다 #%#", async (value) => {
        await expect(uploadImageIfPresent(client, value)).rejects.toThrow("다시 선택해 주세요");
        expect(upload).not.toHaveBeenCalled();
    });
    it("선택한 빈 파일은 조용히 생략하지 않는다", async () => {
        await expect(uploadImageIfPresent(client, photo(0))).rejects.toThrow(EMPTY_MANAGE_IMAGE);
        expect(upload).not.toHaveBeenCalled();
    });
    it.each(["text/plain", "application/pdf", ""])("이미지 MIME이 아닌 %s는 거부한다", async (type) => {
        await expect(uploadImageIfPresent(client, photo(5, "photo.png", type))).rejects.toThrow("이미지 파일만");
        expect(upload).not.toHaveBeenCalled();
    });
    it("장당 상한을 초과하면 파일 바이트를 읽기 전에 거부한다", async () => {
        const file = photo(MAX_MANAGE_IMAGE_BYTES + 1);
        const read = vi.spyOn(file, "arrayBuffer");
        await expect(uploadImageIfPresent(client, file)).rejects.toThrow("2.8MB 이하");
        expect(read).not.toHaveBeenCalled();
        expect(upload).not.toHaveBeenCalled();
    });
    it("상한과 같은 크기는 원본 이름·바이트로 이미지 엔드포인트에 한 번 전달한다", async () => {
        const file = photo(MAX_MANAGE_IMAGE_BYTES, "원본.png");
        expect(await uploadImageIfPresent(client, file)).toEqual({ _type: "image", asset: { _type: "reference", _ref: "image-test" } });
        expect(upload).toHaveBeenCalledTimes(1);
        expect(upload.mock.calls[0][0]).toBe("image");
        expect(upload.mock.calls[0][1]).toBeInstanceOf(Buffer);
        expect(upload.mock.calls[0][1].byteLength).toBe(MAX_MANAGE_IMAGE_BYTES);
        expect(upload.mock.calls[0][2]).toEqual({ filename: "원본.png" });
    });
    const ftyp = (major: string, brand = "mif1") => Buffer.from("\0\0\0\x14ftyp" + major + "\0\0\0\0" + brand);
    it.each([
        ["image/png", png], ["image/jpeg", Buffer.from("ffd8ffe1", "hex")],
        ["image/webp", Buffer.from("RIFF0000WEBPVP8 ")], ["image/gif", Buffer.from("GIF87a")],
        ["image/gif", Buffer.from("GIF89a")], ["image/avif", ftyp("avif")],
        ["image/avif", ftyp("mif1", "avif")], ["image/heic", ftyp("heic")],
        ["image/heif", ftyp("mif1", "heix")], ["image/heif-sequence", ftyp("msf1", "hevc")],
        ["image/tiff", Buffer.from("49492a00", "hex")], ["image/bmp", Buffer.from("BM00")],
        ["image/svg+xml", Buffer.from('<?xml version="1.0"?>\n<!--vector--><svg xmlns="http://www.w3.org/2000/svg"/>')],
    ] as const)("기존 %s 입력은 원본 이름·바이트를 유지한다 #%#", async (type, bytes) => {
        await uploadImageIfPresent(client, new File([new Uint8Array(bytes)], "photo", { type }));
        expect(upload).toHaveBeenCalledTimes(1);
        expect(upload).toHaveBeenCalledWith("image", bytes, { filename: "photo" });
    });
    it.each([
        ["WebP", Buffer.from("RIFF0000WEBPVP8 ")], ["HEIC", ftyp("heic")], ["PNG", png],
    ] as const)(".jpg로 저장된 %s도 정상 이미지로 받아 원본을 전달한다", async (_, bytes) => {
        const file = new File([new Uint8Array(bytes)], "photo.jpg", { type: "image/jpeg" });
        await uploadImageIfPresent(client, file);
        expect(upload).toHaveBeenCalledWith("image", bytes, { filename: "photo.jpg" });
    });
    it.each([
        ["image/png", Buffer.from("fake")], ["image/jpeg", Buffer.from("<html><body>test</body></html>")],
        ["image/jpeg", Buffer.from("%PDF-1.7")], ["image/jpeg", Buffer.from("MZ0000")],
        ["image/webp", Buffer.from("RIFF0000WAVE")],
        ["image/gif", Buffer.from("GIF00a")], ["image/avif", ftyp("isom", "mp42")],
        ["image/heic", ftyp("mp42", "isom")], ["image/avif", ftyp("avif").subarray(0, 13)],
        ["image/svg+xml", Buffer.from("<html><svg/></html>")], ["image/other", Buffer.from("fake")],
    ] as const)("%s 위조·잘린 파일은 원격 업로드 전에 거절한다 #%#", async (type, bytes) => {
        const file = new File([new Uint8Array(bytes)], "photo.png", { type });
        await expect(uploadImageIfPresent(client, file)).rejects.toThrow("사진을 올리지 못했어요");
        expect(upload).not.toHaveBeenCalled();
    });
    it("API 오류는 한 번만 전송하고 원문을 노출하지 않는 안내로 바꾼다", async () => {
        upload.mockRejectedValue(Object.assign(new Error("private upstream details"), { statusCode: 422 }));
        await expect(uploadImageIfPresent(client, photo())).rejects.toThrow("사진을 올리지 못했어요");
        expect(upload).toHaveBeenCalledTimes(1);
        expect(console.error).toHaveBeenCalledExactlyOnceWith("[manage-upload] image upload failed", { statusCode: 422 });
        expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("private upstream details");
    });
    it.each([null, undefined, {}, { _id: "" }, { _id: 1 }, { _id: "file-other" }, { _id: "image-bad value" }])("잘못된 업로드 응답 #%#를 이미지 참조로 저장하지 않는다", async (value) => {
        upload.mockResolvedValue(value);
        await expect(uploadImageIfPresent(client, photo())).rejects.toThrow("사진을 올리지 못했어요");
        expect(upload).toHaveBeenCalledTimes(1);
    });
});

describe("업로드 전 전체 폼 검사", () => {
    it.each(["imageFile", "bgImageFile", "modalImageFile", "linkIconFile_0", "blockImage_new-1", "spaceImage_new-1"])("중복 %s는 첫 값만 선택하지 않는다", (field) => {
        const data = new FormData(); const file = photo(); const read = vi.spyOn(file, "arrayBuffer");
        data.append(field, photo(0, "")); data.append(field, file);
        expect(() => validateManageUploadForm(data)).toThrow("중복"); expect(read).not.toHaveBeenCalled(); expect(upload).not.toHaveBeenCalled();
    });
    it("실제 multipart 직렬화·역직렬화 뒤의 File도 동일하게 검증한다", async () => {
        const data = new FormData(); data.set("imageFile", photo(12, "multipart.png"));
        const parsed = await new Request("http://upload.test", { method: "POST", body: data }).formData();
        expect(() => validateManageUploadForm(parsed)).not.toThrow();
        await uploadImageIfPresent(client, parsed.get("imageFile"));
        expect(upload).toHaveBeenCalledTimes(1);
        expect(upload.mock.calls[0][2]).toEqual({ filename: "multipart.png" });
    });
    it.each(["imageFile", "bgImageFile", "modalImageFile", "linkIconFile_0", "blockImage_new-1", "spaceImage_new-1"])("%s의 파일 자리에 문자열이 와도 업로드 전에 거부한다", (field) => {
        const data = new FormData(); data.set(field, "not-a-file");
        expect(() => validateManageUploadForm(data)).toThrow("다시 선택해 주세요");
    });
    it("뒤쪽 파일이 잘못되어도 앞쪽 파일의 바이트를 읽거나 업로드하지 않는다", () => {
        const file = photo(); const read = vi.spyOn(file, "arrayBuffer");
        const data = new FormData(); data.set("imageFile", file); data.set("modalImageFile", photo(4, "bad.txt", "text/plain"));
        expect(() => validateManageUploadForm(data)).toThrow("이미지 파일만");
        expect(read).not.toHaveBeenCalled(); expect(upload).not.toHaveBeenCalled();
    });
    it("각 장은 상한 이하여도 전체 요청 예산을 넘으면 거부한다", () => {
        const data = new FormData(); data.append("imageFile", photo(1_900_000)); data.append("imageFile", photo(1_900_000));
        expect(() => validateManageUploadForm(data)).toThrow("한 번에 보내는");
        expect(upload).not.toHaveBeenCalled();
    });
    it("일반 텍스트와 빈 파일 입력은 보존하며 폼을 변경하지 않는다", () => {
        const data = new FormData(); data.set("name", "원문"); data.set("imageFile", photo(0, ""));
        const file = data.get("imageFile");
        expect(() => validateManageUploadForm(data)).not.toThrow();
        expect(data.get("name")).toBe("원문"); expect(data.get("imageFile")).toBe(file);
    });
});
